import StoreSiteShell from '@/components/storefront/store-site-shell.jsx';
import { loadStorefrontFrame } from '@/lib/storefront-frame.js';

// The cart-based online shop repeats the main catalogue, so it stays out of
// search; the public product pages live at /shop and /products.
export const metadata = { title: 'Online shop', description: 'Order from 99 Shop by Shahana for collection or delivery.', robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

/** Same shell and published template as the public site, so checkout feels like one store. */
export default async function Layout({ children }) {
  const frame = await loadStorefrontFrame();
  return <StoreSiteShell {...frame} mainClassName="storefront-main">{children}</StoreSiteShell>;
}
