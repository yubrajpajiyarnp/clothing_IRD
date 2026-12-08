import Link from 'next/link';
import StoreSiteShell from '@/components/storefront/store-site-shell.jsx';
import { CONTENT_DEFAULTS } from '@/lib/site-content.js';
import { categoryHref } from '@/lib/storefront-links.js';
import { defaultTheme } from '@/lib/storefront-templates.js';
import { loadStorefrontFrame } from '@/lib/storefront-frame.js';

/**
 * Branded 404 for every unknown address (Next sends the 404 status and a
 * noindex tag). Shoppers get a way back into the shop instead of a staff login
 * link; staff still have one at the bottom.
 */
export default async function NotFound() {
  let frame = { content: CONTENT_DEFAULTS, categories: [], onlineEnabled: false, profilesEnabled: false, theme: defaultTheme() };
  try {
    frame = await loadStorefrontFrame();
  } catch {
    // A database hiccup must not turn the 404 page into a 500.
  }
  return (
    <StoreSiteShell {...frame}>
      <div className="sf-wrap sf-lost">
        <p className="sf-code" aria-hidden="true">404</p>
        <h1>We couldn’t find that page</h1>
        <p>The link may be old or mistyped. The rest of the shop is right here.</p>
        <nav className="sf-pill-links" aria-label="Back to the shop" style={{ justifyContent: 'center' }}>
          <Link className="sf-btn sf-btn-primary" href="/">Go to home</Link>
          {frame.categories.slice(0, 6).map((category) => <Link key={category.slug} className="sf-btn sf-btn-outline" href={categoryHref(category, frame.onlineEnabled)}>{category.name}</Link>)}
          <Link className="sf-btn sf-btn-outline" href="/contact">Contact</Link>
        </nav>
        <p style={{ marginTop: '1.5rem', fontSize: '0.8rem' }}><Link className="sf-link" href="/login">Staff sign in</Link></p>
      </div>
    </StoreSiteShell>
  );
}
