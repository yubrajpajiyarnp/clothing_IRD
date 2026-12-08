import { ensureSqliteTable } from './db/ensure-sqlite-table.js';
import { LOGO_IMAGE } from './storefront-links.js';

/**
 * Editable storefront copy.
 *
 * Every word the public site shows that is not a product lives here, as a flat
 * key/value table the owner edits at /admin/website. The defaults below are the
 * original page text, so an empty table renders exactly the site that shipped —
 * nothing has to be seeded before the storefront works.
 *
 * A blank value means "use the default" rather than "show nothing", so clearing
 * a field in the admin screen restores the shipped wording instead of leaving a
 * hole in the page.
 */

/** Field kinds the editor knows how to render. */
export const FIELD_TEXT = 'text';
export const FIELD_AREA = 'textarea';
export const FIELD_IMAGE = 'image';
// Uploaded files, shipped storefront assets or an https:// link — never markup.
const IMAGE_VALUE = /^(?:\/uploads\/(?:products|menu)\/|\/api\/media\/|\/storefront\/|https:\/\/)[^\s"'<>]+$/;

/**
 * The content model, grouped the way the editor lays it out.
 * `key` is what the database stores; `label` and `hint` are for the editor.
 */
export const CONTENT_GROUPS = [
  {
    id: 'shop',
    title: 'Shop identity',
    blurb: 'Used across the storefront, the page titles and the footer.',
    fields: [
      { key: 'shop.logo', label: 'Logo', type: FIELD_IMAGE, default: LOGO_IMAGE, hint: 'A square picture works best. A template logo set under Brand replaces it on the storefront.' },
      { key: 'shop.name', label: 'Shop name', type: FIELD_TEXT, default: '99 Shop by Shahana' },
      { key: 'shop.short_name', label: 'Short name', type: FIELD_TEXT, default: '99 Shop', hint: 'Shown in the header.' },
      { key: 'shop.brand_sub', label: 'Header sub-line', type: FIELD_TEXT, default: 'BY SHAHANA · SURKHET' },
      { key: 'shop.tagline', label: 'Tagline', type: FIELD_TEXT, default: 'Fashion and accessories in Surkhet', hint: 'Appears in the browser tab and search results.' },
      { key: 'shop.intro', label: 'Home page introduction', type: FIELD_AREA, default: 'Handpicked fashion and accessories from Surkhet. New pieces arrive every week, so there is always something new to discover.', hint: 'Shown on the first home page banner when you have not added your own.' },
      { key: 'shop.city', label: 'City', type: FIELD_TEXT, default: 'Surkhet' },
      { key: 'shop.address', label: 'Full address', type: FIELD_TEXT, default: 'Surkhet, Nepal' },
    ],
  },
  {
    id: 'contact',
    title: 'Contact & ordering',
    blurb: 'Where the order and contact buttons send customers.',
    fields: [
      { key: 'contact.phone_display', label: 'Phone (as shown)', type: FIELD_TEXT, default: '+977 976-7896814' },
      { key: 'contact.whatsapp_number', label: 'WhatsApp number', type: FIELD_TEXT, default: '9779767896814', hint: 'Digits only, including the country code. This is what the Order buttons dial.' },
      { key: 'contact.instagram_url', label: 'Instagram URL', type: FIELD_TEXT, default: 'https://www.instagram.com/99shop_surkhet' },
      { key: 'contact.instagram_handle', label: 'Instagram handle', type: FIELD_TEXT, default: '@99shop_surkhet' },
      { key: 'contact.tiktok_url', label: 'TikTok URL', type: FIELD_TEXT, default: 'https://www.tiktok.com/@99shop_surkhet' },
      { key: 'contact.tiktok_handle', label: 'TikTok handle', type: FIELD_TEXT, default: '@99shop_surkhet' },
      { key: 'contact.order_message', label: 'Pre-filled WhatsApp message', type: FIELD_AREA, default: "Hi 99 Shop! I'd like to place an order.", hint: 'Sent when someone taps a general Order button. Product buttons add the product name.' },
      // Optional facts. Left blank they are simply not shown, so the site never guesses.
      { key: 'contact.street_address', label: 'Street address (optional)', type: FIELD_TEXT, default: '', hint: 'Only if customers can visit. Leave blank to show just the city.' },
      { key: 'contact.hours', label: 'Opening hours (optional)', type: FIELD_TEXT, default: '', hint: 'e.g. Sun–Fri, 10am–7pm. Leave blank if you have no fixed hours.' },
      { key: 'contact.maps_url', label: 'Google Maps link (optional)', type: FIELD_TEXT, default: '', hint: 'Your Google Business Profile or Maps link, if you have one.' },
      { key: 'contact.facebook_url', label: 'Facebook page URL (optional)', type: FIELD_TEXT, default: '' },
      { key: 'contact.delivery_note', label: 'Delivery & pickup', type: FIELD_AREA, default: 'Pay on delivery around Surkhet, or collect from the store. We confirm the details with you before anything is sent.' },
    ],
  },
  {
    id: 'seo',
    title: 'Search & sharing',
    blurb: 'How the shop appears on Google and when a link is shared on WhatsApp or Instagram.',
    fields: [
      { key: 'seo.home_title', label: 'Home page title on Google', type: FIELD_TEXT, default: '99 Shop by Shahana | Fashion & Accessories in Surkhet', hint: 'Keep it under about 60 characters.' },
      { key: 'seo.home_description', label: 'Home page description on Google', type: FIELD_AREA, default: 'Shop handpicked fashion and accessories from 99 Shop by Shahana in Surkhet. New arrivals every week, store pickup and local delivery.', hint: 'About 150 characters. Write it for people, not for search engines.' },
      { key: 'seo.google_verification', label: 'Google Search Console code (optional)', type: FIELD_TEXT, default: '', hint: 'Paste only the content="…" value from the HTML tag Search Console gives you.' },
      { key: 'seo.ga_id', label: 'Google Analytics ID (optional)', type: FIELD_TEXT, default: '', hint: 'Looks like G-XXXXXXXXXX. Leave blank for no analytics.' },
    ],
  },
  {
    id: 'home',
    title: 'Home page',
    blurb: 'Words for the first banner when you have not added banners of your own, and the order button.',
    fields: [
      { key: 'home.eyebrow', label: 'Banner eyebrow', type: FIELD_TEXT, default: 'New season' },
      { key: 'home.headline', label: 'Banner headline', type: FIELD_TEXT, default: 'Style that feels like you' },
      { key: 'home.cta_secondary', label: 'Banner button', type: FIELD_TEXT, default: 'Shop the collection' },
      { key: 'home.cta_primary', label: 'Order button', type: FIELD_TEXT, default: 'Order on WhatsApp', hint: 'Used where the shop takes orders on WhatsApp.' },
    ],
  },
  {
    id: 'steps',
    title: 'How to order',
    blurb: 'The ordering steps on the contact page and the shopping benefits, when online ordering is off.',
    fields: [
      { key: 'steps.one_title', label: 'Step 1 title', type: FIELD_TEXT, default: 'Pick your favourites' },
      { key: 'steps.one_body', label: 'Step 1 text', type: FIELD_AREA, default: 'Browse the collection and note the pieces you love, or send us a screenshot.' },
      { key: 'steps.two_title', label: 'Step 2 title', type: FIELD_TEXT, default: 'Chat and confirm' },
      { key: 'steps.two_body', label: 'Step 2 text', type: FIELD_AREA, default: 'We reply with sizes, stock and photos, then confirm your order and delivery or pickup.' },
      { key: 'steps.three_title', label: 'Step 3 title', type: FIELD_TEXT, default: 'Receive your order' },
      { key: 'steps.three_body', label: 'Step 3 text', type: FIELD_AREA, default: 'Pay on delivery around Surkhet, or collect from the store. Every order is packed with care.' },
    ],
  },
  {
    id: 'category',
    title: 'Category pages',
    blurb: 'The note and the invitation under every category listing.',
    fields: [
      { key: 'category.empty_note', label: 'Empty category note', type: FIELD_AREA, default: 'Nothing in this category right now. Message us and we will tell you what is coming.' },
      { key: 'category.cta_title', label: 'Invitation heading', type: FIELD_TEXT, default: 'Looking for something specific?' },
      { key: 'category.cta_body', label: 'Invitation text', type: FIELD_AREA, default: 'We restock often. Ask us about sizes, colours and new arrivals.' },
      { key: 'category.cta_button', label: 'Invitation button', type: FIELD_TEXT, default: 'Ask on WhatsApp' },
    ],
  },
  {
    id: 'about',
    title: 'About page',
    blurb: 'Your story and the contact cards. The story also appears in the Brand story section.',
    fields: [
      { key: 'about.banner_title', label: 'Page heading', type: FIELD_TEXT, default: 'About us' },
      { key: 'about.banner_lede', label: 'Page introduction', type: FIELD_AREA, default: 'Who we are, what we stock and the fastest ways to reach us.' },
      { key: 'about.story_title', label: 'Story heading', type: FIELD_TEXT, default: 'Our story' },
      { key: 'about.story_body', label: 'Story', type: FIELD_AREA, default: "99 Shop by Shahana started in 2024 in Surkhet with a simple idea: great style should be easy to find close to home.\n\nEvery piece is handpicked. We would rather bring you a smaller collection we believe in than everything under the sun, and new arrivals land often.", hint: 'Leave a blank line between paragraphs.' },
      { key: 'about.signature', label: 'Signature', type: FIELD_TEXT, default: 'Shahana, 99 Shop' },
      { key: 'about.contact_tag', label: 'Contact eyebrow', type: FIELD_TEXT, default: 'Get in touch' },
      { key: 'about.contact_title', label: 'Contact heading', type: FIELD_TEXT, default: 'However you like to chat, we are there.' },
    ],
  },
  {
    id: 'footer',
    title: 'Footer',
    blurb: 'The bottom of every page.',
    fields: [
      { key: 'footer.shop_heading', label: 'Shop column heading', type: FIELD_TEXT, default: 'Shop' },
      { key: 'footer.description', label: 'Footer introduction', type: FIELD_AREA, default: 'Handpicked fashion and accessories from Surkhet, Nepal. Shop online or message us to order.' },
      { key: 'footer.reach_heading', label: 'Contact column heading', type: FIELD_TEXT, default: 'Contact' },
      { key: 'footer.note', label: 'Closing note', type: FIELD_TEXT, default: 'Made in Surkhet' },
    ],
  },
];

/** Flat map of key -> field definition. */
export const CONTENT_FIELDS = new Map(
  CONTENT_GROUPS.flatMap((group) => group.fields.map((field) => [field.key, field]))
);

/** Every key the editor is allowed to write. */
export const CONTENT_KEYS = [...CONTENT_FIELDS.keys()];

/** The shipped copy, used whenever a row is missing or blank. */
export const CONTENT_DEFAULTS = Object.freeze(
  Object.fromEntries(CONTENT_KEYS.map((key) => [key, CONTENT_FIELDS.get(key).default]))
);

export async function ensureSiteContentTable(db) {
  await ensureSqliteTable(
    db,
    `CREATE TABLE IF NOT EXISTS site_content (
      content_key TEXT PRIMARY KEY,
      content_value TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
  );
}

/**
 * Current copy, with every key present.
 *
 * Unknown rows left over from an older model are ignored rather than returned,
 * so a renamed key can never leak a stale value into the page.
 */
export async function getSiteContent(db) {
  await ensureSiteContentTable(db);
  let rows = [];
  try {
    rows = await db.all('SELECT content_key, content_value FROM site_content');
  } catch {
    // A fresh Postgres database has not run the migration yet; defaults still
    // render the site correctly, so this must not take the storefront down.
    rows = [];
  }
  const stored = new Map((rows || []).map((row) => [row.content_key, row.content_value]));
  const content = {};
  for (const key of CONTENT_KEYS) {
    const value = stored.get(key);
    content[key] = value == null || String(value).trim() === '' ? CONTENT_DEFAULTS[key] : value;
  }
  return content;
}

/** Raw stored values, so the editor can show which fields are customised. */
export async function getStoredSiteContent(db) {
  await ensureSiteContentTable(db);
  const rows = await db.all('SELECT content_key, content_value FROM site_content');
  const stored = {};
  for (const row of rows || []) {
    if (CONTENT_FIELDS.has(row.content_key)) stored[row.content_key] = row.content_value;
  }
  return stored;
}

/**
 * Write the supplied keys. A blank value deletes the row so the field falls
 * back to its default rather than rendering as empty.
 */
export async function saveSiteContent(db, patch = {}) {
  await ensureSiteContentTable(db);
  // Validate the selection before writing any fields.
  for (const [key, raw] of Object.entries(patch)) {
    const value = String(raw ?? '').trim();
    const field = CONTENT_FIELDS.get(key);
    if (field?.type === FIELD_IMAGE && value && !IMAGE_VALUE.test(value)) {
      throw Object.assign(new Error('Upload the image, or use an https:// link.'), { status: 400 });
    }
  }
  const written = [];
  for (const [key, raw] of Object.entries(patch)) {
    if (!CONTENT_FIELDS.has(key)) continue;
    const field = CONTENT_FIELDS.get(key);
    const text = raw == null ? '' : String(raw).slice(0, 4000);
    const value = text;
    if (value.trim() === '') {
      await db.run('DELETE FROM site_content WHERE content_key = ?', [key]);
    } else {
      await db.run(
        `INSERT INTO site_content (content_key, content_value, updated_at)
         VALUES (?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT (content_key) DO UPDATE SET
           content_value = EXCLUDED.content_value,
           updated_at = CURRENT_TIMESTAMP`,
        [key, value]
      );
    }
    written.push(key);
  }
  return written;
}

/** WhatsApp deep link for a given message. */
export function whatsappLink(content, message) {
  const number = String(content['contact.whatsapp_number'] || '').replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Pre-filled WhatsApp text for one product. */
export function orderMessageFor(content, productName) {
  return `Hi ${content['shop.short_name']}! I'd like to order the ${productName}.`;
}

/** Split a textarea value into paragraphs on blank lines. */
export function paragraphs(value) {
  return String(value || '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}
