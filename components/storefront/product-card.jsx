import Link from 'next/link';
import { formatCurrency } from '@/lib/currency';
import WishlistButton from './wishlist-button.jsx';

/**
 * Product tile shared by every template, listing and rail. The template's
 * `data-card` style (compact, editorial, minimal, clean) is CSS only.
 */
export default function ProductCard({ product, onlineEnabled = false, headingLevel = 3, priority = false }) {
  const Heading = `h${headingLevel}`;
  const canOrderOnline = onlineEnabled && product.onlineReady;
  const href = `/products/${product.slug}`;
  return (
    <article className="sf-card">
      <div className="sf-card-media">
        <Link href={href} tabIndex={-1} aria-hidden="true">
          {product.image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={product.image} alt="" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" width="600" height="800" />
          ) : (
            <span className="sf-card-placeholder"><span>{product.name.slice(0, 1)}</span></span>
          )}
        </Link>
        {canOrderOnline && <span className="sf-tag">Online</span>}
        <WishlistButton product={{ id: product.id, href, name: product.name, image: product.image || '', price: product.price, label: product.categoryName || '' }} />
      </div>
      <div className="sf-card-body">
        {product.categoryName && <p className="sf-card-label">{product.categoryName}</p>}
        <Heading className="sf-card-title"><Link href={href}>{product.name}</Link></Heading>
        <p className="sf-card-price">{product.price > 0 ? formatCurrency(product.price) : canOrderOnline ? 'See options' : 'Price on request'}</p>
      </div>
    </article>
  );
}
