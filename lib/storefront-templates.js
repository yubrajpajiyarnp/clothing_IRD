/**
 * Storefront templates and the theme configuration model.
 *
 * Every template renders the same pages from the same live catalogue. A
 * template only chooses design tokens (colours, typography, shape), the header
 * style, and which homepage sections show and in what order. Business data
 * never lives here, so switching templates cannot touch products, categories,
 * orders or customers.
 *
 * Pure module: safe to import from server and client code.
 */

export const THEME_VERSION = 1;

/** Fonts offered in the editor. `family` is the Google Fonts request. */
export const FONT_OPTIONS = {
  inter: { label: 'Inter', family: 'Inter:wght@400;500;600;700', stack: "'Inter', system-ui, sans-serif" },
  'dm-sans': { label: 'DM Sans', family: 'DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700', stack: "'DM Sans', system-ui, sans-serif" },
  poppins: { label: 'Poppins', family: 'Poppins:wght@400;500;600;700', stack: "'Poppins', system-ui, sans-serif" },
  jost: { label: 'Jost', family: 'Jost:wght@300;400;500;600', stack: "'Jost', system-ui, sans-serif" },
  montserrat: { label: 'Montserrat', family: 'Montserrat:wght@400;500;600;700;800', stack: "'Montserrat', system-ui, sans-serif" },
  oswald: { label: 'Oswald', family: 'Oswald:wght@400;500;600;700', stack: "'Oswald', 'Arial Narrow', sans-serif" },
  playfair: { label: 'Playfair Display', family: 'Playfair+Display:ital,wght@0,400;0,600;0,700;1,400', stack: "'Playfair Display', Georgia, serif" },
  cormorant: { label: 'Cormorant Garamond', family: 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400', stack: "'Cormorant Garamond', Georgia, serif" },
  bodoni: { label: 'Bodoni Moda', family: 'Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;0,6..96,600;1,6..96,400', stack: "'Bodoni Moda', Didot, Georgia, serif" },
};

/** Homepage building blocks. Each one reads live data or the owner's copy. */
export const SECTION_TYPES = {
  hero: { label: 'Hero banners', description: 'Large promotional banners at the top of the home page.' },
  categories: { label: 'Category navigation', description: 'Quick links to every category, with photos.' },
  promo: { label: 'Promotion strip', description: 'A short offer or message with a button.' },
  trending: { label: 'Trending now', description: 'Best-selling products, from real sales.' },
  new_arrivals: { label: 'New arrivals', description: 'The newest products in the catalogue.' },
  collections: { label: 'Curated collections', description: 'Large category tiles for your main collections.' },
  editorial: { label: 'Brand story', description: 'Your story from the About page, with a photo.' },
  services: { label: 'Shopping benefits', description: 'Delivery, pickup and ordering help.' },
  contact_cta: { label: 'Stay in touch', description: 'Invite shoppers to follow or message the shop.' },
};

export const SECTION_IDS = Object.keys(SECTION_TYPES);

const DEFAULT_SECTION_TITLES = {
  hero: '',
  categories: 'Shop by category',
  promo: '',
  trending: 'Trending now',
  new_arrivals: 'New arrivals',
  collections: 'Curated collections',
  editorial: 'Our story',
  services: '',
  contact_cta: 'Stay in the loop',
};

function sections(order, hidden = []) {
  const ordered = [...order, ...SECTION_IDS.filter((id) => !order.includes(id))];
  return ordered.map((id) => ({ id, visible: order.includes(id) && !hidden.includes(id), title: '' }));
}

/**
 * The four templates. `header` picks the header arrangement; `hero` the hero
 * treatment; `card` the product card treatment. Everything else is CSS tokens.
 */
export const TEMPLATES = {
  modern: {
    label: 'Modern Fashion',
    tagline: 'Promotional banners, category navigation, trending collections and recommendations.',
    inspiration: 'Marketplace energy: bright, busy and deal-forward.',
    header: 'search',
    hero: 'carousel',
    card: 'compact',
    colors: { accent: '#e5304f', ink: '#1f2129', background: '#ffffff', surface: '#f5f5f6' },
    fonts: { heading: 'poppins', body: 'inter' },
    radius: 6,
    sections: sections(['hero', 'categories', 'promo', 'trending', 'collections', 'new_arrivals', 'services', 'contact_cta'], ['editorial']),
    promo: { title: 'Fresh styles, every week', text: 'New pieces land often. Shop the latest before they sell out.', cta_label: 'Shop new arrivals', cta_href: '/#new-arrivals' },
  },
  premium: {
    label: 'Premium Fashion',
    tagline: 'Bold typography, editorial banners and curated fashion collections.',
    inspiration: 'Magazine confidence: high contrast, curated and bold.',
    header: 'split',
    hero: 'editorial',
    card: 'editorial',
    colors: { accent: '#b0894f', ink: '#121212', background: '#ffffff', surface: '#f3f0ea' },
    fonts: { heading: 'oswald', body: 'dm-sans' },
    radius: 0,
    sections: sections(['hero', 'collections', 'editorial', 'trending', 'categories', 'new_arrivals', 'contact_cta'], ['promo', 'services']),
    promo: { title: 'The edit', text: 'A curated selection, chosen piece by piece.', cta_label: 'Explore the edit', cta_href: '/categories' },
  },
  luxe: {
    label: 'Luxury Minimalist',
    tagline: 'Large photography, minimal navigation and clean typography.',
    inspiration: 'Gallery calm: white space, photography first.',
    header: 'centered',
    hero: 'fullbleed',
    card: 'minimal',
    colors: { accent: '#111111', ink: '#111111', background: '#ffffff', surface: '#f4f4f2' },
    fonts: { heading: 'bodoni', body: 'jost' },
    radius: 0,
    sections: sections(['hero', 'collections', 'new_arrivals', 'editorial', 'contact_cta'], ['categories', 'promo', 'trending', 'services']),
    promo: { title: 'New season', text: 'Discover the latest arrivals.', cta_label: 'Discover', cta_href: '/#new-arrivals' },
  },
  everyday: {
    label: 'Everyday Fashion',
    tagline: 'Accessible navigation, seasonal collections and clean product grids.',
    inspiration: 'High-street friendly: clear, warm and easy to browse.',
    header: 'classic',
    hero: 'split',
    card: 'clean',
    colors: { accent: '#c8102e', ink: '#222222', background: '#faf9f8', surface: '#efece8' },
    fonts: { heading: 'dm-sans', body: 'dm-sans' },
    radius: 4,
    sections: sections(['hero', 'categories', 'new_arrivals', 'promo', 'collections', 'trending', 'services', 'contact_cta'], ['editorial']),
    promo: { title: 'Seasonal favourites', text: 'Everyday pieces at everyday prices.', cta_label: 'Shop the season', cta_href: '/categories' },
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES);
export const DEFAULT_TEMPLATE = 'modern';
export const MAX_HERO_SLIDES = 5;
export const COLOR_FIELDS = [
  { name: 'accent', label: 'Brand accent', hint: 'Buttons, sale prices and highlights.' },
  { name: 'ink', label: 'Text', hint: 'Headings and body text.' },
  { name: 'background', label: 'Page background' },
  { name: 'surface', label: 'Panel background', hint: 'Cards, strips and alternate sections.' },
];

const HEX = /^#[0-9a-f]{6}$/i;
// Same rule as site content images: uploads, shipped assets or https links.
const IMAGE = /^(?:\/uploads\/(?:products|menu)\/|\/api\/media\/|\/storefront\/|https:\/\/)[^\s"'<>]+$/;
// Site-relative paths or https links. Never javascript: or protocol-relative.
const HREF = /^(?:\/(?!\/)[^\s"'<>]*|https:\/\/[^\s"'<>]+)$/;

export const isHexColor = (value) => typeof value === 'string' && HEX.test(value);
export const isImageUrl = (value) => typeof value === 'string' && IMAGE.test(value);
export const isSafeHref = (value) => typeof value === 'string' && HREF.test(value);

const text = (value, max) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

/** The default theme for one template: what "Restore defaults" returns to. */
export function defaultTheme(template = DEFAULT_TEMPLATE) {
  const preset = TEMPLATES[template] || TEMPLATES[DEFAULT_TEMPLATE];
  return {
    version: THEME_VERSION,
    template: TEMPLATES[template] ? template : DEFAULT_TEMPLATE,
    colors: { ...preset.colors },
    fonts: { ...preset.fonts },
    logo: '',
    announcement: { text: 'Free store pickup on every order', href: '' },
    hero: { slides: [] },
    promo: { ...preset.promo },
    sections: preset.sections.map((section) => ({ ...section })),
  };
}

/**
 * Coerce any stored or submitted value into a valid theme. Unknown keys are
 * dropped and invalid values fall back to the template default, so a damaged
 * row can never break the storefront.
 */
export function normalizeTheme(input) {
  const source = input && typeof input === 'object' ? input : {};
  const base = defaultTheme(source.template);
  const colors = {};
  for (const { name } of COLOR_FIELDS) colors[name] = isHexColor(source.colors?.[name]) ? source.colors[name].toLowerCase() : base.colors[name];
  const fonts = {
    heading: Object.hasOwn(FONT_OPTIONS, source.fonts?.heading) ? source.fonts.heading : base.fonts.heading,
    body: Object.hasOwn(FONT_OPTIONS, source.fonts?.body) ? source.fonts.body : base.fonts.body,
  };
  const slides = (Array.isArray(source.hero?.slides) ? source.hero.slides : [])
    .slice(0, MAX_HERO_SLIDES)
    .map((slide) => ({
      image: isImageUrl(slide?.image) ? slide.image : '',
      eyebrow: text(slide?.eyebrow, 60),
      title: text(slide?.title, 90),
      subtitle: text(slide?.subtitle, 200),
      cta_label: text(slide?.cta_label, 40),
      cta_href: isSafeHref(slide?.cta_href) ? slide.cta_href : '',
    }))
    .filter((slide) => slide.image || slide.title);
  const seen = new Set();
  const listed = (Array.isArray(source.sections) ? source.sections : [])
    .filter((section) => SECTION_IDS.includes(section?.id) && !seen.has(section.id) && seen.add(section.id))
    .map((section) => ({ id: section.id, visible: section.visible !== false, title: text(section.title, 80) }));
  const missing = base.sections.filter((section) => !seen.has(section.id)).map((section) => ({ ...section, visible: listed.length ? false : section.visible }));
  return {
    version: THEME_VERSION,
    template: base.template,
    colors,
    fonts,
    logo: isImageUrl(source.logo) ? source.logo : '',
    announcement: {
      text: source.announcement && typeof source.announcement === 'object' ? text(source.announcement.text, 140) : base.announcement.text,
      href: isSafeHref(source.announcement?.href) ? source.announcement.href : '',
    },
    hero: { slides },
    promo: source.promo && typeof source.promo === 'object' ? {
      title: text(source.promo.title, 80),
      text: text(source.promo.text, 200),
      cta_label: text(source.promo.cta_label, 40),
      cta_href: isSafeHref(source.promo.cta_href) ? source.promo.cta_href : '',
    } : base.promo,
    sections: [...listed, ...missing],
  };
}

/**
 * Validate an editor submission. Unlike normalizeTheme, bad input is reported
 * instead of silently replaced, so the owner learns what was wrong.
 */
export function validateThemeInput(input) {
  const errors = [];
  if (!input || typeof input !== 'object') return ['Send a theme to save.'];
  if (!TEMPLATES[input.template]) errors.push('Choose one of the available templates.');
  for (const { name, label } of COLOR_FIELDS) {
    if (input.colors?.[name] != null && !isHexColor(input.colors[name])) errors.push(`${label} must be a six-digit hex colour such as #1f2129.`);
  }
  for (const key of ['heading', 'body']) {
    if (input.fonts?.[key] != null && !Object.hasOwn(FONT_OPTIONS, input.fonts[key])) errors.push(`Choose an available ${key} font.`);
  }
  if (input.logo && !isImageUrl(input.logo)) errors.push('Upload the logo, or use an https:// link.');
  const slides = Array.isArray(input.hero?.slides) ? input.hero.slides : [];
  if (slides.length > MAX_HERO_SLIDES) errors.push(`Use at most ${MAX_HERO_SLIDES} banners.`);
  slides.forEach((slide, index) => {
    if (slide?.image && !isImageUrl(slide.image)) errors.push(`Banner ${index + 1}: upload the image, or use an https:// link.`);
    if (slide?.cta_href && !isSafeHref(slide.cta_href)) errors.push(`Banner ${index + 1}: the button link must start with / or https://.`);
  });
  if (input.promo?.cta_href && !isSafeHref(input.promo.cta_href)) errors.push('The promotion button link must start with / or https://.');
  if (input.announcement?.href && !isSafeHref(input.announcement.href)) errors.push('The announcement link must start with / or https://.');
  return errors;
}

/** Title shown for a section: the owner's override, else the default. */
export function sectionTitle(theme, id) {
  return theme.sections.find((section) => section.id === id)?.title || DEFAULT_SECTION_TITLES[id] || SECTION_TYPES[id]?.label || '';
}

export const visibleSections = (theme) => theme.sections.filter((section) => section.visible).map((section) => section.id);

/* ---------------------------------------------------------------------------
 * Legacy settings (the six layouts and five palettes this replaced).
 * ------------------------------------------------------------------------- */

const LEGACY_LAYOUT_TEMPLATE = { original: 'everyday', clean: 'everyday', quick: 'modern', showcase: 'modern', gallery: 'premium', editorial: 'luxe' };
const LEGACY_PALETTE_ACCENT = { sage: '#256447', ocean: '#205b91', plum: '#704393', amber: '#9b4531' };
const LEGACY_HERO_DEFAULTS = new Set(['/storefront/kitty-hero.webp', '/storefront/kitty-hero.png']);
export const LEGACY_KEYS = ['appearance.layout', 'appearance.theme', 'appearance.accent', 'appearance.background', 'appearance.soft', 'appearance.ink', 'home.hero_image', 'home.float_image_left', 'home.float_image_right'];

/**
 * Translate the settings of the old layout/palette system into a theme, so an
 * existing shop keeps its chosen arrangement and brand colour after upgrade.
 * Returns null when the shop never customised its appearance.
 */
export function themeFromLegacy(stored = {}) {
  const layout = stored['appearance.layout'];
  const palette = stored['appearance.theme'];
  const hero = stored['home.hero_image'];
  if (!layout && !palette && !hero) return null;
  const theme = defaultTheme(LEGACY_LAYOUT_TEMPLATE[layout] || DEFAULT_TEMPLATE);
  const accent = palette === 'custom' ? stored['appearance.accent'] : LEGACY_PALETTE_ACCENT[palette];
  if (isHexColor(accent)) theme.colors.accent = accent.toLowerCase();
  if (palette === 'custom' && isHexColor(stored['appearance.ink'])) theme.colors.ink = stored['appearance.ink'].toLowerCase();
  if (isImageUrl(hero) && !LEGACY_HERO_DEFAULTS.has(hero)) theme.hero.slides = [{ image: hero, eyebrow: '', title: '', subtitle: '', cta_label: '', cta_href: '' }];
  return normalizeTheme(theme);
}

/* ---------------------------------------------------------------------------
 * Rendering helpers.
 * ------------------------------------------------------------------------- */

function channels(hex) {
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
}

function luminance(hex) {
  return channels(hex).reduce((sum, byte, index) => {
    const value = byte / 255;
    const linear = value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][index];
  }, 0);
}

export function contrastRatio(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** White or near-black, whichever reads better on the given colour. */
export const readableOn = (hex) => (contrastRatio(hex, '#ffffff') >= contrastRatio(hex, '#111111') ? '#ffffff' : '#111111');

/** Inline CSS custom properties and data attributes for the storefront root. */
export function themeRootProps(theme) {
  const preset = TEMPLATES[theme.template];
  return {
    'data-template': theme.template,
    'data-header': preset.header,
    'data-hero': preset.hero,
    'data-card': preset.card,
    style: {
      '--sf-accent': theme.colors.accent,
      '--sf-on-accent': readableOn(theme.colors.accent),
      '--sf-ink': theme.colors.ink,
      '--sf-bg': theme.colors.background,
      '--sf-surface': theme.colors.surface,
      '--sf-font-heading': FONT_OPTIONS[theme.fonts.heading].stack,
      '--sf-font-body': FONT_OPTIONS[theme.fonts.body].stack,
      '--sf-radius': `${preset.radius}px`,
    },
  };
}

/** One Google Fonts stylesheet for the theme's heading and body fonts. */
export function fontStylesheetUrl(theme) {
  const families = [...new Set([theme.fonts.heading, theme.fonts.body])].map((key) => `family=${FONT_OPTIONS[key].family}`);
  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}
