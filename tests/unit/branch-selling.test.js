/**
 * Phase 3 branch selling on a throwaway SQLite DB, through the real routes:
 * the selected branch decides the stock place and the register; "All
 * locations" cannot bill; branches cannot see or complete each other's sales;
 * main-store cash flows and the day close are unaffected by branch tills.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `branch-selling-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const svc = await import('../../lib/locations/service.js');
const { ensureAccountingSchema, currentDrawerId } = await import('../../lib/accounting.js');
const { ensureProductVariantsSchema, ensureStandardVariant } = await import('../../lib/product-variants.js');
const { ensureRetailInventorySchema, receiveStock, getDefaultLocation } = await import('../../lib/retail-inventory.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { openBusinessDay, businessDaySummary } = await import('../../lib/business-days.js');
const { getNepaliDateString } = await import('../../lib/time-utils.js');
const salesRoute = await import('../../app/api/admin/retail-sales/route.js');
const saleRoute = await import('../../app/api/admin/retail-sales/[id]/route.js');
const checkoutRoute = await import('../../app/api/admin/retail-sales/[id]/checkout/route.js');
const catalogRoute = await import('../../app/api/admin/pos/catalog/route.js');
const drawerRoute = await import('../../app/api/admin/cash-drawer/route.js');
const daysRoute = await import('../../app/api/admin/business-days/route.js');
const settingsRoute = await import('../../app/api/admin/settings/route.js');
const scopeRoute = await import('../../app/api/admin/locations/scope/route.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

const req = (url, token, init = {}) => new Request(`http://127.0.0.1${url}`, { ...init, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) } });
const post = (url, token, body, headers = {}) => req(url, token, { method: 'POST', body: JSON.stringify(body), headers });
async function tokenFor(id) {
  const token = `test-${id}-${randomBytes(8).toString('hex')}`;
  await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [id, token, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
  return token;
}
async function newUser(username, role) {
  await db.run('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)', [username, 'x', username, role]);
  return db.get('SELECT * FROM users WHERE username = ?', [username]);
}
const onHand = async (variantId, placeId) => Number((await db.get('SELECT COALESCE(SUM(quantity_on_hand),0) AS q FROM inventory_balances WHERE variant_id = ? AND location_id = ?', [variantId, placeId])).q);
const ck = (id, token, body, headers) => checkoutRoute.POST(post(`/api/admin/retail-sales/${id}/checkout`, token, body, headers), { params: Promise.resolve({ id: String(id) }) });
const cashSale = (key, quantity = 1) => ({ idempotency_key: key, lines: [{ variant_id: s.variantId, quantity }], payments: [{ method: 'cash', amount: 500 * quantity, cash_tendered: 500 * quantity }] });

const s = {};

test('setup: one store, a product with stock, an open business day', async () => {
  await ensureAccountingSchema(db);
  await ensureProductVariantsSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailCommerceSchema(db);
  await ensureLocationSchema(db);
  s.admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  s.mainCashier = await db.get("SELECT * FROM users WHERE role = 'cashier' ORDER BY id LIMIT 1");
  s.adminT = await tokenFor(s.admin.id);
  s.mainT = await tokenFor(s.mainCashier.id);
  s.day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: s.admin.id, full_name: 'Admin', role: 'admin' });
  s.mainPlace = (await getDefaultLocation(db)).id;
  if (!(await db.get('SELECT id FROM product_categories LIMIT 1'))) await db.run("INSERT INTO product_categories (name, display_order) VALUES ('Kurtas', 1)");
  const category = await db.get('SELECT id FROM product_categories ORDER BY id LIMIT 1');
  const productId = (await db.run('INSERT INTO products (name, category_id, base_price, is_available) VALUES (?, ?, 500, 1)', ['Cotton Kurta', category.id])).lastInsertRowid;
  const [variant] = await ensureStandardVariant(db, productId, { price: 500, stockUnit: 'pcs' });
  Object.assign(s, { productId, variantId: variant.id });
  await receiveStock(db, { variantId: variant.id, locationId: s.mainPlace, quantity: 10, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 1, businessDayId: s.day.id });
  s.mainRegister = await currentDrawerId(db);
  assert.ok(s.mainRegister);
});

test('single store: billing works exactly as before (no branch to choose)', async () => {
  const res = await ck('new', s.mainT, cashSale('main-1'));
  assert.equal(res.status, 200, JSON.stringify(await res.clone().json()));
  const sale = (await res.json()).retail_sale;
  assert.equal(Number(sale.location_id), Number(s.mainPlace));
  const cash = await db.get("SELECT jl.drawer_id FROM journal_lines jl JOIN journal_entries je ON je.id = jl.journal_id JOIN accounts a ON a.id = jl.account_id WHERE je.source_type = 'retail_sale' AND je.source_id = ? AND a.code = '1010'", [sale.id]);
  assert.equal(Number(cash.drawer_id), Number(s.mainRegister));
  assert.equal(await onHand(s.variantId, s.mainPlace), 9);
  s.mainSaleId = sale.id;
  assert.equal((await daysRoute.GET(req('/api/admin/business-days?view=history', s.mainT))).status, 200, 'main cashier keeps every module');
});

test('a branch gets a sales floor, a register and stock; its staff work only there', async () => {
  const access = await scope.getLocationAccess(db, s.admin);
  const ktm = await svc.saveLocation(db, access, s.admin, { code: 'KTM', name: 'Kathmandu Store', location_type: 'retail_store' });
  s.ktm = ktm.id;
  // A branch without records does not change anyone's access yet.
  assert.ok(scope.legacyModulesAllowed(await scope.getLocationAccess(db, s.mainCashier)));
  const floor = await svc.addStockPlace(db, access, s.admin, ktm.id);
  assert.equal(Number(floor.is_sellable), 1);
  await assert.rejects(() => svc.addStockPlace(db, access, s.admin, ktm.id), { status: 409 }, 'one sales floor');
  s.ktmPlace = floor.id;
  await receiveStock(db, { variantId: s.variantId, locationId: s.ktmPlace, quantity: 5, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 2, businessDayId: s.day.id });

  // Admin adds a register while Kathmandu is selected: it belongs to Kathmandu.
  const add = await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { action: 'add_drawer', name: 'KTM Till' }, { 'x-location-scope': `location:${ktm.id}` }));
  assert.equal(add.status, 201);
  s.ktmRegister = (await add.json()).drawer.id;
  assert.equal(Number((await db.get('SELECT business_location_id AS b FROM cash_drawers WHERE id = ?', [s.ktmRegister])).b), Number(ktm.id));

  s.ktmCashier = await newUser('ktm.cashier', 'cashier');
  await svc.grantAccess(db, await scope.getLocationAccess(db, s.admin), s.admin, { user_id: s.ktmCashier.id, scope_type: 'location', scope_id: ktm.id, access_role: 'cashier' });
  s.ktmT = await tokenFor(s.ktmCashier.id);
});

test('modules not split by branch are refused to staff who do not cover every branch', async () => {
  const history = '/api/admin/business-days?view=history';
  assert.equal((await daysRoute.GET(req(history, s.mainT))).status, 403, 'main cashier no longer sees company-wide day figures');
  assert.equal((await daysRoute.GET(req(history, s.ktmT))).status, 403);
  assert.equal((await daysRoute.GET(req(history, s.adminT))).status, 200, 'headquarters covers every branch');
  assert.equal((await daysRoute.GET(req('/api/admin/business-days?view=context', s.ktmT))).status, 200, 'the shared day status stays readable');
  assert.equal((await settingsRoute.GET(req('/api/admin/settings', s.ktmT))).status, 200, 'company settings are shared');
});

test('the POS shows and sells the selected branch’s stock, on that branch’s register', async () => {
  const cat = await (await catalogRoute.GET(req(`/api/admin/pos/catalog?product=${s.productId}`, s.ktmT))).json();
  assert.equal(cat.variants[0].available_stock, 5, 'Kathmandu stock, not the main store’s');
  const mainCat = await (await catalogRoute.GET(req(`/api/admin/pos/catalog?product=${s.productId}`, s.mainT))).json();
  assert.equal(mainCat.variants[0].available_stock, 9);

  const noRegister = await ck('new', s.ktmT, cashSale('ktm-1'));
  assert.equal(noRegister.status, 409);
  assert.equal((await noRegister.json()).code, 'register_required');

  const open = await drawerRoute.POST(post('/api/admin/cash-drawer', s.ktmT, { opening_amount: 0 }));
  assert.equal(open.status, 201, JSON.stringify(await open.clone().json()));
  assert.equal(Number((await open.json()).session.drawer_id), Number(s.ktmRegister), 'opens the branch’s own register');

  const res = await ck('new', s.ktmT, cashSale('ktm-1'));
  assert.equal(res.status, 200, JSON.stringify(await res.clone().json()));
  const sale = (await res.json()).retail_sale;
  s.ktmSaleId = sale.id;
  assert.equal(Number(sale.location_id), Number(s.ktmPlace));
  const cash = await db.get("SELECT jl.drawer_id, jl.debit FROM journal_lines jl JOIN journal_entries je ON je.id = jl.journal_id JOIN accounts a ON a.id = jl.account_id WHERE je.source_type = 'retail_sale' AND je.source_id = ? AND a.code = '1010'", [sale.id]);
  assert.equal(Number(cash.drawer_id), Number(s.ktmRegister), 'cash is on the Kathmandu till');
  assert.equal(await onHand(s.variantId, s.ktmPlace), 4);
  assert.equal(await onHand(s.variantId, s.mainPlace), 9, 'main store stock untouched');
  const unbalanced = await db.get('SELECT COUNT(*) AS n FROM (SELECT journal_id FROM journal_lines GROUP BY journal_id HAVING ABS(SUM(debit) - SUM(credit)) > 0.005) x');
  assert.equal(Number(unbalanced.n), 0);
});

test('branches never see or complete each other’s sales; forged scopes are refused', async () => {
  const mainList = await (await salesRoute.GET(req('/api/admin/retail-sales', s.mainT))).json();
  assert.ok(!mainList.retail_sales.some((x) => x.id === s.ktmSaleId), 'main cashier does not list Kathmandu sales');
  const ktmList = await (await salesRoute.GET(req('/api/admin/retail-sales', s.ktmT))).json();
  assert.deepEqual(ktmList.retail_sales.map((x) => x.id), [s.ktmSaleId]);
  const adminAll = await (await salesRoute.GET(req('/api/admin/retail-sales', s.adminT, { headers: { 'x-location-scope': 'all' } }))).json();
  assert.equal(adminAll.retail_sales.length, 2, 'headquarters sees every branch');

  const peek = await saleRoute.GET(req(`/api/admin/retail-sales/${s.mainSaleId}`, s.ktmT), { params: Promise.resolve({ id: String(s.mainSaleId) }) });
  assert.equal(peek.status, 404, 'another branch’s sale id cannot be probed');
  const forged = await salesRoute.GET(req('/api/admin/retail-sales', s.ktmT, { headers: { 'x-location-scope': `location:${(await scope.getLocationAccess(db, s.admin)).defaultLocationId}` } }));
  assert.equal(forged.status, 403);

  // A sale held at Kathmandu cannot be completed from the main store.
  const held = await salesRoute.POST(post('/api/admin/retail-sales', s.ktmT, { lines: [{ variant_id: s.variantId, quantity: 1 }], location_id: s.mainPlace }));
  assert.equal(held.status, 201);
  const heldSale = (await held.json()).retail_sale;
  assert.equal(Number(heldSale.location_id), Number(s.ktmPlace), 'a location id in the body is ignored');
  const steal = await ck(heldSale.id, s.adminT, cashSale('steal-1'), { 'x-location-scope': `location:${(await scope.getLocationAccess(db, s.admin)).defaultLocationId}` });
  assert.equal(steal.status, 409);
  assert.equal((await steal.json()).code, 'sale_other_branch');

  const drawers = await (await drawerRoute.GET(req('/api/admin/cash-drawer', s.ktmT))).json();
  assert.deepEqual(drawers.drawers.map((d) => d.id), [s.ktmRegister], 'only the branch’s registers');
  const wrongTill = await drawerRoute.POST(post('/api/admin/cash-drawer', s.ktmT, { action: 'cash_in', drawer_id: s.mainRegister, amount: 10, movement_type: 'other', reason: 'Change float' }));
  assert.equal(wrongTill.status, 404);
});

test('“All locations” is for viewing: billing and unnamed register actions need a branch', async () => {
  const all = { 'x-location-scope': 'all' };
  const res = await ck('new', s.adminT, cashSale('all-1'), all);
  assert.equal(res.status, 409);
  assert.equal((await res.json()).code, 'branch_required');
  const hold = await salesRoute.POST(post('/api/admin/retail-sales', s.adminT, { lines: [{ variant_id: s.variantId, quantity: 1 }] }, all));
  assert.equal(hold.status, 409);
  const open = await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { opening_amount: 0 }, all));
  assert.equal(open.status, 409);
  const sc = await (await scopeRoute.GET(req('/api/admin/locations/scope', s.adminT, { headers: all }))).json();
  assert.equal(sc.current.branch, null);
  assert.equal(sc.operational_count, 2);
  assert.ok(sc.options.find((o) => o.value === `location:${s.ktm}`).ownership === 'company');
});

test('main-store cash and the day close are not affected by branch tills', async () => {
  // The Kathmandu session is the newest open one; main-store flows still use the main register.
  assert.equal(Number(await currentDrawerId(db)), Number(s.mainRegister));
  const summary = await businessDaySummary(db, s.day.id);
  assert.equal(Number(summary.cash.expected_cash), 500, 'only the main store’s cash sale (Rs 500), not Kathmandu’s');
  assert.ok(summary.blockers.items.some((b) => b.key === 'multiple_drawers'), 'the day waits for the branch register to close');
});

test('a retried checkout returns the original sale even after the register closed', async () => {
  const session = await db.get("SELECT id FROM drawer_sessions WHERE drawer_id = ? AND status = 'open'", [s.ktmRegister]);
  const close = await drawerRoute.PUT(req('/api/admin/cash-drawer', s.adminT, { method: 'PUT', body: JSON.stringify({ session_id: session.id, counted_amount: 500 }), headers: { 'x-location-scope': `location:${s.ktm}` } }));
  assert.equal(close.status, 200, JSON.stringify(await close.clone().json()));
  const retry = await ck('new', s.ktmT, cashSale('ktm-1'));
  assert.equal(retry.status, 200);
  assert.equal((await retry.json()).retail_sale.id, s.ktmSaleId);
  assert.equal(Number((await db.get("SELECT COUNT(*) AS n FROM retail_sales WHERE status = 'COMPLETED'")).n), 2, 'no duplicate sale');
});

test('franchise stores cannot bill or hold stock here', async () => {
  const access = await scope.getLocationAccess(db, s.admin);
  const fe = await svc.saveLegalEntity(db, access, s.admin, { code: 'FE-1', legal_name: 'Asha Traders Pvt Ltd', ownership: 'franchise' });
  const op = await svc.saveFranchiseOperator(db, access, s.admin, { code: 'OP-1', name: 'Asha Traders', legal_entity_id: fe.id });
  const fr = await svc.saveLocation(db, access, s.admin, { code: 'FR-1', name: 'Asha Pokhara', location_type: 'franchise_store', franchise_operator_id: op.id });
  await assert.rejects(() => svc.addStockPlace(db, access, s.admin, fr.id), { status: 409 });
  const res = await ck('new', s.adminT, cashSale('fr-1'), { 'x-location-scope': `location:${fr.id}` });
  assert.equal(res.status, 409);
  assert.equal((await res.json()).code, 'branch_not_sellable');
});

test('with no saved choice the switcher starts at the main store; branch-only staff start at their branch', async () => {
  await db.run('DELETE FROM location_preferences WHERE user_id IN (?, ?)', [s.admin.id, s.ktmCashier.id]);
  const admin = await (await scopeRoute.GET(req('/api/admin/locations/scope', s.adminT))).json();
  assert.equal(admin.current.value, `location:${admin.legacy_location.id}`);
  assert.equal(admin.current.branch.is_main, true);
  assert.ok(admin.options.some((o) => o.value === `location:${s.ktm}`), 'other authorized branches stay listed');
  const ktm = await (await scopeRoute.GET(req('/api/admin/locations/scope', s.ktmT))).json();
  assert.equal(ktm.current.value, `location:${s.ktm}`);
  assert.ok(!ktm.options.some((o) => o.value === `location:${admin.legacy_location.id}`), 'the main store is not offered to branch-only staff');
  // A saved choice still wins over the default.
  await scopeRoute.PUT(req('/api/admin/locations/scope', s.adminT, { method: 'PUT', body: JSON.stringify({ scope: 'all' }) }));
  assert.equal((await (await scopeRoute.GET(req('/api/admin/locations/scope', s.adminT))).json()).current.value, 'all');
});
