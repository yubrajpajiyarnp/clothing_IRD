'use client';

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { WISHLIST_EVENT, isWishlisted, toggleWishlist } from '@/lib/store-wishlist.js';

/** Heart toggle that saves a product to this browser's wishlist. */
export default function WishlistButton({ product, className = 'sf-wish', withLabel = false }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const update = () => setSaved(isWishlisted(product.id));
    update();
    window.addEventListener(WISHLIST_EVENT, update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener(WISHLIST_EVENT, update); window.removeEventListener('storage', update); };
  }, [product.id]);
  const label = saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`;
  return (
    <button type="button" className={className} aria-pressed={saved} aria-label={label} title={label}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); setSaved(toggleWishlist(product)); }}>
      <Heart aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
      {withLabel && <span>{saved ? 'Saved' : 'Wishlist'}</span>}
    </button>
  );
}
