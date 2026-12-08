/**
 * Wishlist kept in this browser, like the bag. It stores only a display
 * snapshot (name, link, photo, last seen price); the product page always shows
 * the current price and stock, so a saved item can never be bought at a stale
 * price.
 */
const WISHLIST_KEY = 'shop99_wishlist';
export const WISHLIST_EVENT = 'shop-wishlist-change';
const LIMIT = 100;

const PATH = /^\/(?:products|store\/product)\/[A-Za-z0-9._~%-]+$/;
const IMAGE = /^(?:\/(?!\/)|https:\/\/)[^\s"'<>]+$/;

function clean(item) {
  if (!item || !Number.isSafeInteger(item.id) || item.id < 1 || !PATH.test(item.href || '')) return null;
  return {
    id: item.id,
    href: item.href,
    name: String(item.name || '').slice(0, 160),
    image: IMAGE.test(item.image || '') ? item.image : '',
    price: Number.isFinite(Number(item.price)) ? Number(item.price) : 0,
    label: String(item.label || '').slice(0, 80),
  };
}

export function readWishlist() {
  try {
    const items = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    return Array.isArray(items) ? items.map(clean).filter(Boolean).slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}

function write(items) {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items.slice(0, LIMIT)));
    window.dispatchEvent(new Event(WISHLIST_EVENT));
    return true;
  } catch {
    return false;
  }
}

export const isWishlisted = (id) => readWishlist().some((item) => item.id === id);

/** Add or remove one product. Returns the new saved state. */
export function toggleWishlist(product) {
  const items = readWishlist();
  if (items.some((item) => item.id === product.id)) {
    write(items.filter((item) => item.id !== product.id));
    return false;
  }
  const entry = clean(product);
  return entry ? write([entry, ...items]) : false;
}

export function removeFromWishlist(id) {
  write(readWishlist().filter((item) => item.id !== id));
}
