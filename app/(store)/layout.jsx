import StoreSiteShell from '@/components/storefront/store-site-shell.jsx';
import { getSiteContent } from '@/lib/site-content.js';
import { pageMetadata, siteOrigin } from '@/lib/seo.js';
import { loadStorefrontFrame } from '@/lib/storefront-frame.js';
import Database from '@/lib/db/index';

// The shell reads the live category list, the owner's copy and the published
// theme, so every storefront page renders per request.
export const dynamic = 'force-dynamic';

/** Site-wide defaults. Every page overrides title, description and canonical. */
export async function generateMetadata() {
  const [content, origin] = await Promise.all([getSiteContent(Database.getInstance()), siteOrigin()]);
  const verification = String(content['seo.google_verification'] || '').replace(/[^A-Za-z0-9_-]/g, '');
  return {
    metadataBase: new URL(origin),
    ...pageMetadata({ origin, content, title: content['seo.home_title'], description: content['seo.home_description'], path: '/' }),
    applicationName: content['shop.name'],
    ...(verification ? { verification: { google: verification } } : {}),
  };
}

/** Public storefront shell: every page inside is themed by the published template. */
export default async function StoreLayout({ children }) {
  const [frame, origin] = await Promise.all([loadStorefrontFrame(), siteOrigin()]);
  return <StoreSiteShell {...frame} origin={origin}>{children}</StoreSiteShell>;
}
