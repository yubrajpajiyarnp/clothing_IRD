'use client';
import { useEffect, useState } from 'react';
import { apiJson } from '@/lib/authed-fetch';
import { Product } from '@/components/store/storefront';
import ThemeRoot from '@/components/storefront/theme-root.jsx';
import { defaultTheme } from '@/lib/storefront-templates.js';

/** Staff preview of one product's saved merchandising, in the published storefront theme. */
export default function Preview() {
  const [product, setProduct] = useState(null);
  const [theme, setTheme] = useState(() => defaultTheme());
  const [error, setError] = useState('');
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id');
    apiJson('/api/admin/storefront-theme').then((state) => setTheme(state.published)).catch(() => {});
    // Opened without a product (e.g. a bookmark): say so instead of asking the server for "null".
    if (!/^\d+$/.test(id || '')) { Promise.resolve().then(() => setError('Choose a product in Products › Storefront and use Preview to see it here.')); return; }
    apiJson(`/api/admin/commerce/product-merchandising?id=${encodeURIComponent(id)}&preview=1`).then(setProduct)
      .catch((e) => setError(e.message || e.error || 'Preview unavailable. Sign in with catalog permissions.'));
  }, []);
  return (
    <ThemeRoot theme={theme}>
      <div className="sf-wrap" style={{ paddingTop: '1rem' }}>
        <p role="status" className="sf-notice">Staff preview of saved content. This does not publish the product.</p>
        {error && <p role="alert" className="sf-notice sf-notice--error" style={{ marginTop: '.75rem' }}>{error}</p>}
      </div>
      {product && <Product initial={product} preview />}
    </ThemeRoot>
  );
}
