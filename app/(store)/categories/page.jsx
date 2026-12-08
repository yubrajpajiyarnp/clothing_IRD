import CategoryTile from '@/components/storefront/category-tile.jsx';
import PageHeader from '@/components/storefront/page-header.jsx';
import { getStorefrontCategories, isOnlineOrderingEnabled } from '@/lib/storefront.js';
import { getSiteContent } from '@/lib/site-content.js';
import { pageMetadata, siteOrigin } from '@/lib/seo.js';
import Database from '@/lib/db/index';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const [content, origin] = await Promise.all([getSiteContent(Database.getInstance()), siteOrigin()]);
  return pageMetadata({
    origin,
    content,
    title: `All categories | ${content['shop.short_name']}`,
    description: `Browse every category at ${content['shop.name']} in ${content['shop.city']}.`,
    path: '/categories',
  });
}

/** Every storefront category on one page, so the home page can show only a few. */
export default async function CategoriesPage() {
  const [categories, onlineEnabled] = await Promise.all([getStorefrontCategories(), isOnlineOrderingEnabled()]);

  return (
    <>
      <PageHeader crumbs={[{ name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }]} title="All categories">
        <p>{categories.length} {categories.length === 1 ? 'category' : 'categories'} to explore.</p>
      </PageHeader>
      <section className="sf-wrap sf-page-body" aria-label="Categories">
        {categories.length
          ? <div className="sf-category-grid">{categories.map((category) => <CategoryTile key={category.slug} category={category} onlineEnabled={onlineEnabled} />)}</div>
          : <div className="sf-empty"><h2>No categories yet</h2><p>New collections are on their way.</p></div>}
      </section>
    </>
  );
}
