/**
 * Payment Transactions workspace: one read-only view over QR payment requests
 * from the counter and the online store, plus what providers reported.
 * Nothing here edits a completed transaction; corrections go through the
 * existing verify / reject / return flows.
 */
import { ensureIntegrationSchema } from './schema.js';
import { getProvider } from './registry.js';
import { ensureRetailCommerceSchema } from '@/lib/retail-commerce-schema.js';
import { ensureRetailOnlineOrderSchema } from '@/lib/retail-online-orders.js';
import { ensureRetailSalesSchema } from '@/lib/retail-sales.js';

export const TRANSACTION_STATUS_LABELS = {
  CREATED: 'Created', AWAITING_PAYMENT: 'Awaiting Payment', PAYMENT_DETECTED: 'Payment Detected',
  AWAITING_VERIFICATION: 'Verification Pending', VERIFIED: 'Verified', REJECTED: 'Failed', FAILED: 'Failed',
  EXPIRED: 'Expired', CANCELLED: 'Cancelled', SUPERSEDED: 'Cancelled', AMOUNT_MISMATCH: 'Amount Mismatch',
  DUPLICATE_PAYMENT: 'Duplicate Payment', RECONCILIATION_REQUIRED: 'Reconciliation Required', REFUNDED: 'Refunded',
};
const ANOMALIES = ['AMOUNT_MISMATCH', 'DUPLICATE_PAYMENT', 'RECONCILIATION_REQUIRED', 'MERCHANT_MISMATCH', 'CURRENCY_MISMATCH'];
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400) => Object.assign(new Error(message), { status });

function lazy(status, expiresAt) {
  return status === 'AWAITING_PAYMENT' && expiresAt && Date.parse(expiresAt) <= Date.now() ? 'EXPIRED' : status;
}

async function anomaliesFor(db, kind, ids) {
  if (!ids.length) return new Map();
  const rows = await db.all(`SELECT request_id, outcome FROM payment_provider_events WHERE request_kind = ? AND request_id IN (${ids.map(() => '?').join(',')}) ORDER BY id`, [kind, ...ids]);
  const map = new Map();
  for (const r of rows) if (ANOMALIES.includes(r.outcome)) map.set(Number(r.request_id), r.outcome === 'MERCHANT_MISMATCH' || r.outcome === 'CURRENCY_MISMATCH' ? 'RECONCILIATION_REQUIRED' : r.outcome);
  return map;
}

function shape(row, kind, anomaly) {
  const base = lazy(row.status, row.expires_at);
  const status = anomaly && base !== 'VERIFIED' ? anomaly : base;
  const posted = kind === 'pos' ? Boolean(row.retail_sale_id) : Boolean(row.order_sale_id);
  const reconciliation = anomaly ? 'Reconciliation required' : base === 'VERIFIED' ? (posted ? 'Posted to books' : 'Awaiting fulfilment') : '—';
  return {
    key: `${kind}-${row.id}`, kind, id: row.id, channel: kind === 'pos' ? 'POS' : 'Online checkout',
    reference: kind === 'pos' ? row.reference : row.order_number, document: kind === 'pos' ? row.sale_number || null : row.order_number,
    order_id: row.order_id || null, retail_sale_id: kind === 'pos' ? row.retail_sale_id || null : row.order_sale_id || null,
    provider: row.provider || 'dynamic_qr', provider_name: getProvider(row.provider || 'dynamic_qr')?.name || row.provider,
    merchant_account: row.bank_name || null, expected_amount: round2(row.amount),
    received_amount: row.received_amount != null ? round2(row.received_amount) : base === 'VERIFIED' ? round2(row.amount) : null,
    provider_reference: row.provider_txn_id || row.verified_reference || row.customer_reference || null,
    verification_method: row.verification_method || (row.provider && row.provider !== 'dynamic_qr' ? 'automatic' : 'manual'),
    status, status_label: TRANSACTION_STATUS_LABELS[status] || status,
    created_at: row.created_at, paid_at: row.decided_at || row.submitted_at || null, last_checked_at: row.last_checked_at || null,
    reconciliation, config_version: Number(row.config_version) || 0,
  };
}

async function onlineRows(db, where, params) {
  return db.all(`SELECT r.*, o.order_number, o.retail_sale_id AS order_sale_id, b.name AS bank_name
    FROM retail_online_payment_requests r JOIN retail_online_orders o ON o.id = r.order_id
    LEFT JOIN bank_accounts b ON b.id = r.bank_account_id ${where} ORDER BY r.id DESC LIMIT 500`, params);
}

async function posRows(db, where, params) {
  return db.all(`SELECT p.*, s.sale_number, b.name AS bank_name FROM retail_pos_payment_requests p
    LEFT JOIN retail_sales s ON s.id = p.retail_sale_id LEFT JOIN bank_accounts b ON b.id = p.bank_account_id ${where} ORDER BY p.id DESC LIMIT 500`, params);
}

/**
 * Filters: channel ('pos'|'online'), provider, status (spec status key), q
 * (order/sale/QR/provider reference), from/to (ISO dates on created_at).
 */
export async function listPaymentTransactions(db, { channel = '', provider = '', status = '', q = '', from = '', to = '', limit = 100 } = {}) {
  await ensureRetailCommerceSchema(db);
  await ensureIntegrationSchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailOnlineOrderSchema(db);
  const text = String(q || '').trim().toLowerCase();
  const build = (alias, refCols) => {
    const clauses = [];
    const params = [];
    if (provider) { clauses.push(`COALESCE(${alias}.provider, 'dynamic_qr') = ?`); params.push(provider); }
    if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) { clauses.push(`${alias}.created_at >= ?`); params.push(`${from}T00:00:00`); }
    if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) { clauses.push(`${alias}.created_at <= ?`); params.push(`${to}T23:59:59.999Z`); }
    if (text) { clauses.push(`(${refCols.map((c) => `LOWER(COALESCE(${c}, '')) LIKE ?`).join(' OR ')})`); params.push(...refCols.map(() => `%${text}%`)); }
    return { where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
  };
  const rows = [];
  if (channel !== 'pos') {
    const f = build('r', ['o.order_number', 'r.verified_reference', 'r.customer_reference', 'r.provider_txn_id']);
    const list = await onlineRows(db, f.where, f.params);
    const anomalies = await anomaliesFor(db, 'online', list.map((r) => r.id));
    rows.push(...list.map((r) => shape(r, 'online', anomalies.get(Number(r.id)))));
  }
  if (channel !== 'online') {
    const f = build('p', ['p.reference', 'p.verified_reference', 's.sale_number']);
    const list = await posRows(db, f.where, f.params);
    const anomalies = await anomaliesFor(db, 'pos', list.map((r) => r.id));
    rows.push(...list.map((r) => shape(r, 'pos', anomalies.get(Number(r.id)))));
  }
  const filtered = status ? rows.filter((r) => r.status === status || (status === 'FAILED' && r.status === 'REJECTED') || (status === 'CANCELLED' && r.status === 'SUPERSEDED')) : rows;
  filtered.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const unmatched = await db.all(`SELECT id, provider, environment, source, provider_txn_id, amount, currency, merchant_id, outcome, received_at
    FROM payment_provider_events WHERE request_id IS NULL AND outcome IN ('UNMATCHED','MERCHANT_MISMATCH','CURRENCY_MISMATCH','INVALID_AUTHENTICATION') ORDER BY id DESC LIMIT 50`);
  const counts = {};
  for (const r of rows) counts[r.status] = (counts[r.status] || 0) + 1;
  return { transactions: filtered.slice(0, Math.min(500, Math.max(1, Number(limit) || 100))), total: filtered.length, counts, unmatched, statuses: TRANSACTION_STATUS_LABELS };
}

/** One transaction with the provider messages about it (already redacted when stored). */
export async function getPaymentTransaction(db, kind, id) {
  await ensureRetailCommerceSchema(db);
  await ensureIntegrationSchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailOnlineOrderSchema(db);
  if (!['online', 'pos'].includes(kind)) throw bad('Unknown transaction type.', 404);
  const list = kind === 'online' ? await onlineRows(db, 'WHERE r.id = ?', [Number(id) || -1]) : await posRows(db, 'WHERE p.id = ?', [Number(id) || -1]);
  if (!list.length) throw bad('Payment not found.', 404);
  const anomalies = await anomaliesFor(db, kind, [list[0].id]);
  const events = await db.all('SELECT id, source, provider_txn_id, amount, currency, outcome, detail_json, received_at FROM payment_provider_events WHERE request_kind = ? AND request_id = ? ORDER BY id DESC LIMIT 50', [kind, list[0].id]);
  const timeline = kind === 'online'
    ? await db.all(`SELECT event, detail, created_at FROM retail_online_events WHERE order_id = ? AND event LIKE 'PAYMENT%' ORDER BY id DESC LIMIT 30`, [list[0].order_id])
    : [];
  const adapter = getProvider(list[0].provider || 'dynamic_qr');
  return {
    transaction: shape(list[0], kind, anomalies.get(Number(list[0].id))),
    can_retry: Boolean(adapter?.capabilities?.checkStatus),
    events: events.map((e) => ({ ...e, detail: (() => { try { return JSON.parse(e.detail_json); } catch { return {}; } })(), detail_json: undefined })),
    timeline,
  };
}

export const TRANSACTION_CSV_HEADERS = ['Transaction', 'Channel', 'Reference', 'Provider', 'Merchant account', 'Expected', 'Received', 'Provider reference', 'Verification', 'Status', 'Created', 'Paid', 'Reconciliation'];
export const transactionCsvRow = (t) => Object.fromEntries(TRANSACTION_CSV_HEADERS.map((h, i) => [h, transactionCsvCells(t)[i]]));
const transactionCsvCells = (t) => [t.key, t.channel, t.reference, t.provider_name, t.merchant_account || '', t.expected_amount.toFixed(2), t.received_amount == null ? '' : t.received_amount.toFixed(2), t.provider_reference || '', t.verification_method, t.status_label, t.created_at, t.paid_at || '', t.reconciliation];
