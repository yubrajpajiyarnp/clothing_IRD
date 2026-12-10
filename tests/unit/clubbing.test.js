/**
 * Clubbing (multi-branch online fulfilment, stage 1) on a throwaway SQLite DB:
 * branch eligibility, exact-SKU branch availability, group compatibility (no
 * transitive chaining), bag revalidation, frozen order snapshots, no oversell,
 * branch fulfilment on the branch's register and journal tag, permissions.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `clubbing-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
delete process.env.SYNC_NODE_ROLE;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const svc = await import('../../lib/locations/service.js');
const { ensureAccountingSchema } = await import('../../lib/accounting.js');
const { ensureProductVariantsSchema, ensureStandardVariant } = await import('../../lib/product-variants.js');
const { ensureRetailInventorySchema, receiveStock, getDefaultLocation } = await import('../../lib/retail-inventory.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { ensureRetailOnlineOrderSchema, fulfillOrder } = await import('../../lib/retail-online-orders.js');
const { ensureOnlineStoreSettings, quoteOnlineCart } = await import('../../lib/retail-storefront.js');
const { placePublicOrder } = await import('../../lib/retail-public-orders.js');
const { openBusinessDay } = await import('../../lib/business-days.js');
const { getNepaliDateString } = await import('../../lib/time-utils.js');
const club = await import('../../lib/clubbing.js');
const clubRoute = await import('../../app/api/admin/clubbing/route.js');
const drawerRoute = await import('../../app/api/admin/cash-drawer/route.js');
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
const guest = () => ({ ownerHash: randomBytes(16).toString('hex'), customerId: null });
const order = (lines, extra = {}) => ({ lines, fulfillment_type: 'PICKUP', customer_name: 'Test Shopper', customer_phone: '9800000000', payment_method: 'cash', idempotency_key: randomBytes(12).toString('hex'), ...extra });
async function place(identity, lines) {
  const quote = await quoteOnlineCart(db, { lines, fulfillment_type: 'PICKUP' }, identity);
  return placePublicOrder(db, { ...order(lines), quote_token: quote.quote_token }, identity);
}
const s = {};

test('setup: main store plus Kathmandu, Pokhara and Janakpur with stock', async () => {
  await ensureAccountingSchema(db);
  await ensureProductVariantsSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailCommerceSchema(db);
  await ensureRetailOnlineOrderSchema(db);
  await ensureLocationSchema(db);
  await ensureOnlineStoreSettings(db);
  await db.run('UPDATE retail_online_settings SET enabled = 1, guest_enabled = 1 WHERE id = 1');
  s.admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  s.adminT = await tokenFor(s.admin.id);
  s.day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: s.admin.id, full_name: 'Admin', role: 'admin' });
  s.mainPlace = (await getDefaultLocation(db)).id;
  const category = (await db.run("INSERT INTO product_categories (name, display_order, is_active) VALUES ('Club Test', 1, 1)")).lastInsertRowid;
  await db.run('UPDATE product_categories SET online_enabled = 1, merchandising_active = 1 WHERE id = ?', [category]).catch(() => {});
  const productId = (await db.run('INSERT INTO products (name, category_id, base_price, is_available, online_enabled) VALUES (?, ?, 500, 1, 1)', ['Club Kurta', category])).lastInsertRowid;
  const [variant] = await ensureStandardVariant(db, productId, { price: 500, stockUnit: 'pcs' });
  s.v = variant.id;
  const access = await scope.getLocationAccess(db, s.admin);
  for (const [key, code, name, qty] of [['ktm', 'KTM', 'Kathmandu', 3], ['pkr', 'PKR', 'Pokhara', 1], ['jnk', 'JNK', 'Janakpur', 2]]) {
    const loc = await svc.saveLocation(db, access, s.admin, { code, name, location_type: 'retail_store' });
    s[key] = Number(loc.id);
    s[`${key}Place`] = Number((await svc.addStockPlace(db, access, s.admin, loc.id)).id);
    await receiveStock(db, { variantId: s.v, locationId: s[`${key}Place`], quantity: qty, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: qty, businessDayId: s.day.id });
  }
  await receiveStock(db, { variantId: s.v, locationId: s.mainPlace, quantity: 4, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 9, businessDayId: s.day.id });
  s.main = Number((await db.get('SELECT id FROM business_locations WHERE is_default = 1')).id);
  s.actor = { organizationId: access.organizationId, actorId: s.admin.id };
});

test('defaults: only the main store sells online; other branches need switching on', async () => {
  const before = await club.branchAvailability(db, { variantId: s.v, quantity: 1 });
  assert.deepEqual(before.branches.map((b) => b.id), [s.main], 'existing single-store behaviour');
  for (const id of [s.ktm, s.pkr, s.jnk]) await club.setBranchOnline(db, s.actor, id, true);
  const after = await club.branchAvailability(db, { variantId: s.v, quantity: 1 });
  assert.deepEqual(after.branches.map((b) => b.id).sort(), [s.main, s.ktm, s.pkr, s.jnk].sort());
  assert.ok(after.branches.every((b) => b.selectable && !('available' in b) && !('quantity' in b)), 'no quantities are exposed');
});

test('availability is per exact SKU and quantity, and checks the bag', async () => {
  const two = await club.branchAvailability(db, { variantId: s.v, quantity: 2 });
  assert.ok(!two.branches.some((b) => b.id === s.pkr), 'Pokhara has only one');
  const bagged = await club.branchAvailability(db, { variantId: s.v, quantity: 1, bag: [{ variant_id: s.v, quantity: 1, branch_id: s.pkr }] });
  assert.ok(!bagged.branches.some((b) => b.id === s.pkr), 'the bag already holds Pokhara’s last one');
  await assert.rejects(club.branchAvailability(db, { variantId: null }), { status: 400 });
});

test('compatibility: same branch always; other branches only through one active group', async () => {
  assert.equal((await club.branchesCompatible(db, [s.ktm, s.ktm])).ok, true);
  assert.equal((await club.branchesCompatible(db, [s.ktm, s.pkr])).ok, false, 'off by default');
  const bag = [{ variant_id: s.v, quantity: 1, branch_id: s.ktm }];
  const view = await club.branchAvailability(db, { variantId: s.v, quantity: 1, bag });
  const pkr = view.branches.find((b) => b.id === s.pkr);
  assert.equal(pkr.selectable, false);
  assert.equal(pkr.status, 'incompatible', 'shown as in stock but not combinable');
  assert.ok(view.branches.find((b) => b.id === s.ktm).selectable, 'same branch is fine');

  // Any branches, however far apart; overlapping groups never chain.
  await club.setClubbingEnabled(db, s.actor, true);
  s.groupA = await club.saveGroup(db, s.actor, { name: 'KTM + PKR', members: [s.ktm, s.pkr], consolidation_location_id: s.ktm });
  s.groupB = await club.saveGroup(db, s.actor, { name: 'PKR + JNK', members: [s.pkr, s.jnk] });
  assert.equal((await club.branchesCompatible(db, [s.ktm, s.pkr])).ok, true);
  assert.equal((await club.branchesCompatible(db, [s.pkr, s.jnk])).ok, true);
  assert.equal((await club.branchesCompatible(db, [s.ktm, s.pkr, s.jnk])).ok, false, 'no transitive compatibility');
  assert.equal((await club.branchesCompatible(db, [s.ktm, s.jnk])).ok, false);
  await assert.rejects(club.saveGroup(db, s.actor, { name: 'Solo', members: [s.ktm] }), { status: 400 });
  await assert.rejects(club.saveGroup(db, s.actor, { name: 'KTM + PKR', members: [s.ktm, s.jnk] }), { status: 409 });
});

test('bag revalidation: one item per branch, multi-branch only for pickup; group changes apply to unplaced bags', async () => {
  const identity = guest();
  const multi = await quoteOnlineCart(db, { lines: [{ variant_id: s.v, quantity: 1, branch_id: s.ktm }, { variant_id: s.v, quantity: 1, branch_id: s.pkr }] }, identity);
  assert.equal(multi.fulfillment.mode, 'multi');
  assert.match(multi.conflicts.join(' '), /same item is in your bag from two branches/, 'one branch per item');
  const delivery = await quoteOnlineCart(db, { lines: [{ variant_id: s.v, quantity: 1, branch_id: s.ktm }, { variant_id: s.v, quantity: 1, branch_id: s.pkr }], fulfillment_type: 'DELIVERY' }, identity).catch((e) => e);
  if (!(delivery instanceof Error)) assert.match(delivery.conflicts.join(' '), /Home delivery is for items from one branch/);
  await club.setGroupStatus(db, s.actor, s.groupA, 'INACTIVE');
  const again = await quoteOnlineCart(db, { lines: [{ variant_id: s.v, quantity: 1, branch_id: s.ktm }, { variant_id: s.v, quantity: 1, branch_id: s.pkr }] }, identity);
  assert.match(again.conflicts.join(' '), /cannot be ordered together/, 'deactivating the group makes the bag incompatible');
  await club.setGroupStatus(db, s.actor, s.groupA, 'ACTIVE');
  const legacy = await quoteOnlineCart(db, { lines: [{ variant_id: s.v, quantity: 1 }] }, identity);
  assert.equal(legacy.conflicts.length, 0, 'bags saved before branches are the main store’s');
  assert.equal(Number(legacy.location_id), Number(s.mainPlace));
});

test('a branch order reserves that branch’s stock and freezes its snapshot', async () => {
  const placed = await place(guest(), [{ variant_id: s.v, quantity: 2, branch_id: s.ktm }]);
  s.ktmOrder = placed.id;
  const row = await db.get('SELECT location_id, fulfillment_snapshot FROM retail_online_orders WHERE id = ?', [placed.id]);
  assert.equal(Number(row.location_id), s.ktmPlace);
  const snap = JSON.parse(row.fulfillment_snapshot);
  assert.deepEqual(snap.branches.map((b) => b.id), [s.ktm]);
  assert.equal(Number((await db.get('SELECT location_id FROM retail_online_order_lines WHERE retail_online_order_id = ?', [placed.id])).location_id), s.ktmPlace);
  const reserved = await db.get("SELECT location_id, SUM(quantity) AS q FROM inventory_reservations WHERE source_id = ? AND status = 'ACTIVE' GROUP BY location_id", [placed.id]);
  assert.equal(Number(reserved.location_id), s.ktmPlace);
  assert.deepEqual(placed.supplying_branches, ['Kathmandu']);
  assert.equal(placed.fulfillment_snapshot, undefined, 'customers never see the raw snapshot');

  // Later configuration changes never rewrite a placed order.
  await club.saveGroup(db, s.actor, { id: s.groupA, name: 'KTM + PKR', members: [s.pkr, s.jnk] });
  await club.setBranchOnline(db, s.actor, s.ktm, false);
  assert.equal((await db.get('SELECT fulfillment_snapshot FROM retail_online_orders WHERE id = ?', [placed.id])).fulfillment_snapshot, row.fulfillment_snapshot);
  const off = await quoteOnlineCart(db, { lines: [{ variant_id: s.v, quantity: 1, branch_id: s.ktm }] }, guest());
  assert.match(off.conflicts.join(' '), /switched off/, 'unplaced bags are revalidated');
  await club.setBranchOnline(db, s.actor, s.ktm, true);
});

test('no oversell: once Janakpur’s last units are reserved, the next shopper is refused', async () => {
  // SQLite serializes writers on one connection; PostgreSQL uses the existing stock locks (lockRetailStock).
  await place(guest(), [{ variant_id: s.v, quantity: 2, branch_id: s.jnk }]);
  const view = await club.branchAvailability(db, { variantId: s.v, quantity: 1 });
  assert.ok(!view.branches.some((b) => b.id === s.jnk), 'reserved stock is not offered again');
  await assert.rejects(place(guest(), [{ variant_id: s.v, quantity: 2, branch_id: s.jnk }]), (e) => e.status === 409);
});

test('fulfilment: the branch’s register and the branch own the sale; no register, no sale', async () => {
  await assert.rejects(fulfillOrder(db, s.ktmOrder, { cashierId: s.admin.id, paymentMethod: 'cash', paymentVerified: true }), /Open a register at Kathmandu/);
  const head = { 'x-location-scope': `location:${s.ktm}` };
  const add = await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { action: 'add_drawer', name: 'KTM Till' }, head));
  assert.equal(add.status, 201, JSON.stringify(await add.clone().json()));
  const ktmRegister = Number((await add.json()).drawer.id);
  const open = await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { opening_amount: 0 }, head));
  assert.equal(open.status, 201, JSON.stringify(await open.clone().json()));
  const sale = await fulfillOrder(db, s.ktmOrder, { cashierId: s.admin.id, paymentMethod: 'cash', paymentVerified: true });
  assert.equal(Number(sale.location_id), s.ktmPlace, 'stock leaves Kathmandu once (the reservation is consumed by the sale)');
  const moves = await db.all("SELECT location_id, SUM(quantity) AS q FROM inventory_movements WHERE variant_id = ? AND reference_type = 'retail_sale' AND reference_id = ? GROUP BY location_id", [s.v, sale.id]).catch(() => []);
  if (moves.length) assert.deepEqual(moves.map((m) => Number(m.location_id)), [s.ktmPlace]);
  const journal = await db.get("SELECT id FROM journal_entries WHERE source_type = 'retail_sale' AND source_id = ?", [sale.id]);
  const tag = await db.get('SELECT business_location_id FROM journal_entry_locations WHERE journal_id = ?', [journal.id]);
  assert.equal(Number(tag.business_location_id), s.ktm, 'revenue is Kathmandu’s');
  const cash = await db.get("SELECT jl.drawer_id FROM journal_lines jl JOIN accounts a ON a.id = jl.account_id WHERE jl.journal_id = ? AND a.code = '1010'", [journal.id]);
  assert.equal(Number(cash.drawer_id), ktmRegister, 'cash goes to Kathmandu’s register');
});

test('safety: franchise branches and unconfirmed (hybrid) stock are never selectable', async () => {
  await db.run("UPDATE business_locations SET ownership = 'franchise' WHERE id = ?", [s.pkr]);
  scope.invalidateLocationCache();
  const view = await club.branchAvailability(db, { variantId: s.v, quantity: 1 });
  assert.ok(!view.branches.some((b) => b.id === s.pkr), 'other legal entity');
  assert.equal((await club.branchesCompatible(db, [s.pkr, s.jnk])).ok, false, 'cross-entity orders are blocked even when grouped');
  await db.run("UPDATE business_locations SET ownership = 'company' WHERE id = ?", [s.pkr]);
  scope.invalidateLocationCache();

  process.env.SYNC_NODE_ROLE = 'local';
  try {
    const hybrid = await club.branchAvailability(db, { variantId: s.v, quantity: 1 });
    assert.ok(hybrid.pending);
    assert.ok(hybrid.branches.filter((b) => b.id !== s.main).every((b) => !b.selectable && b.status === 'pending'));
    const q = await quoteOnlineCart(db, { lines: [{ variant_id: s.v, quantity: 1, branch_id: s.ktm }] }, guest());
    assert.match(q.conflicts.join(' '), /being confirmed/, 'no payment against unconfirmed stock');
  } finally { delete process.env.SYNC_NODE_ROLE; }
});

test('permissions: only a headquarters admin changes clubbing; others are refused on the server', async () => {
  const mk = async (username, role) => {
    await db.run('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)', [username, 'x', username, role]);
    return db.get('SELECT * FROM users WHERE username = ?', [username]);
  };
  const manager = await mk('club.manager', 'manager');
  const cashier = await mk('club.cashier', 'cashier');
  const mT = await tokenFor(manager.id);
  const cT = await tokenFor(cashier.id);
  const read = await clubRoute.GET(req('/api/admin/clubbing', s.adminT));
  assert.equal(read.status, 200);
  const body = await read.json();
  assert.equal(body.can_edit, true);
  assert.ok(body.groups.length >= 2);
  assert.equal((await clubRoute.GET(req('/api/admin/clubbing', cT))).status, 403, 'cashiers cannot open Clubbing');
  const denied = await clubRoute.POST(post('/api/admin/clubbing', mT, { action: 'set_branch_online', location_id: s.jnk, enabled: false }));
  assert.equal(denied.status, 403, 'managers cannot change clubbing');
  const ok = await clubRoute.POST(post('/api/admin/clubbing', s.adminT, { action: 'set_status', id: s.groupB, status: 'ARCHIVED' }));
  assert.equal(ok.status, 200);
  const again = await clubRoute.POST(post('/api/admin/clubbing', s.adminT, { action: 'set_status', id: s.groupB, status: 'ACTIVE' }));
  assert.equal(again.status, 409, 'archived groups stay archived');
  const activity = await (await clubRoute.GET(req('/api/admin/clubbing?view=activity', s.adminT))).json();
  assert.ok(activity.activity.some((a) => a.action === 'clubbing_group_created'));
  assert.ok(activity.activity.some((a) => a.action === 'branch_online_enabled'));
  assert.ok(activity.activity.every((a) => a.actor_username || a.actor_name), 'every change names who made it');
  const orders = await (await clubRoute.GET(req('/api/admin/clubbing?view=orders', s.adminT))).json();
  assert.ok(orders.orders.some((o) => o.id === s.ktmOrder && o.snapshot.branches[0].name === 'Kathmandu'));
  const matrix = await (await clubRoute.GET(req('/api/admin/clubbing?view=availability', s.adminT))).json();
  assert.ok(matrix.rows.some((r) => r.id === s.v));
});
