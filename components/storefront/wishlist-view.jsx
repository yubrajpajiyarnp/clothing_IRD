'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { WISHLIST_EVENT, readWishlist, removeFromWishlist } from '@/lib/store-wishlist.js';

export default function WishlistView() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    const update = () => setItems(readWishlist());
    update();
    window.addEventListener(WISHLIST_EVENT, update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener(WISHLIST_EVENT, update); window.removeEventListener('storage', update); };
  }, []);

  if (items === null) return <p className="sf-muted" role="status">Loading your wishlist…</p>;
  if (!items.length) {
    return (
      <div className="sf-empty">
        <h2>Nothing saved yet</h2>
        <p>Tap the heart on any product to keep it here for later.</p>
        <Link className="sf-btn sf-btn-primary" href="/categories">Start browsing</Link>
      </div>
    );
  }
  return (
    <>
      <p className="sf-muted" style={{ marginBottom: '1.25rem' }}>{items.length} saved {items.length === 1 ? 'item' : 'items'}</p>
      <div className="sf-grid">
        {items.map((item) => (
          <article className="sf-card" key={item.id}>
            <div className="sf-card-media">
              <Link href={item.href} tabIndex={-1} aria-hidden="true">
                {item.image
                  /* eslint-disable-next-line @next/next/no-img-element */
                  ? <img src={item.image} alt="" loading="lazy" decoding="async" width="600" height="800" />
                  : <span className="sf-card-placeholder"><span>{item.name.slice(0, 1)}</span></span>}
              </Link>
              <button type="button" className="sf-wishlist-item-remove" aria-label={`Remove ${item.name} from wishlist`} onClick={() => removeFromWishlist(item.id)}><X aria-hidden="true" /></button>
            </div>
            <div className="sf-card-body">
              {item.label && <p className="sf-card-label">{item.label}</p>}
              <h2 className="sf-card-title"><Link href={item.href}>{item.name}</Link></h2>
              {item.price > 0 && <p className="sf-card-price">{formatCurrency(item.price)}</p>}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
