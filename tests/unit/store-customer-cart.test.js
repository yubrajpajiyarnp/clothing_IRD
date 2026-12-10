/**
 * Storefront sign-in and saved bag: safe return paths, guest → account bag
 * merge (idempotent, variants kept apart), own-bag-only access, expired
 * sessions, version conflicts, and the bag emptied only after a confirmed order.
 * Customer profiles off: guest checkout only, enforced on the server, then
 * switched back on with accounts and saved bags intact.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NextRequest } from 'next/server';

process.env.DB_NAME = `store-cart-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
delete process.env.SYNC_NODE_ROLE;
delete process.env.NEXT_PUBLIC_SITE_URL;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureAccountingSchema } = await import('../../lib/accounting.js');
const { ensureProductVariantsSchema, ensureStandardVariant } = await import('../../lib/product-variants.js');
const { ensureRetailInventorySchema, receiveStock, getDefaultLocation } = await import('../../lib/retail-inventory.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { ensureRetailOnlineOrderSchema } = await import('../../lib/retail-online-orders.js');
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const { ensureOnlineStoreSettings } = await import('../../lib/retail-storefront.js');
const { openBusinessDay } = await import('../../lib/business-days.js');
const { getNepaliDateString } = await import('../../lib/time-utils.js');
const { setCustomerProfilesEnabled } = await import('../../lib/customer-profile-settings.js');
const { safeReturnPath, signInHref } = await import('../../lib/store-return-path.js');
const { mergeLines } = await import('../../lib/store-customer-cart.js');
const route = await import('../../app/api/storefront/[action]/route.js');
const { confirmOrder, fulfillOrder } = await import('../../lib/retail-online-orders.js');
const { openSession } = await import('../../lib/accounting-cash.js');
const { isOnlineOrderingEnabled } = await import('../../lib/storefront.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

const s = {};
const ORIGIN = 'http://127.0.0.1';
/** One browser: keeps its own cookies like a real one. */
function browser() {
  const jar = new Map();
  const cookieHeader = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  const absorb = (res) => {
    for (const c of res.headers.getSetCookie?.() || []) {
      const [pair, ...attrs] = c.split(';');
      const [name, value] = pair.split('=');
      if (attrs.some((a) => /max-age=0/i.test(a)) || value === '') jar.delete(name.trim()); else jar.set(name.trim(), value);
    }
  };
  const call = async (method, action, body) => {
    const init = { method, headers: { host: '127.0.0.1', origin: ORIGIN, cookie: cookieHeader(), ...(body ? { 'content-type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) };
    const res = await route[method](new NextRequest(`${ORIGIN}/api/storefront/${action}`, init), { params: Promise.resolve({ action }) });
    absorb(res);
    return { status: res.status, body: await res.json() };
  };
  return { get: (a) => call('GET', a), post: (a, b) => call('POST', a, b), jar };
}
const line = (variant, quantity, branch) => (branch ? { variant_id: variant, quantity, branch_id: branch } : { variant_id: variant, quantity });
const savedCart = (customerId) => db.get('SELECT * FROM retail_customer_carts WHERE customer_id = ?', [customerId]);

test('return paths: same-site storefront pages only, never the sign-in page', () => {
  assert.equal(safeReturnPath('/store/cart'), '/store/cart');
  assert.equal(safeReturnPath('/products/silk-kurta?size=M#reviews'), '/products/silk-kurta?size=M#reviews');
  for (const bad of ['https://evil.example/store/cart', '//evil.example', '/\\evil.example', '/admin/dashboard', '/api/storefront/logout', '/store/account', '/store/account/', 'javascript:alert(1)', 'store/cart', '/store/ca rt']) {
    assert.equal(safeReturnPath(bad), null, bad);
  }
  assert.equal(signInHref('/store/cart'), '/store/account?next=%2Fstore%2Fcart');
  assert.equal(signInHref('/store/cart', 'register'), '/store/account?mode=register&next=%2Fstore%2Fcart');
  assert.equal(signInHref('/store/account'), '/store/account');
});

test('merge rule: larger quantity per item and branch; sizes and colours stay separate; repeating changes nothing', () => {
  const saved = [line(1, 2), line(2, 1)];
  const guest = [line(1, 1), line(2, 3), line(3, 1), line(1, 1, 7)];
  const once = mergeLines(saved, guest);
  assert.deepEqual(once, [line(1, 2), line(2, 3), line(3, 1), line(1, 1, 7)]);
  assert.deepEqual(mergeLines(once, guest), once, 'idempotent');
});

test('setup: online shop with profiles, one product in two sizes', async () => {
  for (const ensure of [ensureAccountingSchema, ensureProductVariantsSchema, ensureRetailInventorySchema, ensureRetailSalesSchema, ensureRetailCommerceSchema, ensureRetailOnlineOrderSchema, ensureLocationSchema, ensureOnlineStoreSettings]) await ensure(db);
  await db.run('UPDATE retail_online_settings SET enabled = 1, guest_enabled = 1 WHERE id = 1');
  await setCustomerProfilesEnabled(db, true);
  const admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  const day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: admin.id, full_name: 'Admin', role: 'admin' });
  s.dayId = day.id;
  const cat = (await db.run("INSERT INTO product_categories (name, display_order, is_active) VALUES ('Cart Test', 1, 1)")).lastInsertRowid;
  await db.run('UPDATE product_categories SET online_enabled = 1, merchandising_active = 1 WHERE id = ?', [cat]).catch(() => {});
  const pid = (await db.run('INSERT INTO products (name, category_id, base_price, is_available, online_enabled) VALUES (?, ?, 500, 1, 1)', ['Cart Kurta', cat])).lastInsertRowid;
  const [small] = await ensureStandardVariant(db, pid, { price: 500, stockUnit: 'pcs' });
  s.small = small.id;
  s.medium = (await db.run("INSERT INTO product_variants (product_id, variant_name, price, stock_unit, sku, is_default) VALUES (?, 'M / Red', 500, 'pcs', 'CART-M-RED', 0)", [pid])).lastInsertRowid;
  const place = (await getDefaultLocation(db)).id;
  for (const v of [s.small, s.medium]) await receiveStock(db, { variantId: v, locationId: place, quantity: 10, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: v, businessDayId: day.id });
});

test('guest adds two sizes, registers, and the bag comes along (merge repeated: no doubling)', async () => {
  const b = browser();
  const session = await b.get('session');
  assert.equal(session.body.profiles_enabled, true);
  assert.ok(b.jar.has('shop99_guest'));
  const guestBag = [line(s.small, 1), line(s.medium, 2)];
  assert.equal((await b.get('cart')).status, 401, 'a guest has no account bag');
  const reg = await b.post('register', { name: 'Maya Test', username: 'maya.cart', phone: '9800000011', password: 'correct-horse-battery' });
  assert.equal(reg.status, 201, JSON.stringify(reg.body));
  const merged = await b.post('cart-merge', { lines: guestBag, coupon_code: 'WELCOME' });
  assert.equal(merged.status, 200, JSON.stringify(merged.body));
  assert.deepEqual(merged.body.lines, guestBag);
  assert.equal(merged.body.coupon_code, 'WELCOME');
  const again = await b.post('cart-merge', { lines: guestBag, coupon_code: 'WELCOME' });
  assert.deepEqual(again.body.lines, guestBag, 'retrying the merge does not multiply quantities');
  assert.equal(again.body.version, merged.body.version);
  s.maya = b;
  s.mayaId = Number((await db.get("SELECT customer_id FROM retail_customer_accounts WHERE username = 'maya.cart'")).customer_id);
});

test('existing customer with a saved bag: wrong password keeps everything, then login merges the guest bag', async () => {
  await s.maya.post('cart', { lines: [line(s.small, 3)], coupon_code: null, version: (await s.maya.get('cart')).body.version });
  await s.maya.post('logout', {});
  const b = browser();
  await b.get('session');
  const bad = await b.post('account', { username: 'maya.cart', password: 'wrong-password-123' });
  assert.ok(bad.status >= 400 && bad.status < 500);
  assert.equal(JSON.parse((await savedCart(s.mayaId)).lines)[0].quantity, 3, 'failed sign-in changes nothing');
  const ok = await b.post('account', { username: 'maya.cart', password: 'correct-horse-battery' });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  const merged = await b.post('cart-merge', { lines: [line(s.small, 1), line(s.medium, 1)] });
  assert.deepEqual(merged.body.lines, [line(s.small, 3), line(s.medium, 1)]);
  s.maya = b;
});

test('a customer sees only their own bag; stale versions get the current bag back', async () => {
  const other = browser();
  await other.get('session');
  await other.post('register', { name: 'Other Shopper', username: 'other.cart', phone: '9800000012', password: 'another-long-password' });
  assert.deepEqual((await other.get('cart')).body.lines, []);
  const stale = await other.post('cart', { lines: [line(s.small, 1)], version: 99 });
  assert.equal(stale.status, 409);
  assert.deepEqual(stale.body.cart.lines, []);
  assert.deepEqual((await s.maya.get('cart')).body.lines, [line(s.small, 3), line(s.medium, 1)]);
});

test('expired session: sync is refused and the saved bag is untouched', async () => {
  const b = browser();
  await b.get('session');
  await b.post('account', { username: 'other.cart', password: 'another-long-password' });
  await db.run("UPDATE retail_customer_sessions SET expires_at = '2000-01-01 00:00:00'");
  const res = await b.post('cart-merge', { lines: [line(s.medium, 5)] });
  assert.equal(res.status, 401);
  assert.deepEqual(JSON.parse((await savedCart(s.mayaId)).lines), [line(s.small, 3), line(s.medium, 1)]);
});

test('ordering: a refused order keeps the bag; a confirmed order empties it', async () => {
  const b = browser();
  await b.get('session');
  await b.post('account', { username: 'maya.cart', password: 'correct-horse-battery' });
  const lines = (await b.get('cart')).body.lines;
  const base = { lines, fulfillment_type: 'PICKUP', customer_name: 'Maya Test', customer_phone: '9800000011', payment_method: 'cash' };
  const refused = await b.post('orders', { ...base, quote_token: 'not-a-real-quote', idempotency_key: 'a'.repeat(32) });
  assert.ok(refused.status >= 400);
  assert.equal(JSON.parse((await savedCart(s.mayaId)).lines).length, 2, 'bag kept when the order is not placed');
  const quote = await b.post('quote', base);
  assert.equal(quote.status, 200, JSON.stringify(quote.body));
  assert.equal(quote.body.subtotal, 2000, 'server prices: 4 × Rs 500');
  const placed = await b.post('orders', { ...base, quote_token: quote.body.quote_token, idempotency_key: 'b'.repeat(32) });
  assert.equal(placed.status, 201, JSON.stringify(placed.body));
  assert.deepEqual(JSON.parse((await savedCart(s.mayaId)).lines), [], 'emptied after the order is confirmed');
});

const orderBody = (lines, name, phone) => ({ lines, fulfillment_type: 'PICKUP', customer_name: name, customer_phone: phone, payment_method: 'cash' });
async function placeOrder(b, body, key) {
  const quote = await b.post('quote', body);
  assert.equal(quote.status, 200, JSON.stringify(quote.body));
  return b.post('orders', { ...body, quote_token: quote.body.quote_token, idempotency_key: key.repeat(32) });
}

test('profiles switched off while signed in and mid-checkout: the order goes through as a guest, no account data shown', async () => {
  const b = browser();
  await b.get('session');
  await b.post('account', { username: 'maya.cart', password: 'correct-horse-battery' });
  await b.post('cart', { lines: [line(s.medium, 2)], version: (await b.get('cart')).body.version });
  const body = orderBody([line(s.medium, 1)], 'Maya Test', '9800000011');
  const quote = await b.post('quote', body);
  await db.run('UPDATE retail_online_settings SET guest_enabled = 0 WHERE id = 1'); // guest switch off too: profiles off still means guest checkout
  await setCustomerProfilesEnabled(db, false);
  const session = await b.get('session');
  assert.deepEqual([session.body.customer, session.body.profiles_enabled], [null, false], 'no account details while profiles are off');
  assert.ok(b.jar.has('shop99_guest'), 'every visitor holds a guest cookie');
  for (const [method, action, payload] of [['get', 'cart'], ['post', 'cart', { lines: [], version: 0 }], ['post', 'cart-merge', { lines: [] }], ['post', 'account', { username: 'maya.cart', password: 'correct-horse-battery' }], ['post', 'register', { name: 'New Person', username: 'new.person', phone: '9800000099', password: 'correct-horse-battery' }], ['get', 'history']]) {
    assert.equal((await b[method](action, payload)).status, 404, `${action} is closed while profiles are off`);
  }
  const placed = await b.post('orders', { ...body, quote_token: quote.body.quote_token, idempotency_key: 'c'.repeat(32) });
  assert.equal(placed.status, 201, JSON.stringify(placed.body));
  const row = await db.get('SELECT customer_id, status FROM retail_online_orders WHERE id = ?', [placed.body.id]);
  assert.equal(row.customer_id, null, 'stored as a guest order, no profile created');
  assert.deepEqual(JSON.parse((await savedCart(s.mayaId)).lines), [line(s.medium, 2)], 'the saved account bag is kept, not deleted');
  assert.equal(await isOnlineOrderingEnabled(), true, 'storefront shows ordering in guest mode');
  s.guestOrderMidSession = placed.body.id;
});

test('profiles off: a brand-new visitor checks out as a guest; staff confirm and fulfil it normally (stock, sale, journal)', async () => {
  const accountsBefore = Number((await db.get('SELECT COUNT(*) AS n FROM retail_customer_accounts')).n);
  const b = browser();
  await b.get('session');
  const placed = await placeOrder(b, orderBody([line(s.small, 2)], 'Walk In', '9800000077'), 'd');
  assert.equal(placed.status, 201, JSON.stringify(placed.body));
  assert.equal(Number((await db.get('SELECT COUNT(*) AS n FROM retail_customer_accounts')).n), accountsBefore, 'no account created');
  const admin = await db.get("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  const drawer = await db.get('SELECT id FROM cash_drawers ORDER BY id LIMIT 1');
  await openSession(db, { drawer_id: drawer.id, opening_amount: 0, opened_by: admin.id, business_day_id: s.dayId }).catch((e) => { if (!/already has an open session/.test(e.message)) throw e; });
  const stockBefore = Number((await db.get('SELECT COALESCE(SUM(quantity_on_hand),0) AS q FROM inventory_balances WHERE variant_id = ?', [s.small])).q);
  await confirmOrder(db, placed.body.id, { confirmedBy: admin.id });
  const sale = await fulfillOrder(db, placed.body.id, { cashierId: admin.id, paymentMethod: 'cash', paymentVerified: true });
  assert.ok(sale?.id, 'a canonical sale (invoice) is recorded');
  assert.equal(Number((await db.get('SELECT COALESCE(SUM(quantity_on_hand),0) AS q FROM inventory_balances WHERE variant_id = ?', [s.small])).q), stockBefore - 2, 'stock deducted');
  const journal = await db.get("SELECT id FROM journal_entries WHERE source_type = 'retail_sale' AND source_id = ?", [sale.id]);
  assert.ok(journal, 'the sale posts its journal');
  const sums = await db.get('SELECT SUM(debit) AS d, SUM(credit) AS c FROM journal_lines WHERE journal_id = ?', [journal.id]);
  assert.equal(Number(sums.d), Number(sums.c), 'balanced');
});

test('profiles back on: the existing customer signs in again, the saved bag returns, a guest bag merges in', async () => {
  await setCustomerProfilesEnabled(db, true);
  await db.run('UPDATE retail_online_settings SET guest_enabled = 1 WHERE id = 1');
  const b = browser();
  const session = await b.get('session');
  assert.equal(session.body.profiles_enabled, true);
  const ok = await b.post('account', { username: 'maya.cart', password: 'correct-horse-battery' });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  const merged = await b.post('cart-merge', { lines: [line(s.small, 1)] });
  assert.deepEqual(merged.body.lines, [line(s.medium, 2), line(s.small, 1)]);
  const history = await b.get('history');
  assert.equal(history.status, 200);
  const signedIn = await placeOrder(b, orderBody(merged.body.lines, 'Maya Test', '9800000011'), 'e');
  assert.equal(signedIn.status, 201, JSON.stringify(signedIn.body));
  assert.equal(Number((await db.get('SELECT customer_id FROM retail_online_orders WHERE id = ?', [signedIn.body.id])).customer_id), s.mayaId);
  assert.equal(Number((await db.get('SELECT COUNT(*) AS n FROM retail_online_orders WHERE customer_id IS NULL AND id = ?', [s.guestOrderMidSession])).n), 1, 'the guest order was not attached to an account afterwards');
});
