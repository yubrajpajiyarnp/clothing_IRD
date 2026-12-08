import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `integrations-routes-${process.pid}-${Date.now()}.db`;
process.env.INTEGRATION_ENCRYPTION_KEY = randomBytes(32).toString('hex');
delete process.env.DATABASE_URL;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const integrations = await import('../../app/api/admin/integrations/route.js');
const integration = await import('../../app/api/admin/integrations/[id]/route.js');
const transactions = await import('../../app/api/admin/payment-transactions/route.js');
const settings = await import('../../app/api/admin/settings/route.js');
const callback = await import('../../app/api/integrations/callback/[provider]/route.js');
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
const params = (p) => ({ params: Promise.resolve(p) });

test('only an administrator can see or change integrations and payment transactions', async () => {
  const cashier = await tokenFor('cashier');
  const admin = await tokenFor('admin');
  assert.equal((await integrations.GET(req('/api/admin/integrations'))).status, 401);
  assert.equal((await integrations.GET(req('/api/admin/integrations', cashier))).status, 403);
  assert.equal((await integration.PUT(req('/api/admin/integrations/fonepay', cashier, { method: 'PUT', body: '{}' }), params({ id: 'fonepay' }))).status, 403);
  assert.equal((await integration.POST(req('/api/admin/integrations/dynamic_qr', cashier, { method: 'POST', body: JSON.stringify({ action: 'state', pos_enabled: false }) }), params({ id: 'dynamic_qr' }))).status, 403);
  assert.equal((await transactions.GET(req('/api/admin/payment-transactions', cashier))).status, 403);
  assert.equal((await integrations.GET(req('/api/admin/integrations', admin))).status, 200);
  assert.equal((await transactions.GET(req('/api/admin/payment-transactions', admin))).status, 200);
});

test('saved secrets never come back from the API', async () => {
  const admin = await tokenFor('admin');
  const body = { environment: 'sandbox', settings: { merchant_code: 'M1', merchant_name: 'Shop', username: 'u', payment_mode: 'dynamic_qr' }, secrets: { password: 'route-pass-77', secret_key: 'route-key-77' } };
  const saved = await integration.PUT(req('/api/admin/integrations/fonepay', admin, { method: 'PUT', body: JSON.stringify(body) }), params({ id: 'fonepay' }));
  assert.equal(saved.status, 200);
  const text = await saved.text();
  const read = await (await integration.GET(req('/api/admin/integrations/fonepay?environment=sandbox', admin), params({ id: 'fonepay' }))).text();
  for (const out of [text, read]) assert.ok(!out.includes('route-pass-77') && !out.includes('route-key-77'));
  assert.match(read, /"password":\{"set":true/);
  const test1 = await (await integration.POST(req('/api/admin/integrations/fonepay', admin, { method: 'POST', body: JSON.stringify({ action: 'test' }) }), params({ id: 'fonepay' }))).json();
  assert.equal(test1.ok, false);
  const enable = await integration.POST(req('/api/admin/integrations/fonepay', admin, { method: 'POST', body: JSON.stringify({ action: 'state', enabled: true }) }), params({ id: 'fonepay' }));
  assert.equal(enable.status, 409);
  assert.equal((await integration.GET(req('/api/admin/integrations/mock_pay', admin), params({ id: 'mock_pay' }))).status, 404);
});

test('general Settings can no longer change the payment QR', async () => {
  const admin = await tokenFor('admin');
  await db.run(`INSERT INTO system_settings (setting_key, setting_value) VALUES ('payment_qr_online_enabled', 'false') ON CONFLICT (setting_key) DO UPDATE SET setting_value = 'false'`);
  const res = await settings.PUT(req('/api/admin/settings', admin, { method: 'PUT', body: JSON.stringify({ shop_name: 'Renamed', payment_qr_online_enabled: 'true', bank_qr_image: 'data:x', integration_x: 'y' }) }));
  assert.equal(res.status, 200);
  const rows = Object.fromEntries((await db.all(`SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN ('shop_name','payment_qr_online_enabled','integration_x')`)).map((r) => [r.setting_key, r.setting_value]));
  assert.equal(rows.shop_name, 'Renamed');
  assert.equal(rows.payment_qr_online_enabled, 'false');
  assert.equal(rows.integration_x, undefined);
});

test('callbacks are refused for providers without an authenticated callback', async () => {
  for (const provider of ['fonepay', 'nepalpay', 'dynamic_qr', 'unknown']) {
    const res = await callback.POST(new Request(`http://127.0.0.1/api/integrations/callback/${provider}`, { method: 'POST', body: '{"status":"PAID"}' }), params({ provider }));
    assert.equal(res.status, 404, provider);
  }
});
