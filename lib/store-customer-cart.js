/**
 * Saved bag of a signed-in storefront customer (one row per customer).
 *
 * Holds only what the shopper chose: item (variant), quantity, supplying
 * branch and coupon code. Never prices, discounts or stock: every quote and
 * order re-prices on the server (quoteOnlineCart / placePublicOrder).
 *
 * Merge rule (guest bag → account bag): lines are matched by item and branch,
 * and a matched line keeps the larger quantity. Merging is therefore
 * idempotent: repeating the same merge never multiplies quantities, and
 * different sizes or colours stay separate lines because they are different
 * variants. The guest's coupon wins when it has one.
 */
import { cleanPublicLines, commerceError } from '@/lib/retail-storefront.js';

const MAX_LINES = 50;
const ensured = new WeakSet();

export async function ensureCustomerCartSchema(db) {
  if (ensured.has(db)) return;
  if (db.driver === 'postgres') {
    const row = await db.get("SELECT to_regclass('public.retail_customer_carts') AS t").catch(() => null);
    if (!row?.t) throw commerceError('Saved bags are not available yet. Your bag is kept on this device.', 503);
  } else {
    await db.run(`CREATE TABLE IF NOT EXISTS retail_customer_carts (customer_id INTEGER PRIMARY KEY, lines TEXT NOT NULL DEFAULT '[]',
      coupon_code TEXT, version INTEGER NOT NULL DEFAULT 0, updated_at TEXT)`);
  }
  ensured.add(db);
}

/** Validated lines (empty allowed). Same shape as the browser bag. */
export function cleanCartLines(raw) {
  if (raw == null || (Array.isArray(raw) && raw.length === 0)) return [];
  return cleanPublicLines(raw);
}
const cleanCoupon = (value) => {
  const code = String(value ?? '').trim();
  if (code.length > 80) throw commerceError('Coupon code is too long.');
  return code || null;
};
const view = (row) => ({ lines: row ? JSON.parse(row.lines || '[]') : [], coupon_code: row?.coupon_code || null, version: Number(row?.version || 0) });

async function lockedRow(tx, customerId) {
  await tx.run("INSERT INTO retail_customer_carts (customer_id, lines, version, updated_at) VALUES (?, '[]', 0, ?) ON CONFLICT (customer_id) DO NOTHING", [customerId, new Date().toISOString()]);
  return tx.get(`SELECT * FROM retail_customer_carts WHERE customer_id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [customerId]);
}

export async function getCustomerCart(db, customerId) {
  await ensureCustomerCartSchema(db);
  return view(await db.get('SELECT * FROM retail_customer_carts WHERE customer_id = ?', [customerId]));
}

/** Larger quantity per (item, branch); saved lines first, then new guest lines, at most 50. */
export function mergeLines(saved, guest) {
  const key = (l) => `${l.variant_id}:${l.branch_id ?? ''}`;
  const out = new Map(saved.map((l) => [key(l), { ...l }]));
  for (const l of guest) {
    const k = key(l);
    if (out.has(k)) out.get(k).quantity = Math.min(99, Math.max(out.get(k).quantity, l.quantity));
    else if (out.size < MAX_LINES) out.set(k, { ...l });
  }
  return [...out.values()];
}

/** Merge a guest bag into the account bag (sign-in or registration). Idempotent. */
export async function mergeCustomerCart(db, customerId, { lines, coupon_code } = {}) {
  await ensureCustomerCartSchema(db);
  const guest = cleanCartLines(lines);
  const coupon = cleanCoupon(coupon_code);
  return db.transaction(async (tx) => {
    const row = await lockedRow(tx, customerId);
    const current = view(row);
    const merged = mergeLines(current.lines, guest);
    const nextCoupon = coupon || current.coupon_code;
    const changed = JSON.stringify(merged) !== JSON.stringify(current.lines) || nextCoupon !== current.coupon_code;
    if (!changed) return current;
    await tx.run('UPDATE retail_customer_carts SET lines = ?, coupon_code = ?, version = version + 1, updated_at = ? WHERE customer_id = ?',
      [JSON.stringify(merged), nextCoupon, new Date().toISOString(), customerId]);
    return view(await tx.get('SELECT * FROM retail_customer_carts WHERE customer_id = ?', [customerId]));
  });
}

/**
 * Replace the account bag with the browser's bag. `version` must be the one
 * the browser last saw; if another device changed the bag since, 409 with the
 * current bag so the browser merges instead of overwriting.
 */
export async function saveCustomerCart(db, customerId, { lines, coupon_code, version } = {}) {
  await ensureCustomerCartSchema(db);
  const next = cleanCartLines(lines);
  const coupon = cleanCoupon(coupon_code);
  return db.transaction(async (tx) => {
    const current = view(await lockedRow(tx, customerId));
    if (Number(version) !== current.version) throw Object.assign(commerceError('Your bag changed on another device.', 409), { cart: current });
    if (JSON.stringify(next) === JSON.stringify(current.lines) && coupon === current.coupon_code) return current;
    await tx.run('UPDATE retail_customer_carts SET lines = ?, coupon_code = ?, version = version + 1, updated_at = ? WHERE customer_id = ?',
      [JSON.stringify(next), coupon, new Date().toISOString(), customerId]);
    return view(await tx.get('SELECT * FROM retail_customer_carts WHERE customer_id = ?', [customerId]));
  });
}

/** After an order is confirmed: empty the account bag (the order holds the items). */
export async function clearCustomerCart(db, customerId) {
  await ensureCustomerCartSchema(db);
  await db.run("UPDATE retail_customer_carts SET lines = '[]', coupon_code = NULL, version = version + 1, updated_at = ? WHERE customer_id = ?", [new Date().toISOString(), customerId]);
}
