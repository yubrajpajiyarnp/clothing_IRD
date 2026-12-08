import { z } from 'zod';

export const supportIcons = ['Headset', 'MessageCircle', 'CircleHelp'];
export const supportMethods = {
  whatsapp: 'Chat on WhatsApp',
  phone: 'Call POS Support',
  email: 'Email Support',
  report: 'Report an Issue',
  faq: 'Help and FAQs',
};

const staffCategories = ['Technical support', 'Software issues', 'Billing', 'Payment integrations', 'Accounting', 'Bug reporting'];

export function defaultSupportSettings() {
  return {
    enabled: false,
    profile: {
      name: 'POS Provider Support',
      image: '', whatsapp: '', phone: '', email: '', faq: '', hours: '',
      welcome: 'How can we help?',
      offline: 'You are offline. Try calling support if a number is listed.',
      categories: staffCategories.join('\n'),
      message: 'Hello, I need help.',
      reportMessage: 'Hello, I would like to report an issue.',
      color: '#167447', icon: 'Headset', position: 67,
      visible: { whatsapp: true, phone: true, email: true, report: true, faq: true },
    },
  };
}

const text = (length) => z.string().trim().max(length);
const phone = text(32).transform(value => value.replace(/[ ().-]/g, ''))
  .refine(value => !value || /^\+[1-9]\d{6,14}$/.test(value), 'Use an international number beginning with + and the country code.');
const email = text(160).refine(value => !value || /^[\w.!$'*+\-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(value), 'Enter a valid email address.');

function safeUrl(value, image) {
  if (!value) return true;
  if (/[\s\\<>"\x00-\x1f]/.test(value)) return false;
  if (image && /^\/(?:storefront|api\/media|uploads\/(?:products|menu))\//.test(value)) {
    return /^\/[a-z0-9/_.-]+$/i.test(value) && !value.split('/').some(part => part === '..' || part === '.');
  }
  try {
    const url = new URL(value);
    return /^https:\/\//i.test(value) && url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

const profile = z.object({
  name: text(80).min(1), image: text(500).refine(value => safeUrl(value, true), 'Use an HTTPS image URL or a local media path.'),
  whatsapp: phone, phone, email, faq: text(500).refine(value => safeUrl(value, false), 'Use an HTTPS link.'),
  hours: text(160), welcome: text(400), offline: text(400), categories: text(600),
  message: text(600), reportMessage: text(600),
  color: z.string().regex(/^#[\da-f]{6}$/i, 'Choose a six-digit hex colour.'),
  icon: z.enum(supportIcons), position: z.number().int().min(50).max(80),
  visible: z.object({ whatsapp: z.boolean(), phone: z.boolean(), email: z.boolean(), report: z.boolean(), faq: z.boolean() }),
});

export const supportSettingsSchema = z.object({
  enabled: z.boolean(), profile,
});

export function supportWidgetView(settings) {
  if (!settings.enabled) return null;
  const { visible, ...view } = settings.profile;
  for (const method of ['whatsapp', 'phone', 'email', 'faq']) {
    if (!visible[method]) view[method] = '';
  }
  view.report = visible.report && Boolean(view.email || view.whatsapp);
  if (!view.report) view.reportMessage = '';
  if (!view.whatsapp) view.message = '';
  return view;
}

const modules = {
  billing: 'Billing', 'retail-pos': 'POS', pos: 'POS',
  'retail-online-orders': 'Online orders',
  'retail-sales-history': 'Sales history', 'retail-returns': 'Returns',
  'finance-dashboard': 'Accounting', 'financial-reports': 'Financial reports',
  'bank-reconciliation': 'Bank reconciliation', products: 'Products',
  integrations: 'Integrations', dashboard: 'Dashboard',
  'retail-inventory': 'Inventory', 'retail-purchasing': 'Purchasing', payroll: 'Payroll',
};

export function supportLinks(config, { pathname = '', category = '', invoice = '' } = {}) {
  const [, area, page] = pathname.split('/');
  const moduleName = area === 'admin' && Object.hasOwn(modules, page) ? modules[page] : '';
  const reference = value => /^[A-Z0-9][A-Z0-9/-]{1,39}$/i.test(value);
  const context = [
    category && config.categories.split(/\r?\n/).some(line => line.trim() === category) && `Enquiry: ${category}`,
    moduleName && `Module: ${moduleName}`,
    moduleName === 'Sales history' && reference(invoice) && `Invoice reference: ${invoice}`,
  ].filter(Boolean);
  const encode = value => encodeURIComponent(value.toWellFormed());
  const message = text => encode([text, ...context].filter(Boolean).join('\n'));
  const chat = text => config.whatsapp && `https://wa.me/${config.whatsapp.slice(1)}?text=${message(text)}`;
  return {
    whatsapp: chat(config.message),
    phone: config.phone && `tel:${config.phone}`,
    email: config.email && `mailto:${encode(config.email).replace('%40', '@')}`,
    report: config.report && (config.email
      ? `mailto:${encode(config.email).replace('%40', '@')}?subject=Support%20issue&body=${message(config.reportMessage)}`
      : chat(config.reportMessage)),
    faq: config.faq,
  };
}
