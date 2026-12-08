/**
 * TEST ONLY. A fake automatic-verification payment provider used to exercise
 * the provider pipeline (issue, status check, signed callback, duplicates,
 * mismatches, outages). It is not a model of Fonepay or NEPALPAY and is never
 * registered outside tests. Results it produces are mocked verification, not
 * real provider verification.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { validateFields } from '../../../lib/integrations/providers/contract.js';

export function createMockProvider() {
  const payments = new Map();
  let seq = 0;
  let failCreate = false;
  let failStatus = false;
  const fields = [
    { key: 'merchant_id', label: 'Merchant ID', type: 'text', required: true, maxLength: 20 },
    { key: 'callback_secret', label: 'Callback secret', type: 'password', secret: true, required: true },
  ];
  const sign = (secret, body) => createHmac('sha256', secret).update(body).digest('hex');
  const adapter = {
    id: 'mock_pay', name: 'Mock Pay', short: 'MK', category: 'payment', builtIn: false, description: 'Automated tests only.',
    verification: 'automatic', verificationLabel: 'Automatic (mock)', implementation: 'test_only', environments: ['sandbox', 'production'],
    fields,
    capabilities: { createPayment: true, checkStatus: true, callback: true, cancel: false, refund: false },
    validate: (settings, set) => validateFields(fields, settings, set),
    testConnection: async (ctx) => (ctx.secret('callback_secret') ? { ok: true, message: 'Mock provider reachable.' } : { ok: false, message: 'Missing secret.' }),
    createPayment: async (ctx, { amount }) => {
      if (failCreate) throw new Error('Mock provider is down.');
      const ref = `MK-${++seq}`;
      payments.set(ref, { status: 'PENDING', amount });
      return { qrPayload: `MOCK|${ctx.settings.merchant_id}|${ref}|${Number(amount).toFixed(2)}`, providerRequestRef: ref };
    },
    checkStatus: async (ctx, request) => {
      if (failStatus) throw new Error('Mock provider is down.');
      const ref = request.provider_request_ref;
      const p = payments.get(ref);
      if (!p) return { status: 'FAILED', providerRequestRef: ref, raw: { ref } };
      return { status: p.status, providerTxnId: p.txn || null, providerRequestRef: ref, amount: p.paid ?? p.amount, currency: 'NPR', merchantId: ctx.settings.merchant_id, raw: { ref, status: p.status, password: 'never-store-me' } };
    },
    parseCallback: async (ctx, { headers, body }) => {
      const given = Buffer.from(String(headers['x-mock-signature'] || ''), 'hex');
      const expected = Buffer.from(sign(ctx.secret('callback_secret'), body), 'hex');
      if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw Object.assign(new Error('bad signature'), { status: 401 });
      const msg = JSON.parse(body);
      if (Math.abs(Date.now() - Number(msg.ts)) > 5 * 60000) throw Object.assign(new Error('stale'), { status: 401 });
      return { status: msg.status, providerTxnId: msg.txn, providerRequestRef: msg.ref, amount: msg.amount, currency: msg.currency, merchantId: msg.merchant, raw: msg };
    },
  };
  return {
    adapter,
    payments,
    pay: (ref, txn, paid) => { const p = payments.get(ref); p.status = 'PAID'; p.txn = txn; if (paid != null) p.paid = paid; },
    setFailCreate: (v) => { failCreate = v; },
    setFailStatus: (v) => { failStatus = v; },
    callback: (secret, msg) => { const body = JSON.stringify({ ts: Date.now(), currency: 'NPR', status: 'PAID', ...msg }); return { headers: { 'x-mock-signature': sign(secret, body) }, body }; },
  };
}
