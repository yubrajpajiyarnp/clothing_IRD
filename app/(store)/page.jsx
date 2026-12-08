import StoreHome from '@/components/storefront/store-home.jsx';
import { getSiteContent } from '@/lib/site-content.js';
import { pageMetadata, siteOrigin } from '@/lib/seo.js';
import { loadStorefrontFrame } from '@/lib/storefront-frame.js';
import Database from '@/lib/db/index';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const [content, origin] = await Promise.all([getSiteContent(Database.getInstance()), siteOrigin()]);
  return pageMetadata({ origin, content, title: content['seo.home_title'], description: content['seo.home_description'], path: '/' });
}

export default async function StoreHomePage() {
  const { theme, categories, content, onlineEnabled } = await loadStorefrontFrame();
  return <StoreHome theme={theme} categories={categories} content={content} onlineEnabled={onlineEnabled} />;
}
