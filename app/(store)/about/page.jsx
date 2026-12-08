import Link from 'next/link';
import { InstagramIcon, TiktokIcon, WhatsappIcon } from '@/components/storefront/icons.jsx';
import JsonLd from '@/components/storefront/json-ld.jsx';
import PageHeader from '@/components/storefront/page-header.jsx';
import { themeLogo } from '@/components/storefront/store-site-shell.jsx';
import { categoryHref } from '@/lib/storefront-links.js';
import { toPublicImageUrl } from '@/lib/public-image-url.js';
import { getSiteContent, paragraphs, whatsappLink } from '@/lib/site-content.js';
import { breadcrumbLd, pageMetadata, siteOrigin, snippet } from '@/lib/seo.js';
import { loadStorefrontFrame } from '@/lib/storefront-frame.js';
import Database from '@/lib/db/index';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const [content, origin] = await Promise.all([getSiteContent(Database.getInstance()), siteOrigin()]);
  return pageMetadata({
    origin,
    content,
    title: `About ${content['shop.name']} | ${content['shop.city']}`,
    description: snippet(paragraphs(content['about.story_body'])[0] || content['shop.intro']),
    path: '/about',
    image: content['shop.logo'],
  });
}

export default async function AboutPage() {
  const [{ content, categories, theme, onlineEnabled }, origin] = await Promise.all([loadStorefrontFrame(), siteOrigin()]);
  // The story photo: the first banner, a category photo, else the logo.
  const photo = toPublicImageUrl(theme.hero.slides.find((slide) => slide.image)?.image) || categories.find((category) => category.image)?.image || themeLogo(theme, content);

  return (
    <>
      <JsonLd data={breadcrumbLd(origin, [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])} />
      <PageHeader crumbs={[{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]} title={content['about.banner_title']}>
        <p>{content['about.banner_lede']}</p>
      </PageHeader>

      <section className="sf-wrap sf-story" id="story">
        <div className="sf-story-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt={`${content['shop.name']}`} />
        </div>
        <div className="sf-story-copy">
          <h2>{content['about.story_title']}</h2>
          {paragraphs(content['about.story_body']).map((para, index) => (
            // Owner-written prose with no stable ids of its own.
            <p key={index}>{para}</p>
          ))}
          <p className="sf-signature">{content['about.signature']}</p>
          {categories.length > 0 && <nav className="sf-pill-links" aria-label="Shop our collection">
            {categories.map((category) => <Link key={category.slug} className="sf-btn sf-btn-outline sf-btn-small" href={categoryHref(category, onlineEnabled)}>{category.name}</Link>)}
          </nav>}
        </div>
      </section>

      <section className="sf-section sf-wrap" id="contact" aria-labelledby="about-contact-title">
        <div className="sf-section-head">
          <div>
            <p className="sf-eyebrow">{content['about.contact_tag']}</p>
            <h2 id="about-contact-title">{content['about.contact_title']}</h2>
          </div>
          <Link className="sf-link" href="/contact">Delivery, pickup &amp; FAQs</Link>
        </div>
        <div className="sf-contact-grid">
          <a className="sf-contact-card" href={whatsappLink(content, content['contact.order_message'])} target="_blank" rel="noopener">
            <span><WhatsappIcon size={20} /></span><h3>WhatsApp</h3><p>{content['contact.phone_display']}</p>
          </a>
          <a className="sf-contact-card" href={content['contact.instagram_url']} target="_blank" rel="noopener">
            <span><InstagramIcon size={18} /></span><h3>Instagram</h3><p>{content['contact.instagram_handle']}</p>
          </a>
          <a className="sf-contact-card" href={content['contact.tiktok_url']} target="_blank" rel="noopener">
            <span><TiktokIcon size={17} /></span><h3>TikTok</h3><p>{content['contact.tiktok_handle']}</p>
          </a>
        </div>
      </section>
    </>
  );
}
