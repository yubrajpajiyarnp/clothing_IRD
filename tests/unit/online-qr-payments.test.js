import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import { ensureProductVariantsSchema, ensureStandardVariant } from '../../lib/product-variants.js';
import { openBusinessDay } from '../../lib/business-days.js';
import { getNepaliDateString } from '../../lib/time-utils.js';
import { ensureAccountingSchema } from '../../lib/accounting.js';
import { ensureRetailSalesSchema } from '../../lib/retail-sales.js';
import { ensureRetailInventorySchema, receiveStock, getDefaultLocation } from '../../lib/retail-inventory.js';
import { ensureRetailReturnsSchema } from '../../lib/retail-returns.js';
import { ensureRetailPurchasingSchema } from '../../lib/retail-purchasing.js';
import { ensureRetailCommerceSchema } from '../../lib/retail-commerce-schema.js';
import { cancelOnlineOrder, confirmOrder, createOnlineOrder, fulfillOrder, listOnlineOrders, setOnlineOrderDeliveryFee } from '../../lib/retail-online-orders.js';
import { getAvailableToSell } from '../../lib/retail-reservations.js';
import { cancelPublicOrder, publicOrder, trackPublicOrder } from '../../lib/retail-public-orders.js';
import { emvCrc, emvField } from '../../lib/payment-qr.js';
import {
  customerPaymentView, onlineQrAvailable, payableState, qrPaymentConfig, rejectPayment, resetOnlineQrDefaultForTests, submitPaymentProof,
  syncPaymentRequest, verifyPayment,
} from '../../lib/retail-online-qr-payments.js';
import { setIntegrationState } from '../../lib/integrations/service.js';

process.env.UPLOADS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'qr-proofs-'));
const file = path.join(os.tmpdir(), `online-qr-${process.pid}-${Date.now()}.db`);
let db = new PosDatabase(file);
const staff = { id: 1 };
const owner = 'a'.repeat(64);
let day;
let location;
let item;
let seq = 0;

const tlv = (tag, value) => `${tag}${String(value.length).padStart(2, '0')}${value}`;
const withCrc = (body) => `${body}6304${emvCrc(`${body}6304`)}`;
const MERCHANT_QR = withCrc([
  tlv('00', '01'), tlv('01', '11'), tlv('26', tlv('00', 'fonepay.com') + tlv('01', '2222000012345')),
  tlv('52', '5999'), tlv('53', '524'), tlv('58', 'NP'), tlv('59', 'Shahana Store'), tlv('60', 'Surkhet'),
].join(''));

test.after(async () => {
  try { await db.close(); } catch {}
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${file}${suffix}`); } catch {}
  fs.rmSync(process.env.UPLOADS_DIR, { recursive: true, force: true });
});

const setSetting = (key, value) => db.run(
  'INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value', [key, value]);
const count = async (sql, params = []) => Number((await db.get(sql, params)).n);
const journals = () => count('SELECT COUNT(*) AS n FROM journal_entries');
const inNotifications = () => count(`SELECT COUNT(*) AS n FROM transaction_notifications WHERE direction = 'in'`);
const requests = (orderId) => db.all('SELECT * FROM retail_online_payment_requests WHERE order_id = ? ORDER BY id', [orderId]);

async function product({ price = 500, stock = 50 } = {}) {
  const category = await db.get('SELECT id FROM product_categories ORDER BY id LIMIT 1');
  const id = (await db.run('INSERT INTO products (name,category_id,base_price,is_available) VALUES (?,?,?,1)', [`Lipstick ${++seq}`, category.id, price])).lastInsertRowid;
  const [variant] = await ensureStandardVariant(db, id, { price, stockUnit: 'pcs' });
  await receiveStock(db, { variantId: variant.id, locationId: location.id, quantity: stock, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'qr_fixture', referenceId: seq, businessDayId: day.id });
  return { variantId: variant.id, price };
}

async function order({ quantity = 1, method = 'online', fulfillment = 'PICKUP', deliveryCharge = 0, confirm = true, expiresAt } = {}) {
  const placed = await createOnlineOrder(db, {
    source: 'WEBSITE', lines: [{ variant_id: item.variantId, quantity }], paymentMethod: method, fulfillmentType: fulfillment, deliveryCharge,
    customerName: 'QR Customer', customerPhone: '9800000002', shippingAddress: fulfillment === 'DELIVERY' ? 'Birendranagar ward 6' : null,
    ownerHash: owner, idempotencyKey: `qr-test-${++seq}`, expiresAt,
  });
  return confirm ? confirmOrder(db, placed.id) : placed;
}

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
  await db.run('UPDATE retail_online_settings SET manual_payment_enabled = 1, delivery_fee = 0, delivery_fee_min = 0, delivery_fee_max = 0 WHERE id = 1');
  await setSetting('bank_qr_image', 'data:image/png;base64,iVBORw0KGgo=');
  await setSetting('payment_qr_payload', MERCHANT_QR);
  item = await product();
});

test('QR channels: Dynamic QR is on for POS and online checkout by default; an admin choice stands', async () => {
  // Databases seeded before 2026-12-07 hold 'false': adopted once as the built-in default, and audited.
  await setSetting('payment_qr_online_enabled', 'false');
  resetOnlineQrDefaultForTests(db);
  assert.equal(await onlineQrAvailable(db), true);
  let config = await qrPaymentConfig(db);
  assert.equal(config.posEnabled, true);
  assert.equal(config.onlineEnabled, true);
  assert.equal(config.merchantName, 'Shahana Store');
  assert.equal(await count(`SELECT COUNT(*) AS n FROM integration_config_history WHERE provider = 'dynamic_qr' AND summary LIKE '%built-in default%'`), 1);

  // QR does not depend on the separate "manual bank transfer" switch.
  await db.run('UPDATE retail_online_settings SET manual_payment_enabled = 0 WHERE id = 1');
  assert.equal(await onlineQrAvailable(db), true, 'manual transfer off keeps QR');
  await db.run('UPDATE retail_online_settings SET manual_payment_enabled = 1 WHERE id = 1');

  // An administrator turning online QR off in Integration (audited) is respected, also after a restart.
  await setIntegrationState(db, 'dynamic_qr', { online_enabled: false }, staff);
  resetOnlineQrDefaultForTests(db);
  assert.equal(await onlineQrAvailable(db), false);
  const placed = await order();
  assert.equal(await customerPaymentView(db, placed), null, 'no QR on the storefront while the online switch is off');

  // The channels switch independently.
  await setIntegrationState(db, 'dynamic_qr', { online_enabled: true, pos_enabled: false }, staff);
  config = await qrPaymentConfig(db);
  assert.equal(config.onlineEnabled, true);
  assert.equal(config.posEnabled, false);
  assert.equal(await onlineQrAvailable(db), true);
  await setIntegrationState(db, 'dynamic_qr', { pos_enabled: true }, staff);
});

test('the QR carries the exact server total with a valid CRC and the order reference is shown', async () => {
  const placed = await order({ quantity: 3 });
  const view = await customerPaymentView(db, placed);
  assert.equal(view.status, 'AWAITING_PAYMENT');
  assert.equal(view.amount, Number(placed.total));
  assert.equal(view.order_reference, placed.order_number);
  assert.equal(view.merchant_name, 'Shahana Store');
  assert.equal(view.amount_in_qr, true);
  assert.match(view.qr_image, /^data:image\/png;base64,/);
  const [request] = await requests(placed.id);
  assert.equal(emvField(request.qr_payload, '54'), Number(placed.total).toFixed(2));
  assert.equal(emvField(request.qr_payload, '01'), '12', 'marked dynamic');
  assert.equal(emvCrc(request.qr_payload.slice(0, -4)), request.qr_payload.slice(-4));
  // Re-reading does not create a new request.
  await customerPaymentView(db, placed);
  assert.equal((await requests(placed.id)).length, 1);
});

test('no payment is requested before stock is confirmed, after the hold expires, or for cash orders', async () => {
  const pending = await order({ confirm: false });
  assert.equal((await payableState(db, pending)).reason, 'awaiting_stock_confirmation');
  const view = await customerPaymentView(db, pending);
  assert.equal(view.qr_image, null);
  assert.equal(view.can_submit, false);
  assert.match(view.message, /do not pay yet/i);
  await assert.rejects(submitPaymentProof(db, pending.id, { reference: 'FP123456' }), /stock confirmation/);

  const cash = await order({ method: 'cash' });
  assert.equal((await payableState(db, cash)).reason, 'not_qr');

  const placed = await order();
  await syncPaymentRequest(db, placed.id);
  const past = new Date(Date.now() - 60000).toISOString();
  await db.run('UPDATE retail_online_orders SET reservation_expires_at = ? WHERE id = ?', [past, placed.id]);
  const expired = await db.get('SELECT * FROM retail_online_orders WHERE id = ?', [placed.id]);
  const after = await customerPaymentView(db, expired);
  assert.equal(after.status, 'EXPIRED');
  assert.equal(after.qr_image, null);
  const late = await submitPaymentProof(db, placed.id, { reference: 'FP123457' });
  assert.equal(late.status, 'AWAITING_VERIFICATION');
  assert.equal(late.expires_at, null, 'reporting an earlier payment never revives expired stock');
  assert.notEqual((await publicOrder(db, placed.id, { ownerHash: owner })).payment_status, 'PAID');
});

test('an unpaid website order survives expired holds, multiple days and reopening the database', async () => {
  const placed = await order();
  const request = await syncPaymentRequest(db, placed.id);
  const reserved = await getAvailableToSell(db, item.variantId, location.id);
  for (const hours of [2, 24, 96]) {
    const created = new Date(Date.now() - hours * 3600000).toISOString();
    const expiry = new Date(Date.parse(created) + 120 * 60000 - 1000).toISOString();
    await db.run('UPDATE retail_online_orders SET created_at = ?, reservation_expires_at = ? WHERE id = ?', [created, expiry, placed.id]);
    await db.run("UPDATE inventory_reservations SET expires_at = ? WHERE source_type = 'retail_online_order' AND source_id = ?", [expiry, placed.id]);
    if (hours === 96) {
      await db.close();
      db = new PosDatabase(file);
    }
    const view = await publicOrder(db, placed.id, { ownerHash: owner });
    assert.equal(view.status, 'CONFIRMED');
    assert.equal(view.payment_status, 'PENDING');
    assert.equal(view.can_cancel, true);
    assert.equal(view.payment.status, 'EXPIRED');
    assert.equal(view.payment.can_renew, true);
    assert.equal(view.payment.qr_image, null);
    assert.equal(await getAvailableToSell(db, item.variantId, location.id), reserved + 1);
    assert.ok((await listOnlineOrders(db, { status: 'CONFIRMED' })).some(row => row.id === placed.id));
  }
  const tracked = await trackPublicOrder(db, { order_number: placed.order_number, phone: '9800000002' });
  assert.equal(tracked.payment.can_renew, true);
  const before = await journals();
  const renewed = await syncPaymentRequest(db, placed.id, { renew: true });
  assert.notEqual(renewed.id, request.id);
  assert.equal(renewed.status, 'AWAITING_PAYMENT');
  assert.equal((await syncPaymentRequest(db, placed.id, { renew: true })).id, renewed.id);
  assert.equal(await getAvailableToSell(db, item.variantId, location.id), reserved);
  assert.equal(await journals(), before);

  const submitted = await submitPaymentProof(db, placed.id, { reference: 'LATE-QR-1234' });
  await verifyPayment(db, placed.id, { requestId: submitted.id, reference: 'LATE-QR-1234' });
  assert.equal(await journals(), before);
  const sale = await fulfillOrder(db, placed.id, { cashierId: staff.id });
  assert.equal((await fulfillOrder(db, placed.id, { cashierId: staff.id })).id, sale.id);
  assert.equal(await getAvailableToSell(db, item.variantId, location.id), reserved);
});

test('expired QR alone is replaceable and unavailable stock leaves the order pending and cancellable', async () => {
  const placed = await order();
  const first = await syncPaymentRequest(db, placed.id);
  const past = new Date(Date.now() - 60000).toISOString();
  await db.run('UPDATE retail_online_payment_requests SET expires_at = ? WHERE id = ?', [past, first.id]);
  assert.equal((await customerPaymentView(db, placed)).status, 'EXPIRED');
  const renewed = await syncPaymentRequest(db, placed.id, { renew: true });
  assert.notEqual(renewed.id, first.id);
  await db.run('UPDATE retail_online_orders SET reservation_expires_at = ? WHERE id = ?', [past, placed.id]);
  await db.run("UPDATE inventory_reservations SET expires_at = ? WHERE source_type = 'retail_online_order' AND source_id = ?", [past, placed.id]);
  const available = await getAvailableToSell(db, item.variantId, location.id);
  const competing = await order({ quantity: available });
  await assert.rejects(syncPaymentRequest(db, placed.id, { renew: true }), { code: 'insufficient_stock' });
  assert.equal((await publicOrder(db, placed.id, { ownerHash: owner })).status, 'CONFIRMED');
  assert.equal((await cancelOnlineOrder(db, placed.id, { cancelledBy: staff.id })).status, 'CANCELLED');
  await cancelOnlineOrder(db, competing.id, { cancelledBy: staff.id });
  const customerOrder = await order();
  await db.run('UPDATE retail_online_orders SET reservation_expires_at = ? WHERE id = ?', [past, customerOrder.id]);
  assert.equal((await cancelPublicOrder(db, customerOrder.id, { ownerHash: owner })).status, 'CANCELLED');
});

test('a delivery fee set by staff replaces the QR with the new total', async () => {
  await db.run('UPDATE retail_online_settings SET delivery_fee_min = 100, delivery_fee_max = 250 WHERE id = 1');
  try {
    const placed = await order({ fulfillment: 'DELIVERY' });
    assert.equal((await payableState(db, placed)).reason, 'awaiting_delivery_fee');
    assert.equal((await customerPaymentView(db, placed)).qr_image, null);

    const priced = await setOnlineOrderDeliveryFee(db, placed.id, { fee: 150, actorId: staff.id });
    assert.equal(Number(priced.total), Number(placed.total) + 150);
    const first = await customerPaymentView(db, priced);
    assert.equal(first.amount, Number(priced.total));

    const repriced = await setOnlineOrderDeliveryFee(db, placed.id, { fee: 200, actorId: staff.id });
    const second = await customerPaymentView(db, repriced);
    assert.equal(second.amount, Number(repriced.total));
    const all = await requests(placed.id);
    assert.deepEqual(all.map((r) => r.status), ['SUPERSEDED', 'AWAITING_PAYMENT']);
    assert.equal(emvField(all[1].qr_payload, '54'), Number(repriced.total).toFixed(2));
  } finally {
    await db.run('UPDATE retail_online_settings SET delivery_fee_min = 0, delivery_fee_max = 0 WHERE id = 1');
  }
});

test('submitting proof queues it for staff, holds the stock and marks nothing paid', async () => {
  const placed = await order();
  await syncPaymentRequest(db, placed.id);
  const journalsBefore = await journals();
  const inBefore = await inNotifications();
  const submitted = await submitPaymentProof(db, placed.id, { reference: 'FP-2026-0001' });
  assert.equal(submitted.status, 'AWAITING_VERIFICATION');
  const row = await db.get('SELECT * FROM retail_online_orders WHERE id = ?', [placed.id]);
  assert.notEqual(row.payment_status, 'PAID');
  assert.equal(row.retail_sale_id, null);
  assert.ok(Date.parse(row.reservation_expires_at) > Date.now() + 23 * 3600000, 'hold extended for verification');
  const reservation = await db.get(`SELECT expires_at FROM inventory_reservations WHERE source_type = 'retail_online_order' AND source_id = ? AND status = 'ACTIVE'`, [placed.id]);
  assert.equal(reservation.expires_at, row.reservation_expires_at);
  assert.equal(await journals(), journalsBefore);
  assert.equal(await inNotifications(), inBefore, 'a screenshot is not money received');
  assert.equal(await count(`SELECT COUNT(*) AS n FROM transaction_notifications WHERE event_key = ?`, [`online_payment_submitted:${submitted.id}`]), 1);

  await assert.rejects(submitPaymentProof(db, placed.id, { reference: 'FP-2026-0001' }), (e) => e.status === 409);
  await assert.rejects(fulfillOrder(db, placed.id, { cashierId: staff.id, paymentMethod: 'cash', paymentVerified: true }), /Verify or reject/);
  await assert.rejects(cancelPublicOrder(db, placed.id, { ownerHash: owner }), (e) => e.status === 409);
  await assert.rejects(setOnlineOrderDeliveryFee(db, placed.id, { fee: 50 }), /collection in store|already sent/);
});

test('verification is idempotent, announces once, posts no journal; fulfilment posts exactly one sale', async () => {
  const placed = await order({ quantity: 2 });
  await syncPaymentRequest(db, placed.id);
  const submitted = await submitPaymentProof(db, placed.id, { reference: 'FP-2026-0002' });
  const journalsBefore = await journals();
  const inBefore = await inNotifications();

  const verified = await verifyPayment(db, placed.id, { requestId: submitted.id, reference: 'BANK-778899', actorId: staff.id });
  assert.equal(verified.status, 'VERIFIED');
  const again = await verifyPayment(db, placed.id, { requestId: submitted.id, reference: 'BANK-778899', actorId: staff.id });
  assert.equal(again.id, verified.id);
  assert.equal(await journals(), journalsBefore, 'verification alone has no ledger effect');
  assert.equal(await inNotifications(), inBefore + 1, 'one credit announcement');
  assert.equal((await customerPaymentView(db, await db.get('SELECT * FROM retail_online_orders WHERE id = ?', [placed.id]))).status, 'VERIFIED');

  await assert.rejects(fulfillOrder(db, placed.id, { cashierId: staff.id, paymentMethod: 'cash', paymentVerified: true }), /already paid by QR/);
  await assert.rejects(cancelPublicOrder(db, placed.id, { ownerHash: owner }), (e) => e.status === 409);

  const sale = await fulfillOrder(db, placed.id, { cashierId: staff.id });
  assert.equal(Number(sale.grand_total), Number(placed.total));
  const payments = await db.all('SELECT * FROM retail_sale_payments WHERE retail_sale_id = ?', [sale.id]);
  assert.equal(payments.length, 1);
  assert.equal(payments[0].method, 'online');
  assert.equal(payments[0].reference, 'BANK-778899');
  assert.equal(await count('SELECT COUNT(*) AS n FROM retail_sales WHERE id = ?', [sale.id]), 1);
  assert.equal(await inNotifications(), inBefore + 1, 'fulfilment does not announce the same money again');
  const replay = await fulfillOrder(db, placed.id, { cashierId: staff.id });
  assert.equal(replay.id, sale.id, 'fulfilment retry returns the original sale');
  const row = await db.get('SELECT payment_status, payment_reference FROM retail_online_orders WHERE id = ?', [placed.id]);
  assert.equal(row.payment_status, 'PAID');
  assert.equal(row.payment_reference, 'BANK-778899');
});

test('one bank reference cannot verify two orders', async () => {
  const a = await order();
  const b = await order();
  const ra = await syncPaymentRequest(db, a.id);
  const rb = await syncPaymentRequest(db, b.id);
  await verifyPayment(db, a.id, { requestId: ra.id, reference: 'DUP-REF-1', actorId: staff.id });
  await assert.rejects(verifyPayment(db, b.id, { requestId: rb.id, reference: 'dup-ref-1', actorId: staff.id }), /already verified/);
});

test('a rejected payment can be resubmitted; only the latest request is open', async () => {
  const placed = await order();
  await syncPaymentRequest(db, placed.id);
  const first = await submitPaymentProof(db, placed.id, { reference: 'WRONG-0001' });
  await assert.rejects(rejectPayment(db, placed.id, { requestId: first.id, reason: 'no' }), /5–300/);
  await rejectPayment(db, placed.id, { requestId: first.id, reason: 'No matching credit in the bank statement.', actorId: staff.id });
  await assert.rejects(verifyPayment(db, placed.id, { requestId: first.id, reference: 'WRONG-0001', actorId: staff.id }), /rejected/);
  const view = await customerPaymentView(db, await db.get('SELECT * FROM retail_online_orders WHERE id = ?', [placed.id]));
  assert.equal(view.status, 'REJECTED');
  assert.equal(view.can_submit, true);
  assert.ok(view.qr_image);
  const second = await submitPaymentProof(db, placed.id, { reference: 'RIGHT-0002' });
  assert.notEqual(second.id, first.id);
  assert.equal(second.status, 'AWAITING_VERIFICATION');
  assert.deepEqual((await requests(placed.id)).map((r) => r.status), ['REJECTED', 'AWAITING_VERIFICATION']);
});

test('the customer cannot set the amount: a stale request for an old total is refused', async () => {
  const placed = await order();
  const request = await syncPaymentRequest(db, placed.id);
  // Simulate the total changing under an issued QR without going through the services.
  await db.run('UPDATE retail_online_orders SET total = total + 10 WHERE id = ?', [placed.id]);
  await assert.rejects(verifyPayment(db, placed.id, { requestId: request.id, reference: 'STALE-0001', actorId: staff.id }), /total changed/);
  // The next read issues a fresh QR for the new total.
  const fresh = await syncPaymentRequest(db, placed.id);
  assert.notEqual(fresh.id, request.id);
  assert.equal(Number(fresh.amount), Number(placed.total) + 10);
});

test('proof needs a reference or a file, and references are validated', async () => {
  const placed = await order();
  await assert.rejects(submitPaymentProof(db, placed.id, {}), /transaction ID or a screenshot/);
  await assert.rejects(submitPaymentProof(db, placed.id, { reference: "x'; DROP" }), /transaction ID/);
});

test('hybrid mode: payment decisions are captured to the sync outbox, linked to the order', async () => {
  const { resetSyncCaches } = await import('../../lib/sync/store.js');
  const placed = await order();
  const request = await syncPaymentRequest(db, placed.id);
  process.env.SYNC_NODE_ROLE = 'cloud';
  resetSyncCaches();
  try {
    await submitPaymentProof(db, placed.id, { reference: 'SYNC-0001' });
    await verifyPayment(db, placed.id, { requestId: request.id, reference: 'SYNC-BANK-1', actorId: staff.id });
    const rows = await db.all(`SELECT * FROM sync_outbox WHERE event_type = 'online_payment.changed' ORDER BY origin_seq`);
    assert.equal(rows.length, 2);
    assert.deepEqual(rows.map((r) => r.idempotency_key.split(':').pop()), ['submitted', 'verified']);
    const payload = JSON.parse(rows[1].payload);
    assert.ok(payload.refs?.order_id, 'the payment request references the order by global id');
    assert.equal(JSON.stringify(payload).includes('SYNC-BANK-1'), true);
  } finally {
    process.env.SYNC_NODE_ROLE = 'standalone';
    resetSyncCaches();
  }
});
