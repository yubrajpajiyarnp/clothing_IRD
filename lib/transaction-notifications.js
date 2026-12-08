import { ensureSqliteTable } from './db/ensure-sqlite-table.js';
import { pgTxStore } from './db/postgres.js';
import { ensurePermissionCache, isPermissionAllowedSync } from './permissions.js';
import { logger } from './logger.js';
import {
  DEFAULT_PHRASES, KIND_IDS, LANGUAGE_IDS, METHOD_GROUPS, NOTIFICATION_KINDS, PHRASE_IDS, STAFF_ROLES, methodGroup,
} from './notification-speech.js';

/**
 * Transaction notifications (the "soundbox").
 *
 * Domain services call one of the notify* helpers from INSIDE their own
 * database transaction, after the work that makes the event true. The row is
 * therefore an outbox entry: it exists only if the business transaction
 * commits, a rollback removes it, and readers only ever see committed rows.
 * The insert runs under a SAVEPOINT and every failure is swallowed, so a
 * notification problem can never fail or roll back a sale, refund or payment.
 *
 * `event_key` is unique: retries, idempotent replays and reconnects can never
 * produce a second notification for the same economic event. Amounts are
 * copied from the figures the service just wrote; notifications never touch
 * balances, stock or journals.
 */

export const SETTINGS_KEY = 'notifications.settings';
const SAVEPOINT = 'tx_notification';
const MAX_PAGE = 100;
const NEPAL_OFFSET_MINUTES = 345;

const DIRECTIONS = new Set(['in', 'out', 'neutral']);
let sqliteReady = new WeakSet();

export async function ensureNotificationSchema(db) {
  if (!db || db.driver === 'postgres' || sqliteReady.has(db)) return;
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS transaction_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_key TEXT NOT NULL UNIQUE,
    kind TEXT NOT NULL,
    phrase TEXT NOT NULL,
    direction TEXT NOT NULL DEFAULT 'neutral',
    amount_cents INTEGER NOT NULL DEFAULT 0,
    total_cents INTEGER NOT NULL DEFAULT 0,
    credit_cents INTEGER NOT NULL DEFAULT 0,
    store_credit_cents INTEGER NOT NULL DEFAULT 0,
    payment_method TEXT,
    channel TEXT,
    reference TEXT,
    status TEXT NOT NULL DEFAULT 'COMPLETED',
    source_type TEXT,
    source_id INTEGER,
    link TEXT,
    actor_id INTEGER,
    actor_name TEXT,
    occurred_at TEXT NOT NULL
  )`);
  await ensureSqliteTable(db, 'CREATE INDEX IF NOT EXISTS idx_tx_notifications_kind ON transaction_notifications(kind, id)');
  await ensureSqliteTable(db, 'CREATE INDEX IF NOT EXISTS idx_tx_notifications_reference ON transaction_notifications(reference)');
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS notification_reads (
    notification_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    read_at TEXT NOT NULL,
    PRIMARY KEY (notification_id, user_id)
  )`);
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS notification_read_marks (
    user_id INTEGER PRIMARY KEY,
    read_through_id INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  )`);
  sqliteReady.add(db);
}

/** For tests that swap databases. */
export function resetNotificationSchemaCache() {
  sqliteReady = new WeakSet();
}

const cents = (value) => Math.round((Number(value) || 0) * 100);
const nonNegative = (value) => Math.max(0, Math.round(Number(value) || 0));

function inTransaction(db) {
  if (db.driver === 'postgres') return Boolean(pgTxStore.getStore());
  return Boolean(db.db?.inTransaction ?? db.db?.isTransaction);
}

function normalize(event) {
  if (!event?.key || !NOTIFICATION_KINDS[event.kind] || !PHRASE_IDS.includes(event.phrase)) return null;
  return {
    event_key: String(event.key).slice(0, 200),
    kind: event.kind,
    phrase: event.phrase,
    direction: DIRECTIONS.has(event.direction) ? event.direction : 'neutral',
    amount_cents: nonNegative(event.amountCents),
    total_cents: nonNegative(event.totalCents ?? event.amountCents),
    credit_cents: nonNegative(event.creditCents),
    store_credit_cents: nonNegative(event.storeCreditCents),
    payment_method: event.method ? String(event.method).slice(0, 80) : null,
    channel: event.channel ? String(event.channel).slice(0, 40) : null,
    reference: event.reference ? String(event.reference).slice(0, 80) : null,
    status: String(event.status || 'COMPLETED').slice(0, 40),
    source_type: event.sourceType || null,
    source_id: Number.isSafeInteger(Number(event.sourceId)) && Number(event.sourceId) > 0 ? Number(event.sourceId) : null,
    link: typeof event.link === 'string' && event.link.startsWith('/') ? event.link : null,
    actor_id: Number(event.actorId) > 0 ? Number(event.actorId) : null,
    occurred_at: new Date().toISOString(),
  };
}

async function insertGuarded(tx, row) {
  await tx.run(`SAVEPOINT ${SAVEPOINT}`);
  try {
    const actor = row.actor_id ? await tx.get('SELECT full_name, username FROM users WHERE id = ?', [row.actor_id]) : null;
    const values = { ...row, actor_name: actor ? (actor.full_name || actor.username || null) : null };
    const columns = Object.keys(values);
    await tx.run(
      `INSERT INTO transaction_notifications (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})
       ON CONFLICT (event_key) DO NOTHING`,
      columns.map((column) => values[column])
    );
    await tx.run(`RELEASE SAVEPOINT ${SAVEPOINT}`);
  } catch (error) {
    try {
      await tx.run(`ROLLBACK TO SAVEPOINT ${SAVEPOINT}`);
      await tx.run(`RELEASE SAVEPOINT ${SAVEPOINT}`);
    } catch { /* the outer transaction decides */ }
    throw error;
  }
}

/**
 * Record one event. Never throws: notifications are a side channel.
 * Call it inside the business transaction; outside one it opens its own.
 */
export async function recordTransactionEvent(db, event) {
  try {
    const row = normalize(event);
    if (!row) return false;
    await ensureNotificationSchema(db);
    if (inTransaction(db)) await insertGuarded(db, row);
    else await db.transaction((tx) => insertGuarded(tx, row));
    return true;
  } catch (error) {
    logger.warn('transaction_notification_failed', { kind: event?.kind, message: error?.message });
    return false;
  }
}

/* ------------------------------------------------------------ event builders */

/**
 * A completed sale. `payments` are the applied allocations (never the cash
 * tendered), so a split payment is counted once. Credit and store credit are
 * reported separately and are never announced as money received.
 */
export function notifySale(tx, { saleId, saleNumber, channel, payments = [], storeCreditAmount = 0, totalAmount, cashierId }) {
  const paid = payments.filter((payment) => payment.method !== 'credit');
  const amountCents = paid.reduce((sum, payment) => sum + cents(payment.amount), 0);
  const creditCents = payments.filter((payment) => payment.method === 'credit').reduce((sum, payment) => sum + cents(payment.amount), 0);
  const storeCreditCents = cents(storeCreditAmount);
  const online = channel === 'online';
  const methods = [...new Set([...paid.map((payment) => payment.provider || payment.method), ...(creditCents ? ['credit'] : []), ...(storeCreditCents ? ['store_credit'] : [])])];
  let phrase = 'sale_zero';
  if (amountCents > 0 && creditCents > 0) phrase = 'sale_partial_credit';
  else if (amountCents > 0) phrase = online && paid.some((payment) => methodGroup(payment.method) === 'online') ? 'online_paid' : 'sale_paid';
  else if (creditCents > 0) phrase = 'sale_credit';
  else if (storeCreditCents > 0) phrase = 'sale_store_credit';
  return recordTransactionEvent(tx, {
    key: `sale:${saleId}`, kind: online ? 'online_sale' : 'sale', phrase, direction: amountCents > 0 ? 'in' : 'neutral',
    amountCents, totalCents: cents(totalAmount), creditCents, storeCreditCents, method: methods.join('+'), channel: channel || 'retail_pos',
    reference: saleNumber, sourceType: 'retail_sale', sourceId: saleId, link: `/admin/retail-sales-history/${saleId}`, actorId: cashierId,
  });
}

/** A posted return. Money back is "out"; store credit and AR reductions are not money. */
export function notifyRefund(tx, { returnId, returnNumber, saleId, method, totalAmount, actorId }) {
  const money = !['store_credit', 'ar_reduction'].includes(method);
  const totalCents = cents(totalAmount);
  return recordTransactionEvent(tx, {
    key: `return:${returnId}`, kind: 'refund',
    phrase: money ? 'refund' : method === 'store_credit' ? 'refund_store_credit' : 'refund_ar',
    direction: money && totalCents > 0 ? 'out' : 'neutral', amountCents: money ? totalCents : 0, totalCents,
    storeCreditCents: method === 'store_credit' ? totalCents : 0, method, reference: returnNumber,
    sourceType: 'retail_return', sourceId: returnId, link: saleId ? `/admin/retail-sales-history/${saleId}` : '/admin/retail-returns', actorId,
  });
}

export function notifyVoid(tx, { saleId, saleNumber, method, refundAmount, actorId }) {
  const money = method && !['store_credit', 'ar_reduction'].includes(method);
  const totalCents = cents(refundAmount);
  return recordTransactionEvent(tx, {
    key: `void:${saleId}`, kind: 'void', phrase: money && totalCents > 0 ? 'void_refund' : 'void',
    direction: money && totalCents > 0 ? 'out' : 'neutral', amountCents: money ? totalCents : 0, totalCents,
    method, reference: saleNumber, status: 'CANCELLED', sourceType: 'retail_sale', sourceId: saleId,
    link: `/admin/retail-sales-history/${saleId}`, actorId,
  });
}

export function notifyExchange(tx, { exchangeId, exchangeNumber, newSaleId, inAmount = 0, outAmount = 0, totalAmount, method, actorId }) {
  const inCents = cents(inAmount);
  const outCents = cents(outAmount);
  return recordTransactionEvent(tx, {
    key: `exchange:${exchangeId}`, kind: 'exchange', phrase: inCents > 0 ? 'exchange_paid' : outCents > 0 ? 'exchange_refund' : 'exchange',
    direction: inCents > 0 ? 'in' : outCents > 0 ? 'out' : 'neutral', amountCents: inCents || outCents, totalCents: cents(totalAmount),
    method, reference: exchangeNumber, sourceType: 'retail_exchange', sourceId: exchangeId,
    link: newSaleId ? `/admin/retail-sales-history/${newSaleId}` : '/admin/retail-returns', actorId,
  });
}

export function notifyCollection(tx, { collectionId, collectionNumber, amount, method, actorId }) {
  return recordTransactionEvent(tx, {
    key: `collection:${collectionId}`, kind: 'collection', phrase: 'collection', direction: 'in', amountCents: cents(amount),
    method, reference: collectionNumber, sourceType: 'retail_credit_collection', sourceId: collectionId,
    link: `/admin/retail-receivables?collection=${collectionId}`, actorId,
  });
}

export function notifySupplierPayment(tx, { journalId, amount, method, actorId }) {
  return recordTransactionEvent(tx, {
    key: `supplier_payment:${journalId}`, kind: 'supplier_payment', phrase: 'supplier_payment', direction: 'out', amountCents: cents(amount),
    method, reference: `JE-${journalId}`, sourceType: 'supplier_payment', sourceId: journalId, link: `/admin/retail-journals/${journalId}`, actorId,
  });
}

export function notifyExpense(tx, { expenseId, amount, method, actorId }) {
  // Paid from the owner's own pocket: no shop money moved.
  const ownerPaid = method === 'owner_pocket';
  return recordTransactionEvent(tx, {
    key: `expense:${expenseId}`, kind: 'expense', phrase: ownerPaid ? 'expense_owner' : 'expense', direction: ownerPaid ? 'neutral' : 'out',
    amountCents: ownerPaid ? 0 : cents(amount), totalCents: cents(amount),
    method, reference: `EXP-${expenseId}`, sourceType: 'expense', sourceId: expenseId, link: `/admin/expenses?expense=${expenseId}`, actorId,
  });
}

export function notifyStoreCreditAdjustment(tx, { transactionId, customerId, amount, actorId }) {
  const value = Number(amount) || 0;
  return recordTransactionEvent(tx, {
    key: `store_credit:${transactionId}`, kind: 'store_credit', phrase: value >= 0 ? 'store_credit_issued' : 'store_credit_removed',
    direction: 'neutral', amountCents: 0, totalCents: cents(Math.abs(value)), storeCreditCents: cents(Math.abs(value)), method: 'store_credit',
    reference: `SC-${transactionId}`, sourceType: 'store_credit_adjustment', sourceId: transactionId, link: `/admin/retail-customers/${customerId}`, actorId,
  });
}

export function notifyOnlineOrder(tx, { orderId, orderNumber, total, method }) {
  return recordTransactionEvent(tx, {
    key: `online_order:${orderId}`, kind: 'online_order', phrase: 'online_order', direction: 'neutral', amountCents: 0,
    totalCents: cents(total), method, channel: 'online', reference: orderNumber, status: 'PENDING_PAYMENT',
    sourceType: 'retail_online_order', sourceId: orderId, link: `/admin/retail-online-orders/${orderId}`,
  });
}

/** Staff verified a customer's QR/bank transfer: the moment the money is known to have arrived. */
export function notifyOnlinePaymentVerified(tx, { requestId, orderId, orderNumber, amount, actorId = null, provider = null }) {
  // Confirmed by a payment provider: "… credited through Fonepay". Staff-verified Dynamic QR keeps the plain phrase.
  const viaProvider = provider && provider !== 'dynamic_qr';
  return recordTransactionEvent(tx, {
    key: `online_payment:${requestId}`, kind: 'online_payment', phrase: viaProvider ? 'provider_paid' : 'online_paid', direction: 'in', amountCents: cents(amount),
    totalCents: cents(amount), method: viaProvider ? provider : 'online', channel: 'online', reference: orderNumber, status: 'VERIFIED',
    sourceType: 'retail_online_order', sourceId: orderId, link: `/admin/retail-online-orders/${orderId}`, actorId,
  });
}

/** A customer submitted QR payment proof. Neutral: nothing is credited until staff verify it. */
export function notifyOnlinePaymentSubmitted(tx, { requestId, orderId, orderNumber, amount }) {
  return recordTransactionEvent(tx, {
    key: `online_payment_submitted:${requestId}`, kind: 'online_payment', phrase: 'online_payment_submitted', direction: 'neutral', amountCents: 0,
    totalCents: cents(amount), method: 'online', channel: 'online', reference: orderNumber, status: 'AWAITING_VERIFICATION',
    sourceType: 'retail_online_order', sourceId: orderId, link: `/admin/retail-online-orders/${orderId}`,
  });
}

/* ------------------------------------------------------------------ settings */

export function defaultNotificationSettings() {
  return {
    version: 1,
    voice: true,
    sound: true,
    visual: true,
    volume: 0.9,
    rate: 1,
    language: 'en',
    voiceName: '',
    formats: { en: {}, ne: {}, hi: {} },
    kinds: Object.fromEntries(KIND_IDS.map((kind) => [kind, { enabled: true, speak: true, roles: [...NOTIFICATION_KINDS[kind].roles] }])),
    methods: Object.fromEntries(Object.keys(METHOD_GROUPS).map((group) => [group, true])),
    quiet: { enabled: false, start: '21:00', end: '07:00' },
  };
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const clamp = (value, min, max, fallback) => (Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Number(value))) : fallback);

export function normalizeNotificationSettings(input) {
  const base = defaultNotificationSettings();
  const source = input && typeof input === 'object' ? input : {};
  const formats = {};
  for (const language of LANGUAGE_IDS) {
    formats[language] = {};
    for (const phrase of PHRASE_IDS) {
      const value = source.formats?.[language]?.[phrase];
      if (typeof value === 'string' && value.trim() && value.trim() !== DEFAULT_PHRASES[language][phrase]) formats[language][phrase] = value.trim().slice(0, 240);
    }
  }
  const kinds = {};
  for (const kind of KIND_IDS) {
    const own = source.kinds?.[kind] || {};
    kinds[kind] = {
      enabled: own.enabled !== false,
      speak: own.speak !== false,
      roles: Array.isArray(own.roles) ? STAFF_ROLES.filter((role) => own.roles.includes(role)) : base.kinds[kind].roles,
    };
    if (!kinds[kind].roles.includes('admin')) kinds[kind].roles.unshift('admin');
  }
  const methods = {};
  for (const group of Object.keys(METHOD_GROUPS)) methods[group] = source.methods?.[group] !== false;
  return {
    version: 1,
    voice: source.voice !== false,
    sound: source.sound !== false,
    visual: source.visual !== false,
    volume: clamp(source.volume, 0, 1, base.volume),
    rate: clamp(source.rate, 0.5, 2, base.rate),
    language: LANGUAGE_IDS.includes(source.language) ? source.language : 'en',
    voiceName: typeof source.voiceName === 'string' ? source.voiceName.slice(0, 120) : '',
    formats,
    kinds,
    methods,
    quiet: {
      enabled: Boolean(source.quiet?.enabled),
      start: TIME.test(source.quiet?.start) ? source.quiet.start : base.quiet.start,
      end: TIME.test(source.quiet?.end) ? source.quiet.end : base.quiet.end,
    },
  };
}

export function validateNotificationSettings(input) {
  const errors = [];
  if (!input || typeof input !== 'object') return ['Send the notification settings to save.'];
  for (const key of ['start', 'end']) if (input.quiet?.[key] && !TIME.test(input.quiet[key])) errors.push(`Quiet hours ${key} must be a time such as 21:00.`);
  if (input.language && !LANGUAGE_IDS.includes(input.language)) errors.push('Choose English, Nepali or Hindi.');
  for (const language of LANGUAGE_IDS) {
    for (const [phrase, text] of Object.entries(input.formats?.[language] || {})) {
      if (!PHRASE_IDS.includes(phrase)) continue;
      if (typeof text === 'string' && text.length > 240) errors.push(`The ${phrase.replaceAll('_', ' ')} announcement is too long.`);
      if (typeof text === 'string' && /[<>]/.test(text)) errors.push('Announcements cannot contain < or >.');
    }
  }
  return errors;
}

export async function getNotificationSettings(db) {
  try {
    const row = await db.get('SELECT setting_value FROM system_settings WHERE setting_key = ?', [SETTINGS_KEY]);
    return normalizeNotificationSettings(row?.setting_value ? JSON.parse(row.setting_value) : null);
  } catch {
    return defaultNotificationSettings();
  }
}

export async function saveNotificationSettings(db, input) {
  const errors = validateNotificationSettings(input);
  if (errors.length) throw Object.assign(new Error(errors.join(' ')), { status: 400, errors });
  const settings = normalizeNotificationSettings(input);
  await db.run(
    `INSERT INTO system_settings (setting_key, setting_value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = CURRENT_TIMESTAMP`,
    [SETTINGS_KEY, JSON.stringify(settings)]
  );
  return settings;
}

/* ---------------------------------------------------------------- visibility */

/**
 * Kinds this user may see: enabled, addressed to their role, and covered by
 * the permission that guards the underlying records. Admins see every enabled kind.
 */
export async function visibleKinds(db, user, settings = null) {
  if (!user) return [];
  const config = settings || await getNotificationSettings(db);
  await ensurePermissionCache(db);
  return KIND_IDS.filter((kind) => {
    const rule = config.kinds[kind];
    if (!rule?.enabled) return false;
    if (user.role === 'admin') return true;
    if (!rule.roles.includes(user.role)) return false;
    const permission = NOTIFICATION_KINDS[kind].permission;
    return permission ? isPermissionAllowedSync(user.role, permission) : false;
  });
}

/** UTC ISO boundary for a Nepal calendar date (YYYY-MM-DD). */
export function nepalDayBoundary(date, endOfDay = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))) return null;
  const [year, month, day] = date.split('-').map(Number);
  const utc = Date.UTC(year, month - 1, day + (endOfDay ? 1 : 0)) - NEPAL_OFFSET_MINUTES * 60000;
  return new Date(utc).toISOString();
}

function mapRow(row) {
  return {
    id: Number(row.id), kind: row.kind, phrase: row.phrase, direction: row.direction,
    amount_cents: Number(row.amount_cents), total_cents: Number(row.total_cents), credit_cents: Number(row.credit_cents),
    store_credit_cents: Number(row.store_credit_cents), payment_method: row.payment_method, channel: row.channel,
    reference: row.reference, status: row.status, link: row.link, actor_name: row.actor_name, occurred_at: row.occurred_at,
    read: Boolean(Number(row.is_read)),
  };
}

/**
 * Notifications for one user. `after` streams newer rows (ascending);
 * otherwise newest first with `before` paging.
 */
export async function listNotifications(db, user, { after = null, before = null, limit = 30, kind = null, direction = null,
  from = null, to = null, q = null, unread = false, kinds = null } = {}) {
  await ensureNotificationSchema(db);
  const allowed = kinds || await visibleKinds(db, user);
  const selected = kind ? allowed.filter((item) => item === kind) : allowed;
  if (!selected.length) return [];
  const where = [`n.kind IN (${selected.map(() => '?').join(', ')})`];
  const params = [user.id, user.id, ...selected];
  if (Number(after) >= 0 && after !== null && after !== '') { where.push('n.id > ?'); params.push(Number(after)); }
  if (Number(before) > 0) { where.push('n.id < ?'); params.push(Number(before)); }
  if (DIRECTIONS.has(direction)) { where.push('n.direction = ?'); params.push(direction); }
  const fromIso = nepalDayBoundary(from);
  const toIso = nepalDayBoundary(to, true);
  if (fromIso) { where.push('n.occurred_at >= ?'); params.push(fromIso); }
  if (toIso) { where.push('n.occurred_at < ?'); params.push(toIso); }
  const search = String(q || '').trim();
  if (search) { where.push('LOWER(COALESCE(n.reference, \'\')) LIKE ?'); params.push(`%${search.toLowerCase().replace(/[%_\\]/g, '')}%`); }
  if (unread) where.push('NOT (n.id <= COALESCE(m.read_through_id, 0) OR r.user_id IS NOT NULL)');
  const ascending = after !== null && after !== '' && Number(after) >= 0;
  params.push(Math.min(MAX_PAGE, Math.max(1, Number(limit) || 30)));
  const rows = await db.all(
    `SELECT n.*, CASE WHEN n.id <= COALESCE(m.read_through_id, 0) OR r.user_id IS NOT NULL THEN 1 ELSE 0 END AS is_read
       FROM transaction_notifications n
       LEFT JOIN notification_read_marks m ON m.user_id = ?
       LEFT JOIN notification_reads r ON r.notification_id = n.id AND r.user_id = ?
      WHERE ${where.join(' AND ')}
      ORDER BY n.id ${ascending ? 'ASC' : 'DESC'}
      LIMIT ?`,
    params
  );
  return rows.map(mapRow);
}

export async function unreadCount(db, user, kinds = null) {
  await ensureNotificationSchema(db);
  const allowed = kinds || await visibleKinds(db, user);
  if (!allowed.length) return 0;
  const row = await db.get(
    `SELECT COUNT(*) AS count FROM transaction_notifications n
       LEFT JOIN notification_read_marks m ON m.user_id = ?
       LEFT JOIN notification_reads r ON r.notification_id = n.id AND r.user_id = ?
      WHERE n.kind IN (${allowed.map(() => '?').join(', ')})
        AND n.id > COALESCE(m.read_through_id, 0) AND r.user_id IS NULL`,
    [user.id, user.id, ...allowed]
  );
  return Number(row?.count || 0);
}

export async function latestNotificationId(db) {
  await ensureNotificationSchema(db);
  const row = await db.get('SELECT MAX(id) AS id FROM transaction_notifications');
  return Number(row?.id || 0);
}

export async function markNotificationsRead(db, user, ids) {
  await ensureNotificationSchema(db);
  const list = [...new Set((Array.isArray(ids) ? ids : []).map(Number).filter((id) => Number.isSafeInteger(id) && id > 0))].slice(0, 200);
  const now = new Date().toISOString();
  for (const id of list) {
    await db.run(
      `INSERT INTO notification_reads (notification_id, user_id, read_at) VALUES (?, ?, ?)
       ON CONFLICT (notification_id, user_id) DO NOTHING`,
      [id, user.id, now]
    );
  }
  return list.length;
}

/** Everything up to now is read; newer rows stay unread. */
export async function markAllNotificationsRead(db, user) {
  const latest = await latestNotificationId(db);
  await db.run(
    `INSERT INTO notification_read_marks (user_id, read_through_id, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET read_through_id = CASE WHEN EXCLUDED.read_through_id > notification_read_marks.read_through_id
       THEN EXCLUDED.read_through_id ELSE notification_read_marks.read_through_id END, updated_at = EXCLUDED.updated_at`,
    [user.id, latest, new Date().toISOString()]
  );
  return latest;
}
