/**
 * Customer order tracking: delivery details, a status timeline and the
 * staff delivery-update service.
 *
 * Read side. The timeline is derived from the order's own workflow status,
 * its timestamp columns and the recorded retail_online_events. A stage gets
 * a time only when one was recorded. Nothing here invents progress.
 *
 * Write side. updateOrderDelivery saves courier details, optional
 * customer-visible notes and two event-only milestones (out for delivery,
 * delayed). It never touches stock, payment or journals. Workflow status
 * changes still go through updateOnlineOrderStatus, and "Delivered" still
 * goes through fulfillOrder, which posts the canonical sale exactly once.
 */
import { ensureColumn } from '@/lib/db/schema-helpers.js';
import { transactionScope } from '@/lib/db/transaction-scope.js';
import { captureDocument } from '@/lib/sync/outbox.js';
import { toPublicImageUrl } from '@/lib/public-image-url.js';
import { fallbackStorefrontImage } from '@/lib/storefront-seed-images.js';
import { sendOrderUpdateEmail } from '@/lib/store-mail.js';
import { logger } from '@/lib/logger.js';

const bad = (message, status = 400) => Object.assign(new Error(message), { status, expose: true });

/**
 * One timestamp form for both drivers: Postgres returns Date objects, SQLite
 * returns "YYYY-MM-DD HH:MM:SS" in UTC. Output is ISO, or null.
 */
export function isoTime(value) {
  if (value == null || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  const raw = String(value).trim();
  const naive = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(raw);
  const parsed = new Date(naive ? raw.replace(' ', 'T') + 'Z' : raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export const DELIVERY_COLUMNS = ['delivery_partner', 'tracking_number', 'tracking_url', 'estimated_delivery_date', 'delivery_remarks'];

/** SQLite twin of migration 014. Safe under concurrent callers (ensureColumn is idempotent). */
export async function ensureOrderTrackingSchema(db) {
  for (const column of DELIVERY_COLUMNS) await ensureColumn(db, 'retail_online_orders', column, 'TEXT');
  await ensureColumn(db, 'retail_online_orders', 'delivery_updated_at', 'TIMESTAMP');
}

const ensured = new WeakMap();
/** Once per database handle, for hot public read paths. */
export function ensureOrderTrackingSchemaOnce(db) {
  if (!ensured.has(db)) ensured.set(db, ensureOrderTrackingSchema(db).catch((error) => { ensured.delete(db); throw error; }));
  return ensured.get(db);
}

/* ---------------------------------------------------------------- labels -- */

const STAGES = {
  PLACED: 'Order placed',
  CONFIRMED: 'Order confirmed',
  PROCESSING: 'Processing',
  PACKED: 'Packed',
  READY_FOR_PICKUP: 'Ready for pickup',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  COLLECTED: 'Collected',
};
/** The event that records each stage, and the order column that dates it when no event exists. */
const STAGE_EVENT = { PLACED: 'PLACED', CONFIRMED: 'CONFIRMED', PROCESSING: 'PROCESSING', PACKED: 'READY', READY_FOR_PICKUP: 'READY', SHIPPED: 'SHIPPED', OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY', DELIVERED: 'FULFILLED', COLLECTED: 'FULFILLED' };
const STAGE_COLUMN = { PLACED: 'created_at', CONFIRMED: 'confirmed_at', DELIVERED: 'fulfilled_at', COLLECTED: 'fulfilled_at' };
/** Stages the workflow can skip (fulfilment is allowed from CONFIRMED onwards). */
const OPTIONAL = new Set(['PROCESSING', 'PACKED', 'READY_FOR_PICKUP', 'SHIPPED', 'OUT_FOR_DELIVERY']);

const stagesFor = (order) => order.fulfillment_type === 'DELIVERY'
  ? ['PLACED', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED']
  : ['PLACED', 'CONFIRMED', 'PROCESSING', 'READY_FOR_PICKUP', 'COLLECTED'];

/** Index of the furthest stage the workflow status proves. */
function reachedIndex(order, stages, recorded) {
  const status = order.status === 'CANCELLED' ? null : order.status;
  const at = (stage) => stages.indexOf(stage);
  switch (status) {
    case 'PENDING': return at('PLACED');
    case 'CONFIRMED': return at('CONFIRMED');
    case 'PROCESSING': return at('PROCESSING');
    case 'READY': return order.fulfillment_type === 'DELIVERY' ? at('PACKED') : at('READY_FOR_PICKUP');
    case 'SHIPPED': return recorded.has('OUT_FOR_DELIVERY') ? at('OUT_FOR_DELIVERY') : at('SHIPPED');
    case 'DELIVERED': return stages.length - 1;
    default: return -1;
  }
}

/** Customer payment state, independent of delivery. `request` is the latest QR request status, if any. */
export function paymentState(order, requestStatus = null) {
  const ps = String(order.payment_status || '').toUpperCase();
  if (ps === 'REFUNDED') return { key: 'refunded', label: 'Refunded' };
  if (ps === 'PARTIALLY_REFUNDED') return { key: 'refunded', label: 'Partly refunded' };
  if (ps === 'PAID') return { key: 'paid', label: 'Paid' };
  if (order.status === 'CANCELLED') return { key: 'none', label: 'No payment taken' };
  if (requestStatus === 'VERIFIED') return { key: 'verified', label: 'Payment verified' };
  if (requestStatus === 'AWAITING_VERIFICATION') return { key: 'verifying', label: 'Verification pending' };
  if (requestStatus === 'REJECTED') return { key: 'failed', label: 'Payment not accepted' };
  if (order.payment_method === 'online') return { key: 'awaiting', label: 'Awaiting payment' };
  return { key: 'on_collection', label: order.fulfillment_type === 'DELIVERY' ? 'Pay on delivery' : 'Pay on collection' };
}

/**
 * The customer tracking view of one order.
 *  order   – the order row (with the delivery columns, when present)
 *  events  – retail_online_events rows {event, detail, created_at}, any order
 *  returns – retail_returns rows {status, created_at}
 */
export function buildTracking(rawOrder, rawEvents = [], returns = [], requestStatus = null) {
  const order = { ...rawOrder };
  for (const k of ['created_at', 'confirmed_at', 'fulfilled_at', 'cancelled_at', 'updated_at', 'delivery_updated_at']) order[k] = isoTime(rawOrder[k]);
  // Sorted oldest first; ISO strings compare correctly.
  const events = rawEvents.map((e) => ({ ...e, created_at: isoTime(e.created_at) })).filter((e) => e.created_at)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  const byEvent = new Map();
  for (const e of events) {
    if (!byEvent.has(e.event)) byEvent.set(e.event, e);
  }
  const recorded = new Set(byEvent.keys());
  const stages = stagesFor(order);
  const reached = reachedIndex(order, stages, recorded);
  const delivered = order.status === 'DELIVERED';
  const cancelled = order.status === 'CANCELLED';
  // For a cancelled order, show only the stages it is known to have reached.
  const cancelledReach = cancelled ? Math.max(0, ...stages.map((s, i) => (recorded.has(STAGE_EVENT[s]) || (STAGE_COLUMN[s] && order[STAGE_COLUMN[s]]) ? i : 0))) : -1;
  const timeOf = (stage) => byEvent.get(STAGE_EVENT[stage])?.created_at || (STAGE_COLUMN[stage] && order[STAGE_COLUMN[stage]]) || null;

  const milestones = [];
  stages.forEach((stage, index) => {
    const known = recorded.has(STAGE_EVENT[stage]) || Boolean(STAGE_COLUMN[stage] && order[STAGE_COLUMN[stage]]);
    let state;
    if (cancelled) {
      if (index > cancelledReach) return;
      if (OPTIONAL.has(stage) && !known) return;
      state = 'done';
    } else if (index < reached || (delivered && index === reached)) {
      // Fulfilment may jump over optional stages; show those only when recorded.
      if (OPTIONAL.has(stage) && !known && (delivered || stage === 'OUT_FOR_DELIVERY')) return;
      state = 'done';
    } else if (index === reached) {
      state = 'current';
    } else {
      state = 'upcoming';
    }
    milestones.push({ key: stage, label: STAGES[stage], state, at: state === 'upcoming' ? null : timeOf(stage) });
  });

  const posted = returns.filter((r) => String(r.status).toUpperCase() === 'POSTED');
  let exception = null;
  if (cancelled) exception = { kind: 'cancelled', label: 'Cancelled', at: order.cancelled_at || byEvent.get('CANCELLED')?.created_at || null };
  else if (posted.length) exception = { kind: 'returned', label: String(order.payment_status).toUpperCase() === 'REFUNDED' ? 'Returned' : 'Partly returned', at: isoTime(posted[0].created_at) };
  else if (recorded.has('RETURN_REQUESTED')) exception = { kind: 'return_requested', label: 'Return requested', at: byEvent.get('RETURN_REQUESTED').created_at };
  else if (!delivered) {
    // Delayed stays until a later stage or a newer update is recorded.
    const delayed = events.filter((e) => e.event === 'DELIVERY_DELAYED').at(-1);
    const later = delayed && events.some((e) => ['PROCESSING', 'READY', 'SHIPPED', 'OUT_FOR_DELIVERY', 'FULFILLED', 'DELIVERY_ON_TRACK'].includes(e.event) && e.created_at > delayed.created_at);
    if (delayed && !later) exception = { kind: 'delayed', label: 'Delivery delayed', at: delayed.created_at, note: delayed.detail || null };
  }

  const current = milestones.find((m) => m.state === 'current') || [...milestones].reverse().find((m) => m.state === 'done');
  const deliveryLabel = exception && ['cancelled', 'returned'].includes(exception.kind) ? exception.label
    : order.status === 'PENDING' ? 'Order received' : current?.label || 'Order received';
  const group = cancelled ? 'cancelled' : posted.length ? 'returned' : delivered ? 'delivered' : order.status === 'SHIPPED' ? 'shipped' : 'active';
  const updates = events.filter((e) => e.event === 'CUSTOMER_UPDATE' && e.detail).reverse()
    .map((e) => ({ text: e.detail, at: e.created_at }));
  const times = [order.updated_at, order.delivery_updated_at, ...events.map((e) => e.created_at)].filter(Boolean).sort();
  return {
    delivery_status: deliveryLabel,
    group,
    payment: paymentState(order, requestStatus),
    milestones,
    exception,
    delivery: {
      partner: order.delivery_partner || null,
      tracking_number: order.tracking_number || null,
      tracking_url: order.tracking_url || null,
      estimated_delivery_date: order.estimated_delivery_date || null,
      remarks: order.delivery_remarks || null,
    },
    updates,
    last_updated: times.at(-1) || order.created_at || null,
  };
}

/* ----------------------------------------------------------- read helpers -- */

/** Product image for an ordered variant, the same rule the catalog uses. */
export function lineImage(row) {
  if (/^\/(?:uploads|api\/media)\/(?:products|menu)\//.test(row.image || '') && row.image_id) return `/api/storefront/image?id=${row.image_id}&w=240`;
  return toPublicImageUrl(row.image || row.fallback_image) || fallbackStorefrontImage(row.title || '');
}

export async function orderLinesWithImages(db, orderIds) {
  if (!orderIds.length) return new Map();
  const rows = await db.all(`SELECT l.id, l.retail_online_order_id AS order_id, l.variant_id, l.quantity, l.unit_price,
      l.product_name_snapshot AS title, l.variant_name_snapshot AS variant_name, p.online_slug AS slug, p.image_url AS fallback_image,
      (SELECT m.id FROM retail_product_media m WHERE m.product_id = p.id ORDER BY m.is_primary DESC, m.display_order, m.id LIMIT 1) AS image_id,
      (SELECT m.url FROM retail_product_media m WHERE m.product_id = p.id ORDER BY m.is_primary DESC, m.display_order, m.id LIMIT 1) AS image
    FROM retail_online_order_lines l
    LEFT JOIN product_variants v ON v.id = l.variant_id
    LEFT JOIN products p ON p.id = v.product_id
    WHERE l.retail_online_order_id IN (${orderIds.map(() => '?').join(',')})
    ORDER BY l.id`, orderIds);
  const map = new Map(orderIds.map((id) => [Number(id), []]));
  for (const { image, image_id, fallback_image, order_id, ...line } of rows) {
    map.get(Number(order_id))?.push({ ...line, image: lineImage({ image, image_id, fallback_image, title: line.title }) });
  }
  return map;
}

export async function latestRequestStatuses(db, orderIds) {
  if (!orderIds.length) return new Map();
  try {
    const rows = await db.all(`SELECT order_id, status FROM retail_online_payment_requests WHERE order_id IN (${orderIds.map(() => '?').join(',')}) ORDER BY id DESC`, orderIds);
    const map = new Map();
    for (const r of rows) if (!map.has(Number(r.order_id))) map.set(Number(r.order_id), r.status);
    return map;
  } catch {
    return new Map();
  }
}

/** Events a customer may see the timeline of. `detail` is shown only for customer-facing kinds. */
const PUBLIC_DETAIL = new Set(['CUSTOMER_UPDATE', 'DELIVERY_DELAYED']);
export async function trackingEvents(db, orderIds) {
  if (!orderIds.length) return new Map();
  let rows = [];
  try {
    rows = await db.all(`SELECT order_id, event, detail, created_at FROM retail_online_events WHERE order_id IN (${orderIds.map(() => '?').join(',')}) ORDER BY id`, orderIds);
  } catch {
    rows = [];
  }
  const map = new Map(orderIds.map((id) => [Number(id), []]));
  for (const r of rows) map.get(Number(r.order_id))?.push({ event: r.event, detail: PUBLIC_DETAIL.has(r.event) ? r.detail : null, created_at: r.created_at });
  return map;
}

/* ------------------------------------------------------------ write side -- */

const clip = (value, max) => {
  const text = String(value ?? '').trim();
  if (text.length > max) throw bad(`Keep this under ${max} characters.`);
  return text || null;
};

/** Validate the staff delivery form. Only listed keys are read. */
export function cleanDeliveryInput(input = {}) {
  const out = {};
  if ('delivery_partner' in input) out.delivery_partner = clip(input.delivery_partner, 80);
  if ('tracking_number' in input) out.tracking_number = clip(input.tracking_number, 80);
  if ('tracking_url' in input) {
    const url = clip(input.tracking_url, 300);
    if (url) {
      let parsed;
      try { parsed = new URL(url); } catch { throw bad('Enter a full courier tracking link starting with https://'); }
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw bad('Enter a full courier tracking link starting with https://');
    }
    out.tracking_url = url;
  }
  if ('estimated_delivery_date' in input) {
    const date = clip(input.estimated_delivery_date, 10);
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date + 'T00:00:00Z')))) throw bad('Enter the estimated delivery date as YYYY-MM-DD.');
    out.estimated_delivery_date = date;
  }
  if ('delivery_remarks' in input) out.delivery_remarks = clip(input.delivery_remarks, 500);
  const milestone = input.milestone ? String(input.milestone) : null;
  if (milestone && !['OUT_FOR_DELIVERY', 'DELIVERY_DELAYED', 'DELIVERY_ON_TRACK'].includes(milestone)) throw bad('Unknown delivery update.');
  const note = clip(input.customer_note, 300);
  return { fields: out, milestone, note };
}

/**
 * Save delivery details and record delivery events, in one transaction.
 * Returns the newly recorded events (for notifications). Idempotent:
 * unchanged fields and an already-recorded "out for delivery" add nothing.
 */
export async function updateOrderDelivery(db, id, input, { actorId = null } = {}) {
  const { fields, milestone, note } = cleanDeliveryInput(input);
  await ensureOrderTrackingSchema(db);
  return db.transaction(async (raw) => {
    const tx = transactionScope(raw);
    const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [Number(id) || -1]);
    if (!order) throw bad('Online order not found.', 404);
    if (['CANCELLED'].includes(order.status)) throw bad('This order was cancelled.', 409);
    const recorded = [];
    const addEvent = async (event, detail = null) => {
      await tx.run('INSERT INTO retail_online_events (order_id, event, actor_id, detail) VALUES (?, ?, ?, ?)', [order.id, event, actorId, detail]);
      recorded.push({ event, detail });
    };
    if (milestone) {
      if (order.status === 'DELIVERED') throw bad('This order is already delivered.', 409);
      if (milestone === 'OUT_FOR_DELIVERY') {
        if (order.fulfillment_type !== 'DELIVERY' || order.status !== 'SHIPPED') throw bad('Mark the order Shipped before Out for delivery.', 409);
        const done = await tx.get("SELECT id FROM retail_online_events WHERE order_id = ? AND event = 'OUT_FOR_DELIVERY'", [order.id]);
        if (!done) await addEvent('OUT_FOR_DELIVERY');
      } else {
        if (order.status === 'PENDING') throw bad('Confirm the order first.', 409);
        if (milestone === 'DELIVERY_DELAYED' && !note) throw bad('Tell the customer why the delivery is delayed.');
        await addEvent(milestone, milestone === 'DELIVERY_DELAYED' ? note : null);
      }
    }
    const changed = Object.keys(fields).filter((key) => (order[key] ?? null) !== fields[key]);
    if (changed.length) {
      await tx.run(`UPDATE retail_online_orders SET ${changed.map((k) => `${k} = ?`).join(', ')}, delivery_updated_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [...changed.map((k) => fields[k]), order.id]);
      // Staff audit: which fields changed, never their old values.
      await addEvent('DELIVERY_DETAILS_UPDATED', changed.join(','));
    }
    if (note && milestone !== 'DELIVERY_DELAYED') await addEvent('CUSTOMER_UPDATE', note);
    if (recorded.length) await captureDocument(tx, 'online_order.delivery_updated', 'online_order', order.id);
    return { order_id: order.id, recorded };
  });
}

/** Staff history: every event with the employee who recorded it. */
export async function deliveryHistory(db, id) {
  return db.all(`SELECT e.id, e.event, e.detail, e.created_at, u.full_name AS actor_name
    FROM retail_online_events e LEFT JOIN users u ON u.id = e.actor_id
    WHERE e.order_id = ? ORDER BY e.id DESC LIMIT 200`, [Number(id) || -1]);
}

/* ---------------------------------------------------- customer messages -- */

/** Events a customer is told about, and how. PLACED is covered by the confirmation email. */
const CUSTOMER_MESSAGES = {
  PAYMENT_VERIFIED: () => 'Payment verified',
  CONSOLIDATING: () => 'Your items are on their way to your pickup branch',
  READY: (o) => (o.fulfillment_type === 'DELIVERY' ? 'Order packed' : 'Ready for pickup'),
  SHIPPED: () => 'Order shipped',
  OUT_FOR_DELIVERY: () => 'Out for delivery',
  DELIVERY_DELAYED: () => 'Delivery delayed',
  FULFILLED: (o) => (o.fulfillment_type === 'DELIVERY' ? 'Order delivered' : 'Order collected'),
  CANCELLED: () => 'Order cancelled',
  CUSTOMER_UPDATE: () => 'Update on your order',
};

/**
 * Tell the customer about new order events through the shop's existing email
 * (SMTP). Runs after the business transaction has committed and never throws.
 * Each event row is claimed once (notification_status), so a retry, a second
 * tab or a replay never sends the same update twice. Without an email address
 * or SMTP the event is marked NO_CHANNEL; the website timeline still shows it.
 */
export async function lastOrderEventId(db, orderId) {
  try {
    const row = await db.get('SELECT MAX(id) AS id FROM retail_online_events WHERE order_id = ?', [Number(orderId) || -1]);
    return Number(row?.id) || 0;
  } catch {
    return 0;
  }
}

/** `afterId`: only events newer than this (from lastOrderEventId before the action), so history is never re-sent. */
export async function notifyCustomerOfOrderEvents(db, orderId, { afterId = 0 } = {}) {
  try {
    const kinds = Object.keys(CUSTOMER_MESSAGES);
    const pending = await db.all(`SELECT id, event, detail FROM retail_online_events
      WHERE order_id = ? AND id > ? AND notification_status = 'NO_PROVIDER' AND event IN (${kinds.map(() => '?').join(',')}) ORDER BY id`, [Number(orderId), Number(afterId) || 0, ...kinds]);
    const claimed = [];
    for (const e of pending) {
      const r = await db.run("UPDATE retail_online_events SET notification_status = 'SENDING' WHERE id = ? AND notification_status = 'NO_PROVIDER'", [e.id]);
      if (Number(r?.changes) === 1) claimed.push(e);
    }
    if (!claimed.length) return { sent: false, events: 0 };
    const order = await db.get('SELECT id, order_number, fulfillment_type, customer_email, delivery_partner, tracking_number, tracking_url, estimated_delivery_date FROM retail_online_orders WHERE id = ?', [Number(orderId)]);
    const smtp = await db.get('SELECT smtp_host,smtp_port,smtp_user,smtp_pass,smtp_from,smtp_secure FROM retail_online_settings WHERE id=1').catch(() => null);
    const last = claimed.at(-1);
    const headline = CUSTOMER_MESSAGES[last.event](order);
    const notes = [
      claimed.length > 1 ? `Updates: ${claimed.map((e) => CUSTOMER_MESSAGES[e.event](order)).join(', ')}.` : '',
      ...claimed.filter((e) => ['CUSTOMER_UPDATE', 'DELIVERY_DELAYED'].includes(e.event) && e.detail).map((e) => `Message from the store: ${e.detail}`),
      order?.delivery_partner ? `Delivery partner: ${order.delivery_partner}` : '',
      order?.tracking_number ? `Courier tracking number: ${order.tracking_number}` : '',
      order?.tracking_url ? `Courier tracking link: ${order.tracking_url}` : '',
      order?.estimated_delivery_date ? `Estimated delivery: ${order.estimated_delivery_date}` : '',
    ];
    let status = 'NO_CHANNEL';
    if (order?.customer_email) {
      try {
        status = (await sendOrderUpdateEmail({ order, email: order.customer_email, headline, notes, smtp })) ? 'EMAIL_SENT' : 'NO_CHANNEL';
      } catch (error) {
        status = 'EMAIL_FAILED';
        logger.warn('order_update_email_failed', { message: error?.message, order: order.order_number });
      }
    }
    for (const e of claimed) await db.run('UPDATE retail_online_events SET notification_status = ? WHERE id = ?', [status, e.id]);
    return { sent: status === 'EMAIL_SENT', events: claimed.length, status };
  } catch (error) {
    logger.warn('order_update_notify_failed', { message: error?.message });
    return { sent: false, events: 0 };
  }
}
