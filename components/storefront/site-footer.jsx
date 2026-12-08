import Link from 'next/link';
import { InstagramIcon, TiktokIcon, WhatsappIcon } from './icons.jsx';
import { whatsappLink } from '@/lib/site-content.js';
import { categoryHref } from '@/lib/storefront-links.js';

const FOOTER_CATEGORY_LIMIT = 6;

export default function SiteFooter({ content, categories = [], onlineEnabled, profilesEnabled }) {
  const orderHref = whatsappLink(content, content['contact.order_message']);
  const facebook = /^https:\/\//.test(String(content['contact.facebook_url'] || '').trim()) ? content['contact.facebook_url'].trim() : '';
  return (
    <footer className="sf-footer" id="footer">
      <div className="sf-wrap sf-footer-grid">
        <div className="sf-footer-brand">
          <p className="sf-footer-name">{content['shop.name']}</p>
          <p>{content['footer.description']}</p>
          <div className="sf-social">
            <a href={content['contact.instagram_url']} target="_blank" rel="noopener" aria-label={`${content['shop.name']} on Instagram`}><InstagramIcon size={17} /></a>
            <a href={content['contact.tiktok_url']} target="_blank" rel="noopener" aria-label={`${content['shop.name']} on TikTok`}><TiktokIcon size={16} /></a>
            <a href={orderHref} target="_blank" rel="noopener" aria-label={`Message ${content['shop.short_name']} on WhatsApp`}><WhatsappIcon size={16} /></a>
            {facebook && <a href={facebook} target="_blank" rel="noopener" aria-label={`${content['shop.name']} on Facebook`}>f</a>}
          </div>
        </div>
        <nav className="sf-footer-col" aria-label="Shop categories">
          <h2>{content['footer.shop_heading']}</h2>
          {categories.slice(0, FOOTER_CATEGORY_LIMIT).map((category) => <Link key={category.slug} href={categoryHref(category, onlineEnabled)}>{category.name}</Link>)}
          <Link href="/categories">All categories</Link>
        </nav>
        <nav className="sf-footer-col" aria-label="Customer service">
          <h2>Customer service</h2>
          {onlineEnabled && <Link href="/store/orders?track=1">Track your order</Link>}
          {onlineEnabled && <Link href="/store/cart">Your bag</Link>}
          <Link href="/wishlist">Wishlist</Link>
          {profilesEnabled && <Link href="/store/account">My profile</Link>}
          <Link href="/contact">Delivery &amp; pickup</Link>
        </nav>
        <div className="sf-footer-col">
          <h2>{content['footer.reach_heading']}</h2>
          <a href={orderHref} target="_blank" rel="noopener">WhatsApp {content['contact.phone_display']}</a>
          <a href={content['contact.instagram_url']} target="_blank" rel="noopener">Instagram {content['contact.instagram_handle']}</a>
          <Link href="/about">About us</Link>
          <address>{[content['contact.street_address'], content['shop.address']].filter(Boolean).join(', ')}</address>
        </div>
      </div>
      <div className="sf-wrap sf-footer-bottom">
        <span>© {new Date().getFullYear()} {content['shop.name']}. All rights reserved.</span>
        <span>{content['footer.note']}</span>
      </div>
    </footer>
  );
}
