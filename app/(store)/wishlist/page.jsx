import PageHeader from '@/components/storefront/page-header.jsx';
import WishlistView from '@/components/storefront/wishlist-view.jsx';

export const metadata = { title: 'Wishlist', robots: { index: false, follow: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHeader crumbs={[{ name: 'Home', path: '/' }, { name: 'Wishlist', path: '/wishlist' }]} title="Your wishlist">
        <p>Saved in this browser. Prices and stock are confirmed on each product page.</p>
      </PageHeader>
      <section className="sf-wrap sf-page-body"><WishlistView /></section>
    </>
  );
}
