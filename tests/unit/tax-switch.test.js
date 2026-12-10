/**
 * Settings › System Switch: requests never change billing; only signed,
 * installation-bound Aayatra decisions change regulatory states; activation
 * stays refused while the fiscal engine is not built; PAN billing is unchanged
 * unless verified VAT registration is in force (legal safeguard).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { generateKeyPairSync, createHash, randomBytes, sign } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `tax-switch-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
delete process.env.SYNC_NODE_ROLE;
process.env.INTEGRATION_ENCRYPTION_KEY = randomBytes(32).toString('hex');
const aayatra = generateKeyPairSync('ed25519');
const der = aayatra.publicKey.export({ type: 'spki', format: 'der' });
process.env.AAYATRA_DECISION_PUBLIC_KEYS = der.toString('base64');
const keyId = createHash('sha256').update(der).digest('hex').slice(0, 16);
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const { ensureAccountingSchema } = await import('../../lib/accounting.js');
const { ensureProductVariantsSchema, ensureStandardVariant } = await import('../../lib/product-variants.js');
const { ensureRetailInventorySchema, receiveStock, getDefaultLocation } = await import('../../lib/retail-inventory.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { openBusinessDay } = await import('../../lib/business-days.js');
const { getNepaliDateString } = await import('../../lib/time-utils.js');
const { canonicalJson } = await import('../../lib/sync/envelope.js');
const ts = await import('../../lib/tax-switch.js');
const checkoutRoute = await import('../../app/api/admin/retail-sales/[id]/checkout/route.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

const s = {};
const statements = Object.fromEntries(ts.ACK_STATEMENTS.map(([k]) => [k, true]));
const details = { business_name: 'Test Shop', pan_number: '123456789', address: 'Surkhet', ird_office: 'IRO Surkhet', representative_name: 'Owner', contact_phone: '9800000000' };
function signed(type, data = {}, over = {}) {
  const payload = { v: 1, type, installation_id: s.install, legal_entity_id: s.entity, application_reference: s.ref, issued_by: 'Aayatra QA', data,
    nonce: randomBytes(16).toString('hex'), issued_at: new Date().toISOString(), expires_at: new Date(Date.now() + 3600_000).toISOString(), ...over };
  return { payload, signature: sign(null, Buffer.from(canonicalJson(payload)), aayatra.privateKey).toString('base64'), key_id: keyId };
}
const state = () => db.get('SELECT * FROM tax_compliance_state WHERE legal_entity_id = ?', [s.entity]);
async function sell(key) {
  const res = await checkoutRoute.POST(new Request('http://127.0.0.1/api/admin/retail-sales/new/checkout', { method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${s.token}` },
    body: JSON.stringify({ idempotency_key: key, lines: [{ variant_id: s.variant, quantity: 1 }], payments: [{ method: 'cash', amount: 500, cash_tendered: 500 }] }) }), { params: Promise.resolve({ id: 'new' }) });
  return { status: res.status, body: await res.json() };
}

test('setup: a PAN shop that can sell', async () => {
  for (const ensure of [ensureAccountingSchema, ensureProductVariantsSchema, ensureRetailInventorySchema, ensureRetailSalesSchema, ensureRetailCommerceSchema, ensureLocationSchema]) await ensure(db);
  s.admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  s.token = `test-${randomBytes(8).toString('hex')}`;
  await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [s.admin.id, s.token, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
  s.day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: s.admin.id, full_name: 'Admin', role: 'admin' });
  const cat = (await db.run("INSERT INTO product_categories (name, display_order) VALUES ('Switch Test', 1)")).lastInsertRowid;
  const pid = (await db.run('INSERT INTO products (name, category_id, base_price, is_available) VALUES (?, ?, 500, 1)', ['Switch Item', cat])).lastInsertRowid;
  s.variant = (await ensureStandardVariant(db, pid, { price: 500, stockUnit: 'pcs' }))[0].id;
  await receiveStock(db, { variantId: s.variant, locationId: (await getDefaultLocation(db)).id, quantity: 20, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 1, businessDayId: s.day.id });
  s.access = await scope.getLocationAccess(db, s.admin);
  s.entity = Number(s.access.tree.defaultEntityId);
  s.install = await ts.installationId(db);
  assert.equal((await sell('pan-before')).status, 200, 'PAN billing works before any request');
});

test('only a headquarters admin; the warning needs every statement and the exact phrase', async () => {
  const cashier = { id: 999, role: 'cashier' };
  await assert.rejects(ts.acknowledgeWarning(db, s.access, cashier, { statements, phrase: ts.CONFIRM_PHRASE }), { code: 'switch_forbidden' });
  await assert.rejects(ts.acknowledgeWarning(db, { ...s.access, orgWide: false }, s.admin, { statements, phrase: ts.CONFIRM_PHRASE }), { code: 'switch_forbidden' });
  await assert.rejects(ts.acknowledgeWarning(db, s.access, s.admin, { statements: { ...statements, irreversible: false }, phrase: ts.CONFIRM_PHRASE }), { code: 'acknowledgement_incomplete' });
  await assert.rejects(ts.acknowledgeWarning(db, s.access, s.admin, { statements, phrase: 'confirm vat switch' }), { code: 'phrase_mismatch' });
  await assert.rejects(ts.submitApplication(db, s.access, s.admin, details), { code: 'acknowledgement_required' });
});

test('request, acknowledgement, application and documents never change billing', async () => {
  const app = await ts.acknowledgeWarning(db, s.access, s.admin, { statements, phrase: ts.CONFIRM_PHRASE });
  s.ref = app.reference;
  await ts.submitApplication(db, s.access, s.admin, details);
  const pdf = Buffer.from('%PDF-1.4\n% test VAT certificate\n');
  const doc = await ts.uploadDocument(db, s.access, s.admin, { kind: 'vat_certificate', filename: 'vat.pdf', buffer: pdf });
  s.docHash = doc.sha256;
  const stored = await db.get('SELECT sealed FROM tax_switch_documents WHERE id = ?', [doc.id]);
  assert.ok(!stored.sealed.includes(pdf.toString('base64')), 'stored encrypted');
  assert.deepEqual((await ts.readDocument(db, s.access, s.admin, doc.id)).buffer, pdf);
  await assert.rejects(ts.uploadDocument(db, s.access, s.admin, { kind: 'other', filename: 'x.html', buffer: Buffer.from('<html>') }), /PDF, JPEG or PNG/);
  const st = await state();
  assert.deepEqual([st.billing_mode, st.tax_registration_status, st.ird_authorization_status], ['pan', 'non_vat', 'not_verified']);
  const ack = await db.get('SELECT * FROM tax_switch_acknowledgements WHERE application_id = ?', [app.id]);
  assert.equal(ack.warning_version, ts.WARNING_VERSION);
  assert.ok(JSON.parse(ack.legal_references).length > 0 && ack.user_id === s.admin.id);
  assert.equal((await sell('pan-pending')).status, 200, 'billing continues while the request is pending');
  await assert.rejects(ts.activate(db, s.access, s.admin), { code: 'fiscal_engine_unavailable' });
});

test('decisions: forged, wrong installation, wrong entity, expired and replayed records are refused', async () => {
  const good = signed('under_review');
  await assert.rejects(ts.importDecision(db, s.access, s.admin, { ...good, payload: { ...good.payload, type: 'approve_activation' } }), { code: 'decision_signature_invalid' });
  await assert.rejects(ts.importDecision(db, s.access, s.admin, signed('under_review', {}, { installation_id: 'another-install' })), { code: 'decision_wrong_installation' });
  await assert.rejects(ts.importDecision(db, s.access, s.admin, signed('under_review', {}, { legal_entity_id: s.entity + 100 })), { code: 'decision_wrong_entity' });
  await assert.rejects(ts.importDecision(db, s.access, s.admin, signed('under_review', {}, { expires_at: new Date(Date.now() - 1000).toISOString(), issued_at: new Date(Date.now() - 7200_000).toISOString() })), { code: 'decision_expired' });
  await ts.importDecision(db, s.access, s.admin, good);
  await assert.rejects(ts.importDecision(db, s.access, s.admin, good), { code: 'decision_replayed' });
  await assert.rejects(ts.importDecision(db, s.access, s.admin, signed('approve_activation', { activation_date: '2099-01-01' })), { code: 'prerequisites_missing' }, 'approval cannot skip evidence');
});

test('every prerequisite recorded and approved: activation is still refused and billing stays PAN', async () => {
  for (const [type, data] of [['documents_verified', { sha256: [s.docHash] }], ['tax_registration_verified', { vat_number: '123456789', vat_effective_date: '2099-01-01' }],
    ['ird_application_submitted', {}], ['ird_authorization_verified', { authorization_ref: 'IRD-TEST-1', verified_on: '2026-12-01' }],
    ['software_listing', { listed_version: '1.15.0', listing_ref: 'LIST-TEST' }], ['technical_readiness', { passed: true }]]) {
    await ts.importDecision(db, s.access, s.admin, signed(type, data));
  }
  const st = await state();
  assert.equal(st.ird_verification_basis, 'manual_document', 'never shown as live IRD verification');
  await assert.rejects(ts.importDecision(db, s.access, s.admin, signed('approve_activation', { activation_date: '2099-01-01' })), /VAT \/ IRD invoicing built/, 'approval refused while the fiscal engine is missing');
  await assert.rejects(ts.activate(db, s.access, s.admin), { code: 'fiscal_engine_unavailable' });
  assert.equal((await state()).billing_mode, 'pan');
  assert.equal((await sell('pan-future-vat')).status, 200, 'VAT effective in the future: PAN billing continues');
});

test('legal safeguard: verified VAT registration in force blocks non-VAT invoices', async () => {
  await ts.importDecision(db, s.access, s.admin, signed('tax_registration_verified', { vat_number: '123456789', vat_effective_date: '2020-01-01' }));
  ts.resetTaxSwitchCaches();
  const blocked = await sell('pan-after-vat');
  assert.equal(blocked.status, 409);
  assert.match(blocked.body.error, /VAT registered/);
});

test('records are append-only and the event chain verifies', async () => {
  for (const t of ['tax_switch_events', 'tax_switch_acknowledgements', 'tax_switch_documents', 'tax_switch_decisions']) {
    await assert.rejects(db.run(`UPDATE ${t} SET id = id`), /append-only/);
    await assert.rejects(db.run(`DELETE FROM ${t}`), /append-only/);
  }
  const chain = await ts.verifyEventChain(db, s.entity);
  assert.equal(chain.ok, true);
  assert.ok(chain.events >= 10);
  const events = (await db.all('SELECT event FROM tax_switch_events ORDER BY id')).map((e) => e.event);
  assert.ok(events.includes('activation_refused') && events.includes('legal_acknowledgement') && events.includes('aayatra_ird_authorization_verified'));
});
