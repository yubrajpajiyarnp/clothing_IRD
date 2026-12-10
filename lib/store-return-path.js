/**
 * Where a shopper returns after signing in or registering. Only same-site
 * storefront paths are accepted: no other origin, no protocol-relative or
 * backslash tricks, no admin or API paths, and never the sign-in page itself
 * (which would loop). Anything else falls back to null.
 */
const ALLOWED = [/^\/$/, /^\/store(\/|$)/, /^\/shop(\/|$)/, /^\/products(\/|$)/, /^\/categories(\/|$)/, /^\/search(\/|$)/, /^\/wishlist(\/|$)/, /^\/about(\/|$)/, /^\/contact(\/|$)/];

export function safeReturnPath(value) {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw || raw.length > 300 || !raw.startsWith('/') || raw.startsWith('//') || /[\\\s\u0000-\u001f]/.test(raw)) return null;
  let url;
  try { url = new URL(raw, 'http://store.invalid'); } catch { return null; }
  if (url.origin !== 'http://store.invalid') return null;
  const path = url.pathname;
  if (/^\/store\/account\/?$/.test(path)) return null; // the sign-in page: would loop
  if (!ALLOWED.some((re) => re.test(path))) return null;
  return path + url.search + url.hash;
}

/** Link to sign in (or register) and come back to `returnTo`. */
export function signInHref(returnTo, mode = 'login') {
  const next = safeReturnPath(returnTo);
  const params = new URLSearchParams();
  if (mode === 'register') params.set('mode', 'register');
  if (next) params.set('next', next);
  const q = params.toString();
  return `/store/account${q ? `?${q}` : ''}`;
}
