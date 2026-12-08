/**
 * The contract every payment integration implements. POS, checkout and the
 * Integration page talk to providers only through this shape, so a new
 * provider (eSewa, Khalti, SmartQR …) is one adapter file plus a registry line.
 *
 * {
 *   id, name, short, category: 'payment', description, builtIn,
 *   verification: 'manual' | 'automatic', verificationLabel,
 *   implementation: 'native'                 works now
 *                 | 'awaiting_specification' configuration only: no API calls are made
 *                 | 'test_only',             mock for automated tests, never listed
 *   environments: ['production'] | ['sandbox', 'production'],
 *   fields: [{ key, label, type, secret, required, maxLength, pattern, patternHint, help, options }],
 *   capabilities: { createPayment, checkStatus, callback, cancel, refund },
 *   validate(settings, secretsSet) -> { [field]: message },
 *   testConnection(ctx) -> { ok, message, code },
 *   createPayment(ctx, { amount, reference, channel }) -> { qrPayload, providerRequestRef, expiresAt },
 *   checkStatus(ctx, request) -> ProviderResult,
 *   parseCallback(ctx, { headers, body }) -> ProviderResult (throws on bad authentication),
 * }
 *
 * ProviderResult = { status: 'PAID' | 'PENDING' | 'FAILED', providerTxnId, providerRequestRef,
 *                    amount, currency, merchantId, raw }
 *
 * ctx = { provider, environment, settings, secret(field) } — secret() decrypts on
 * the server only when an adapter needs it.
 */

/** Shared field checks: required, length, pattern. Returns { field: message }. */
export function validateFields(fields, settings = {}, secretsSet = {}) {
  const errors = {};
  for (const field of fields) {
    if (field.type === 'bank_account' || field.type === 'boolean') continue;
    const value = field.secret ? null : String(settings[field.key] ?? '').trim();
    if (field.secret) {
      if (field.required && !secretsSet[field.key]) errors[field.key] = `${field.label} is required.`;
      continue;
    }
    if (!value) {
      if (field.required) errors[field.key] = `${field.label} is required.`;
      continue;
    }
    if (field.maxLength && value.length > field.maxLength) errors[field.key] = `${field.label} must be at most ${field.maxLength} characters.`;
    else if (field.pattern && !new RegExp(field.pattern).test(value)) errors[field.key] = field.patternHint || `${field.label} is not in the expected format.`;
    else if (field.options && !field.options.some((o) => o.value === value)) errors[field.key] = `Choose a valid ${field.label.toLowerCase()}.`;
  }
  return errors;
}

export const BANK_ACCOUNT_FIELD = {
  key: 'bank_account_id', label: 'Linked bank or clearing account', type: 'bank_account',
  help: 'Payments received through this integration are recorded against this bank account in the books.',
};

export function specificationRequired(name) {
  return {
    ok: false,
    code: 'specification_required',
    message: `${name} automatic verification is not connected yet. The adapter needs the official API specification and sandbox credentials from ${name} or your acquiring bank. Until then, use Dynamic QR with manual verification.`,
  };
}
