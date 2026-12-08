import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import StoreHome from '@/components/storefront/store-home.jsx';
import StoreSiteShell from '@/components/storefront/store-site-shell.jsx';
import CategoryCatalog from '@/components/storefront/category-catalog.jsx';
import PageHeader from '@/components/storefront/page-header.jsx';
import { requireAuth } from '@/lib/api-guard.js';
import Database from '@/lib/db/index.js';
import { getProductsByCategoryId } from '@/lib/storefront.js';
import { loadStorefrontFrame } from '@/lib/storefront-frame.js';
import { getThemeState } from '@/lib/storefront-theme.js';
import { TEMPLATES, defaultTheme, normalizeTheme } from '@/lib/storefront-templates.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Storefront preview', robots: { index: false, follow: false } };

/**
 * Staff-only preview of the storefront in an unpublished theme. Renders the
 * saved draft (or the published theme), optionally switched to another
 * template, with live catalogue data. Nothing here is visible to shoppers.
 */
export default async function WebsitePreviewPage({ searchParams }) {
  const request = new Request('http://localhost/website-preview', { headers: await headers() });
  const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'cms.manage' });
  if (auth.error) notFound();
  const { source = 'draft', template, page = 'home' } = await searchParams;

  const db = Database.getInstance();
  const [frame, state] = await Promise.all([loadStorefrontFrame(), getThemeState(db)]);
  let theme = source === 'published' ? state.published : state.draft;
  // Trying a template keeps the shop's own banners, logo and announcement.
  if (TEMPLATES[template] && template !== theme.template) {
    theme = normalizeTheme({ ...defaultTheme(template), logo: theme.logo, hero: theme.hero, announcement: theme.announcement });
  }

  let body;
  if (page === 'category' && frame.categories.length) {
    const category = frame.categories.find((item) => item.productCount > 0) || frame.categories[0];
    const products = await getProductsByCategoryId(category.id);
    body = <>
      <PageHeader crumbs={[{ name: 'Home', path: '/' }, { name: category.name, path: `/shop/${category.slug}` }]} title={category.name}>
        <p>{category.description || `Shop ${category.name.toLowerCase()} from ${frame.content['shop.name']}.`}</p>
      </PageHeader>
      <CategoryCatalog category={category} categories={frame.categories} products={products} onlineEnabled={frame.onlineEnabled} emptyNote={frame.content['category.empty_note']} />
    </>;
  } else {
    body = <StoreHome theme={theme} categories={frame.categories} content={frame.content} onlineEnabled={frame.onlineEnabled} />;
  }
  return <StoreSiteShell {...frame} theme={theme}>{body}</StoreSiteShell>;
}
