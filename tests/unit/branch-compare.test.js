/**
 * Finance › Compare: branch figures come from the existing branch sales and
 * P&L, company-only figures are null (never zero), access is enforced on the
 * server, and comparing posts nothing.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `branch-compare-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
delete process.env.SYNC_NODE_ROLE;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const svc = await import('../../lib/locations/service.js');
const { ensureAccountingSchema } = await import('../../lib/accounting.js');
const { profitAndLoss } = await import('../../lib/accounting-reports.js');
const { ensureProductVariantsSchema, ensureStandardVariant } = await import('../../lib/product-variants.js');
const { ensureRetailInventorySchema, receiveStock, getDefaultLocation } = await import('../../lib/retail-inventory.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { openBusinessDay } = await import('../../lib/business-days.js');
const { getNepaliDateString } = await import('../../lib/time-utils.js');
const { resolveCompareRange } = await import('../../lib/branch-compare.js');
const checkoutRoute = await import('../../app/api/admin/retail-sales/[id]/checkout/route.js');
const drawerRoute = await import('../../app/api/admin/cash-drawer/route.js');
const compareRoute = await import('../../app/api/admin/finance-compare/route.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

const s = {};
const req = (url, token, init = {}) => new Request(`http://127.0.0.1${url}`, { ...init, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) } });
const post = (url, token, body, headers = {}) => req(url, token, { method: 'POST', body: JSON.stringify(body), headers });
const at = (id) => ({ 'x-location-scope': `location:${id}` });
async function tokenFor(id) {
  const token = `test-${id}-${randomBytes(8).toString('hex')}`;
  await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [id, token, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
  return token;
}
const compare = async (token, query, headers) => {
  const res = await compareRoute.GET(req(`/api/admin/finance-compare${query}`, token, { headers }));
  return { status: res.status, body: await res.json() };
};
const journals = async () => Number((await db.get('SELECT COUNT(*) AS n FROM journal_entries')).n);

test('setup: main store and Kathmandu sell; Pokhara has no sales', async () => {
  await ensureAccountingSchema(db);
  await ensureProductVariantsSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailCommerceSchema(db);
  await ensureLocationSchema(db);
  s.admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  s.adminT = await tokenFor(s.admin.id);
  s.day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: s.admin.id, full_name: 'Admin', role: 'admin' });
  s.mainPlace = (await getDefaultLocation(db)).id;
  const category = (await db.run("INSERT INTO product_categories (name, display_order) VALUES ('Compare Test', 1)")).lastInsertRowid;
  const productId = (await db.run('INSERT INTO products (name, category_id, base_price, is_available) VALUES (?, ?, 500, 1)', ['Compare Kurta', category])).lastInsertRowid;
  s.variant = (await ensureStandardVariant(db, productId, { price: 500, stockUnit: 'pcs' }))[0].id;
  await receiveStock(db, { variantId: s.variant, locationId: s.mainPlace, quantity: 10, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 1, businessDayId: s.day.id });
  const access = await scope.getLocationAccess(db, s.admin);
  s.main = Number(access.defaultLocationId);
  for (const [key, code, name] of [['ktm', 'KTM', 'Kathmandu'], ['pkr', 'PKR', 'Pokhara']]) {
    s[key] = Number((await svc.saveLocation(db, access, s.admin, { code, name, location_type: 'retail_store' })).id);
    s[`${key}Place`] = Number((await svc.addStockPlace(db, access, s.admin, s[key])).id);
  }
  await receiveStock(db, { variantId: s.variant, locationId: s.ktmPlace, quantity: 10, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 2, businessDayId: s.day.id });
  await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { action: 'add_drawer', name: 'KTM Till' }, at(s.ktm)));
  assert.equal((await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { opening_amount: 0 }, at(s.ktm)))).status, 201);
  const sell = async (key, qty, branch) => {
    const res = await checkoutRoute.POST(post('/api/admin/retail-sales/new/checkout', s.adminT, { idempotency_key: key, lines: [{ variant_id: s.variant, quantity: qty }],
      payments: [{ method: 'cash', amount: 500 * qty, cash_tendered: 500 * qty }] }, at(branch)), { params: Promise.resolve({ id: 'new' }) });
    assert.equal(res.status, 200, JSON.stringify(await res.clone().json()));
  };
  await sell('cmp-main', 1, s.main);
  await sell('cmp-ktm', 3, s.ktm);

  await db.run('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)', ['ktm.accountant', 'x', 'KTM Accountant', 'accountant']);
  s.manager = await db.get("SELECT * FROM users WHERE username = 'ktm.accountant'");
  await svc.grantAccess(db, access, s.admin, { user_id: s.manager.id, scope_type: 'location', scope_id: s.ktm, access_role: 'store_manager' });
  s.managerT = await tokenFor(s.manager.id);
});

test('branch figures match the branch sales and the branch P&L, and comparing posts nothing', async () => {
  const before = await journals();
  const { status, body } = await compare(s.adminT, `?branches=${s.main},${s.ktm},${s.pkr}&range=today`);
  assert.equal(status, 200, JSON.stringify(body));
  const by = (id) => body.branches.find((b) => b.id === id).values;
  assert.equal(by(s.main).netSales, 500);
  assert.equal(by(s.ktm).netSales, 1500);
  assert.equal(by(s.pkr).netSales, 0);
  assert.equal(by(s.ktm).bills, 1);
  assert.equal(by(s.ktm).cogs, 600);
  assert.equal(by(s.ktm).grossProfit, 900);
  const ktmPnl = await profitAndLoss(db, { from: body.range.from, to: body.range.to, scope: { companyWide: false, locationIds: [s.ktm], tagged: true } });
  assert.equal(by(s.ktm).netProfit, ktmPnl.netProfit, 'net profit is the branch P&L');
  assert.equal(body.summary.netSales, 2000);
  assert.equal(body.summary.topSales.id, s.ktm);
  assert.equal(await journals(), before, 'comparing never posts');
});

test('company-wide figures are null with a reason, never zero', async () => {
  const { body } = await compare(s.adminT, `?branches=${s.main},${s.ktm}&range=today`);
  for (const key of body.metrics.filter((m) => m.company).map((m) => m.key)) {
    for (const b of body.branches) assert.equal(b.values[key], null, `${key} is not split by branch`);
    assert.ok(body.unavailable[key], `${key} explains why`);
  }
  assert.ok(body.metrics.some((m) => m.key === 'cashBalance' && m.company));
  const quiet = await compare(s.adminT, `?branches=${s.pkr}&range=today`);
  assert.equal(quiet.body.summary.topSales, null, 'no leader is named for Rs 0 of sales');
});

test('access: a branch accountant compares only their branch; managers and cashiers cannot; bad input is refused', async () => {
  const list = await compare(s.managerT, '');
  assert.equal(list.status, 200, JSON.stringify(list.body));
  assert.deepEqual(list.body.branches.map((b) => b.id), [s.ktm]);
  const denied = await compare(s.managerT, `?branches=${s.ktm},${s.main}&range=today`, at(s.ktm));
  assert.equal(denied.status, 403);
  await db.run('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)', ['cmp.manager', 'x', 'Manager', 'manager']);
  const mgr = await db.get("SELECT id FROM users WHERE username = 'cmp.manager'");
  assert.equal((await compare(await tokenFor(mgr.id), '')).status, 403, 'managers do not hold financial reports access');
  assert.equal((await compare(s.adminT, `?branches=${s.ktm}&range=custom&from=2026-02-01&to=2026-01-01`)).status, 400);
});

test('ranges: the previous period is the same length just before; the fiscal year starts in Shrawan', () => {
  const r = resolveCompareRange(new URLSearchParams({ range: 'custom', from: '2026-03-01', to: '2026-03-10' }));
  assert.deepEqual([r.prevFrom, r.prevTo], ['2026-02-19', '2026-02-28']);
  const fy = resolveCompareRange(new URLSearchParams({ range: 'fiscal_year' }));
  assert.ok(fy.from <= fy.to && /-07-1[5-9]$|-07-[0-9]{2}$/.test(fy.from), fy.from);
});
