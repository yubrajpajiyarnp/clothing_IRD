/**
 * NEPALPAY QR through NCHL (automatic verification). Configuration only for
 * now. Field limits follow the NEPALPAY QR payload specification published by
 * NCHL (merchant name ≤ 25, city ≤ 15, postal code ≤ 10, MCC 4 digits,
 * acquirer code 8 characters, merchant code ≤ 20). The API side (OAuth,
 * signed requests, payment confirmation, transaction report) is not called
 * until it is built from the specification and sandbox access issued through
 * the acquiring bank (see docs/INTEGRATIONS.md).
 */
import { BANK_ACCOUNT_FIELD, specificationRequired, validateFields } from './contract.js';

const fields = [
  { key: 'merchant_id', label: 'Merchant ID', type: 'text', required: true, maxLength: 20, pattern: '^[A-Za-z0-9]+$', patternHint: 'Merchant ID: letters and numbers only, up to 20.' },
  { key: 'merchant_category_code', label: 'Merchant Category Code', type: 'text', required: true, pattern: '^\\d{4}$', patternHint: 'Merchant Category Code is 4 digits.' },
  { key: 'merchant_name', label: 'Merchant name', type: 'text', required: true, maxLength: 25 },
  { key: 'acquirer_id', label: 'Acquirer ID', type: 'text', required: true, pattern: '^[A-Za-z0-9]{8}$', patternHint: 'Acquirer ID is the 8-character code issued by NCHL.' },
  { key: 'merchant_city', label: 'Merchant city', type: 'text', required: true, maxLength: 15 },
  { key: 'merchant_postal_code', label: 'Merchant postal code', type: 'text', maxLength: 10, pattern: '^[A-Za-z0-9 -]+$' },
  { key: 'username', label: 'Username', type: 'text', required: true, maxLength: 100 },
  { key: 'password', label: 'Password', type: 'password', secret: true, required: true },
  { key: 'npi_username', label: 'NPI username', type: 'text', maxLength: 100 },
  { key: 'npi_private_key', label: 'NPI private key', type: 'textarea', secret: true, help: 'PEM private key used to sign NPI requests.' },
  { key: 'webhook_token', label: 'Webhook token', type: 'password', secret: true, help: 'Used to authenticate payment confirmations sent to the shop.' },
  { key: 'payment_mode', label: 'Payment mode', type: 'select', required: true, options: [{ value: 'dynamic_qr', label: 'Dynamic QR' }] },
  BANK_ACCOUNT_FIELD,
];

/** A pasted private key must at least look like one (checked before it is sealed). */
export function looksLikePrivateKey(text) {
  return /-----BEGIN (?:RSA |EC |ENCRYPTED )?PRIVATE KEY-----[\s\S]+-----END (?:RSA |EC |ENCRYPTED )?PRIVATE KEY-----/.test(String(text || '').trim());
}

const nepalpay = {
  id: 'nepalpay',
  name: 'NEPALPAY QR',
  short: 'NP',
  category: 'payment',
  builtIn: false,
  description: 'NEPALPAY dynamic QR through Nepal Clearing House (NCHL), with automatic payment confirmation. Needs NEPALPAY merchant enrolment through your bank.',
  verification: 'automatic',
  verificationLabel: 'Automatic (confirmation + transaction report)',
  implementation: 'awaiting_specification',
  environments: ['sandbox', 'production'],
  fields,
  capabilities: { createPayment: false, checkStatus: false, callback: false, cancel: false, refund: false },
  validate: (settings, secretsSet) => validateFields(fields, settings, secretsSet),
  validateSecret: (field, value) => (field === 'npi_private_key' && value && !looksLikePrivateKey(value) ? 'NPI private key must be a PEM private key.' : ''),
  testConnection: async () => specificationRequired('NEPALPAY'),
};

export default nepalpay;
