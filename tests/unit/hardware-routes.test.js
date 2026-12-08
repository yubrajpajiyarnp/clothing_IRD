/**
 * Hardware API on a throwaway SQLite DB: who may configure, sign and open
 * the drawer, and that every change is audited. No real hardware involved.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `hardware-routes-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
delete process.env.QZ_CERTIFICATE_FILE; delete process.env.QZ_PRIVATE_KEY_FILE;
delete process.env.QZ_CERTIFICATE; delete process.env.QZ_PRIVATE_KEY;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const hardware = await import('../../app/api/admin/hardware/route.js');
const qz = await import('../../app/api/admin/hardware/qz/route.js');
const drawer = await import('../../app/api/admin/hardware/drawer/route.js');
const settings = await import('../../app/api/admin/settings/route.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

async function tokenFor(role) {
  const user = await db.get('SELECT id FROM users WHERE role = ? ORDER BY id LIMIT 1', [role]);
  const token = `test-${role}-${randomBytes(8).toString('hex')}`;
  await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [user.id, token, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
  return token;
}
const req = (url, token, init = {}) => new Request(`http://127.0.0.1${url}`, { ...init, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) } });
const put = (token, body) => hardware.PUT(req('/api/admin/hardware', token, { method: 'PUT', body: JSON.stringify(body) }));
const open = (token, body) => drawer.POST(req('/api/admin/hardware/drawer', token, { method: 'POST', body: JSON.stringify(body) }));

test('only an administrator changes hardware settings; changes are validated and audited', async () => {
  const cashier = await tokenFor('cashier');
  const admin = await tokenFor('admin');
  assert.equal((await hardware.GET(req('/api/admin/hardware'))).status, 401);
  const cashierView = await (await hardware.GET(req('/api/admin/hardware', cashier))).json();
  assert.equal(cashierView.settings.hardware_qz_enabled, 'false');
  assert.equal(cashierView.signing, undefined); // signing details and history are admin only
  assert.equal((await put(cashier, { settings: { hardware_qz_enabled: 'true' } })).status, 403);
  assert.equal((await put(admin, { settings: { hardware_receipt_paper: '999' } })).status, 400);
  assert.equal((await put(admin, { settings: { hardware_unknown: 'x' } })).status, 400);
  const res = await put(admin, { settings: { hardware_qz_enabled: 'true', hardware_receipt_copies: '2' } });
  assert.equal(res.status, 200);
  const out = await res.json();
  assert.deepEqual(out.changed.sort(), ['hardware_qz_enabled', 'hardware_receipt_copies']);
  assert.equal(out.history[0].action, 'updated');
  assert.match(out.history[0].changed_fields, /hardware_qz_enabled/);
  const adminView = await (await hardware.GET(req('/api/admin/hardware', admin))).json();
  assert.equal(adminView.settings.hardware_receipt_copies, '2');
  assert.equal(adminView.signing.configured, false);
});

test('general Settings cannot change hardware keys', async () => {
  const admin = await tokenFor('admin');
  const before = await db.get(`SELECT setting_value FROM system_settings WHERE setting_key = 'hardware_drawer_enabled'`);
  const res = await settings.PUT(req('/api/admin/settings', admin, { method: 'PUT', body: JSON.stringify({ hardware_drawer_enabled: 'true' }) }));
  assert.equal(res.status, 200);
  const after = await db.get(`SELECT setting_value FROM system_settings WHERE setting_key = 'hardware_drawer_enabled'`);
  assert.deepEqual(after, before);
});

test('QZ signing needs a signed-in POS user, refuses arbitrary data, and is off without a certificate', async () => {
  const cashier = await tokenFor('cashier');
  assert.equal((await qz.GET(req('/api/admin/hardware/qz'))).status, 401);
  assert.equal((await qz.GET(req('/api/admin/hardware/qz', cashier))).status, 204); // no cert: QZ Tray prompts as usual
  const sign = (body) => qz.POST(req('/api/admin/hardware/qz', cashier, { method: 'POST', body: JSON.stringify(body) }));
  assert.equal((await sign({ message: 'ab'.repeat(32) })).status, 400);
  assert.equal((await sign({ message: JSON.stringify({ call: 'file.write', params: {}, timestamp: Date.now() }) })).status, 400);
  const unconfigured = await sign({ message: JSON.stringify({ call: 'print', params: {}, timestamp: Date.now() }) });
  assert.equal(unconfigured.status, 503);
  assert.equal((await unconfigured.json()).code, 'qz_signing_unavailable');
});

test('the drawer opens once per cash sale, never for non-cash sales, and by hand only with a reason', async () => {
  const cashier = await tokenFor('cashier');
  const admin = await tokenFor('admin');
  await ensureRetailSalesSchema(db);
  const sale = async (number, payments) => {
    const { lastInsertRowid: id } = await db.run(`INSERT INTO retail_sales (sale_number, status, grand_total, amount_paid) VALUES (?, 'COMPLETED', 100, 100)`, [number]);
    for (const [method, amount] of payments) await db.run('INSERT INTO retail_sale_payments (retail_sale_id, method, amount) VALUES (?, ?, ?)', [id, method, amount]);
    return Number(id);
  };
  const cashSale = await sale('HW-CASH', [['cash', 100]]);
  const qrSale = await sale('HW-QR', [['online', 100]]);
  const creditSale = await sale('HW-CREDIT', [['credit', 100]]);

  assert.equal((await open(cashier, { kind: 'sale', sale_id: cashSale })).status, 409); // drawer is off
  assert.equal((await put(admin, { settings: { hardware_drawer_enabled: 'true' } })).status, 200);

  const first = await open(cashier, { kind: 'sale', sale_id: cashSale });
  assert.equal(first.status, 200);
  assert.deepEqual((await first.json()).pulse, { pin: '0', on_ms: 50, off_ms: 250 });
  assert.equal((await (await open(cashier, { kind: 'sale', sale_id: cashSale })).json()).code, 'drawer_already_opened');
  assert.equal((await (await open(cashier, { kind: 'sale', sale_id: qrSale })).json()).code, 'drawer_no_cash');
  assert.equal((await (await open(cashier, { kind: 'sale', sale_id: creditSale })).json()).code, 'drawer_no_cash');
  assert.equal((await open(cashier, { kind: 'sale', sale_id: 999999 })).status, 404);

  assert.equal((await (await open(cashier, { kind: 'manual', reason: '' })).json()).code, 'drawer_reason_required');
  assert.equal((await open(cashier, { kind: 'manual', reason: 'Change for customer' })).status, 200);
  assert.equal((await open(cashier, { kind: 'test', reason: 'x test' })).status, 403); // test is admin only
  assert.equal((await open(admin, { kind: 'test', reason: 'Hardware test' })).status, 200);

  const log = await db.all(`SELECT action, summary FROM integration_config_history WHERE provider = 'hardware_cash_drawer' ORDER BY id`);
  assert.deepEqual(log.map((r) => r.action), ['opened_for_sale', 'manual_open', 'test_open']);
  assert.equal(log[1].summary, 'Change for customer');

  // A role without the drawer permission is refused before anything is recorded.
  const inventory = await db.get(`SELECT id FROM users WHERE role = 'inventory_staff' LIMIT 1`);
  if (inventory) {
    const token = await tokenFor('inventory_staff');
    assert.equal((await open(token, { kind: 'manual', reason: 'Not allowed' })).status, 403);
  }
});
