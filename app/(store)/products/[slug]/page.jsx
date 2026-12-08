import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import ProductCard from '@/components/storefront/product-card.jsx';
import JsonLd from '@/components/storefront/json-ld.jsx';
import { WhatsappIcon } from '@/components/storefront/icons.jsx';
import { getProductBySlug, getRelatedProducts, isOnlineOrderingEnabled } from '@/lib/storefront.js';
import { getSiteContent, orderMessageFor, whatsappLink } from '@/lib/site-content.js';
import { breadcrumbLd, describe, pageMetadata, productLd, siteOrigin, snippet } from '@/lib/seo.js';
import { formatCurrency } from '@/lib/currency';
import Database from '@/lib/db/index';
import { publicProduct } from '@/lib/retail-storefront.js';
import OnlinePurchasePanel, { ProductGallery } from '@/components/storefront/online-purchase-panel.jsx';
import ProductReviews from '@/components/storefront/product-reviews.jsx';
import { getProductReviewEligibility, getProductReviews } from '@/lib/product-reviews.js';
import { storeIdentity } from '@/lib/retail-public-security.js';
import WishlistButton from '@/components/storefront/wishlist-button.jsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [product, content, origin] = await Promise.all([
    getProductBySlug(slug),
    getSiteContent(Database.getInstance()),
    siteOrigin(),
  ]);
  // Thrown here, before the page streams, so the response carries a real 404 status.
  if (!product) notFound();
  const meta = pageMetadata({
    origin,
    content,
    title: product.seoTitle || `${product.name} | ${content['shop.short_name']} ${content['shop.city']}`,
    description: product.seoDescription ? snippet(product.seoDescription) : describe(product.summary || product.description, content),
    path: `/products/${product.slug}`,
    image: product.image,
    imageAlt: `${product.name} from ${content['shop.name']}`,
  });
  // A switched-off product keeps its address for shared links, but stays out of search.
  return product.available ? meta : { ...meta, robots: { index: false, follow: true } };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [product, content, origin] = await Promise.all([
    getProductBySlug(slug),
    getSiteContent(Database.getInstance()),
    siteOrigin(),
  ]);
  if (!product) notFound();

  const db = Database.getInstance();
  const [related, onlineEnabled, reviews, identity] = await Promise.all([
    product.available ? getRelatedProducts(product) : [],
    isOnlineOrderingEnabled(),
    getProductReviews(db, product.id),
    cookies().then(cookieStore => storeIdentity(db, { cookies: cookieStore })),
  ]);
  const reviewEligibility = product.available ? await getProductReviewEligibility(db, product.id, identity) : 'unavailable';
  const canOrderOnline = product.available && product.onlineReady && onlineEnabled;
  const onlineProduct = canOrderOnline ? await publicProduct(Database.getInstance(), product.slug) : null;
  const orderHref = whatsappLink(content, orderMessageFor(content, product.name));
  const crumbs = [{ name: 'Home', path: '/' }];
  if (product.categorySlug) crumbs.push({ name: product.categoryName, path: `/shop/${product.categorySlug}` });
  crumbs.push({ name: product.name, path: `/products/${product.slug}` });

  return (
    <>
      <JsonLd data={breadcrumbLd(origin, crumbs)} />
      {product.available && <JsonLd data={productLd(origin, content, product)} />}
      <div className="sf-wrap">
        <nav className="sf-crumbs" aria-label="Breadcrumb" style={{ marginTop: '1.25rem' }}>
          <ol>
            {crumbs.map((crumb, index) => (
              <li key={crumb.path}>{index < crumbs.length - 1 ? <Link href={crumb.path}>{crumb.name}</Link> : <span aria-current="page">{crumb.name}</span>}</li>
            ))}
          </ol>
        </nav>
      </div>

      <article className="sf-wrap product-page">
        <ProductGallery images={[product.image, ...(onlineProduct?.images || []).map((image) => image.url)]} name={product.name} />

        <div className="product-info">
          {product.categorySlug && <Link className="product-cat" href={`/shop/${product.categorySlug}`}>{product.categoryName}</Link>}
          <h1>{product.name}</h1>
          {product.available && !canOrderOnline ? (
            <p className="product-price">
              {product.price > 0 ? formatCurrency(product.price) : 'Price on request'}
              <small>This item is not available for online checkout yet.</small>
            </p>
          ) : !product.available ? (
            <p className="sold-out">Not available right now. Ask us about a restock.</p>
          ) : null}
          {(product.description || product.summary) && <p className="product-desc">{product.description || product.summary}</p>}

          {onlineProduct ? <OnlinePurchasePanel product={onlineProduct} /> : <div className="product-actions">
            {onlineEnabled && <Link className="sf-btn sf-btn-primary" href="/store">Shop products available online</Link>}
            <a className={onlineEnabled ? 'sf-btn sf-btn-outline' : 'sf-btn sf-btn-primary'} href={orderHref} target="_blank" rel="noopener"><WhatsappIcon size={17} /> Ask about this item</a>
          </div>}
          <div className="product-actions">
            <WishlistButton className="sf-wish-inline" withLabel product={{ id: product.id, href: `/products/${product.slug}`, name: product.name, image: product.image || '', price: product.price, label: product.categoryName || '' }} />
            {product.categorySlug && <Link className="sf-btn sf-btn-outline" href={`/shop/${product.categorySlug}`}>More {product.categoryName}</Link>}
          </div>

          <dl className="product-facts">
            <div><dt>How to buy</dt><dd>{canOrderOnline ? 'Choose your option and quantity, add it to your bag, and check out as a guest.' : 'This item is not published for online checkout. You can ask us about availability.'}</dd></div>
            <div><dt>Delivery &amp; pickup</dt><dd>{content['contact.delivery_note']}</dd></div>
            <div><dt>Questions</dt><dd>See our <Link href="/contact">contact &amp; ordering page</Link>.</dd></div>
          </dl>
        </div>
      </article>

      <div className="sf-wrap">
        <ProductReviews key={product.id} productId={product.id} initial={reviews} eligibility={reviewEligibility} />
      </div>

      {related.length > 0 && (
        <section className="sf-wrap related" aria-labelledby="related-heading">
          <h2 id="related-heading">You may also like</h2>
          <div className="sf-grid">
            {related.map((item) => <ProductCard key={item.id} product={item} onlineEnabled={onlineEnabled} />)}
          </div>
        </section>
      )}
    </>
  );
}
