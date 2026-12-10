/**
 * Browser side of the saved account bag. The browser bag (localStorage, see
 * lib/store-bag.js) stays the copy the shop page works from; it is replaced
 * only after the server has saved and returned the merged bag, so a failed or
 * interrupted sync never empties it.
 */
import { readBag, writeBag } from '@/lib/store-bag.js';
import { storeFetch } from '@/components/store/store-api.js';

const DRAFT_KEY = 'shop99_checkout_draft';
const VERSION_KEY = 'shop99_bag_version';

export function readCheckoutDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
    return {
      coupon_code: typeof d.coupon_code === 'string' ? d.coupon_code.slice(0, 80) : '',
      fulfillment_type: d.fulfillment_type === 'DELIVERY' ? 'DELIVERY' : 'PICKUP',
      pickup_branch_id: /^\d{1,9}$/.test(String(d.pickup_branch_id || '')) ? String(d.pickup_branch_id) : '',
    };
  } catch { return { coupon_code: '', fulfillment_type: 'PICKUP', pickup_branch_id: '' }; }
}
export function writeCheckoutDraft(draft) {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ coupon_code: draft.coupon_code || '', fulfillment_type: draft.fulfillment_type, pickup_branch_id: draft.pickup_branch_id || '' })); } catch { /* storage off */ }
}
export function clearCheckoutDraft() { try { localStorage.removeItem(DRAFT_KEY); localStorage.removeItem(VERSION_KEY); } catch { /* storage off */ } }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Retry network failures and 5xx/429 a few times; other errors (401, 409, 4xx) return at once. */
async function withRetry(fn, attempts = 3) {
  let last;
  for (let i = 0; i < attempts; i += 1) {
    try { return await fn(); } catch (e) {
      last = e;
      const transient = !e.status || e.status >= 500 || e.status === 429;
      if (!transient || i === attempts - 1) throw e;
      await sleep(400 * 2 ** i);
    }
  }
  throw last;
}

const apply = (cart) => {
  writeBag(cart.lines);
  try { localStorage.setItem(VERSION_KEY, String(cart.version)); } catch { /* storage off */ }
  const draft = readCheckoutDraft();
  if (cart.coupon_code && !draft.coupon_code) writeCheckoutDraft({ ...draft, coupon_code: cart.coupon_code });
  return cart;
};

/** Merge this browser's bag into the account bag and adopt the result. */
export async function mergeAccountBag() {
  const cart = await withRetry(() => storeFetch('cart-merge', { lines: readBag(), coupon_code: readCheckoutDraft().coupon_code }));
  return apply(cart);
}

/** Save the browser bag to the account; on a conflict from another device, merge instead. */
export async function saveAccountBag() {
  let version = 0;
  try { version = Number(localStorage.getItem(VERSION_KEY) || 0); } catch { /* storage off */ }
  try {
    const cart = await withRetry(() => storeFetch('cart', { lines: readBag(), coupon_code: readCheckoutDraft().coupon_code, version }));
    try { localStorage.setItem(VERSION_KEY, String(cart.version)); } catch { /* storage off */ }
    return cart;
  } catch (e) {
    if (e.status === 409) return mergeAccountBag();
    throw e;
  }
}
