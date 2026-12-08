import Link from 'next/link';
import { Search } from 'lucide-react';
import PageHeader from '@/components/storefront/page-header.jsx';
import ProductCard from '@/components/storefront/product-card.jsx';
import { isOnlineOrderingEnabled, searchProducts } from '@/lib/storefront.js';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q.trim().slice(0, 100) : '';
  return { title: query ? `Search: ${query}` : 'Search', robots: { index: false, follow: true } };
}

/** Product search across the whole public catalogue. */
export default async function SearchPage({ searchParams }) {
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q.trim().slice(0, 100) : '';
  const [results, onlineEnabled] = await Promise.all([searchProducts(query), isOnlineOrderingEnabled()]);

  return (
    <div className="sf-search-page">
      <PageHeader crumbs={[{ name: 'Home', path: '/' }, { name: 'Search', path: '/search' }]} title={query ? `Results for “${query}”` : 'Search the shop'}>
        <form className="sf-search" role="search" action="/search" method="get">
          <label htmlFor="sf-search-page" className="sr-only">Search products</label>
          <Search aria-hidden="true" />
          <input id="sf-search-page" name="q" type="search" defaultValue={query} placeholder="Search for products, brands and more" maxLength={100} />
        </form>
      </PageHeader>
      <section className="sf-wrap sf-page-body" aria-live="polite">
        {query && <p className="sf-muted" style={{ marginBottom: '1.25rem' }}>{results.length} {results.length === 1 ? 'product' : 'products'} found{results.length === 48 ? ' (showing the first 48)' : ''}.</p>}
        {results.length > 0 ? (
          <div className="sf-grid">{results.map((product, index) => <ProductCard key={product.id} product={product} onlineEnabled={onlineEnabled} headingLevel={2} priority={index < 2} />)}</div>
        ) : query ? (
          <div className="sf-empty"><h2>No matches</h2><p>Try a shorter word, or browse by category.</p><Link className="sf-btn sf-btn-outline" href="/categories">Browse categories</Link></div>
        ) : (
          <div className="sf-empty"><p>Type a product, colour or category above.</p></div>
        )}
      </section>
    </div>
  );
}
