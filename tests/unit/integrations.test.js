import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { PosDatabase } from '../../lib/db/index.js';
import { ensureProductVariantsSchema, ensureStandardVariant } from '../../lib/product-variants.js';
import { openBusinessDay } from '../../lib/business-days.js';
import { getNepaliDateString } from '../../lib/time-utils.js';
import { ensureAccountingSchema } from '../../lib/accounting.js';
import { checkoutNewSale, ensureRetailSalesSchema } from '../../lib/retail-sales.js';
import { ensureRetailInventorySchema, receiveStock, getDefaultLocation } from '../../lib/retail-inventory.js';
import { ensureRetailReturnsSchema } from '../../lib/retail-returns.js';
import { ensureRetailPurchasingSchema } from '../../lib/retail-purchasing.js';
import { ensureRetailCommerceSchema } from '../../lib/retail-commerce-schema.js';
import { confirmOrder, createOnlineOrder, fulfillOrder, setOnlineOrderDeliveryFee } from '../../lib/retail-online-orders.js';
import { emvCrc, emvWithAmount, inspectMerchantQr } from '../../lib/payment-qr-core.js';
import { decryptSecret, encryptSecret, vaultStatus } from '../../lib/integrations/vault.js';
import { registerProvider } from '../../lib/integrations/registry.js';
import {
  getIntegration, listIntegrations, providerContext, reencryptCredentials, resetIntegration, saveIntegration, savePaymentRouting,
  selectPaymentProvider, setIntegrationState, testIntegration, testQrGeneration,
} from '../../lib/integrations/service.js';
import { checkAndApply, handleProviderCallback, redact } from '../../lib/integrations/payments.js';
import { getPaymentTransaction, listPaymentTransactions } from '../../lib/integrations/transactions.js';
import { cancelPosPaymentRequest, createPosPaymentRequest, getPosPaymentRequest } from '../../lib/retail-pos-qr-payments.js';
import { customerPaymentView, syncPaymentRequest, verifyPayment } from '../../lib/retail-online-qr-payments.js';
import { createMockProvider } from './fixtures/mock-payment-provider.js';

process.env.UPLOADS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'integrations-'));
process.env.INTEGRATION_ENCRYPTION_KEY = randomBytes(32).toString('hex');
delete process.env.INTEGRATION_ENCRYPTION_KEY_PREVIOUS;
const file = path.join(os.tmpdir(), `integrations-${process.pid}-${Date.now()}.db`);
const db = new PosDatabase(file);
const admin = { id: 1 };
const mock = createMockProvider();
const SECRET = 'mock-callback-secret-0001';
let day;
let location;
let item;
let seq = 0;

const tlv = (tag, value) => `${tag}${String(value.length).padStart(2, '0')}${value}`;
const withCrc = (body) => `${body}6304${emvCrc(`${body}6304`)}`;
const MERCHANT_QR = withCrc([tlv('00', '01'), tlv('01', '11'), tlv('26', tlv('00', 'fonepay.com') + tlv('01', '2222000012345')),
  tlv('52', '5999'), tlv('53', '524'), tlv('58', 'NP'), tlv('59', 'Shahana Store'), tlv('60', 'Surkhet')].join(''));
const PNG = 'data:image/png;base64,iVBORw0KGgo=';

test.after(async () => {
  try { await db.close(); } catch {}
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${file}${suffix}`); } catch {}
  fs.rmSync(process.env.UPLOADS_DIR, { recursive: true, force: true });
});

const count = async (sql, params = []) => Number((await db.get(sql, params)).n);
const inNotes = () => count(`SELECT COUNT(*) AS n FROM transaction_notifications WHERE direction = 'in'`);

async function onlineOrder({ quantity = 1, fulfillment = 'PICKUP' } = {}) {
  const placed = await createOnlineOrder(db, {
    lines: [{ variant_id: item.variantId, quantity }], paymentMethod: 'online', fulfillmentType: fulfillment,
    customerName: 'Integration Customer', customerPhone: '9800000003', shippingAddress: fulfillment === 'DELIVERY' ? 'Birendranagar ward 4' : null,
    ownerHash: 'c'.repeat(64), idempotencyKey: `int-${++seq}`,
  });
  return confirmOrder(db, placed.id);
}
const requestsFor = (orderId) => db.all('SELECT * FROM retail_online_payment_requests WHERE order_id = ? ORDER BY id', [orderId]);

test('setup', async () => {
  await ensureAccountingSchema(db);
  await ensureProductVariantsSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailReturnsSchema(db);
  await ensureRetailPurchasingSchema(db);
  await ensureRetailCommerceSchema(db);
  day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: 1, full_name: 'Admin', role: 'admin' });
  location = await getDefaultLocation(db);
  if (!(await db.get('SELECT id FROM product_categories LIMIT 1'))) await db.run("INSERT INTO product_categories (name, display_order) VALUES ('Makeup', 1)");
  const category = await db.get('SELECT id FROM product_categories ORDER BY id LIMIT 1');
  const pid = (await db.run('INSERT INTO products (name,category_id,base_price,is_available) VALUES (?,?,?,1)', ['Kajal', category.id, 300])).lastInsertRowid;
  const [variant] = await ensureStandardVariant(db, pid, { price: 300, stockUnit: 'pcs' });
  await receiveStock(db, { variantId: variant.id, locationId: location.id, quantity: 200, unitCost: 100, movementType: 'OPENING_STOCK', referenceType: 'int_fixture', referenceId: 1, businessDayId: day.id });
  item = { variantId: variant.id };
  await db.run('UPDATE retail_online_settings SET manual_payment_enabled = 1 WHERE id = 1');
  await db.run("INSERT INTO bank_accounts (name, is_active) VALUES ('QR Clearing', 1)");
  registerProvider(mock.adapter);
});

/* ------------------------------------------------------------- vault */

test('vault: secrets are sealed to their slot and the key comes from the environment', () => {
  const slot = { provider: 'fonepay', environment: 'sandbox', field: 'password' };
  const sealed = encryptSecret('s3cret!', slot);
  assert.ok(!sealed.includes('s3cret'));
  assert.equal(decryptSecret(sealed, slot), 's3cret!');
  assert.throws(() => decryptSecret(sealed, { ...slot, field: 'secret_key' }), 'a sealed value cannot be moved to another field');
  assert.throws(() => decryptSecret(sealed, { ...slot, environment: 'production' }), 'or to production');
  const key = process.env.INTEGRATION_ENCRYPTION_KEY;
  delete process.env.INTEGRATION_ENCRYPTION_KEY;
  try {
    assert.equal(vaultStatus().ready, false);
    assert.throws(() => encryptSecret('x', slot), /INTEGRATION_ENCRYPTION_KEY/);
  } finally {
    process.env.INTEGRATION_ENCRYPTION_KEY = key;
  }
});

/* -------------------------------------------------------- Dynamic QR */

test('Dynamic QR is the built-in default; only a valid static NPR merchant QR is rewritten', async () => {
  const listed = await listIntegrations(db);
  const payment = listed.categories.find((c) => c.id === 'payment');
  assert.deepEqual(payment.integrations.map((i) => i.id), ['dynamic_qr', 'fonepay', 'nepalpay']);
  assert.ok(!payment.integrations.some((i) => i.id === 'mock_pay'), 'test-only providers are never listed');
  assert.equal(payment.integrations[0].status, 'configuration_required');
  for (const other of listed.categories.filter((c) => c.id !== 'payment')) assert.equal(other.integrations.length, 0, 'no placeholder integrations');

  await assert.rejects(saveIntegration(db, 'dynamic_qr', { qr: { image: 'javascript:alert(1)', payload: '' } }, admin), /PNG, JPG or WebP/);
  await saveIntegration(db, 'dynamic_qr', { qr: { image: PNG, payload: MERCHANT_QR }, settings: { display_name: 'Scan & pay', require_reference: true } }, admin);
  await setIntegrationState(db, 'dynamic_qr', { online_enabled: true }, admin);
  const card = (await listIntegrations(db)).categories[0].integrations[0];
  assert.equal(card.status, 'default');
  const dialog = await getIntegration(db, 'dynamic_qr');
  assert.equal(dialog.qr.inspection.network, 'Fonepay');
  assert.equal(dialog.values.display_name, 'Scan & pay');
  assert.ok(dialog.history.some((h) => h.action === 'qr_replaced'));

  const sample = await testQrGeneration(db, 'dynamic_qr', { amount: 125.5 });
  assert.equal(sample.amount_in_qr, true);
  // Never rewritten: already dynamic, carries an amount, wrong checksum, other currency.
  assert.equal(inspectMerchantQr(emvWithAmount(MERCHANT_QR, 10)).canSetAmount, false);
  assert.equal(inspectMerchantQr(`${MERCHANT_QR.slice(0, -4)}0000`).canSetAmount, false);
  const usd = withCrc([tlv('00', '01'), tlv('26', tlv('00', 'x.com') + tlv('01', '1')), tlv('53', '840'), tlv('58', 'US'), tlv('59', 'X'), tlv('60', 'Y')].join(''));
  assert.equal(inspectMerchantQr(usd).canSetAmount, false);
  await assert.rejects(testQrGeneration(db, 'dynamic_qr', { amount: 10, payload: usd }), /rupees/);
});

/* ------------------------------------------- Fonepay / NEPALPAY config */

test('Fonepay and NEPALPAY: validated, encrypted, separate per environment, never shown as connected', async () => {
  await assert.rejects(saveIntegration(db, 'nepalpay', { environment: 'sandbox', settings: { merchant_category_code: '59X9' } }, admin), /4 digits/);
  await assert.rejects(saveIntegration(db, 'nepalpay', { environment: 'sandbox', settings: { acquirer_id: 'ABC' } }, admin), /8-character/);
  await assert.rejects(saveIntegration(db, 'nepalpay', { environment: 'sandbox', settings: { merchant_name: 'x'.repeat(26) } }, admin), /at most 25/);
  await assert.rejects(saveIntegration(db, 'nepalpay', { environment: 'sandbox', secrets: { npi_private_key: 'not a key' } }, admin), /PEM/);

  const saved = await saveIntegration(db, 'fonepay', {
    environment: 'sandbox',
    settings: { merchant_code: 'SHAHANA01', merchant_name: 'Shahana Store', username: 'shahana', payment_mode: 'dynamic_qr' },
    secrets: { password: 'pw-sandbox-1', secret_key: 'sk-sandbox-1' },
  }, admin);
  assert.deepEqual(saved.secrets.password, { set: true, keyId: vaultStatus().keyId });
  const stored = await db.get(`SELECT * FROM integration_credentials WHERE provider = 'fonepay' AND environment = 'sandbox'`);
  assert.ok(!stored.secrets_json.includes('pw-sandbox-1') && !stored.secrets_json.includes('sk-sandbox-1'), 'secrets are encrypted at rest');
  const everything = JSON.stringify(await db.all('SELECT * FROM integration_config_history')) + JSON.stringify(saved);
  assert.ok(!everything.includes('pw-sandbox-1') && !everything.includes('sk-sandbox-1'), 'never in history or responses');
  assert.equal((await providerContext(db, 'fonepay', 'sandbox')).secret('password'), 'pw-sandbox-1');

  // Rotation: an empty box keeps the secret, a new value replaces it.
  await saveIntegration(db, 'fonepay', { environment: 'sandbox', secrets: { password: '' }, settings: { merchant_name: 'Shahana Store Pvt' } }, admin);
  assert.equal((await providerContext(db, 'fonepay', 'sandbox')).secret('password'), 'pw-sandbox-1');
  const rotated = await saveIntegration(db, 'fonepay', { environment: 'sandbox', secrets: { password: 'pw-sandbox-2' } }, admin);
  assert.equal((await providerContext(db, 'fonepay', 'sandbox')).secret('password'), 'pw-sandbox-2');
  assert.equal(rotated.history[0].action, 'credentials_rotated');

  // Sandbox and production are separate.
  const production = await getIntegration(db, 'fonepay', { environment: 'production' });
  assert.deepEqual(production.values, {});
  assert.equal(production.secrets.password.set, false);

  // No official specification: testable, but cannot be switched on or used.
  const tested = await testIntegration(db, 'fonepay', admin);
  assert.equal(tested.ok, false);
  assert.equal(tested.code, 'specification_required');
  assert.equal(tested.integration.status, 'configuration_required');
  await assert.rejects(setIntegrationState(db, 'fonepay', { enabled: true }, admin), (e) => e.code === 'specification_required');
  await assert.rejects(testQrGeneration(db, 'fonepay', { amount: 10 }), (e) => e.code === 'specification_required');
  assert.equal((await selectPaymentProvider(db, 'online')).provider, 'dynamic_qr', 'Dynamic QR stays in charge');

  await resetIntegration(db, 'fonepay', { environment: 'sandbox' }, admin);
  assert.equal(await count(`SELECT COUNT(*) AS n FROM integration_credentials WHERE provider = 'fonepay'`), 0);
});

test('key rotation: credentials sealed with the previous key are re-encrypted with the new one', async () => {
  await saveIntegration(db, 'nepalpay', { environment: 'sandbox', settings: { merchant_id: 'M123' }, secrets: { password: 'np-pass' } }, admin);
  const oldKey = process.env.INTEGRATION_ENCRYPTION_KEY;
  process.env.INTEGRATION_ENCRYPTION_KEY = randomBytes(32).toString('hex');
  process.env.INTEGRATION_ENCRYPTION_KEY_PREVIOUS = oldKey;
  try {
    assert.equal((await providerContext(db, 'nepalpay', 'sandbox')).secret('password'), 'np-pass', 'still readable with the previous key');
    const out = await reencryptCredentials(db, admin);
    assert.ok(out.reencrypted >= 1);
    delete process.env.INTEGRATION_ENCRYPTION_KEY_PREVIOUS;
    assert.equal((await providerContext(db, 'nepalpay', 'sandbox')).secret('password'), 'np-pass', 'readable with the new key alone');
  } finally {
    delete process.env.INTEGRATION_ENCRYPTION_KEY_PREVIOUS;
  }
});

/* ------------------------------------------------------------- POS */

test('POS: the server-issued QR is settled once with the sale and booked to the linked bank account', async () => {
  const bank = await db.get(`SELECT id FROM bank_accounts WHERE name = 'QR Clearing'`);
  await saveIntegration(db, 'dynamic_qr', { settings: { bank_account_id: bank.id } }, admin);
  const qr = await createPosPaymentRequest(db, { amount: 600, actorId: admin.id });
  assert.equal(qr.provider, 'dynamic_qr');
  assert.equal(qr.amount_in_qr, true);
  const lines = [{ variant_id: item.variantId, quantity: 2 }];
  const sale = await checkoutNewSale(db, { lines, cashierId: admin.id }, {
    lines, cashierId: admin.id, payments: [{ method: 'online', amount: 600, qr_request_id: qr.id, reference: 'BANK-POS-1' }], idempotencyKey: `pos-qr-${Date.now()}`,
  });
  const settled = await getPosPaymentRequest(db, qr.id);
  assert.equal(settled.status, 'VERIFIED');
  assert.equal(settled.retail_sale_id, sale.id);
  const line = await db.get(`SELECT jl.bank_account_id FROM journal_lines jl JOIN journal_entries je ON je.id = jl.journal_id
    WHERE je.source_type = 'retail_sale' AND je.source_id = ? AND jl.debit > 0 AND jl.bank_account_id IS NOT NULL`, [sale.id]);
  assert.equal(line.bank_account_id, bank.id);
  assert.equal(await count(`SELECT COUNT(*) AS n FROM journal_entries WHERE source_type = 'retail_sale' AND source_id = ?`, [sale.id]), 1);

  // The same QR cannot pay a second bill.
  await assert.rejects(checkoutNewSale(db, { lines, cashierId: admin.id }, { lines, cashierId: admin.id, payments: [{ method: 'online', amount: 600, qr_request_id: qr.id }], idempotencyKey: `pos-qr-b-${Date.now()}` }), /another sale/);
  // A QR issued for another amount is refused.
  const wrong = await createPosPaymentRequest(db, { amount: 100, actorId: admin.id });
  await assert.rejects(checkoutNewSale(db, { lines, cashierId: admin.id }, { lines, cashierId: admin.id, payments: [{ method: 'online', amount: 600, qr_request_id: wrong.id }], idempotencyKey: `pos-qr-c-${Date.now()}` }), /issued for Rs 100.00/);
  // The bank reference cannot be reused.
  const again = await createPosPaymentRequest(db, { amount: 600, actorId: admin.id });
  await assert.rejects(checkoutNewSale(db, { lines, cashierId: admin.id }, { lines, cashierId: admin.id, payments: [{ method: 'online', amount: 600, qr_request_id: again.id, reference: 'bank-pos-1' }], idempotencyKey: `pos-qr-d-${Date.now()}` }), /already confirmed/);
});

test('POS split payment: only the QR portion is tied to the QR', async () => {
  const qr = await createPosPaymentRequest(db, { amount: 250, actorId: admin.id });
  const lines = [{ variant_id: item.variantId, quantity: 2 }];
  const sale = await checkoutNewSale(db, { lines, cashierId: admin.id }, {
    lines, cashierId: admin.id, idempotencyKey: `split-${Date.now()}`,
    payments: [{ method: 'cash', amount: 350, cash_tendered: 400 }, { method: 'online', amount: 250, qr_request_id: qr.id }],
  });
  assert.equal(Number(sale.grand_total), 600);
  const settled = await getPosPaymentRequest(db, qr.id);
  assert.equal(settled.status, 'VERIFIED');
  assert.equal(settled.amount, 250);
});

test('POS: replacing or abandoning a QR cancels it; an expired QR cannot be used', async () => {
  const first = await createPosPaymentRequest(db, { amount: 300, actorId: admin.id });
  const second = await createPosPaymentRequest(db, { amount: 310, replaces: first.id, actorId: admin.id });
  assert.equal((await getPosPaymentRequest(db, first.id)).status, 'CANCELLED');
  await db.run('UPDATE retail_pos_payment_requests SET expires_at = ? WHERE id = ?', [new Date(Date.now() - 1000).toISOString(), second.id]);
  assert.equal((await getPosPaymentRequest(db, second.id)).status, 'EXPIRED');
  const lines = [{ variant_id: item.variantId, quantity: 1 }];
  await assert.rejects(checkoutNewSale(db, { lines, cashierId: admin.id }, { lines, cashierId: admin.id, payments: [{ method: 'online', amount: 300, qr_request_id: first.id }], idempotencyKey: `cx-${Date.now()}` }));
});

/* --------------------------------------- automatic provider (MOCKED) */

async function enableMock({ fallback = true } = {}) {
  await saveIntegration(db, 'mock_pay', { environment: 'sandbox', settings: { merchant_id: 'MOCK-M1' }, secrets: { callback_secret: SECRET } }, admin, { allowTestOnly: true });
  await setIntegrationState(db, 'mock_pay', { pos_enabled: true, online_enabled: true }, admin, { allowTestOnly: true });
  await assert.rejects(setIntegrationState(db, 'mock_pay', { enabled: true }, admin, { allowTestOnly: true }), /Test Connection/, 'must pass a test first');
  assert.equal((await testIntegration(db, 'mock_pay', admin)).ok, true);
  await setIntegrationState(db, 'mock_pay', { enabled: true }, admin, { allowTestOnly: true });
  await savePaymentRouting(db, { pos: ['dynamic_qr', 'fonepay', 'nepalpay'], online: ['dynamic_qr', 'fonepay', 'nepalpay'], fallback_to_dynamic_qr: fallback }, admin);
  await db.run(`UPDATE integration_providers SET online_priority = 1, pos_priority = 1 WHERE provider = 'mock_pay'`);
}

test('MOCK provider: automatic verification, signed callbacks, duplicates and mismatches', async () => {
  await enableMock();
  assert.equal((await selectPaymentProvider(db, 'online')).provider, 'mock_pay');
  const order = await onlineOrder({ quantity: 2 });
  const view = await customerPaymentView(db, order);
  assert.equal(view.provider, 'mock_pay');
  assert.equal(view.verification, 'automatic');
  assert.equal(view.can_submit, false, 'no manual proof for automatic payments');
  const [request] = await requestsFor(order.id);
  assert.equal(request.provider, 'mock_pay');
  assert.ok(request.config_version > 0);

  const before = await inNotes();
  // Forged signature: rejected and logged, nothing credited.
  const forged = mock.callback('wrong-secret', { ref: request.provider_request_ref, txn: 'TXN-1', amount: 600, merchant: 'MOCK-M1' });
  await assert.rejects(handleProviderCallback(db, 'mock_pay', forged), (e) => e.status === 401);
  // Wrong merchant and wrong amount: not verified.
  assert.equal((await handleProviderCallback(db, 'mock_pay', mock.callback(SECRET, { ref: request.provider_request_ref, txn: 'TXN-M', amount: 600, merchant: 'OTHER' }))).outcome, 'MERCHANT_MISMATCH');
  assert.equal((await handleProviderCallback(db, 'mock_pay', mock.callback(SECRET, { ref: request.provider_request_ref, txn: 'TXN-A', amount: 599, merchant: 'MOCK-M1' }))).outcome, 'AMOUNT_MISMATCH');
  assert.equal((await requestsFor(order.id))[0].status, 'AWAITING_PAYMENT');
  assert.equal(await inNotes(), before);

  // Correct payment: verified once, announced once ("credited through Mock Pay").
  const good = mock.callback(SECRET, { ref: request.provider_request_ref, txn: 'TXN-OK', amount: 600, merchant: 'MOCK-M1' });
  assert.equal((await handleProviderCallback(db, 'mock_pay', good)).outcome, 'MATCHED');
  assert.equal((await handleProviderCallback(db, 'mock_pay', good)).outcome, 'DUPLICATE_CALLBACK');
  assert.equal(await inNotes(), before + 1);
  const note = await db.get(`SELECT phrase, payment_method FROM transaction_notifications WHERE event_key = ?`, [`online_payment:${request.id}`]);
  assert.deepEqual({ ...note }, { phrase: 'provider_paid', payment_method: 'mock_pay' });
  const verified = (await requestsFor(order.id))[0];
  assert.equal(verified.status, 'VERIFIED');
  assert.equal(verified.verification_method, 'automatic');
  assert.equal(await count(`SELECT COUNT(*) AS n FROM journal_entries WHERE source_type = 'retail_sale' AND source_id IN (SELECT retail_sale_id FROM retail_online_orders WHERE id = ?)`, [order.id]), 0, 'no journal until fulfilment');

  // A second, different payment for the same order is flagged, not credited.
  assert.equal((await handleProviderCallback(db, 'mock_pay', mock.callback(SECRET, { ref: request.provider_request_ref, txn: 'TXN-TWICE', amount: 600, merchant: 'MOCK-M1' }))).outcome, 'DUPLICATE_PAYMENT');
  assert.equal(await inNotes(), before + 1);

  // Fulfilment: one sale, the provider reference, no second announcement.
  const sale = await fulfillOrder(db, order.id, { cashierId: admin.id });
  const payment = await db.get('SELECT method, reference FROM retail_sale_payments WHERE retail_sale_id = ?', [sale.id]);
  assert.deepEqual({ ...payment }, { method: 'online', reference: 'TXN-OK' });
  assert.equal(await inNotes(), before + 1);

  // Workspace shows it, with mismatches flagged for reconciliation and secrets redacted.
  const list = await listPaymentTransactions(db, { channel: 'online', provider: 'mock_pay' });
  const row = list.transactions.find((t) => t.id === request.id);
  assert.equal(row.status, 'VERIFIED');
  assert.equal(row.reconciliation, 'Reconciliation required');
  assert.ok(list.unmatched.some((u) => u.outcome === 'INVALID_AUTHENTICATION'));
  const detail = await getPaymentTransaction(db, 'online', request.id);
  assert.ok(detail.events.length >= 4);
});

test('MOCK provider: status checks, reconciliation before replacing a QR, and outages', async () => {
  const order = await onlineOrder({ fulfillment: 'DELIVERY' });
  await setOnlineOrderDeliveryFee(db, order.id, { fee: 50 });
  const first = (await syncPaymentRequest(db, order.id));
  assert.equal(first.provider, 'mock_pay');
  // Customer paid the first QR; then the fee changes. The paid QR is reconciled, not replaced.
  mock.pay(first.provider_request_ref, 'TXN-RECON');
  await db.run(`UPDATE retail_online_payment_requests SET last_checked_at = ? WHERE id = ?`, [new Date().toISOString(), first.id]);
  await setOnlineOrderDeliveryFee(db, order.id, { fee: 80 }).catch(() => {});
  const after = await syncPaymentRequest(db, order.id);
  assert.equal(after.id, first.id, 'the paid QR is kept, not replaced');
  assert.equal(after.unpayable_reason, 'reconcile_pending');
  assert.notEqual(after.status, 'VERIFIED', 'paid the old total: not verified against the new total');
  const rows = await requestsFor(order.id);
  assert.equal(rows.length, 1, 'no second QR, so the customer is not asked to pay twice');
  assert.equal(rows[0].provider_txn_id, 'TXN-RECON');
  const shown = await customerPaymentView(db, await db.get('SELECT * FROM retail_online_orders WHERE id = ?', [order.id]));
  assert.equal(shown.qr_image, null);
  assert.match(shown.message, /Do not pay again/);
  const flagged = (await listPaymentTransactions(db, { q: order.order_number })).transactions[0];
  assert.equal(flagged.status, 'RECONCILIATION_REQUIRED');

  // Retry verification from the workspace.
  const order2 = await onlineOrder();
  const req2 = await syncPaymentRequest(db, order2.id);
  assert.equal((await checkAndApply(db, 'online', req2.id)).outcome, 'PENDING');
  mock.pay(req2.provider_request_ref, 'TXN-POLL');
  assert.equal((await checkAndApply(db, 'online', req2.id)).outcome, 'MATCHED');
  assert.equal((await checkAndApply(db, 'online', req2.id)).outcome, 'DUPLICATE_CALLBACK');
  mock.setFailStatus(true);
  const order3 = await onlineOrder();
  const req3 = await syncPaymentRequest(db, order3.id);
  await assert.rejects(checkAndApply(db, 'online', req3.id), (e) => e.status === 503, 'outage: stays pending, never assumed paid');
  assert.equal((await requestsFor(order3.id))[0].status, 'AWAITING_PAYMENT');
  mock.setFailStatus(false);

  // Provider down when issuing: fallback to Dynamic QR (allowed), or no QR at all (not allowed).
  mock.setFailCreate(true);
  try {
    const order4 = await onlineOrder();
    const fallback = await syncPaymentRequest(db, order4.id);
    assert.equal(fallback.provider, 'dynamic_qr');
    assert.equal(fallback.verification_method, 'manual');
    await savePaymentRouting(db, { pos: ['dynamic_qr', 'fonepay', 'nepalpay'], online: ['dynamic_qr', 'fonepay', 'nepalpay'], fallback_to_dynamic_qr: false }, admin);
    await db.run(`UPDATE integration_providers SET online_priority = 1, pos_priority = 1 WHERE provider = 'mock_pay'`);
    const order5 = await onlineOrder();
    const none = await syncPaymentRequest(db, order5.id);
    assert.equal(none.unpayable_reason, 'provider_unavailable');
    assert.match((await customerPaymentView(db, order5)).message, /Do not pay/);
    await assert.rejects(createPosPaymentRequest(db, { amount: 50, actorId: admin.id }), (e) => e.status === 503);
  } finally {
    mock.setFailCreate(false);
  }
});

test('MOCK provider: an expired online attempt is checked before any replacement', async () => {
  const order = await onlineOrder();
  const request = await syncPaymentRequest(db, order.id);
  assert.equal(request.provider, 'mock_pay');
  const past = new Date(Date.now() - 60000).toISOString();
  await db.run('UPDATE retail_online_orders SET reservation_expires_at = ? WHERE id = ?', [past, order.id]);
  await db.run('UPDATE retail_online_payment_requests SET expires_at = ? WHERE id = ?', [past, request.id]);
  const blocked = await syncPaymentRequest(db, order.id, { renew: true });
  assert.equal(blocked.unpayable_reason, 'reconcile_pending');
  assert.equal((await requestsFor(order.id)).length, 1);
  mock.pay(request.provider_request_ref, 'TXN-EXPIRED-PROVIDER');
  const verified = await syncPaymentRequest(db, order.id, { renew: true });
  assert.equal(verified.status, 'VERIFIED');
  assert.equal(verified.id, request.id);
  assert.equal((await requestsFor(order.id)).length, 1);
});

test('MOCK provider at the POS: the sale waits for the provider confirmation', async () => {
  const qr = await createPosPaymentRequest(db, { amount: 300, actorId: admin.id });
  assert.equal(qr.provider, 'mock_pay');
  const lines = [{ variant_id: item.variantId, quantity: 1 }];
  const pay = (key) => checkoutNewSale(db, { lines, cashierId: admin.id }, { lines, cashierId: admin.id, payments: [{ method: 'online', amount: 300, qr_request_id: qr.id }], idempotencyKey: key });
  await assert.rejects(pay(`mk-pos-${Date.now()}`), /not confirmed/);
  mock.pay(qr.reference, 'TXN-POS-MOCK');
  assert.equal((await checkAndApply(db, 'pos', qr.id)).outcome, 'MATCHED');
  const sale = await pay(`mk-pos-ok-${Date.now()}`);
  const payment = await db.get('SELECT reference FROM retail_sale_payments WHERE retail_sale_id = ?', [sale.id]);
  assert.equal(payment.reference, 'TXN-POS-MOCK');
  assert.equal((await getPosPaymentRequest(db, qr.id)).retail_sale_id, sale.id);
});

test('MOCK provider at the POS: a QR that may be paid is never replaced or cancelled', async () => {
  const paid = await createPosPaymentRequest(db, { amount: 300, actorId: admin.id });
  mock.pay(paid.reference, 'TXN-BEFORE-CHANGE');
  // The bill changed after the customer paid: the provider is asked first, and the change is refused.
  await assert.rejects(createPosPaymentRequest(db, { amount: 310, replaces: paid.id, actorId: admin.id }), (e) => e.status === 409 && e.code === 'qr_already_paid');
  assert.equal((await getPosPaymentRequest(db, paid.id)).status, 'VERIFIED');
  await assert.rejects(cancelPosPaymentRequest(db, paid.id, { actorId: admin.id }), (e) => e.code === 'qr_already_paid');
  // Provider unreachable: the QR stays open rather than being dropped.
  const open = await createPosPaymentRequest(db, { amount: 120, actorId: admin.id });
  mock.setFailStatus(true);
  try {
    await assert.rejects(cancelPosPaymentRequest(db, open.id, { actorId: admin.id }), (e) => e.code === 'qr_check_pending');
    assert.equal((await getPosPaymentRequest(db, open.id)).status, 'AWAITING_PAYMENT');
  } finally {
    mock.setFailStatus(false);
  }
  assert.equal((await cancelPosPaymentRequest(db, open.id, { actorId: admin.id })).status, 'CANCELLED');
});

test('manual verification by staff still works for any provider, with cross-channel reference checks', async () => {
  await setIntegrationState(db, 'mock_pay', { enabled: false }, admin, { allowTestOnly: true });
  assert.equal((await selectPaymentProvider(db, 'online')).provider, 'dynamic_qr');
  const order = await onlineOrder();
  const request = await syncPaymentRequest(db, order.id);
  assert.equal(request.provider, 'dynamic_qr');
  await assert.rejects(verifyPayment(db, order.id, { requestId: request.id, reference: 'TXN-POS-MOCK', actorId: admin.id }), /already verified/);
  const ok = await verifyPayment(db, order.id, { requestId: request.id, reference: 'MANUAL-123', actorId: admin.id });
  assert.equal(ok.verification_method, 'manual');
});

test('redaction removes credentials and masks phone numbers', () => {
  const out = redact({ password: 'x', nested: { secretKey: 'y', token: 'z', amount: 5 }, payerMobile: '9812345678', note: 'call 9812345678' });
  assert.equal(out.password, '[redacted]');
  assert.equal(out.nested.secretKey, '[redacted]');
  assert.equal(out.nested.amount, 5);
  assert.equal(out.note, 'call 981****678');
});
