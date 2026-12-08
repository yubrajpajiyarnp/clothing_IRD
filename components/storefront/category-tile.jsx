import Link from 'next/link';
import { categoryHref } from '@/lib/storefront-links.js';

/** Photo tile for one category: home collections and the all-categories page. */
export default function CategoryTile({ category, onlineEnabled, size = 'default' }) {
  return (
    <Link className={`sf-collection sf-collection--${size}`} href={categoryHref(category, onlineEnabled)}>
      <span className="sf-collection-media">
        {category.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={category.image} alt="" loading="lazy" decoding="async" />
        ) : <span className="sf-collection-placeholder" aria-hidden="true">{category.name.slice(0, 1)}</span>}
      </span>
      <span className="sf-collection-copy">
        <strong>{category.name}</strong>
        <small>{category.productCount ? `${category.productCount} ${category.productCount === 1 ? 'style' : 'styles'}` : 'Coming soon'}</small>
        <span className="sf-collection-cta">Shop now</span>
      </span>
    </Link>
  );
}

/** Small round category link for the category navigation rail. */
export function CategoryChip({ category, onlineEnabled }) {
  return (
    <Link className="sf-chip" href={categoryHref(category, onlineEnabled)}>
      <span className="sf-chip-media">
        {category.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={category.image} alt="" loading="lazy" decoding="async" width="96" height="96" />
        ) : <span aria-hidden="true">{category.name.slice(0, 1)}</span>}
      </span>
      <span className="sf-chip-label">{category.name}</span>
    </Link>
  );
}
