'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { categoryHref } from '@/lib/storefront-links.js';
import { readBag, writeBag } from '@/lib/store-bag.js';
import { clearCheckoutDraft, saveAccountBag } from '@/lib/store-account-cart.js';
import { signInHref } from '@/lib/store-return-path.js';
import { WISHLIST_EVENT, readWishlist } from '@/lib/store-wishlist.js';
import { WhatsappIcon } from './icons.jsx';

const NAV_CATEGORY_LIMIT = 6;

/** Same link the server builds; duplicated here so the header stays a client component. */
function waHref(content, message) {
  const number = String(content['contact.whatsapp_number'] || '').replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function useStoredCount(read, events) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const update = () => setCount(read());
    update();
    events.forEach((name) => window.addEventListener(name, update));
    return () => events.forEach((name) => window.removeEventListener(name, update));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return count;
}

/**
 * Storefront header. One markup for every template; the template's
 * `data-header` arrangement (search, split, centered, classic) is CSS.
 */
export default function SiteHeader({ categories = [], content = {}, onlineEnabled = false, profilesEnabled = false, logo }) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [query, setQuery] = useState('');
  const megaRef = useRef(null);
  const searchRef = useRef(null);
  const bagCount = useStoredCount(() => readBag().reduce((sum, line) => sum + line.quantity, 0), ['shop-bag-change', 'storage']);
  const wishCount = useStoredCount(() => readWishlist().length, [WISHLIST_EVENT, 'storage']);

  useEffect(() => {
    const outside = (event) => { if (!megaRef.current?.contains(event.target)) setMegaOpen(false); };
    const escape = (event) => { if (event.key === 'Escape') { setMegaOpen(false); setDrawerOpen(false); setSearchOpen(false); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);
  useEffect(() => { document.body.style.overflow = drawerOpen ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [drawerOpen]);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);

  const close = () => { setDrawerOpen(false); setMegaOpen(false); setSearchOpen(false); };
  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    close();
    router.push(`/search?q=${encodeURIComponent(value)}`);
  };
  const current = (href) => (pathname === href ? 'page' : undefined);
  const navCategories = categories.slice(0, NAV_CATEGORY_LIMIT);
  const menuColumns = categories.length > 16 ? 4 : categories.length > 8 ? 3 : 2;
  const shopName = content['shop.short_name'] || content['shop.name'];

  const searchForm = (id) => (
    <form className="sf-search" role="search" action="/search" method="get" onSubmit={submitSearch}>
      <label htmlFor={id} className="sr-only">Search products</label>
      <Search aria-hidden="true" />
      <input ref={id === 'sf-search-bar' ? searchRef : undefined} id={id} name="q" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
        placeholder="Search for products, brands and more" maxLength={100} autoComplete="off" />
    </form>
  );

  const categoryLinks = (
    <>
      {navCategories.map((category) => {
        const href = categoryHref(category, onlineEnabled);
        return <Link key={category.slug} href={href} aria-current={current(href)} onClick={close}>{category.name}</Link>;
      })}
      {categories.length > 0 && (
        <div className={`sf-mega${megaOpen ? ' is-open' : ''}`} ref={megaRef}>
          <button type="button" aria-expanded={megaOpen} aria-controls="sf-mega-panel" onClick={() => setMegaOpen((open) => !open)}>
            {categories.length > NAV_CATEGORY_LIMIT ? 'More' : 'Categories'} <ChevronDown aria-hidden="true" />
          </button>
          {megaOpen && (
            <div className="sf-mega-panel" id="sf-mega-panel" style={{ '--sf-mega-cols': menuColumns }}>
              <p className="sf-mega-title">Shop by category</p>
              <div className="sf-mega-grid">
                {categories.map((category) => (
                  <Link key={category.slug} href={categoryHref(category, onlineEnabled)} onClick={close}>
                    <span>{category.name}</span>{category.productCount > 0 && <small>{category.productCount}</small>}
                  </Link>
                ))}
              </div>
              <Link className="sf-mega-all" href="/categories" onClick={close}>View all categories</Link>
            </div>
          )}
        </div>
      )}
    </>
  );

  return (
    <header className="sf-header">
      <div className="sf-header-main sf-wrap">
        <button className="sf-icon-btn sf-menu-btn" type="button" onClick={() => setDrawerOpen(true)} aria-label="Open menu" aria-expanded={drawerOpen} aria-controls="sf-drawer"><Menu aria-hidden="true" /></button>
        <Link className="sf-brand" href="/" aria-label={`${content['shop.name']} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" width="40" height="40" />
          <span className="sf-brand-text"><strong>{shopName}</strong>{content['shop.brand_sub'] && <small>{content['shop.brand_sub']}</small>}</span>
        </Link>
        <nav className="sf-nav" aria-label="Main">
          <Link href="/" aria-current={current('/')}>Home</Link>
          {categoryLinks}
          {onlineEnabled && <Link href="/store" aria-current={current('/store')}>Shop all</Link>}
        </nav>
        <div className="sf-header-search">{searchForm('sf-search-inline')}</div>
        <div className="sf-actions">
          <button className="sf-icon-btn sf-search-btn" type="button" onClick={() => setSearchOpen((open) => !open)} aria-label="Search" aria-expanded={searchOpen} aria-controls="sf-search-row"><Search aria-hidden="true" /></button>
          {profilesEnabled && <ProfileMenu onlineEnabled={onlineEnabled} />}
          <Link className="sf-icon-btn sf-action" href="/wishlist" aria-label={`Wishlist${wishCount ? `, ${wishCount} saved` : ''}`}>
            <Heart aria-hidden="true" /><span>Wishlist</span>{wishCount > 0 && <b className="sf-badge">{wishCount}</b>}
          </Link>
          {onlineEnabled
            ? <Link className="sf-icon-btn sf-action" href="/store/cart" aria-label={`Bag${bagCount ? `, ${bagCount} items` : ''}`}><ShoppingBag aria-hidden="true" /><span>Bag</span>{bagCount > 0 && <b className="sf-badge">{bagCount}</b>}</Link>
            : <a className="sf-icon-btn sf-action" href={waHref(content, content['contact.order_message'])} target="_blank" rel="noopener" aria-label={content['home.cta_primary'] || 'Order on WhatsApp'}><WhatsappIcon size={20} /><span>Order</span></a>}
        </div>
      </div>
      <nav className="sf-nav-row" aria-label="Categories">
        <div className="sf-wrap">
          <Link href="/" aria-current={current('/')}>Home</Link>
          {categoryLinks}
          {onlineEnabled && <Link href="/store" aria-current={current('/store')}>Shop all</Link>}
        </div>
      </nav>
      {searchOpen && <div className="sf-search-row" id="sf-search-row"><div className="sf-wrap">{searchForm('sf-search-bar')}</div></div>}

      <div className={`sf-drawer${drawerOpen ? ' is-open' : ''}`} id="sf-drawer" aria-hidden={!drawerOpen} inert={!drawerOpen}>
        <button type="button" className="sf-drawer-scrim" tabIndex={-1} aria-label="Close menu" onClick={close} />
        <div className="sf-drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="sf-drawer-head">
            <strong>{shopName}</strong>
            <button className="sf-icon-btn" type="button" onClick={close} aria-label="Close menu"><X aria-hidden="true" /></button>
          </div>
          {searchForm('sf-search-drawer')}
          <nav aria-label="Menu">
            <Link href="/" onClick={close}>Home</Link>
            {onlineEnabled && <Link href="/store" onClick={close}>Shop all products</Link>}
            <p className="sf-drawer-label">Categories</p>
            {categories.map((category) => <Link key={category.slug} href={categoryHref(category, onlineEnabled)} onClick={close}>{category.name}</Link>)}
            <Link href="/categories" onClick={close}>All categories</Link>
            <p className="sf-drawer-label">Help</p>
            <Link href="/wishlist" onClick={close}>Wishlist</Link>
            {profilesEnabled && <Link href="/store/account/orders" onClick={close}>My orders</Link>}
            {onlineEnabled && <Link href="/store/orders?track=1" onClick={close}>Track order</Link>}
            {profilesEnabled && <Link href="/store/account" onClick={close}>My profile / Sign in</Link>}
            <Link href="/about" onClick={close}>About us</Link>
            <Link href="/contact" onClick={close}>Contact</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

/**
 * Profile menu (customer profiles on). Shows who is signed in, My orders and
 * the account links; signing out uses the existing storefront logout.
 */
function ProfileMenu({ onlineEnabled }) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState(undefined);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    if (customer === undefined) {
      fetch('/api/storefront/session', { cache: 'no-store' }).then((r) => r.json()).then((d) => setCustomer(d.customer || null)).catch(() => setCustomer(null));
    }
    const away = (event) => { if (ref.current && !ref.current.contains(event.target)) setOpen(false); };
    const esc = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open, customer]);
  const signOut = async () => {
    // The bag is kept in the account and then cleared from this device; if saving fails it stays here.
    try { await saveAccountBag(); writeBag([]); clearCheckoutDraft(); } catch { /* keep the bag on this device */ }
    await fetch('/api/storefront/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
    setCustomer(null);
    setOpen(false);
    window.location.assign('/store/account');
  };
  const item = (href, label) => <Link role="menuitem" href={href} onClick={() => setOpen(false)}>{label}</Link>;
  return (
    <div className="sf-profile" ref={ref}>
      <button type="button" className="sf-icon-btn sf-action" aria-haspopup="menu" aria-expanded={open} aria-controls="sf-profile-menu" aria-label="Your profile menu" onClick={() => setOpen((v) => !v)}>
        <User aria-hidden="true" /><span>Profile</span>
      </button>
      {open && (
        <div className="sf-profile-menu" id="sf-profile-menu" role="menu" aria-label="Profile">
          <p className="sf-profile-who">{customer === undefined ? 'Loading…' : customer ? `Hello, ${customer.name}` : 'Welcome'}</p>
          {customer ? item('/store/account', 'My profile') : item(signInHref(pathname), 'Sign in or create a profile')}
          {item('/store/account/orders', 'My orders')}
          {onlineEnabled && item('/store/orders?track=1', 'Track orders')}
          {item('/wishlist', 'Wishlist')}
          {item('/store/account/orders?filter=returned', 'Returns and refunds')}
          {item('/contact', 'Customer support')}
          {customer && <button type="button" role="menuitem" onClick={signOut}>Log out</button>}
        </div>
      )}
    </div>
  );
}

export function WhatsappFloat({ content = {} }) {
  return (
    <a className="sf-whatsapp" href={waHref(content, content['contact.order_message'])} target="_blank" rel="noopener" aria-label={content['home.cta_primary'] || 'Message us on WhatsApp'}>
      <WhatsappIcon size={24} />
    </a>
  );
}
