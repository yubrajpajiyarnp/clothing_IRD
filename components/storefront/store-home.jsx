import Link from 'next/link';
import { MessageCircle, PackageCheck, ShieldCheck, Store, Truck } from 'lucide-react';
import HeroCarousel from '@/components/storefront/hero-carousel.jsx';
import ProductCard from '@/components/storefront/product-card.jsx';
import CategoryTile, { CategoryChip } from '@/components/storefront/category-tile.jsx';
import { InstagramIcon, WhatsappIcon } from '@/components/storefront/icons.jsx';
import { getFeaturedProducts, getTrendingProducts } from '@/lib/storefront.js';
import { categoryHref } from '@/lib/storefront-links.js';
import { toPublicImageUrl } from '@/lib/public-image-url.js';
import { paragraphs, whatsappLink } from '@/lib/site-content.js';
import { sectionTitle, visibleSections } from '@/lib/storefront-templates.js';

const PRODUCT_LIMIT = 8;

/**
 * Hero slides: the owner's banners when there are any; otherwise built from
 * live categories and products, so a new shop shows its own stock rather
 * than placeholder photography.
 */
function heroSlides(theme, content, categories, products, onlineEnabled) {
  const fallbackHref = onlineEnabled ? '/store' : '/categories';
  if (theme.hero.slides.length) {
    return theme.hero.slides.map((slide) => ({
      ...slide,
      image: toPublicImageUrl(slide.image) || '',
      cta_label: slide.cta_label || (slide.title ? 'Shop now' : ''),
      cta_href: slide.cta_href || fallbackHref,
    }));
  }
  const pictured = categories.filter((category) => category.image).slice(0, 3);
  if (pictured.length) {
    return pictured.map((category, index) => ({
      image: category.image,
      eyebrow: index === 0 ? content['home.eyebrow'] : 'Collection',
      title: index === 0 ? content['home.headline'] : category.name,
      subtitle: index === 0 ? content['shop.intro'] : (category.description || `Explore ${category.productCount} ${category.productCount === 1 ? 'style' : 'styles'} in ${category.name}.`),
      cta_label: index === 0 ? content['home.cta_secondary'] : `Shop ${category.name}`,
      cta_href: index === 0 ? fallbackHref : categoryHref(category, onlineEnabled),
    }));
  }
  const product = products.find((item) => item.image);
  return [{
    image: product?.image || '',
    eyebrow: content['home.eyebrow'],
    title: content['home.headline'],
    subtitle: content['shop.intro'],
    cta_label: content['home.cta_secondary'],
    cta_href: fallbackHref,
  }];
}

function SectionHead({ title, link, linkLabel = 'View all' }) {
  if (!title) return null;
  return (
    <div className="sf-section-head">
      <h2>{title}</h2>
      {link && <Link className="sf-link" href={link}>{linkLabel}</Link>}
    </div>
  );
}

export default async function StoreHome({ theme, categories, content, onlineEnabled }) {
  const shown = visibleSections(theme);
  const wants = (id) => shown.includes(id);
  const [newest, trending] = await Promise.all([
    wants('new_arrivals') || wants('hero') ? getFeaturedProducts(PRODUCT_LIMIT, { onlineOnly: onlineEnabled }) : [],
    wants('trending') ? getTrendingProducts(PRODUCT_LIMIT, { onlineOnly: onlineEnabled }) : [],
  ]);
  const orderHref = whatsappLink(content, content['contact.order_message']);
  const allHref = onlineEnabled ? '/store' : '/categories';
  const collections = [
    ...categories.filter((category) => category.image),
    ...categories.filter((category) => !category.image),
  ].slice(0, 6);
  const story = paragraphs(content['about.story_body']);
  const storyImage = toPublicImageUrl(theme.hero.slides.find((slide) => slide.image)?.image) || collections.find((category) => category.image)?.image || newest.find((product) => product.image)?.image;

  const slides = wants('hero') ? heroSlides(theme, content, categories, newest, onlineEnabled) : [];
  // The page always has one h1: the first banner's title, or the shop name for screen readers.
  const needsHeading = !slides[0]?.title;

  const render = {
    hero: () => <HeroCarousel slides={slides} />,

    categories: () => categories.length > 0 && (
      <section className="sf-section sf-wrap" aria-labelledby="sf-categories-title">
        <div className="sf-section-head"><h2 id="sf-categories-title">{sectionTitle(theme, 'categories')}</h2><Link className="sf-link" href="/categories">All categories</Link></div>
        <div className="sf-chip-rail">{categories.map((category) => <CategoryChip key={category.slug} category={category} onlineEnabled={onlineEnabled} />)}</div>
      </section>
    ),

    promo: () => (theme.promo.title || theme.promo.text) && (
      <section className="sf-promo" aria-label="Promotion">
        <div className="sf-wrap sf-promo-inner">
          <div>
            {theme.promo.title && <h2>{theme.promo.title}</h2>}
            {theme.promo.text && <p>{theme.promo.text}</p>}
          </div>
          {theme.promo.cta_label && <Link className="sf-btn sf-btn-light" href={theme.promo.cta_href || allHref}>{theme.promo.cta_label}</Link>}
        </div>
      </section>
    ),

    trending: () => trending.length > 0 && (
      <section className="sf-section sf-wrap" id="trending">
        <SectionHead title={sectionTitle(theme, 'trending')} link={allHref} />
        <div className="sf-rail">{trending.map((product) => <ProductCard key={product.id} product={product} onlineEnabled={onlineEnabled} />)}</div>
      </section>
    ),

    new_arrivals: () => newest.length > 0 && (
      <section className="sf-section sf-wrap" id="new-arrivals">
        <SectionHead title={sectionTitle(theme, 'new_arrivals')} link={allHref} linkLabel="Shop all" />
        <div className="sf-grid">{newest.map((product, index) => <ProductCard key={product.id} product={product} onlineEnabled={onlineEnabled} priority={index < 2 && !wants('hero')} />)}</div>
      </section>
    ),

    collections: () => collections.length > 0 && (
      <section className="sf-section sf-wrap" id="collections">
        <SectionHead title={sectionTitle(theme, 'collections')} link={categories.length > collections.length ? '/categories' : null} />
        <div className="sf-collections" data-count={Math.min(collections.length, 6)}>
          {collections.map((category, index) => <CategoryTile key={category.slug} category={category} onlineEnabled={onlineEnabled} size={index === 0 ? 'feature' : 'default'} />)}
        </div>
      </section>
    ),

    editorial: () => story.length > 0 && (
      <section className="sf-section sf-wrap">
        <div className={`sf-editorial${storyImage ? '' : ' is-text'}`}>
          {storyImage && (
            <div className="sf-editorial-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={storyImage} alt="" loading="lazy" decoding="async" />
            </div>
          )}
          <div className="sf-editorial-copy">
            <p className="sf-eyebrow">{content['shop.name']}</p>
            <h2>{sectionTitle(theme, 'editorial') || content['about.story_title']}</h2>
            <p>{story[0]}</p>
            <Link className="sf-btn sf-btn-outline" href="/about">Read our story</Link>
          </div>
        </div>
      </section>
    ),

    services: () => (
      <section className="sf-section sf-wrap" aria-label="Shopping with us">
        <ul className="sf-services">
          <li><Truck aria-hidden="true" /><div><strong>Delivery</strong><p>{content['contact.delivery_note']}</p></div></li>
          <li><Store aria-hidden="true" /><div><strong>Store pickup</strong><p>Collect from {content['shop.city']} when your order is ready.</p></div></li>
          <li>{onlineEnabled ? <ShieldCheck aria-hidden="true" /> : <MessageCircle aria-hidden="true" />}<div><strong>{onlineEnabled ? 'Checked at checkout' : 'Order on WhatsApp'}</strong><p>{onlineEnabled ? 'Prices and stock are confirmed when you place your order.' : content['steps.two_body']}</p></div></li>
          <li><PackageCheck aria-hidden="true" /><div><strong>{onlineEnabled ? 'Track every order' : content['steps.three_title']}</strong><p>{onlineEnabled ? 'Follow your order with its number and your phone.' : content['steps.three_body']}</p></div></li>
        </ul>
      </section>
    ),

    contact_cta: () => (
      <section className="sf-section sf-wrap">
        <div className="sf-cta">
          <h2>{sectionTitle(theme, 'contact_cta')}</h2>
          <p>New arrivals, restocks and offers are shared first on {content['contact.instagram_handle']}.</p>
          <div className="sf-cta-actions">
            <a className="sf-btn sf-btn-primary" href={content['contact.instagram_url']} target="_blank" rel="noopener"><InstagramIcon size={17} /> Follow us</a>
            <a className="sf-btn sf-btn-outline" href={orderHref} target="_blank" rel="noopener"><WhatsappIcon size={17} /> Message us</a>
          </div>
        </div>
      </section>
    ),
  };

  return <div className="sf-home">{needsHeading && <h1 className="sr-only">{content['shop.name']}</h1>}{shown.map((id) => <div key={id} className="sf-home-block" data-section={id}>{render[id]()}</div>)}</div>;
}
