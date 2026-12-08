import Link from 'next/link';
import { notFound } from 'next/navigation';
import CategoryCatalog from '@/components/storefront/category-catalog.jsx';
import JsonLd from '@/components/storefront/json-ld.jsx';
import PageHeader from '@/components/storefront/page-header.jsx';
import { getCategoryBySlug, getProductsByCategoryId, getStorefrontCategories, isOnlineOrderingEnabled } from '@/lib/storefront.js';
import { getSiteContent, whatsappLink } from '@/lib/site-content.js';
import { breadcrumbLd, describe, itemListLd, pageMetadata, siteOrigin } from '@/lib/seo.js';
import Database from '@/lib/db/index';

export const dynamic = 'force-dynamic';

/** The owner's own category text when written; otherwise one plain, honest sentence. */
function categoryIntro(category, content) {
  if (category.description) return category.description;
  return `Shop ${category.name.toLowerCase()} from ${content['shop.name']} in ${content['shop.city']}. New pieces arrive often.`;
}

/**
 * One page per catalogue category. Adding a category in the back office puts a
 * new page here automatically — nothing to wire up by hand.
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [category, content, origin] = await Promise.all([
    getCategoryBySlug(slug),
    getSiteContent(Database.getInstance()),
    siteOrigin(),
  ]);
  // Thrown here, before the page streams, so the response carries a real 404 status.
  if (!category) notFound();
  return pageMetadata({
    origin,
    content,
    title: `${category.name} in ${content['shop.city']} | ${content['shop.short_name']}`,
    description: describe(categoryIntro(category, content), content),
    path: `/shop/${category.slug}`,
    image: category.image,
    imageAlt: `${category.name} from ${content['shop.name']}`,
  });
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const [category, content, origin] = await Promise.all([
    getCategoryBySlug(slug),
    getSiteContent(Database.getInstance()),
    siteOrigin(),
  ]);
  if (!category) notFound();

  const [products, onlineEnabled, categories] = await Promise.all([getProductsByCategoryId(category.id), isOnlineOrderingEnabled(), getStorefrontCategories()]);

  return (
    <>
      <JsonLd data={breadcrumbLd(origin, [{ name: 'Home', path: '/' }, { name: category.name, path: `/shop/${category.slug}` }])} />
      {products.length > 0 && <JsonLd data={itemListLd(origin, category.name, products)} />}
      <PageHeader crumbs={[{ name: 'Home', path: '/' }, { name: category.name, path: `/shop/${category.slug}` }]} title={category.name}>
        <p>{categoryIntro(category, content)}</p>
      </PageHeader>

      <CategoryCatalog category={category} categories={categories} products={products} onlineEnabled={onlineEnabled} emptyNote={content['category.empty_note']} />

      <section className="sf-section sf-wrap">
        <div className="sf-cta">
          <h2>{content['category.cta_title']}</h2>
          <p>{content['category.cta_body']}</p>
          {onlineEnabled
            ? <Link className="sf-btn sf-btn-primary" href="/store">Shop online</Link>
            : <a className="sf-btn sf-btn-primary" href={whatsappLink(content, content['contact.order_message'])} target="_blank" rel="noopener">{content['category.cta_button']}</a>}
        </div>
      </section>
    </>
  );
}
