/**
 * Clubbing store pickup (Click & Collect) on a throwaway SQLite DB, through
 * the real checkout, Transfers, fulfilment and routes. Policy (2026-12-09):
 * items are transferred to the customer's pickup branch, which records the one
 * sale at collection on its own register.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `clubbing-pickup-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
delete process.env.SYNC_NODE_ROLE;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const svc = await import('../../lib/locations/service.js');
const { ensureAccountingSchema } = await import('../../lib/accounting.js');
const { ensureProductVariantsSchema, ensureStandardVariant } = await import('../../lib/product-variants.js');
const { ensureRetailInventorySchema, receiveStock } = await import('../../lib/retail-inventory.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { ensureRetailOnlineOrderSchema } = await import('../../lib/retail-online-orders.js');
const { ensureRetailTransfersSchema, dispatchTransfer, receiveTransfer } = await import('../../lib/retail-transfers.js');
const { ensureOnlineStoreSettings, quoteOnlineCart } = await import('../../lib/retail-storefront.js');
const { placePublicOrder, publicOrder, trackPublicOrder, cancelPublicOrder } = await import('../../lib/retail-public-orders.js');
const { openBusinessDay } = await import('../../lib/business-days.js');
const { getNepaliDateString } = await import('../../lib/time-utils.js');
const club = await import('../../lib/clubbing.js');
const pickup = await import('../../lib/clubbing-pickup.js');
const pickupRoute = await import('../../app/api/admin/clubbing/pickup/route.js');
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
async function place(identity, lines, pickupBranchId, extra = {}) {
  const input = { lines, fulfillment_type: 'PICKUP', pickup_branch_id: pickupBranchId, ...extra };
  const quote = await quoteOnlineCart(db, input, identity);
  return placePublicOrder(db, { ...input, customer_name: 'Pickup Shopper', customer_phone: '9811111111', payment_method: 'cash', idempotency_key: randomBytes(12).toString('hex'), quote_token: quote.quote_token }, identity);
}
const onHand = async (variantId) => Number((await db.get(`SELECT COALESCE(SUM(b.quantity_on_hand),0) AS q FROM inventory_balances b WHERE b.variant_id = ?`, [variantId])).q);
const at = async (variantId, placeId) => Number((await db.get('SELECT COALESCE(SUM(quantity_on_hand),0) AS q FROM inventory_balances WHERE variant_id = ? AND location_id = ?', [variantId, placeId])).q);
const transfersOf = (orderId) => db.all('SELECT t.* FROM online_order_transfers x JOIN retail_transfers t ON t.id = x.transfer_id WHERE x.order_id = ? ORDER BY t.id', [orderId]);
const statusOf = async (orderId) => (await pickup.listPickupOrders(db)).find((o) => o.id === orderId)?.pickup_status;
const s = {};

async function openRegister(branchId, name) {
  const head = { 'x-location-scope': `location:${branchId}` };
  const add = await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { action: 'add_drawer', name }, head));
  assert.equal(add.status, 201, JSON.stringify(await add.clone().json()));
  const open = await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { opening_amount: 0 }, head));
  assert.equal(open.status, 201, JSON.stringify(await open.clone().json()));
  return Number((await add.json()).drawer.id);
}

test('setup: Kathmandu (shirts), Bhaktapur (pants), Lalitpur (no stock), Pokhara (not clubbed)', async () => {
  await ensureAccountingSchema(db);
  await ensureProductVariantsSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailCommerceSchema(db);
  await ensureRetailOnlineOrderSchema(db);
  await ensureRetailTransfersSchema(db);
  await ensureLocationSchema(db);
  await ensureOnlineStoreSettings(db);
  await db.run('UPDATE retail_online_settings SET enabled = 1, guest_enabled = 1, delivery_enabled = 1 WHERE id = 1');
  s.admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  s.adminT = await tokenFor(s.admin.id);
  s.day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: s.admin.id, full_name: 'Admin', role: 'admin' });
  const category = (await db.run("INSERT INTO product_categories (name, display_order, is_active) VALUES ('Pickup Test', 1, 1)")).lastInsertRowid;
  await db.run('UPDATE product_categories SET online_enabled = 1, merchandising_active = 1 WHERE id = ?', [category]).catch(() => {});
  const product = async (name) => {
    const id = (await db.run('INSERT INTO products (name, category_id, base_price, is_available, online_enabled) VALUES (?, ?, 1000, 1, 1)', [name, category])).lastInsertRowid;
    return (await ensureStandardVariant(db, id, { price: 1000, stockUnit: 'pcs' }))[0].id;
  };
  s.shirt = await product('Pickup Shirt');
  s.pant = await product('Pickup Pant');
  const access = await scope.getLocationAccess(db, s.admin);
  s.actor = { organizationId: access.organizationId, actorId: s.admin.id };
  for (const [key, code, name] of [['ktm', 'KTM', 'Kathmandu'], ['bkt', 'BKT', 'Bhaktapur'], ['ltp', 'LTP', 'Lalitpur'], ['pkr', 'PKR', 'Pokhara']]) {
    const loc = await svc.saveLocation(db, access, s.admin, { code, name, location_type: 'retail_store' });
    s[key] = Number(loc.id);
    s[`${key}Place`] = Number((await svc.addStockPlace(db, access, s.admin, loc.id)).id);
    await club.setBranchOnline(db, s.actor, loc.id, true);
  }
  const stock = (variantId, placeId, qty) => receiveStock(db, { variantId, locationId: placeId, quantity: qty, unitCost: 400, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: placeId, businessDayId: s.day.id });
  await stock(s.shirt, s.ktmPlace, 5);
  await stock(s.pant, s.bktPlace, 5);
  await stock(s.pant, s.pkrPlace, 5);
  // Any branches can be grouped, however far apart.
  assert.equal((await club.clubbingSettings(db)).clubbing_enabled, false, 'Clubbing is off on a new installation');
  await club.setClubbingEnabled(db, s.actor, true);
  s.valley = await club.saveGroup(db, s.actor, { name: 'Valley', members: [s.ktm, s.bkt, s.ltp], pickup_mode: 'ANY', prep_hours: 24 });
});

test('single-branch order collected at the supplying branch: no transfer, code issued', async () => {
  const identity = guest();
  const q = await quoteOnlineCart(db, { lines: [{ variant_id: s.shirt, quantity: 1, branch_id: s.ktm }], fulfillment_type: 'PICKUP' }, identity);
  assert.ok(q.pickup.options.some((o) => o.id === s.ktm && !o.needs_transfer));
  assert.ok(q.pickup.options.some((o) => o.id === s.ltp && o.needs_transfer), 'any group branch can collect');
  assert.ok(!q.pickup.options.some((o) => o.id === s.pkr), 'Pokhara is not in the group');
  const order = await place(identity, [{ variant_id: s.shirt, quantity: 1, branch_id: s.ktm }], s.ktm);
  s.sameOrder = order.id;
  assert.equal((await transfersOf(order.id)).length, 0);
  assert.match(order.pickup_code, /^\d{6}$/, 'the checkout browser sees its pickup code');
  assert.equal(order.pickup_branch.name, 'Kathmandu');
  assert.equal(await statusOf(order.id), 'AWAITING_PREPARATION');
});

test('Lalitpur collects Kathmandu’s shirt and Bhaktapur’s pant without holding any stock', async () => {
  s.identity = guest();
  s.totalBefore = (await onHand(s.shirt)) + (await onHand(s.pant));
  const order = await place(s.identity, [{ variant_id: s.shirt, quantity: 2, branch_id: s.ktm }, { variant_id: s.pant, quantity: 1, branch_id: s.bkt }], s.ltp);
  s.order = order.id;
  const row = await db.get('SELECT * FROM retail_online_orders WHERE id = ?', [order.id]);
  assert.equal(Number(row.location_id), s.ltpPlace, 'the sale will happen at the pickup branch');
  assert.equal(Number(row.pickup_location_id), s.ltp);
  assert.equal(row.reservation_expires_at, null, 'held for the whole consolidation');
  const lines = await db.all('SELECT variant_id, location_id FROM retail_online_order_lines WHERE retail_online_order_id = ? ORDER BY variant_id', [order.id]);
  assert.deepEqual(lines.map((l) => Number(l.location_id)).sort(), [s.ktmPlace, s.bktPlace].sort(), 'supplying branch kept per line');
  const holds = await db.all("SELECT variant_id, location_id, quantity FROM inventory_reservations WHERE source_id = ? AND source_type = 'retail_online_order' AND status = 'ACTIVE' ORDER BY variant_id", [order.id]);
  assert.deepEqual(holds.map((h) => [Number(h.location_id), Number(h.quantity)]).sort(), [[s.ktmPlace, 2], [s.bktPlace, 1]].sort());
  const transfers = await transfersOf(order.id);
  assert.equal(transfers.length, 2);
  assert.ok(transfers.every((t) => t.status === 'DRAFT' && Number(t.destination_location_id) === s.ltpPlace));
  s.tKtm = transfers.find((t) => Number(t.source_location_id) === s.ktmPlace).id;
  s.tBkt = transfers.find((t) => Number(t.source_location_id) === s.bktPlace).id;
  const snap = JSON.parse(row.fulfillment_snapshot);
  assert.equal(snap.pickup.id, s.ltp);
  assert.equal(snap.group.name, 'Valley');
  assert.equal(await statusOf(order.id), 'AWAITING_TRANSFER');
  assert.equal(await at(s.shirt, s.ltpPlace), 0, 'Lalitpur had no stock');
});

test('rejections: unauthorized pickup branch, incompatible supplier, delivery from several branches', async () => {
  const lines = [{ variant_id: s.shirt, quantity: 1, branch_id: s.ktm }];
  const bad = await quoteOnlineCart(db, { lines, fulfillment_type: 'PICKUP', pickup_branch_id: s.pkr }, guest());
  assert.match(bad.conflicts.join(' '), /Pokhara cannot be the pickup branch/);
  await assert.rejects(place(guest(), lines, s.pkr), (e) => e.status === 409);
  const mixed = await quoteOnlineCart(db, { lines: [...lines, { variant_id: s.pant, quantity: 1, branch_id: s.pkr }], fulfillment_type: 'PICKUP', pickup_branch_id: s.ltp }, guest());
  assert.match(mixed.conflicts.join(' '), /cannot be ordered together/);
  const delivery = await quoteOnlineCart(db, { lines: [...lines, { variant_id: s.pant, quantity: 1, branch_id: s.bkt }], fulfillment_type: 'DELIVERY' }, guest());
  assert.match(delivery.conflicts.join(' '), /Home delivery is for items from one branch/);
  const single = await quoteOnlineCart(db, { lines, fulfillment_type: 'DELIVERY' }, guest());
  assert.equal(single.conflicts.length, 0, 'single-branch home delivery is unchanged');
});

test('revalidation: tightening the group changes unplaced bags but never the placed order', async () => {
  const before = JSON.parse((await db.get('SELECT fulfillment_snapshot FROM retail_online_orders WHERE id = ?', [s.order])).fulfillment_snapshot);
  await club.saveGroup(db, s.actor, { id: s.valley, name: 'Valley', members: [s.ktm, s.bkt, s.ltp], pickup_mode: 'LISTED', pickup_points: [s.ktm] });
  const q = await quoteOnlineCart(db, { lines: [{ variant_id: s.shirt, quantity: 1, branch_id: s.ktm }, { variant_id: s.pant, quantity: 1, branch_id: s.bkt }], fulfillment_type: 'PICKUP', pickup_branch_id: s.ltp }, guest());
  assert.match(q.conflicts.join(' '), /Lalitpur cannot be the pickup branch/, 'never silently replaced');
  assert.deepEqual(q.pickup.options.map((o) => o.id), [s.ktm], 'a fixed collection branch');
  assert.deepEqual(JSON.parse((await db.get('SELECT fulfillment_snapshot FROM retail_online_orders WHERE id = ?', [s.order])).fulfillment_snapshot), before);
  await club.saveGroup(db, s.actor, { id: s.valley, name: 'Valley', members: [s.ktm, s.bkt, s.ltp], pickup_mode: 'ANY', prep_hours: 24 });
});

test('partial consolidation is never ready; stock moves once and is held all the way', async () => {
  await dispatchTransfer(db, s.tKtm, { dispatchedBy: s.admin.id });
  const srcHold = await db.get("SELECT COALESCE(SUM(quantity),0) AS q FROM inventory_reservations WHERE source_id = ? AND source_type = 'retail_online_order' AND location_id = ? AND status = 'ACTIVE'", [s.order, s.ktmPlace]);
  assert.equal(Number(srcHold.q), 0, 'the hold left Kathmandu with the stock');
  assert.equal(await at(s.shirt, s.ktmPlace), 3, 'Kathmandu: 5 on hand, 2 dispatched (the other order only reserved 1)');
  assert.equal(await statusOf(s.order), 'AWAITING_TRANSFER');
  await receiveTransfer(db, s.tKtm, { receivedBy: s.admin.id });
  assert.equal(await statusOf(s.order), 'PARTIALLY_RECEIVED', 'the pant has not arrived');
  // The shirts at Lalitpur are earmarked: no other shopper can take them.
  const view = await club.branchAvailability(db, { variantId: s.shirt, quantity: 1 });
  assert.ok(!view.branches.some((b) => b.id === s.ltp));
  const t = await tokenFor(s.admin.id);
  const early = await pickupRoute.POST(post('/api/admin/clubbing/pickup', t, { action: 'collect', order_id: s.order, code: (await db.get('SELECT pickup_code FROM retail_online_orders WHERE id = ?', [s.order])).pickup_code, payment_method: 'cash' }));
  assert.equal(early.status, 409, 'cannot hand over a partial order');
  // A customer can no longer cancel once items are moving.
  await assert.rejects(cancelPublicOrder(db, s.order, s.identity), (e) => e.status === 409);
  await dispatchTransfer(db, s.tBkt, { dispatchedBy: s.admin.id });
  await receiveTransfer(db, s.tBkt, { receivedBy: s.admin.id });
  assert.equal(await statusOf(s.order), 'READY');
  assert.equal((await db.get('SELECT status FROM retail_online_orders WHERE id = ?', [s.order])).status, 'READY');
  assert.equal((await onHand(s.shirt)) + (await onHand(s.pant)), s.totalBefore, 'transfers moved stock without deducting it');
});

test('collection: code checked, sale recorded once at Lalitpur, no second handover', async () => {
  const t = await tokenFor(s.admin.id);
  const noRegister = await pickupRoute.POST(post('/api/admin/clubbing/pickup', t, { action: 'collect', order_id: s.order, code: '000000', payment_method: 'cash' }));
  assert.equal(noRegister.status, 403, 'wrong code first');
  const code = (await db.get('SELECT pickup_code FROM retail_online_orders WHERE id = ?', [s.order])).pickup_code;
  const blocked = await pickupRoute.POST(post('/api/admin/clubbing/pickup', t, { action: 'collect', order_id: s.order, code, payment_method: 'cash' }));
  assert.equal(blocked.status, 409, 'Lalitpur needs an open register to take the payment');
  const ltpRegister = await openRegister(s.ltp, 'LTP Till');
  const journalsBefore = Number((await db.get('SELECT COUNT(*) AS n FROM journal_entries')).n);
  const ok = await pickupRoute.POST(post('/api/admin/clubbing/pickup', t, { action: 'collect', order_id: s.order, code, payment_method: 'cash' }));
  assert.equal(ok.status, 200, JSON.stringify(await ok.clone().json()));
  const row = await db.get('SELECT retail_sale_id, collected_by, collected_at, status, payment_status FROM retail_online_orders WHERE id = ?', [s.order]);
  assert.ok(row.retail_sale_id && row.collected_at && Number(row.collected_by) === s.admin.id);
  const sale = await db.get('SELECT location_id FROM retail_sales WHERE id = ?', [row.retail_sale_id]);
  assert.equal(Number(sale.location_id), s.ltpPlace);
  assert.equal(await at(s.shirt, s.ltpPlace), 0);
  assert.equal(await at(s.pant, s.ltpPlace), 0);
  assert.equal((await onHand(s.shirt)) + (await onHand(s.pant)), s.totalBefore - 3, 'deducted exactly once, by the sale');
  const journals = await db.all('SELECT je.id, je.source_type, jl.business_location_id FROM journal_entries je LEFT JOIN journal_entry_locations jl ON jl.journal_id = je.id WHERE je.id > (SELECT MAX(id) - ? FROM journal_entries)', [Number((await db.get('SELECT COUNT(*) AS n FROM journal_entries')).n) - journalsBefore]);
  assert.ok(journals.length >= 1 && journals.every((j) => Number(j.business_location_id) === s.ltp), 'revenue and payment belong to the pickup branch (approved policy)');
  const cash = await db.get("SELECT jl.drawer_id FROM journal_lines jl JOIN accounts a ON a.id = jl.account_id JOIN journal_entries je ON je.id = jl.journal_id WHERE je.source_type = 'retail_sale' AND je.source_id = ? AND a.code = '1010'", [row.retail_sale_id]);
  assert.equal(Number(cash.drawer_id), ltpRegister);
  const again = await pickupRoute.POST(post('/api/admin/clubbing/pickup', t, { action: 'collect', order_id: s.order, code, payment_method: 'cash' }));
  assert.equal(again.status, 409, 'no duplicate collection');
  assert.equal(await statusOf(s.order), 'COLLECTED');
});

test('tracking: the owner sees pickup branch and code; phone tracking never shows the code', async () => {
  const pending = await place(s.identity, [{ variant_id: s.pant, quantity: 1, branch_id: s.bkt }], s.ltp);
  const owner = await publicOrder(db, pending.id, s.identity);
  assert.match(owner.pickup_code, /^\d{6}$/);
  assert.equal(owner.pickup_branch.name, 'Lalitpur');
  const tracked = await trackPublicOrder(db, { order_number: pending.order_number, phone: '9811111111' });
  assert.equal(tracked.pickup_code, undefined);
  assert.equal(tracked.pickup_branch.name, 'Lalitpur');
  const events = (await db.all('SELECT event FROM retail_online_events WHERE order_id = ?', [s.order])).map((e) => e.event);
  for (const e of ['CONSOLIDATING', 'READY', 'FULFILLED', 'COLLECTED']) assert.ok(events.includes(e), `${e} recorded for customer messages`);
  s.pending = pending.id;
});

test('amendment: staff move a pickup before anything is sent, with a reason and audit; cancel drops draft transfers', async () => {
  const t = await tokenFor(s.admin.id);
  const noReason = await pickupRoute.POST(post('/api/admin/clubbing/pickup', t, { action: 'change_pickup', order_id: s.pending, pickup_branch_id: s.ktm, reason: '' }));
  assert.equal(noReason.status, 400);
  const moved = await pickupRoute.POST(post('/api/admin/clubbing/pickup', t, { action: 'change_pickup', order_id: s.pending, pickup_branch_id: s.ktm, reason: 'Customer asked' }));
  assert.equal(moved.status, 200, JSON.stringify(await moved.clone().json()));
  const transfers = await transfersOf(s.pending);
  assert.equal(transfers.length, 1);
  assert.equal(Number(transfers[0].destination_location_id), s.ktmPlace);
  const audit = await db.get("SELECT summary FROM location_audit_log WHERE action = 'pickup_branch_changed' AND entity_id = ?", [s.pending]);
  assert.match(audit.summary, /Customer asked/);
  await cancelPublicOrder(db, s.pending, s.identity);
  assert.equal((await db.get('SELECT status FROM retail_transfers WHERE id = ?', [transfers[0].id])).status, 'CANCELLED');
  const holds = await db.get("SELECT COUNT(*) AS n FROM inventory_reservations WHERE source_id = ? AND source_type = 'retail_online_order' AND status = 'ACTIVE'", [s.pending]);
  assert.equal(Number(holds.n), 0);
});

test('desk access: branch staff see only their pickup branch; cashiers cannot change pickup', async () => {
  const mk = async (username, role) => {
    await db.run('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)', [username, 'x', username, role]);
    return db.get('SELECT * FROM users WHERE username = ?', [username]);
  };
  const ktmCashier = await mk('ktm.pickup', 'cashier');
  await svc.grantAccess(db, await scope.getLocationAccess(db, s.admin), s.admin, { user_id: ktmCashier.id, scope_type: 'location', scope_id: s.ktm, access_role: 'cashier' });
  const ct = await tokenFor(ktmCashier.id);
  const list = await (await pickupRoute.GET(req('/api/admin/clubbing/pickup', ct))).json();
  assert.ok(list.orders.length >= 1);
  assert.ok(list.orders.every((o) => Number(o.pickup_location_id) === s.ktm), 'Lalitpur orders are not visible to Kathmandu staff');
  assert.ok(list.orders.every((o) => !('pickup_code' in o)), 'staff never see the code');
  const ltpOrder = await pickupRoute.POST(post('/api/admin/clubbing/pickup', ct, { action: 'collect', order_id: s.order, code: '1', payment_method: 'cash' }));
  assert.equal(ltpOrder.status, 404);
  const change = await pickupRoute.POST(post('/api/admin/clubbing/pickup', ct, { action: 'change_pickup', order_id: s.sameOrder, pickup_branch_id: s.ltp, reason: 'try' }));
  assert.equal(change.status, 403);
});

test('Clubbing switch: off blocks new multi-branch orders at the server, keeps single-branch orders and finishes placed ones', async () => {
  const stock = (variantId, placeId) => receiveStock(db, { variantId, locationId: placeId, quantity: 5, unitCost: 400, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: placeId, businessDayId: s.day.id });
  await stock(s.shirt, s.ktmPlace);
  await stock(s.pant, s.bktPlace);
  const both = [{ variant_id: s.shirt, quantity: 1, branch_id: s.ktm }, { variant_id: s.pant, quantity: 1, branch_id: s.bkt }];
  // Placed while on: consolidating at Lalitpur.
  const inFlight = await place(guest(), both, s.ltp);
  const t = await tokenFor(s.admin.id);

  // Only a headquarters admin may switch it.
  await db.run('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)', ['switch.manager', 'x', 'switch.manager', 'manager']);
  const manager = await db.get('SELECT id FROM users WHERE username = ?', ['switch.manager']);
  const denied = await clubRoute.POST(post('/api/admin/clubbing', await tokenFor(manager.id), { action: 'set_clubbing_enabled', enabled: false }));
  assert.equal(denied.status, 403);
  const off = await clubRoute.POST(post('/api/admin/clubbing', t, { action: 'set_clubbing_enabled', enabled: false }, { 'x-location-scope': `location:${s.bkt}` }));
  assert.equal(off.status, 200, 'works whatever branch is selected');
  const view = await (await clubRoute.GET(req('/api/admin/clubbing', t))).json();
  assert.equal(view.settings.clubbing_enabled, false, 'stored on the server');
  assert.ok(view.open_clubbed_orders >= 1);
  assert.ok(view.groups.some((g) => g.name === 'Valley' && g.status === 'ACTIVE'), 'groups are kept as they were');
  const log = await db.get("SELECT actor_id, summary, organization_id, created_at FROM location_audit_log WHERE action = 'clubbing_disabled' ORDER BY id DESC LIMIT 1");
  assert.equal(Number(log.actor_id), s.admin.id);
  assert.deepEqual(JSON.parse(log.summary), { before: { clubbing_enabled: true }, after: { clubbing_enabled: false } });
  assert.ok(log.organization_id && log.created_at);

  // New multi-branch bags: refused in the quote and at order placement; the bag itself is untouched.
  const q = await quoteOnlineCart(db, { lines: both, fulfillment_type: 'PICKUP', pickup_branch_id: s.ltp }, guest());
  assert.ok(q.conflicts.some((c) => /temporarily unavailable/.test(c)));
  assert.equal(q.lines.length, 2);
  await assert.rejects(place(guest(), both, s.ltp));
  // A single branch's items cannot be collected elsewhere, but can at the branch itself.
  const one = [{ variant_id: s.shirt, quantity: 1, branch_id: s.ktm }];
  const q1 = await quoteOnlineCart(db, { lines: one, fulfillment_type: 'PICKUP' }, guest());
  assert.deepEqual(q1.pickup.options.map((o) => o.id), [s.ktm]);
  await assert.rejects(place(guest(), one, s.ltp));
  const single = await place(guest(), one, s.ktm);
  assert.ok(single.id);
  // The product branch list still works; combining with the bag is not offered.
  const avail = await club.branchAvailability(db, { variantId: s.pant, quantity: 1, bag: one });
  const bkt = avail.branches.find((b) => b.id === s.bkt);
  assert.equal(bkt.selectable, false);
  assert.match(bkt.message, /temporarily unavailable/);
  assert.ok((await club.branchAvailability(db, { variantId: s.pant, quantity: 1, bag: [] })).branches.find((b) => b.id === s.bkt).selectable);

  // The order placed while on finishes as placed.
  for (const tr of await transfersOf(inFlight.id)) {
    await dispatchTransfer(db, tr.id, { dispatchedBy: s.admin.id });
    await receiveTransfer(db, tr.id, { receivedBy: s.admin.id });
  }
  assert.equal(await statusOf(inFlight.id), 'READY');
  const code = (await db.get('SELECT pickup_code FROM retail_online_orders WHERE id = ?', [inFlight.id])).pickup_code;
  const done = await pickupRoute.POST(post('/api/admin/clubbing/pickup', t, { action: 'collect', order_id: inFlight.id, code, payment_method: 'cash' }));
  assert.equal(done.status, 200, JSON.stringify(await done.clone().json()));

  // Back on: the same groups combine again.
  await club.setClubbingEnabled(db, s.actor, true);
  assert.equal((await club.branchesCompatible(db, [s.ktm, s.bkt])).ok, true);
  assert.equal((await quoteOnlineCart(db, { lines: both, fulfillment_type: 'PICKUP', pickup_branch_id: s.ltp }, guest())).conflicts.filter((c) => /together|pickup branch/.test(c)).join(' | '), '');
});
