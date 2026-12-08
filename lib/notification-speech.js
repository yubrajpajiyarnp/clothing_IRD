/**
 * Transaction notification vocabulary: kinds, phrases, amount wording and
 * announcement rendering. Pure and browser-safe, so the server, the settings
 * page and the soundbox engine all describe an event the same way.
 *
 * Money words come from the server's stored cents. A phrase only says
 * "received", "credited" or "debited" when the event's direction is in/out,
 * which the server sets only when money actually moved (never for credit
 * sales, pending online orders or store credit).
 */

export const LANGUAGES = [
  { id: 'en', label: 'English', bcp47: ['en-IN', 'en-NP', 'en-GB', 'en-US', 'en'] },
  { id: 'ne', label: 'नेपाली (Nepali)', bcp47: ['ne-NP', 'ne'] },
  { id: 'hi', label: 'हिन्दी (Hindi)', bcp47: ['hi-IN', 'hi'] },
];
export const LANGUAGE_IDS = LANGUAGES.map((language) => language.id);

/** Notification kinds. `permission` is what a staff member needs to see one. */
export const NOTIFICATION_KINDS = {
  sale: { label: 'POS sale', permission: 'retail_sale.view', roles: ['admin', 'manager', 'accountant', 'cashier'] },
  online_sale: { label: 'Online sale', permission: 'retail_sale.view', roles: ['admin', 'manager', 'accountant', 'cashier'] },
  online_order: { label: 'Online order placed', permission: 'retail_online_orders.view', roles: ['admin', 'manager', 'cashier'] },
  online_payment: { label: 'Online payment verified', permission: 'retail_online_orders.view', roles: ['admin', 'manager', 'accountant', 'cashier'] },
  refund: { label: 'Return and refund', permission: 'retail_sale.view', roles: ['admin', 'manager', 'accountant', 'cashier'] },
  void: { label: 'Sale cancellation', permission: 'retail_sale.view', roles: ['admin', 'manager', 'accountant', 'cashier'] },
  exchange: { label: 'Exchange', permission: 'retail_sale.view', roles: ['admin', 'manager', 'accountant', 'cashier'] },
  collection: { label: 'Customer balance collected', permission: 'customer_ledger.access', roles: ['admin', 'manager', 'accountant', 'cashier'] },
  supplier_payment: { label: 'Supplier payment', permission: 'supplier_ledger.access', roles: ['admin', 'manager', 'accountant'] },
  expense: { label: 'Expense payment', permission: 'expenses.manage', roles: ['admin', 'manager', 'accountant'] },
  store_credit: { label: 'Store credit', permission: 'customers.access', roles: ['admin', 'manager', 'accountant', 'cashier'] },
  test: { label: 'Test notification', permission: null, roles: ['admin'] },
};
export const KIND_IDS = Object.keys(NOTIFICATION_KINDS);
export const STAFF_ROLES = ['admin', 'manager', 'accountant', 'cashier', 'inventory_staff', 'purchasing_staff'];

/** Payment method groups used for per-method preferences. */
export const METHOD_GROUPS = {
  cash: 'Cash',
  online: 'QR, bank and wallet',
  credit: 'Customer credit (unpaid)',
  store_credit: 'Store credit',
  other: 'Other',
};

export function methodGroup(method) {
  const value = String(method || '').toLowerCase();
  if (!value) return 'other';
  if (value === 'cash') return 'cash';
  if (value === 'credit' || value === 'ar_reduction') return 'credit';
  if (value === 'store_credit') return 'store_credit';
  if (['online', 'qr', 'bank', 'bank_transfer', 'cheque', 'card', 'esewa', 'khalti', 'fonepay', 'wallet'].includes(value)) return 'online';
  return 'other';
}

const METHOD_LABELS = {
  cash: 'Cash', online: 'Online', qr: 'QR', bank: 'Bank', bank_transfer: 'Bank transfer', cheque: 'Cheque', card: 'Card',
  esewa: 'eSewa', khalti: 'Khalti', fonepay: 'Fonepay', nepalpay: 'NepalPay', mock_pay: 'Test provider', credit: 'Credit', store_credit: 'Store credit', ar_reduction: 'Customer credit reduced',
};
export function methodLabel(method) {
  return String(method || '').split('+').map((part) => METHOD_LABELS[part.trim().toLowerCase()] || part.trim().replaceAll('_', ' ')).filter(Boolean).join(' + ') || '—';
}

/** Default announcements. {amount}, {credit}, {store_credit}, {total}, {reference}, {method}. */
export const DEFAULT_PHRASES = {
  en: {
    sale_paid: 'Payment received. {amount} credited.',
    online_paid: 'Online payment received. {amount} credited.',
    provider_paid: 'Payment successful. {amount} credited through {method}.',
    sale_partial_credit: 'Payment received. {amount} credited. {credit} on credit.',
    sale_credit: 'Credit sale completed for {credit}.',
    sale_store_credit: 'Sale completed. {store_credit} paid with store credit.',
    sale_zero: 'Sale {reference} completed.',
    refund: 'Refund successful. {amount} debited.',
    refund_store_credit: '{total} issued as store credit.',
    refund_ar: '{total} reduced from customer credit.',
    void_refund: 'Sale cancelled. {amount} debited.',
    void: 'Sale {reference} cancelled.',
    exchange_paid: 'Exchange completed. {amount} credited.',
    exchange_refund: 'Exchange completed. {amount} debited.',
    exchange: 'Exchange completed.',
    collection: 'Payment received. {amount} collected from customer balance.',
    supplier_payment: '{amount} debited towards supplier payment.',
    expense: '{amount} debited towards expense.',
    expense_owner: 'Expense of {total} recorded, paid by the owner.',
    store_credit_issued: '{total} issued as store credit.',
    store_credit_removed: '{total} store credit removed.',
    online_order: 'New online order for {total}. Payment pending.',
    online_payment_submitted: 'Payment details received for order {reference}. Please verify.',
    test: 'Test announcement. {amount} credited.',
  },
  ne: {
    sale_paid: 'भुक्तानी प्राप्त भयो। {amount} जम्मा भयो।',
    online_paid: 'अनलाइन भुक्तानी प्राप्त भयो। {amount} जम्मा भयो।',
    provider_paid: 'भुक्तानी सफल भयो। {method} मार्फत {amount} जम्मा भयो।',
    sale_partial_credit: 'भुक्तानी प्राप्त भयो। {amount} जम्मा भयो। {credit} उधारोमा।',
    sale_credit: '{credit} को उधारो बिक्री सम्पन्न भयो।',
    sale_store_credit: 'बिक्री सम्पन्न भयो। {store_credit} स्टोर क्रेडिटबाट तिरियो।',
    sale_zero: 'बिक्री {reference} सम्पन्न भयो।',
    refund: 'फिर्ता सफल भयो। {amount} डेबिट भयो।',
    refund_store_credit: '{total} स्टोर क्रेडिटको रूपमा दिइयो।',
    refund_ar: 'ग्राहकको उधारोबाट {total} घटाइयो।',
    void_refund: 'बिक्री रद्द भयो। {amount} डेबिट भयो।',
    void: 'बिक्री {reference} रद्द भयो।',
    exchange_paid: 'साटफेर सम्पन्न भयो। {amount} जम्मा भयो।',
    exchange_refund: 'साटफेर सम्पन्न भयो। {amount} डेबिट भयो।',
    exchange: 'साटफेर सम्पन्न भयो।',
    collection: 'भुक्तानी प्राप्त भयो। ग्राहकको बाँकी {amount} असुल भयो।',
    supplier_payment: 'आपूर्तिकर्ता भुक्तानी बापत {amount} डेबिट भयो।',
    expense: 'खर्च बापत {amount} डेबिट भयो।',
    expense_owner: '{total} को खर्च मालिकले तिर्नुभयो।',
    store_credit_issued: '{total} स्टोर क्रेडिटको रूपमा दिइयो।',
    store_credit_removed: '{total} स्टोर क्रेडिट घटाइयो।',
    online_order: '{total} को नयाँ अनलाइन अर्डर आयो। भुक्तानी बाँकी छ।',
    online_payment_submitted: 'अर्डर {reference} को भुक्तानी विवरण आयो। कृपया जाँच गर्नुहोस्।',
    test: 'परीक्षण घोषणा। {amount} जम्मा भयो।',
  },
  hi: {
    sale_paid: 'भुगतान प्राप्त हुआ। {amount} जमा हुए।',
    online_paid: 'ऑनलाइन भुगतान प्राप्त हुआ। {amount} जमा हुए।',
    provider_paid: 'भुगतान सफल। {method} से {amount} जमा हुए।',
    sale_partial_credit: 'भुगतान प्राप्त हुआ। {amount} जमा हुए। {credit} उधार में।',
    sale_credit: '{credit} की उधार बिक्री पूरी हुई।',
    sale_store_credit: 'बिक्री पूरी हुई। {store_credit} स्टोर क्रेडिट से चुकाए गए।',
    sale_zero: 'बिक्री {reference} पूरी हुई।',
    refund: 'रिफंड सफल हुआ। {amount} डेबिट हुए।',
    refund_store_credit: '{total} स्टोर क्रेडिट के रूप में जारी किए गए।',
    refund_ar: 'ग्राहक के उधार से {total} कम किए गए।',
    void_refund: 'बिक्री रद्द हुई। {amount} डेबिट हुए।',
    void: 'बिक्री {reference} रद्द हुई।',
    exchange_paid: 'एक्सचेंज पूरा हुआ। {amount} जमा हुए।',
    exchange_refund: 'एक्सचेंज पूरा हुआ। {amount} डेबिट हुए।',
    exchange: 'एक्सचेंज पूरा हुआ।',
    collection: 'भुगतान प्राप्त हुआ। ग्राहक के बकाया के {amount} वसूल हुए।',
    supplier_payment: 'सप्लायर भुगतान के लिए {amount} डेबिट हुए।',
    expense: 'खर्च के लिए {amount} डेबिट हुए।',
    expense_owner: '{total} का खर्च मालिक ने चुकाया।',
    store_credit_issued: '{total} स्टोर क्रेडिट के रूप में जारी किए गए।',
    store_credit_removed: '{total} स्टोर क्रेडिट घटाया गया।',
    online_order: '{total} का नया ऑनलाइन ऑर्डर मिला। भुगतान बाकी है।',
    online_payment_submitted: 'ऑर्डर {reference} का भुगतान विवरण मिला। कृपया जाँचें।',
    test: 'परीक्षण घोषणा। {amount} जमा हुए।',
  },
};
export const PHRASE_IDS = Object.keys(DEFAULT_PHRASES.en);
export const PHRASE_LABELS = {
  sale_paid: 'Sale paid', online_paid: 'Online payment', provider_paid: 'Provider-confirmed payment', sale_partial_credit: 'Sale, part on credit', sale_credit: 'Credit sale',
  sale_store_credit: 'Sale paid with store credit', sale_zero: 'Zero-value sale', refund: 'Refund (money back)',
  refund_store_credit: 'Refund as store credit', refund_ar: 'Refund off customer credit', void_refund: 'Cancelled sale (money back)',
  void: 'Cancelled sale', exchange_paid: 'Exchange, customer paid more', exchange_refund: 'Exchange, money back', exchange: 'Exchange, even',
  collection: 'Customer balance collected', supplier_payment: 'Supplier payment', expense: 'Expense paid', expense_owner: 'Expense paid by owner',
  store_credit_issued: 'Store credit issued', store_credit_removed: 'Store credit removed', online_order: 'Online order placed', online_payment_submitted: 'Online payment to verify', test: 'Test',
};
export const PLACEHOLDERS = ['{amount}', '{credit}', '{store_credit}', '{total}', '{reference}', '{method}'];

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function belowHundred(n) {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '');
}
function belowThousand(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  return [hundreds ? `${ONES[hundreds]} hundred` : '', rest ? belowHundred(rest) : ''].filter(Boolean).join(' ');
}

/** Whole number in words, Nepali/Indian grouping (thousand, lakh, crore). */
export function numberToWords(value) {
  let n = Math.floor(Math.abs(Number(value) || 0));
  if (n === 0) return 'zero';
  const parts = [];
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  if (crore) parts.push(`${crore >= 100 ? numberToWords(crore) : belowHundred(crore)} crore`);
  if (lakh) parts.push(`${belowHundred(lakh)} lakh`);
  if (thousand) parts.push(`${belowHundred(thousand)} thousand`);
  if (n) parts.push(belowThousand(n));
  return parts.join(' ');
}

/** Spoken amount for a language, from integer cents (paisa). */
export function amountWords(cents, language = 'en') {
  const total = Math.round(Math.abs(Number(cents) || 0));
  const rupees = Math.floor(total / 100);
  const paisa = total % 100;
  if (language === 'ne') return [rupees || !paisa ? `${rupees} रुपैयाँ` : '', paisa ? `${paisa} पैसा` : ''].filter(Boolean).join(' ');
  if (language === 'hi') return [rupees || !paisa ? `${rupees} रुपये` : '', paisa ? `${paisa} पैसे` : ''].filter(Boolean).join(' ');
  const rupeeText = rupees ? `${numberToWords(rupees)} ${rupees === 1 ? 'rupee' : 'rupees'}` : '';
  const paisaText = paisa ? `${numberToWords(paisa)} paisa` : '';
  if (!rupeeText && !paisaText) return 'zero rupees';
  return [rupeeText, paisaText].filter(Boolean).join(' and ');
}

/** "Rs 1,500.50" for screens. */
export function formatNpr(cents) {
  const value = (Number(cents) || 0) / 100;
  return `Rs ${value.toLocaleString('en-IN', { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

/** The phrase template for an event in a language, honouring custom formats. */
export function phraseTemplate(phrase, language = 'en', custom = {}) {
  const own = custom?.[language]?.[phrase];
  if (typeof own === 'string' && own.trim()) return own.trim();
  return DEFAULT_PHRASES[language]?.[phrase] || DEFAULT_PHRASES.en[phrase] || DEFAULT_PHRASES.en.sale_zero;
}

/** The sentence to speak for an event. */
export function renderAnnouncement(event, { language = 'en', custom = {} } = {}) {
  const lang = DEFAULT_PHRASES[language] ? language : 'en';
  const template = phraseTemplate(event.phrase, lang, custom);
  const reference = String(event.reference || '').replace(/[-_]/g, ' ');
  const values = {
    amount: amountWords(event.amount_cents, lang),
    credit: amountWords(event.credit_cents, lang),
    store_credit: amountWords(event.store_credit_cents, lang),
    total: amountWords(event.total_cents, lang),
    reference,
    method: methodLabel(event.payment_method),
  };
  const text = template.replace(/\{(amount|credit|store_credit|total|reference|method)\}/g, (_, key) => values[key]).replace(/\s+/g, ' ').trim();
  // Capitalise the start of each sentence ("… received. One thousand …"); a no-op for Devanagari.
  return text.replace(/(^|[.!?]\s+)([a-z])/g, (_, lead, letter) => lead + letter.toUpperCase());
}

/** Visual tone: green for money in, red for money out, neutral otherwise. */
export function directionTone(direction) {
  return direction === 'in' ? 'in' : direction === 'out' ? 'out' : 'neutral';
}

/** Short screen title for an event. */
export function eventTitle(event) {
  const titles = {
    sale_paid: 'Payment received', online_paid: 'Online payment received', provider_paid: 'Payment confirmed by provider', sale_partial_credit: 'Sale, part on credit',
    sale_credit: 'Credit sale', sale_store_credit: 'Sale paid with store credit', sale_zero: 'Sale completed',
    refund: 'Refund paid', refund_store_credit: 'Refund as store credit', refund_ar: 'Refund off customer credit',
    void_refund: 'Sale cancelled, money returned', void: 'Sale cancelled', exchange_paid: 'Exchange, payment received',
    exchange_refund: 'Exchange, money returned', exchange: 'Exchange completed', collection: 'Customer balance collected',
    supplier_payment: 'Supplier paid', expense: 'Expense paid', expense_owner: 'Expense paid by owner', store_credit_issued: 'Store credit issued',
    store_credit_removed: 'Store credit removed', online_order: 'Online order placed, payment pending', online_payment_submitted: 'Online payment to verify', test: 'Test notification',
  };
  return titles[event.phrase] || NOTIFICATION_KINDS[event.kind]?.label || 'Transaction';
}

/** Amount shown on screen: money moved for in/out, transaction value otherwise. */
export function displayCents(event) {
  return event.direction === 'in' || event.direction === 'out' ? Number(event.amount_cents) : Number(event.total_cents);
}
