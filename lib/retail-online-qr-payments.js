/**
 * Dynamic QR payments for online orders.
 *
 * The merchant QR is the one configured for the POS (Settings → Payments & QR).
 * For each payable online order the server rewrites it with the order's exact
 * server-calculated total (`emvWithAmount`, the same function the POS uses) and
 * records a payment request tied to the order number.
 *
 * What this never does:
 * - trust an amount from the browser: the amount is `retail_online_orders.total`;
 * - mark anything paid because a QR was shown or a screenshot was uploaded;
 * - post accounting. The single financial effect is still the canonical sale
 *   posted at fulfilment, with the verified bank reference (Phase 2B policy).
 *
 * Request lifecycle:
 *   AWAITING_PAYMENT -> AWAITING_VERIFICATION (customer submitted proof)
 *     -> VERIFIED (staff with retail_online_orders.verify_payment) | REJECTED
 *   AWAITING_PAYMENT -> EXPIRED (stock hold ran out) | SUPERSEDED (amount changed)
 */
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import QRCode from 'qrcode';
import { quoteFingerprint } from '@/lib/retail-public-price.js';
import { quoteRetailSale } from '@/lib/retail-sales.js';
import { renewOrderReservation } from '@/lib/retail-online-orders.js';
import { currentTransactionContext } from '@/lib/db/tx-context.js';
import { canSetAmount, emvField, emvWithAmount } from '@/lib/payment-qr-core.js';
import { deliveryFeeFromSettings, ensureOnlineStoreSettings } from '@/lib/retail-storefront.js';
import { ensureUploadsDir, getUploadsDir } from '@/lib/uploads.js';
import { notifyOnlinePaymentSubmitted, notifyOnlinePaymentVerified } from '@/lib/transaction-notifications.js';
import { captureDocument } from '@/lib/sync/outbox.js';
import { ensureIntegrationSchema, ensureOnlineRequestProviderColumns } from '@/lib/integrations/schema.js';
import { getProvider } from '@/lib/integrations/registry.js';
import { providerContext, recordProviderHealth, selectPaymentProvider } from '@/lib/integrations/service.js';
import { referenceAlreadyUsed } from '@/lib/retail-pos-qr-payments.js';

export const PAYMENT_REQUEST_STATUSES = ['AWAITING_PAYMENT', 'AWAITING_VERIFICATION', 'VERIFIED', 'REJECTED', 'EXPIRED', 'SUPERSEDED'];
export const CUSTOMER_STATUS_LABELS = {
  AWAITING_PAYMENT: 'Awaiting payment', AWAITING_VERIFICATION: 'Awaiting verification', VERIFIED: 'Payment verified',
  REJECTED: 'Payment rejected', EXPIRED: 'Expired',
};
/** After a customer submits proof, stock stays held this long so staff can verify it. */
export const VERIFICATION_HOLD_MINUTES = 24 * 60;
const PAYABLE_ORDER_STATUSES = ['CONFIRMED', 'PROCESSING', 'READY', 'SHIPPED'];
const PROOF_MAX_BYTES = 5 * 1024 * 1024;
const PROOF_DIR = 'payment-proofs';
const PROOF_TYPES = [
  { ext: '.jpg', mime: 'image/jpeg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: '.png', mime: 'image/png', test: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { ext: '.webp', mime: 'image/webp', test: (b) => b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP' },
];

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400) => Object.assign(new Error(message), { status });
const nowIso = () => new Date().toISOString();
/** reservation_expires_at is TIMESTAMPTZ on PostgreSQL (a Date) and text on SQLite. */
const iso = (value) => (value ? new Date(value).toISOString() : null);
const truthy = (value, fallback) => (value == null || value === '' ? fallback : ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase()));

/* ---------------------------------------------------------------- schema */

const ensured = new WeakSet();
export async function ensureOnlinePaymentSchema(db) {
  if (db.driver === 'postgres') return; // PostgreSQL: migration 011.
  const key = db.db || db;
  if (ensured.has(key)) return;
  await db.run(`CREATE TABLE IF NOT EXISTS retail_online_payment_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    qr_payload TEXT,
    amount_in_qr INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'AWAITING_PAYMENT' CHECK (status IN ('AWAITING_PAYMENT','AWAITING_VERIFICATION','VERIFIED','REJECTED','EXPIRED','SUPERSEDED')),
    customer_reference TEXT,
    proof_file TEXT,
    submitted_at TEXT,
    verified_reference TEXT,
    decided_by INTEGER,
    decided_at TEXT,
    rejection_reason TEXT,
    expires_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`);
  // Same DDL as retail-commerce-schema: payment events are logged even on a cold database.
  await db.run(`CREATE TABLE IF NOT EXISTS retail_online_events (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, event TEXT NOT NULL,
      actor_id INTEGER, detail TEXT, notification_status TEXT NOT NULL DEFAULT 'NO_PROVIDER', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
  await db.run('CREATE INDEX IF NOT EXISTS idx_online_payment_requests_order ON retail_online_payment_requests (order_id, id)');
  await db.run(`CREATE UNIQUE INDEX IF NOT EXISTS uq_online_payment_verified_order ON retail_online_payment_requests (order_id) WHERE status = 'VERIFIED'`);
  await db.run(`CREATE UNIQUE INDEX IF NOT EXISTS uq_online_payment_verified_reference ON retail_online_payment_requests (LOWER(verified_reference)) WHERE status = 'VERIFIED'`);
  await db.run(`CREATE UNIQUE INDEX IF NOT EXISTS uq_online_payment_open ON retail_online_payment_requests (order_id) WHERE status IN ('AWAITING_PAYMENT','AWAITING_VERIFICATION')`);
  await ensureIntegrationSchema(db);
  await ensureOnlineRequestProviderColumns(db);
  ensured.add(key);
}

/* -------------------------------------------------------------- settings */

/** The shop's merchant QR and the per-channel switches (Settings → Payments & QR). */
export async function qrPaymentConfig(db) {
  let rows = [];
  try {
    rows = await db.all(`SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN
      ('bank_qr_image','esewa_qr_image','payment_qr_payload','payment_qr_pos_enabled','payment_qr_online_enabled','shop_name',
       'payment_qr_display_name','payment_qr_merchant_name','payment_qr_instructions','payment_qr_bank_account_id',
       'payment_qr_require_reference','payment_qr_require_proof')`);
  } catch {
    rows = [];
  }
  const s = Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
  const image = s.bank_qr_image || s.esewa_qr_image || '';
  const payload = canSetAmount(s.payment_qr_payload || '') ? s.payment_qr_payload : '';
  return {
    image, payload, configured: Boolean(image || payload),
    posEnabled: truthy(s.payment_qr_pos_enabled, true),
    onlineEnabled: truthy(s.payment_qr_online_enabled, true),
    // The name set in Integration, else the one the banking app will show, else the shop name.
    merchantName: s.payment_qr_merchant_name || (payload && emvField(payload, '59')) || s.shop_name || '99 Shop',
    amountInQr: Boolean(payload),
    displayName: s.payment_qr_display_name || 'Pay by QR',
    instructions: s.payment_qr_instructions || '',
    bankAccountId: Number(s.payment_qr_bank_account_id) || null,
    requireReference: truthy(s.payment_qr_require_reference, false),
    requireScreenshot: truthy(s.payment_qr_require_proof, false),
  };
}

/**
 * Dynamic QR is built in and on for online checkout by default. Databases
 * created before 2026-12-07 were seeded with payment_qr_online_enabled='false',
 * which hid QR from every customer. Turn that seeded value on once, unless an
 * admin has switched online QR in Integration (audited there): their choice stands.
 */
const adoptedDefault = new WeakSet();
/** Tests only: allow adoptOnlineQrDefault to run again for this database. */
export const resetOnlineQrDefaultForTests = (db) => adoptedDefault.delete(db.db || db);
export async function adoptOnlineQrDefault(db) {
  const key = db.db || db;
  if (adoptedDefault.has(key)) return;
  adoptedDefault.add(key);
  try {
    await ensureIntegrationSchema(db);
    const row = await db.get("SELECT setting_value FROM system_settings WHERE setting_key = 'payment_qr_online_enabled'");
    if (!row || String(row.setting_value) !== 'false') return;
    const chosen = await db.get("SELECT id FROM integration_config_history WHERE provider = 'dynamic_qr' AND changed_fields LIKE ? LIMIT 1", ['%online_enabled%']);
    if (chosen) return;
    await db.run("UPDATE system_settings SET setting_value = 'true', updated_at = CURRENT_TIMESTAMP WHERE setting_key = 'payment_qr_online_enabled' AND setting_value = 'false'");
    await db.run(`INSERT INTO integration_config_history (provider, environment, config_version, action, changed_fields, summary, actor_id, created_at)
      VALUES ('dynamic_qr', 'production', 0, 'switched', ?, ?, NULL, ?)`, [JSON.stringify(['online_enabled=on']), 'Online checkout QR turned on (built-in default)', nowIso()]);
  } catch {
    adoptedDefault.delete(key); // try again on the next request
  }
}

/** The provider that would issue an online QR now (Integration routing), or null. */
async function onlineProvider(db) {
  await adoptOnlineQrDefault(db);
  const choice = await selectPaymentProvider(db, 'online');
  if (!choice) return null;
  if (choice.provider === 'dynamic_qr' && !(await qrPaymentConfig(db)).configured) return null;
  return choice;
}

/**
 * Whether online checkout offers QR payment: a QR provider is available for
 * online (Dynamic QR needs only the merchant QR). Independent of the
 * "manual bank transfer" switch, which covers payment by instructions only.
 */
export async function onlineQrAvailable(db) {
  return Boolean(await onlineProvider(db));
}

/** For checkout: is QR offered, by whom, and will the amount be filled in automatically? */
export async function onlineQrSummary(db) {
  const choice = await onlineProvider(db);
  if (!choice) return { available: false };
  const config = await qrPaymentConfig(db);
  const merchantName = choice.automatic ? ((await providerContext(db, choice.provider)).settings.merchant_name || config.merchantName) : config.merchantName;
  return {
    available: true, provider: choice.provider, provider_name: choice.adapter.name, verification: choice.adapter.verification,
    display_name: config.displayName, merchant_name: merchantName, amount_in_qr: choice.automatic ? true : config.amountInQr,
  };
}

/* ---------------------------------------------------------- payable state */

async function deliveryFinal(db, order) {
  if (order.fulfillment_type !== 'DELIVERY' || Number(order.delivery_charge) > 0) return true;
  await ensureOnlineStoreSettings(db);
  const settings = await db.get('SELECT delivery_fee,delivery_fee_min,delivery_fee_max,free_delivery_threshold FROM retail_online_settings WHERE id=1');
  const delivery = deliveryFeeFromSettings(settings, Number(order.subtotal) - Number(order.discount_amount || 0));
  return !delivery?.is_range;
}

/**
 * Can this order be paid by QR right now? Only an order whose stock the
 * inventory authority has reserved (CONFIRMED onwards), that is not yet a
 * sale, whose hold has not expired and whose total is final. An order still
 * awaiting stock confirmation (e.g. placed while the shop server was
 * unreachable) is never asked for money.
 */
export async function payableState(db, order) {
  if (order.payment_method !== 'online') return { payable: false, reason: 'not_qr' };
  if (order.retail_sale_id) return { payable: false, reason: 'fulfilled' };
  if (order.status === 'CANCELLED') return { payable: false, reason: 'cancelled' };
  if (!PAYABLE_ORDER_STATUSES.includes(order.status)) return { payable: false, reason: 'awaiting_stock_confirmation' };
  if (!(round2(order.total) > 0)) return { payable: false, reason: 'nothing_to_pay' };
  if (!(await deliveryFinal(db, order))) return { payable: false, reason: 'awaiting_delivery_fee' };
  if (order.reservation_expires_at && new Date(order.reservation_expires_at) <= new Date()) return { payable: false, reason: 'expired' };
  return { payable: true };
}

const inTransaction = (db, work) => (currentTransactionContext() || typeof db.transaction !== 'function' ? work(db) : db.transaction(work));
const lockOrder = (tx, id) => tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [id]);
const latestRequest = (tx, orderId) => tx.get('SELECT * FROM retail_online_payment_requests WHERE order_id = ? ORDER BY id DESC LIMIT 1', [orderId]);
const event = (tx, orderId, name, actorId = null, detail = null) =>
  tx.run('INSERT INTO retail_online_events (order_id, event, actor_id, detail) VALUES (?, ?, ?, ?)', [orderId, name, actorId, detail]);

/**
 * Bring the order's payment request in line with the order: create it when the
 * order becomes payable and replace stale requests. Expired stock is reserved
 * again only on an explicit renewal, never by polling or viewing an order.
 */
export async function syncPaymentRequest(db, orderId, { renew = false } = {}) {
  await ensureOnlinePaymentSchema(db);
  return inTransaction(db, async (tx) => {
    let order = await lockOrder(tx, orderId);
    if (!order) throw bad('Online order not found.', 404);
    const current = await latestRequest(tx, orderId);
    if (current?.status === 'VERIFIED' || current?.status === 'AWAITING_VERIFICATION') return current;
    const state = await payableState(tx, order);
    const amount = round2(order.total);
    const automatic = current?.provider && current.provider !== 'dynamic_qr';
    const requestExpired = current?.status === 'EXPIRED' ||
      Boolean(current?.expires_at && new Date(current.expires_at) <= new Date());
    const expired = state.reason === 'expired' || requestExpired;
    const replace = expired || (current && round2(current.amount) !== amount);

    if ((!state.payable && !(renew && state.reason === 'expired')) || (expired && !renew)) {
      const reason = state.reason || 'request_expired';
      if (current?.status === 'AWAITING_PAYMENT' && !automatic) {
        const status = expired ? 'EXPIRED' : 'SUPERSEDED';
        await tx.run('UPDATE retail_online_payment_requests SET status = ?, updated_at = ? WHERE id = ?', [status, nowIso(), current.id]);
        return { ...current, status, unpayable_reason: reason };
      }
      return { ...current, unpayable_reason: reason };
    }
    if (current?.status === 'REJECTED' && !expired) return current;
    if (current?.status === 'AWAITING_PAYMENT' && !replace) return current;

    if (automatic && (replace || current.status === 'SUPERSEDED')) {
      const unresolved = await reconcileBeforeReplace(tx, current);
      if (unresolved) return unresolved;
    }
    if (state.reason === 'expired') order = await renewOrderReservation(tx, order);
    if (renew && expired && order.owner_hash && order.quote_json) {
      const lines = await tx.all('SELECT variant_id, quantity FROM retail_online_order_lines WHERE retail_online_order_id = ? ORDER BY variant_id', [order.id]);
      const quote = await quoteRetailSale(tx, { lines, customer_id: order.customer_id, coupon_code: order.coupon_code },
        { channel: 'online', deliveryFee: Number(order.delivery_charge) });
      if (quoteFingerprint(quote) !== quoteFingerprint(JSON.parse(order.quote_json))) {
        throw bad('The order price changed. Review the current price from your order page or contact the store before paying.', 409);
      }
    }

    if (current?.status === 'AWAITING_PAYMENT') {
      await tx.run('UPDATE retail_online_payment_requests SET status = ?, updated_at = ? WHERE id = ?',
        [expired ? 'EXPIRED' : 'SUPERSEDED', nowIso(), current.id]);
    }
    const issued = await issueRequest(tx, order, amount);
    if (issued.unpayable) {
      if (renew) throw bad(UNPAYABLE_TEXT[issued.unpayable], 409);
      return { ...current, unpayable_reason: issued.unpayable };
    }
    if (current) await event(tx, orderId, 'PAYMENT_QR_UPDATED', null, `New QR for Rs ${amount.toFixed(2)}`);
    return issued.request;
  });
}

/** Insert a request for `pick` (a provider choice); `created` is the provider's answer for automatic ones. */
async function insertRequest(tx, order, amount, pick, created = null) {
  const at = nowIso();
  let payload = null;
  let bankAccountId = null;
  if (pick.provider === 'dynamic_qr') {
    const config = await qrPaymentConfig(tx);
    if (!config.configured) return { unpayable: 'qr_not_configured' };
    payload = config.payload ? emvWithAmount(config.payload, amount) : null;
    bankAccountId = config.bankAccountId;
  } else {
    payload = created.qrPayload;
    bankAccountId = Number((await providerContext(tx, pick.provider)).settings.bank_account_id) || null;
  }
  const hold = iso(order.reservation_expires_at);
  const expires = created?.expiresAt && (!hold || Date.parse(created.expiresAt) < Date.parse(hold)) ? new Date(created.expiresAt).toISOString() : hold;
  const inserted = await tx.run(`INSERT INTO retail_online_payment_requests
    (order_id, amount, qr_payload, amount_in_qr, status, expires_at, created_at, updated_at, provider, config_version, environment, provider_request_ref, verification_method, bank_account_id)
    VALUES (?, ?, ?, ?, 'AWAITING_PAYMENT', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [order.id, amount, payload, payload ? 1 : 0, expires, at, at, pick.provider, pick.configVersion || 0, pick.environment || null,
    created?.providerRequestRef || null, pick.automatic ? 'automatic' : 'manual', bankAccountId]);
  return { request: await tx.get('SELECT * FROM retail_online_payment_requests WHERE id = ?', [inserted.lastInsertRowid]) };
}

/**
 * Issue a new request with the provider Integration routing selects. An
 * automatic provider that fails falls back to Dynamic QR only when the
 * administrator allowed it; otherwise payment waits (never assumed).
 */
async function issueRequest(tx, order, amount) {
  const choice = await selectPaymentProvider(tx, 'online');
  if (!choice) return { unpayable: 'qr_not_configured' };
  if (!choice.automatic) return insertRequest(tx, order, amount, choice);
  try {
    const created = await choice.adapter.createPayment(await providerContext(tx, choice.provider), { amount, reference: order.order_number, channel: 'online' });
    await recordProviderHealth(tx, choice.provider, true);
    return insertRequest(tx, order, amount, choice, created);
  } catch (error) {
    await recordProviderHealth(tx, choice.provider, false, error.message);
    if (!choice.fallbackAllowed) return { unpayable: 'provider_unavailable' };
    const fallback = await selectPaymentProvider(tx, 'online', { exclude: [choice.provider] });
    if (fallback?.provider !== 'dynamic_qr') return { unpayable: 'provider_unavailable' };
    return insertRequest(tx, order, amount, fallback);
  }
}

/** Dynamic QR as it is configured now (a resubmission after rejection stays on Dynamic QR). */
async function dynamicPick(tx) {
  await ensureIntegrationSchema(tx);
  const row = await tx.get(`SELECT config_version FROM integration_providers WHERE provider = 'dynamic_qr'`);
  return { provider: 'dynamic_qr', configVersion: Number(row?.config_version) || 0, environment: 'production', automatic: false };
}

/**
 * Before replacing a provider-issued QR: ask the provider whether it was paid.
 * Returns the request to show (paid or still unresolved), or null when it is
 * safe to replace.
 */
async function reconcileBeforeReplace(tx, request) {
  const adapter = getProvider(request.provider);
  // Already seen a payment for this QR, or the provider cannot be asked: staff resolve it.
  if (request.provider_txn_id || !adapter?.capabilities?.checkStatus) return { ...request, unpayable_reason: 'reconcile_pending' };
  let result;
  try {
    result = await adapter.checkStatus(await providerContext(tx, request.provider, request.environment), request);
  } catch {
    return { ...request, unpayable_reason: 'reconcile_pending' };
  }
  if (result?.status === 'PAID') {
    const { recordProviderResult } = await import('@/lib/integrations/payments.js');
    await recordProviderResult(tx, { provider: request.provider, environment: request.environment, source: 'status_check', result, ctxSettings: (await providerContext(tx, request.provider, request.environment)).settings });
    const row = await tx.get('SELECT * FROM retail_online_payment_requests WHERE id = ?', [request.id]);
    return row.status === 'VERIFIED' ? row : { ...row, unpayable_reason: 'reconcile_pending' };
  }
  if (result?.status === 'FAILED') return null;
  if (result?.status !== 'PENDING' || !adapter.capabilities.cancel) {
    return { ...request, unpayable_reason: 'reconcile_pending' };
  }
  try { await adapter.cancel(await providerContext(tx, request.provider, request.environment), request); } catch { return { ...request, unpayable_reason: 'reconcile_pending' }; }
  return null;
}

/**
 * A provider confirmed payment for an online request (callback or status check,
 * already authenticated and matched to the merchant by lib/integrations/payments.js).
 * Verifies it once; anything unusual is left for staff to reconcile.
 */
export async function applyAutomaticOnlinePayment(tx, requestId, result) {
  await ensureOnlinePaymentSchema(tx);
  const source = await tx.get('SELECT order_id FROM retail_online_payment_requests WHERE id = ?', [requestId]);
  if (!source) return { outcome: 'UNMATCHED' };
  const order = await lockOrder(tx, source.order_id);
  const request = await tx.get('SELECT * FROM retail_online_payment_requests WHERE id = ?', [requestId]);
  const at = nowIso();
  if (request.status === 'VERIFIED') {
    return { outcome: request.provider_txn_id && request.provider_txn_id === result.providerTxnId ? 'ALREADY_APPLIED' : 'DUPLICATE_PAYMENT' };
  }
  const verifiedOther = await tx.get(`SELECT id FROM retail_online_payment_requests WHERE order_id = ? AND status = 'VERIFIED'`, [request.order_id]);
  if (verifiedOther) return { outcome: 'DUPLICATE_PAYMENT' };
  await tx.run('UPDATE retail_online_payment_requests SET received_amount = ?, provider_txn_id = COALESCE(provider_txn_id, ?), last_checked_at = ?, updated_at = ? WHERE id = ?',
    [round2(result.amount), result.providerTxnId, at, at, request.id]);
  if (Math.round(Number(result.amount) * 100) !== Math.round(Number(request.amount) * 100)) return { outcome: 'AMOUNT_MISMATCH' };
  // Paid the QR in full, but the order total changed since it was issued: staff decide (collect the difference or refund).
  if (order && Math.round(Number(order.total) * 100) !== Math.round(Number(request.amount) * 100)) return { outcome: 'RECONCILIATION_REQUIRED' };
  const priorExpired = request.status === 'EXPIRED' && order && (await latestRequest(tx, order.id))?.id === request.id;
  if (!order || order.retail_sale_id || order.status === 'CANCELLED' ||
      (!priorExpired && !['AWAITING_PAYMENT', 'AWAITING_VERIFICATION'].includes(request.status))) {
    return { outcome: 'RECONCILIATION_REQUIRED' };
  }
  if (await referenceAlreadyUsed(tx, result.providerTxnId)) return { outcome: 'DUPLICATE_PAYMENT' };
  await tx.run(`UPDATE retail_online_payment_requests SET status = 'VERIFIED', verified_reference = ?, verification_method = 'automatic', decided_at = ?, updated_at = ? WHERE id = ?`,
    [result.providerTxnId, at, at, request.id]);
  await event(tx, order.id, 'PAYMENT_VERIFIED', null, `Confirmed by ${getProvider(request.provider)?.name || request.provider}, reference ${result.providerTxnId}`);
  await notifyOnlinePaymentVerified(tx, { requestId: request.id, orderId: order.id, orderNumber: order.order_number, amount: request.amount, provider: request.provider });
  await captureDocument(tx, 'online_payment.changed', 'online_payment_request', request.id, { stage: 'verified' });
  return { outcome: 'MATCHED' };
}

/**
 * Ask the provider about an open automatic request (throttled), outside any
 * order lock. Lets the customer's page update without a callback.
 */
export async function pollAutomaticOnlineRequest(db, orderId, { minSeconds = 10 } = {}) {
  await ensureOnlinePaymentSchema(db);
  const request = await db.get(`SELECT * FROM retail_online_payment_requests WHERE order_id = ? AND status = 'AWAITING_PAYMENT' ORDER BY id DESC LIMIT 1`, [orderId]);
  if (!request || request.provider === 'dynamic_qr') return null;
  if (request.last_checked_at && Date.now() - Date.parse(request.last_checked_at) < minSeconds * 1000) return null;
  const adapter = getProvider(request.provider);
  if (!adapter?.capabilities?.checkStatus) return null;
  await db.run('UPDATE retail_online_payment_requests SET last_checked_at = ? WHERE id = ?', [nowIso(), request.id]);
  const { checkAndApply } = await import('@/lib/integrations/payments.js');
  return checkAndApply(db, 'online', request.id).catch(() => null);
}

/* ---------------------------------------------------------------- views */

function displayStatus(request) {
  if (!request?.status || request.status === 'SUPERSEDED') return null;
  if (request.status === 'AWAITING_PAYMENT' && request.expires_at && new Date(request.expires_at) <= new Date()) return 'EXPIRED';
  return request.status;
}

const UNPAYABLE_TEXT = {
  awaiting_stock_confirmation: 'Your order has been received and is awaiting stock confirmation. We will show the payment QR once availability is confirmed. Please do not pay yet.',
  awaiting_delivery_fee: 'The store will confirm your delivery fee first. The payment QR appears here with the final amount.',
  expired: 'Your stock hold expired, but your order is still pending. Check stock and request a new QR before paying.',
  request_expired: 'This payment QR expired. Your order is still pending.',
  provider_unavailable: 'Online payment is temporarily unavailable. Please try again shortly or contact the store. Do not pay until a QR is shown here.',
  reconcile_pending: 'We are checking the earlier QR payment before showing a new QR. Do not pay again; refresh in a moment or contact the store.',
  qr_not_configured: 'QR payment is not available right now. Contact the store for payment details.',
};

/** What the customer sees. Never includes staff notes or file paths. */
export async function customerPaymentView(db, order) {
  if (order.payment_method !== 'online') return null;
  const config = await qrPaymentConfig(db);
  await ensureOnlinePaymentSchema(db);
  const existing = await db.get('SELECT id FROM retail_online_payment_requests WHERE order_id = ? LIMIT 1', [order.id]);
  // No QR provider for online and nothing issued yet: this order is not a QR order.
  if (!existing && !(await onlineProvider(db))) return null;
  await pollAutomaticOnlineRequest(db, order.id);
  const request = await syncPaymentRequest(db, order.id);
  // A provider QR whose payment must be reconciled first is not shown again.
  const reason = request?.unpayable_reason;
  const expired = reason === 'expired' || reason === 'request_expired';
  const status = expired ? 'EXPIRED' : reason ? null : displayStatus(request);
  const adapter = getProvider(request?.provider || (await onlineProvider(db))?.provider || 'dynamic_qr');
  const automatic = adapter?.verification === 'automatic';
  const merchantName = automatic && adapter ? ((await providerContext(db, adapter.id, request?.environment)).settings.merchant_name || config.merchantName) : config.merchantName;
  const view = {
    status, status_label: status ? CUSTOMER_STATUS_LABELS[status] : null,
    provider: adapter?.id || 'dynamic_qr', provider_name: adapter?.name || 'Dynamic QR', verification: automatic ? 'automatic' : 'manual',
    display_name: config.displayName, instructions: automatic ? '' : config.instructions,
    requires: { reference: config.requireReference, screenshot: config.requireScreenshot },
    order_reference: order.order_number, merchant_name: merchantName,
    amount: request?.amount != null ? round2(request.amount) : round2(order.total), currency: 'NPR',
    amount_in_qr: false, qr_image: null, expires_at: request?.expires_at || null,
    customer_reference: request?.customer_reference || null, proof_submitted: Boolean(request?.proof_file),
    rejection_reason: status === 'REJECTED' ? request.rejection_reason : null,
    can_submit: !automatic && (status === 'AWAITING_PAYMENT' || status === 'REJECTED' ||
      (status === 'EXPIRED' && request?.status === 'EXPIRED' && round2(request.amount) === round2(order.total))),
    can_renew: expired || reason === 'reconcile_pending',
    message: reason ? UNPAYABLE_TEXT[reason] || null : null,
    // Never a QR while a payment is being reconciled.
  };
  if (status === 'AWAITING_PAYMENT') {
    if (request.qr_payload) {
      view.qr_image = await QRCode.toDataURL(request.qr_payload, { width: 512, margin: 2, errorCorrectionLevel: 'M' });
      view.amount_in_qr = true;
    } else {
      view.qr_image = config.image || null; // Personal / non-EMVCo QR: the customer types the amount.
    }
  }
  if (status === 'REJECTED') {
    // A rejected proof can be resubmitted (and paid, if it was not) while the order is still payable.
    const state = await payableState(db, order);
    view.can_submit = state.payable && !automatic;
    if (state.payable) {
      view.amount = round2(order.total);
      if (config.payload) {
        view.qr_image = await QRCode.toDataURL(emvWithAmount(config.payload, view.amount), { width: 512, margin: 2, errorCorrectionLevel: 'M' });
        view.amount_in_qr = true;
      } else {
        view.qr_image = config.image || null;
      }
    }
  }
  return view;
}

/** What staff see on the order page. */
export async function staffPaymentView(db, orderId) {
  await ensureOnlinePaymentSchema(db);
  const rows = await db.all('SELECT * FROM retail_online_payment_requests WHERE order_id = ? ORDER BY id DESC LIMIT 20', [orderId]);
  return rows.map((row) => ({
    id: row.id, status: displayStatus(row) || row.status, amount: round2(row.amount), amount_in_qr: Boolean(Number(row.amount_in_qr)),
    customer_reference: row.customer_reference, has_proof: Boolean(row.proof_file), submitted_at: row.submitted_at,
    verified_reference: row.verified_reference, decided_at: row.decided_at, decided_by: row.decided_by,
    rejection_reason: row.rejection_reason, expires_at: row.expires_at, created_at: row.created_at,
  }));
}

/* ------------------------------------------------------- customer proof */

const REFERENCE = /^[A-Za-z0-9][A-Za-z0-9 ._/:-]{3,63}$/;

/** Validate and store a payment screenshot outside public storage. Returns the stored file name. */
export function saveProofImage(buffer) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) return null;
  if (buffer.length > PROOF_MAX_BYTES) throw bad('The screenshot must be under 5 MB.', 413);
  const type = PROOF_TYPES.find((t) => t.test(buffer));
  if (!type) throw bad('Upload the payment screenshot as a JPG, PNG or WebP image.');
  const dir = ensureUploadsDir(PROOF_DIR);
  const name = `${Date.now()}-${randomBytes(12).toString('hex')}${type.ext}`;
  fs.writeFileSync(path.join(dir, name), buffer, { mode: 0o640 });
  return name;
}

export function readProofImage(name) {
  if (!/^\d+-[0-9a-f]{24}\.(jpg|png|webp)$/.test(String(name || ''))) return null;
  const file = path.join(getUploadsDir(), PROOF_DIR, name);
  if (!fs.existsSync(file)) return null;
  const ext = path.extname(name);
  return { buffer: fs.readFileSync(file), mime: PROOF_TYPES.find((t) => t.ext === ext)?.mime || 'application/octet-stream' };
}

/**
 * The customer says they paid: a transaction reference and/or a screenshot.
 * This changes nothing financial; it queues the payment for staff and keeps
 * the stock held while they check the bank.
 */
export async function submitPaymentProof(db, orderId, { reference = '', proofFile = null } = {}) {
  await ensureOnlinePaymentSchema(db);
  const ref = String(reference || '').trim();
  if (ref && !REFERENCE.test(ref)) throw bad('Enter the transaction ID exactly as your banking app shows it (4–64 letters, numbers or - / .).');
  if (!ref && !proofFile) throw bad('Add the transaction ID or a screenshot of the payment.');
  const config = await qrPaymentConfig(db);
  if (config.requireReference && !ref) throw bad('Enter the transaction ID from your banking app.');
  if (config.requireScreenshot && !proofFile) throw bad('Add a screenshot of the payment.');
  await syncPaymentRequest(db, orderId);
  return inTransaction(db, async (tx) => {
    const order = await lockOrder(tx, orderId);
    let request = await latestRequest(tx, orderId);
    if (request?.status === 'AWAITING_VERIFICATION') throw bad('Your payment details are already with the store for verification.', 409);
    if (request?.status === 'VERIFIED') throw bad('This payment has already been verified.', 409);
    const state = await payableState(tx, order);
    const lateProof = request?.status === 'EXPIRED' && request.provider === 'dynamic_qr' &&
      (state.payable || state.reason === 'expired') && round2(request.amount) === round2(order.total);
    if (!state.payable && !lateProof) throw bad(UNPAYABLE_TEXT[state.reason] || 'This order cannot be paid right now.', 409);
    if (request && request.provider && request.provider !== 'dynamic_qr' && request.status !== 'REJECTED') {
      throw bad('This payment is confirmed automatically. The page updates once your bank confirms it.', 409);
    }
    if (request?.status === 'REJECTED') {
      // A fresh Dynamic QR request for the same amount, so the rejected one stays on record.
      const issued = await insertRequest(tx, order, round2(order.total), await dynamicPick(tx));
      if (issued.unpayable) throw bad(UNPAYABLE_TEXT[issued.unpayable] || 'This order cannot be paid right now.', 409);
      request = issued.request;
    }
    if ((!lateProof && request?.status !== 'AWAITING_PAYMENT') || round2(request.amount) !== round2(order.total)) throw bad('Refresh the page: the payment details changed.', 409);
    const at = nowIso();
    const hold = new Date(Math.max(Date.parse(iso(order.reservation_expires_at) || at), Date.now() + VERIFICATION_HOLD_MINUTES * 60000)).toISOString();
    await tx.run(`UPDATE retail_online_payment_requests SET status = 'AWAITING_VERIFICATION', customer_reference = ?, proof_file = ?, submitted_at = ?, expires_at = ?, updated_at = ?
      WHERE id = ? AND status = ?`, [ref || null, proofFile, at, lateProof && !state.payable ? null : hold, at, request.id, request.status]);
    // A late report does not revive an expired hold.
    if (state.payable) {
      await tx.run('UPDATE retail_online_orders SET reservation_expires_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [hold, orderId]);
      await tx.run(`UPDATE inventory_reservations SET expires_at = ? WHERE source_type = 'retail_online_order' AND source_id = ? AND status = 'ACTIVE'`, [hold, orderId]);
    }
    await event(tx, orderId, 'PAYMENT_SUBMITTED', null, ref ? `Customer reference ${ref}` : 'Screenshot uploaded');
    await notifyOnlinePaymentSubmitted(tx, { requestId: request.id, orderId, orderNumber: order.order_number, amount: request.amount });
    await captureDocument(tx, 'online_payment.changed', 'online_payment_request', request.id, { stage: 'submitted' });
    return tx.get('SELECT * FROM retail_online_payment_requests WHERE id = ?', [request.id]);
  });
}

/* ---------------------------------------------------- staff verification */

/**
 * Staff confirmed the money arrived. Idempotent: verifying the same request
 * again returns it unchanged. One verified payment per order and per bank
 * reference (database unique indexes). Announces the credit exactly once.
 * No journal here: the sale posted at fulfilment carries this reference.
 */
export async function verifyPayment(db, orderId, { requestId, reference, actorId }) {
  await ensureOnlinePaymentSchema(db);
  const ref = String(reference || '').trim();
  if (!REFERENCE.test(ref)) throw bad('Enter the bank or wallet transaction reference you checked (4–64 characters).');
  return inTransaction(db, async (tx) => {
    const order = await lockOrder(tx, orderId);
    if (!order) throw bad('Online order not found.', 404);
    const request = await tx.get('SELECT * FROM retail_online_payment_requests WHERE id = ? AND order_id = ?', [Number(requestId) || -1, orderId]);
    if (!request) throw bad('Payment request not found.', 404);
    if (request.status === 'VERIFIED') return request;
    if (!['AWAITING_VERIFICATION', 'AWAITING_PAYMENT'].includes(request.status)) throw bad(`A ${request.status.toLowerCase().replace('_', ' ')} payment cannot be verified.`, 409);
    if (order.retail_sale_id) throw bad('This order is already fulfilled.', 409);
    if (round2(request.amount) !== round2(order.total)) throw bad('The order total changed after this QR was issued. Check the amount received before continuing.', 409);
    if (await referenceAlreadyUsed(tx, ref)) throw bad(`Reference ${ref} already verified another payment.`, 409);
    const at = nowIso();
    await tx.run(`UPDATE retail_online_payment_requests SET status = 'VERIFIED', verified_reference = ?, verification_method = 'manual', decided_by = ?, decided_at = ?, updated_at = ? WHERE id = ?`,
      [ref, actorId || null, at, at, request.id]);
    await event(tx, orderId, 'PAYMENT_VERIFIED', actorId, `Reference ${ref}`);
    await notifyOnlinePaymentVerified(tx, { requestId: request.id, orderId, orderNumber: order.order_number, amount: request.amount, actorId });
    await captureDocument(tx, 'online_payment.changed', 'online_payment_request', request.id, { stage: 'verified' });
    return tx.get('SELECT * FROM retail_online_payment_requests WHERE id = ?', [request.id]);
  });
}

/** The money did not arrive or does not match. No financial effect; the customer may try again. */
export async function rejectPayment(db, orderId, { requestId, reason, actorId }) {
  await ensureOnlinePaymentSchema(db);
  const why = String(reason || '').trim();
  if (why.length < 5 || why.length > 300) throw bad('Tell the customer why, in 5–300 characters.');
  return inTransaction(db, async (tx) => {
    const order = await lockOrder(tx, orderId);
    if (!order) throw bad('Online order not found.', 404);
    const request = await tx.get('SELECT * FROM retail_online_payment_requests WHERE id = ? AND order_id = ?', [Number(requestId) || -1, orderId]);
    if (!request) throw bad('Payment request not found.', 404);
    if (request.status === 'REJECTED') return request;
    if (request.status !== 'AWAITING_VERIFICATION') throw bad('Only a submitted payment can be rejected.', 409);
    const at = nowIso();
    await tx.run(`UPDATE retail_online_payment_requests SET status = 'REJECTED', rejection_reason = ?, decided_by = ?, decided_at = ?, updated_at = ? WHERE id = ?`,
      [why, actorId || null, at, at, request.id]);
    await event(tx, orderId, 'PAYMENT_REJECTED', actorId, why);
    await captureDocument(tx, 'online_payment.changed', 'online_payment_request', request.id, { stage: 'rejected' });
    return tx.get('SELECT * FROM retail_online_payment_requests WHERE id = ?', [request.id]);
  });
}

/** The verified QR payment for an order, if any. */
export async function verifiedPayment(db, orderId) {
  await ensureOnlinePaymentSchema(db);
  return db.get(`SELECT * FROM retail_online_payment_requests WHERE order_id = ? AND status = 'VERIFIED'`, [orderId]);
}

/** A payment the customer has submitted or staff verified: the order total must not change under it. */
export async function paymentInFlight(db, orderId) {
  await ensureOnlinePaymentSchema(db);
  return db.get(`SELECT id, status FROM retail_online_payment_requests WHERE order_id = ? AND status IN ('AWAITING_VERIFICATION','VERIFIED') ORDER BY id DESC LIMIT 1`, [orderId]);
}
