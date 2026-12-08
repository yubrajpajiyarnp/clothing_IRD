import Link from 'next/link';
import SiteHeader, { WhatsappFloat } from '@/components/storefront/site-header.jsx';
import ThemeRoot from '@/components/storefront/theme-root.jsx';
import JsonLd from '@/components/storefront/json-ld.jsx';
import StoreAnalytics from '@/components/storefront/store-analytics.jsx';
import SiteFooter from '@/components/storefront/site-footer.jsx';
import { businessGraph } from '@/lib/seo.js';
import { toPublicImageUrl } from '@/lib/public-image-url.js';
import { LOGO_IMAGE } from '@/lib/storefront-links.js';

const GA_ID = /^G-[A-Z0-9]{4,20}$/;

/** Logo for this theme: the theme's own, else the shop logo, else the shipped one. */
export function themeLogo(theme, content) {
  return toPublicImageUrl(theme.logo) || toPublicImageUrl(content['shop.logo']) || LOGO_IMAGE;
}

/**
 * The frame of every customer page: announcement, header, footer. One shell
 * for the public site and the online shop, so every template is consistent
 * from the home page to checkout.
 */
export default function StoreSiteShell({ children, theme, categories, content, onlineEnabled, profilesEnabled, origin, mainClassName }) {
  const gaId = String(content['seo.ga_id'] || '').trim().toUpperCase();
  const announcement = Boolean(theme.announcement.text);

  return (
    <ThemeRoot theme={theme}>
      <a className="sf-skip" href="#sf-main">Skip to content</a>
      {origin && <JsonLd data={businessGraph(origin, content, categories)} />}
      {origin && GA_ID.test(gaId) && <StoreAnalytics id={gaId} />}
      {announcement && (
        <div className="sf-announcement">
          {theme.announcement.href
            ? <Link href={theme.announcement.href}>{theme.announcement.text}</Link>
            : <p>{theme.announcement.text}</p>}
        </div>
      )}
      <SiteHeader categories={categories} content={content} onlineEnabled={onlineEnabled} profilesEnabled={profilesEnabled} logo={themeLogo(theme, content)} />
      <main id="sf-main" className={mainClassName}>{children}</main>
      <SiteFooter content={content} categories={categories} onlineEnabled={onlineEnabled} profilesEnabled={profilesEnabled} />
      <WhatsappFloat content={content} />
    </ThemeRoot>
  );
}
