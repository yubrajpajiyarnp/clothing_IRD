/**
 * Fonepay (automatic verification). Configuration only for now: Fonepay does
 * not publish its merchant API, and the third-party write-ups disagree on
 * field names and signing. No request is sent to Fonepay until the adapter is
 * written against the official specification issued with merchant API access
 * (see docs/INTEGRATIONS.md). Field checks below are format checks only.
 */
import { BANK_ACCOUNT_FIELD, specificationRequired, validateFields } from './contract.js';

const fields = [
  { key: 'merchant_code', label: 'Merchant code', type: 'text', required: true, maxLength: 50, pattern: '^[A-Za-z0-9_-]+$', patternHint: 'Merchant code: letters, numbers, - and _ only.' },
  { key: 'merchant_name', label: 'Merchant name', type: 'text', required: true, maxLength: 100 },
  { key: 'username', label: 'Merchant username', type: 'text', required: true, maxLength: 100 },
  { key: 'password', label: 'Merchant password', type: 'password', secret: true, required: true },
  { key: 'secret_key', label: 'Secret key', type: 'password', secret: true, required: true, help: 'Issued by Fonepay for signing requests.' },
  { key: 'payment_mode', label: 'Payment mode', type: 'select', required: true, options: [{ value: 'dynamic_qr', label: 'Dynamic QR' }] },
  BANK_ACCOUNT_FIELD,
];

const fonepay = {
  id: 'fonepay',
  name: 'Fonepay',
  short: 'FP',
  category: 'payment',
  builtIn: false,
  description: 'Fonepay dynamic QR with automatic payment confirmation. Needs a Fonepay merchant API account.',
  verification: 'automatic',
  verificationLabel: 'Automatic (status check)',
  implementation: 'awaiting_specification',
  environments: ['sandbox', 'production'],
  fields,
  capabilities: { createPayment: false, checkStatus: false, callback: false, cancel: false, refund: false },
  validate: (settings, secretsSet) => validateFields(fields, settings, secretsSet),
  testConnection: async () => specificationRequired('Fonepay'),
};

export default fonepay;
