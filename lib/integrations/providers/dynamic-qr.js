/**
 * Built-in Dynamic QR: the shop's own merchant QR, redrawn with the exact
 * amount. No external account, no API calls; staff confirm each payment.
 * Its settings live in system_settings (keys below) because the POS reads them.
 */
import { BANK_ACCOUNT_FIELD, validateFields } from './contract.js';

export const DYNAMIC_QR_SETTING_KEYS = {
  display_name: 'payment_qr_display_name',
  merchant_name: 'payment_qr_merchant_name',
  instructions: 'payment_qr_instructions',
  bank_account_id: 'payment_qr_bank_account_id',
  require_reference: 'payment_qr_require_reference',
  require_screenshot: 'payment_qr_require_proof',
};

export const DYNAMIC_QR_DEFAULTS = {
  display_name: 'Pay by QR',
  merchant_name: '',
  instructions: 'Scan with your mobile banking or wallet app, check the amount and pay. Then send the transaction ID or a screenshot here.',
  bank_account_id: '',
  require_reference: 'false',
  require_screenshot: 'false',
};

const fields = [
  { key: 'display_name', label: 'Payment display name', type: 'text', required: true, maxLength: 40, help: 'What customers and cashiers see, e.g. “Pay by QR”.' },
  { key: 'merchant_name', label: 'Merchant name', type: 'text', maxLength: 60, help: 'Shown next to the QR. Leave blank to use the name inside the QR.' },
  { key: 'instructions', label: 'Payment instructions', type: 'textarea', maxLength: 400 },
  BANK_ACCOUNT_FIELD,
  { key: 'require_reference', label: 'Online: transaction ID required', type: 'boolean' },
  { key: 'require_screenshot', label: 'Online: screenshot required', type: 'boolean' },
];

const dynamicQr = {
  id: 'dynamic_qr',
  name: 'Dynamic QR',
  short: 'QR',
  category: 'payment',
  builtIn: true,
  description: 'Built-in. Your merchant QR is redrawn with the exact amount for every bill and online order. Staff confirm each payment.',
  verification: 'manual',
  verificationLabel: 'Manual verification by staff',
  implementation: 'native',
  environments: ['production'],
  fields,
  capabilities: { createPayment: true, checkStatus: false, callback: false, cancel: false, refund: false },
  validate: (settings) => validateFields(fields, settings),
};

export default dynamicQr;
