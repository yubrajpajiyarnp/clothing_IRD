/**
 * What happens when a payment provider reports a payment (callback or status
 * check). Provider-neutral: adapters only translate their messages into a
 * ProviderResult (see providers/contract.js); every money rule lives here.
 *
 *  1. Repeated messages for the same provider transaction are recorded once
 *     (dedupe_key) and have no further effect.
 *  2. Merchant identity and currency must match the configuration the
 *     request was issued under; amount must match the request exactly.
 *  3. A match verifies the request once. Online: the order is marked paid
 *     (verified) and announced; the sale is still posted only at fulfilment.
 *     POS: the request is marked confirmed; the sale settles it at checkout.
 *  4. Anything else (mismatch, duplicate payment, expired or unknown request)
 *     is kept for staff in Payment Transactions. Nothing is ever assumed paid.
 */
import { ensureIntegrationSchema } from './schema.js';
import { currentTransactionContext } from '@/lib/db/tx-context.js';
import { getProvider } from './registry.js';
import { providerContext, recordProviderHealth } from './service.js';
import { applyAutomaticOnlinePayment, ensureOnlinePaymentSchema } from '@/lib/retail-online-qr-payments.js';
import { markPosRequestPaid } from '@/lib/retail-pos-qr-payments.js';

const nowIso = () => new Date().toISOString();
const cents = (n) => Math.round(Number(n) * 100);
const SENSITIVE = /pass|secret|token|key|signature|sign|pin|otp|auth|cookie|session|private/i;

/** Copy of a provider message safe to store and show: secrets removed, phone numbers masked. */
export function redact(value, depth = 0) {
  if (depth > 6) return '[…]';
  if (Array.isArray(value)) return value.slice(0, 50).map((v) => redact(v, depth + 1));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).slice(0, 80).map(([k, v]) => [k, SENSITIVE.test(k) ? '[redacted]' : redact(v, depth + 1)]));
  }
  if (typeof value === 'string') return value.replace(/\b(9[78]\d)\d{4}(\d{3})\b/g, '$1****$2').slice(0, 500);
  return value;
}

function expectedMerchant(adapter, settings) {
  if (typeof adapter.merchantIdOf === 'function') return adapter.merchantIdOf(settings);
  return String(settings.merchant_id || settings.merchant_code || '');
}

async function findRequest(tx, provider, ref) {
  if (!ref) return null;
  await ensureOnlinePaymentSchema(tx);
  const online = await tx.get('SELECT id FROM retail_online_payment_requests WHERE provider = ? AND provider_request_ref = ? ORDER BY id DESC LIMIT 1', [provider, String(ref)]);
  if (online) return { kind: 'online', id: online.id };
  const pos = await tx.get('SELECT id FROM retail_pos_payment_requests WHERE provider = ? AND reference = ?', [provider, String(ref)]);
  return pos ? { kind: 'pos', id: pos.id } : null;
}

async function logEvent(tx, { provider, environment, source, request, result, outcome, dedupeKey = null }) {
  await tx.run(`INSERT INTO payment_provider_events (provider, environment, source, request_kind, request_id, provider_txn_id, dedupe_key, amount, currency, merchant_id, outcome, detail_json, received_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [provider, environment || null, source, request?.kind || null, request?.id || null, result?.providerTxnId ? String(result.providerTxnId).slice(0, 120) : null, dedupeKey,
    Number.isFinite(Number(result?.amount)) ? Number(result.amount) : null, result?.currency ? String(result.currency).slice(0, 8) : null,
    result?.merchantId ? String(result.merchantId).slice(0, 60) : null, outcome, JSON.stringify(redact(result?.raw || {})), nowIso()]);
}

/**
 * Apply one ProviderResult. Must run inside a transaction (opens one if not).
 * Returns { outcome, request }.
 */
export async function recordProviderResult(db, { provider, environment, source, result, ctxSettings = null }) {
  await ensureIntegrationSchema(db);
  const adapter = getProvider(provider);
  if (!adapter) throw Object.assign(new Error('Unknown provider.'), { status: 404 });
  const run = async (tx) => {
    const settings = ctxSettings || (await providerContext(tx, provider, environment)).settings;
    const request = await findRequest(tx, provider, result?.providerRequestRef);
    const base = { provider, environment, source, request, result };
    if (!result || !['PAID', 'PENDING', 'FAILED'].includes(result.status)) {
      await logEvent(tx, { ...base, outcome: 'INVALID_RESPONSE' });
      return { outcome: 'INVALID_RESPONSE', request };
    }
    if (result.status !== 'PAID') {
      await logEvent(tx, { ...base, outcome: result.status });
      return { outcome: result.status, request };
    }
    if (!result.providerTxnId) {
      await logEvent(tx, { ...base, outcome: 'INVALID_RESPONSE' });
      return { outcome: 'INVALID_RESPONSE', request };
    }
    const dedupeKey = `${provider}:${environment || ''}:${result.providerTxnId}`;
    if (await tx.get('SELECT id FROM payment_provider_events WHERE dedupe_key = ?', [dedupeKey])) {
      await logEvent(tx, { ...base, outcome: 'DUPLICATE_CALLBACK' });
      return { outcome: 'DUPLICATE_CALLBACK', request };
    }
    let outcome;
    const expected = expectedMerchant(adapter, settings);
    if (!expected || String(result.merchantId || '') !== expected) outcome = 'MERCHANT_MISMATCH';
    else if (!['NPR', '524'].includes(String(result.currency || '').toUpperCase())) outcome = 'CURRENCY_MISMATCH';
    else if (!request) outcome = 'UNMATCHED';
    else if (request.kind === 'online') outcome = (await applyAutomaticOnlinePayment(tx, request.id, result)).outcome;
    else {
      const row = await tx.get(`SELECT * FROM retail_pos_payment_requests WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [request.id]);
      if (row.status === 'VERIFIED') outcome = row.verified_reference === result.providerTxnId ? 'ALREADY_APPLIED' : 'DUPLICATE_PAYMENT';
      else if (cents(row.amount) !== cents(result.amount)) outcome = 'AMOUNT_MISMATCH';
      else if (row.status !== 'AWAITING_PAYMENT') outcome = 'RECONCILIATION_REQUIRED';
      else { await markPosRequestPaid(tx, row, result); outcome = 'MATCHED'; }
    }
    // The dedupe key is claimed only by a message that was matched and applied.
    await logEvent(tx, { ...base, outcome, dedupeKey: outcome === 'MATCHED' ? dedupeKey : null });
    return { outcome, request };
  };
  const out = currentTransactionContext() || typeof db.transaction !== 'function' ? await run(db) : await db.transaction(run);
  await recordProviderHealth(db, provider, true).catch(() => {});
  return out;
}

/** Ask the provider about one request ('online' | 'pos') and apply the answer. */
export async function checkAndApply(db, kind, id) {
  await ensureIntegrationSchema(db);
  const table = kind === 'pos' ? 'retail_pos_payment_requests' : 'retail_online_payment_requests';
  const request = await db.get(`SELECT * FROM ${table} WHERE id = ?`, [Number(id) || -1]);
  if (!request) throw Object.assign(new Error('Payment not found.'), { status: 404 });
  const adapter = getProvider(request.provider);
  if (!adapter?.capabilities?.checkStatus) {
    throw Object.assign(new Error(request.provider === 'dynamic_qr' ? 'Dynamic QR payments are verified by staff, not by a provider.' : `${adapter?.name || request.provider} status checks are not available.`), { status: 409 });
  }
  const environment = request.environment || null;
  const ctx = await providerContext(db, request.provider, environment);
  let result;
  try {
    result = await adapter.checkStatus(ctx, { ...request, provider_request_ref: request.provider_request_ref || request.reference });
  } catch (error) {
    await recordProviderHealth(db, request.provider, false, error.message);
    throw Object.assign(new Error(`${adapter.name} could not be reached. The payment stays pending; try again later.`), { status: 503 });
  }
  if (kind === 'online') await db.run('UPDATE retail_online_payment_requests SET last_checked_at = ? WHERE id = ?', [nowIso(), request.id]);
  return recordProviderResult(db, { provider: request.provider, environment: ctx.environment, source: 'status_check', result, ctxSettings: ctx.settings });
}

/**
 * An inbound provider callback. The adapter authenticates it (signature,
 * token, timestamp) and throws a 401 error otherwise; that failure is logged.
 */
export async function handleProviderCallback(db, providerId, { headers, body }) {
  await ensureIntegrationSchema(db);
  const adapter = getProvider(providerId);
  if (!adapter?.capabilities?.callback) throw Object.assign(new Error('Not found.'), { status: 404 });
  const row = await db.get('SELECT enabled, environment FROM integration_providers WHERE provider = ?', [providerId]);
  if (!row || !Number(row.enabled)) throw Object.assign(new Error('Not found.'), { status: 404 });
  const ctx = await providerContext(db, providerId, row.environment);
  let result;
  try {
    result = await adapter.parseCallback(ctx, { headers, body });
  } catch (error) {
    await logEvent(db, { provider: providerId, environment: row.environment, source: 'callback', request: null, result: null, outcome: 'INVALID_AUTHENTICATION' });
    throw Object.assign(new Error('Callback rejected.'), { status: error.status === 400 ? 400 : 401 });
  }
  const out = await recordProviderResult(db, { provider: providerId, environment: row.environment, source: 'callback', result, ctxSettings: ctx.settings });
  return { ...out, response: adapter.callbackResponse ? adapter.callbackResponse(out.outcome, result) : { received: true } };
}
