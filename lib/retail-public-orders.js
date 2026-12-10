import { reservationIsLive } from '@/lib/retail-reservations.js';
import { createOnlineOrder,confirmOrder,cancelOnlineOrder } from '@/lib/retail-online-orders.js';
import { customerPaymentView, paymentInFlight } from '@/lib/retail-online-qr-payments.js';
import { transactionScope } from '@/lib/db/transaction-scope.js';
import { resolveBagBranches, fulfillmentSnapshot, ensureClubbingSchema } from '@/lib/clubbing.js';
import { customerMayCancel, startConsolidation } from '@/lib/clubbing-pickup.js';
import { cleanPublicLines,quoteOnlineCart,onlineSettings,commerceError,deliveryFeeFromSettings,ensureOnlineStoreSettings } from '@/lib/retail-storefront.js';
import { hashToken } from '@/lib/retail-public-security.js';
import { quoteFingerprint } from '@/lib/retail-public-price.js';
import { quoteRetailSale } from '@/lib/retail-sales.js';
import { orderDimensions } from '@/lib/retail-order-view.js';
import { describeOnlinePayment } from '@/lib/retail-online-payment.js';
import { sendOrderConfirmationEmail } from '@/lib/store-mail.js';
import { logger } from '@/lib/logger.js';
import { customerProfilesEnabled } from '@/lib/customer-profile-settings.js';
import { buildTracking, latestRequestStatuses, orderLinesWithImages, trackingEvents, isoTime } from '@/lib/retail-order-tracking.js';

/** Fields of an order a customer may see. Read with SELECT * so a not-yet-migrated column is just absent. */
const PUBLIC_ORDER_FIELDS = ['id','fulfillment_snapshot','pickup_location_id','pickup_code','collected_at','order_number','status','payment_status','payment_method','fulfillment_type','customer_name','shipping_address','subtotal','discount_amount','tax_amount','delivery_charge','total','created_at','reservation_expires_at','retail_sale_id',
  'confirmed_at','cancelled_at','fulfilled_at','updated_at','delivery_partner','tracking_number','tracking_url','estimated_delivery_date','delivery_remarks','delivery_updated_at'];
const pick = (row, extra = []) => row && Object.fromEntries([...PUBLIC_ORDER_FIELDS, ...extra].map((k) => [k, row[k] ?? null]));

/** Orders a signed-in profile owns: placed while signed in (owner hash) or linked to the customer by staff. */
const accountOwns = (identity) => identity?.customerId
  ? { sql: '(owner_hash = ? OR customer_id = ?)', params: [identity.ownerHash, identity.customerId] }
  : { sql: 'owner_hash = ?', params: [identity?.ownerHash] };

const digits = (value) => String(value || '').replace(/\D/g, '');
/** Nepal numbers are often saved with or without 977; compare the last 10 digits. */
const phoneKey = (value) => {
  const all = digits(value);
  if (all.length >= 10) return all.slice(-10);
  return all;
};

/** The collection branch a customer needs: name, address, hours, instructions. */
async function pickupBranchView(db, order) {
  if (!order.pickup_location_id) return null;
  const b = await db.get(`SELECT l.name, l.address, l.city, l.phone, l.business_hours, s.pickup_hours, s.pickup_instructions FROM business_locations l
    LEFT JOIN branch_online_settings s ON s.location_id = l.id WHERE l.id = ?`, [order.pickup_location_id]).catch(() => null);
  if (!b) return null;
  return { name: b.name, address: [b.address, b.city].filter(Boolean).join(', ') || null, phone: b.phone || null, hours: b.pickup_hours || b.business_hours || null, instructions: b.pickup_instructions || null };
}

async function presentPublicOrder(db, order, { canCancel = false, showCode = false } = {}) {
  const payment = await customerPaymentView(db, order);
  const inFlight = payment && ['AWAITING_VERIFICATION', 'VERIFIED'].includes(payment.status);
  const lines = ((await orderLinesWithImages(db, [order.id])).get(Number(order.id)) || []).slice(0, 50)
    .map(({ id: _lineId, ...line }) => line);
  const allEvents = (await trackingEvents(db, [order.id])).get(Number(order.id)) || [];
  const events = allEvents.slice(-50).reverse().map((e) => ({ event: e.event, created_at: isoTime(e.created_at) }));
  const returns = order.retail_sale_id ? await db.all("SELECT return_number,status,refund_total,created_at FROM retail_returns WHERE original_sale_id=? ORDER BY id DESC LIMIT 50", [order.retail_sale_id]) : [];
  const refunded = returns.filter((r) => r.status === 'POSTED').reduce((sum, r) => sum + Number(r.refund_total), 0);
  if (refunded > 0) order.payment_status = refunded >= Number(order.total) ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
  await ensureOnlineStoreSettings(db);
  const settings = await db.get('SELECT payment_instructions,pickup_instructions,delivery_fee,delivery_fee_min,delivery_fee_max,free_delivery_threshold FROM retail_online_settings WHERE id=1');
  const delivery = order.fulfillment_type === 'DELIVERY'
    ? deliveryFeeFromSettings(settings, Number(order.subtotal) - Number(order.discount_amount || 0))
    : null;
  const showRange = !!(delivery?.is_range && !(Number(order.delivery_charge) > 0));
  const tracking = buildTracking(order, allEvents, returns, payment?.status || null);
  return {
    ...order,
    ...orderDimensions(order),
    tracking_id: order.order_number,
    tracking,
    payment_intent: describeOnlinePayment(order, settings),
    payment,
    pickup_instructions: settings?.pickup_instructions,
    delivery_estimate: showRange ? delivery.estimate : (Number(order.delivery_charge) > 0 ? null : delivery?.estimate || null),
    delivery_fee_min: delivery?.min ?? null,
    delivery_fee_max: delivery?.max ?? null,
    delivery_is_range: showRange,
    retail_sale_id: undefined,
    // Customers see only the supplying branch names, never internal place ids or group details.
    fulfillment_snapshot: undefined,
    pickup_location_id: undefined,
    // The one-time pickup code is shown only to the checkout browser or the signed-in owner, never on phone tracking.
    pickup_code: showCode && !order.collected_at && order.status !== 'CANCELLED' ? order.pickup_code || null : undefined,
    pickup_branch: await pickupBranchView(db, order),
    supplying_branches: (() => { try { return (JSON.parse(order.fulfillment_snapshot || 'null')?.branches || []).map((x) => x.name); } catch { return []; } })(),
    customer_phone: undefined,
    customer_email: undefined,
    owner_hash: undefined,
    customer_id: undefined,
    created_at: isoTime(order.created_at),
    lines,
    events,
    returns,
    can_cancel: canCancel && !inFlight && !order.retail_sale_id && !['CANCELLED', 'DELIVERED'].includes(order.status),
    return_help: order.retail_sale_id ? 'Contact the store with this order number. Staff will use your original sale for returns or exchanges.' : null,
  };
}

/**
 * One order for the checkout browser (owner hash) or, with `account: true`, for
 * a signed-in profile that owns it. Ownership is checked in SQL, so changing
 * the id in the URL never reveals another customer's order. Only the checkout
 * owner may cancel: staff-linked orders are view-only for the customer.
 */
export async function publicOrder(db, id, identity, { account = false } = {}) {
  if (!identity.ownerHash) throw commerceError('Open this order from the browser used at checkout, or sign in.', 401);
  const scope = account ? accountOwns(identity) : accountOwns({ ownerHash: identity.ownerHash });
  const row = await db.get(`SELECT * FROM retail_online_orders WHERE id=? AND ${scope.sql}`, [Number(id) || -1, ...scope.params]);
  if (!row) throw commerceError('Order not found.', 404);
  return presentPublicOrder(db, pick(row), { canCancel: row.owner_hash === identity.ownerHash, showCode: true });
}

/** The signed-in customer's (or this browser's) orders, newest first, with images and tracking. */
export async function publicOrderList(db, identity) {
  if (!identity.ownerHash) throw commerceError('Sign in or use your checkout browser.', 401);
  const scope = accountOwns(identity);
  const rows = await db.all(`SELECT * FROM retail_online_orders WHERE ${scope.sql} ORDER BY created_at DESC, id DESC LIMIT 100`, scope.params);
  const ids = rows.map((r) => Number(r.id));
  const [lines, events, requests] = await Promise.all([orderLinesWithImages(db, ids), trackingEvents(db, ids), latestRequestStatuses(db, ids)]);
  const saleIds = rows.map((r) => r.retail_sale_id).filter(Boolean);
  const returns = saleIds.length ? await db.all(`SELECT original_sale_id,status,refund_total,created_at FROM retail_returns WHERE original_sale_id IN (${saleIds.map(() => '?').join(',')})`, saleIds) : [];
  return rows.map((row) => {
    const order = pick(row);
    const orderReturns = returns.filter((r) => Number(r.original_sale_id) === Number(row.retail_sale_id));
    const refunded = orderReturns.filter((r) => r.status === 'POSTED').reduce((sum, r) => sum + Number(r.refund_total), 0);
    if (refunded > 0) order.payment_status = refunded >= Number(order.total) ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
    const tracking = buildTracking(order, events.get(Number(row.id)) || [], orderReturns, requests.get(Number(row.id)) || null);
    return {
      id: order.id, order_number: order.order_number, tracking_id: order.order_number, created_at: isoTime(order.created_at),
      status: order.status, payment_status: order.payment_status, payment_method: order.payment_method, fulfillment_type: order.fulfillment_type, total: order.total,
      lines: (lines.get(Number(row.id)) || []).map(({ id: _lineId, ...line }) => line),
      delivery_status: tracking.delivery_status, group: tracking.group, payment: tracking.payment, exception: tracking.exception,
      estimated_delivery_date: tracking.delivery.estimated_delivery_date, last_updated: tracking.last_updated,
    };
  });
}

/** Look up an order with its number and the phone used at checkout. Wrong phone never reveals that the number exists. */
export async function trackPublicOrder(db, { order_number, phone } = {}) {
  const number = String(order_number || '').trim().slice(0, 40);
  const phoneDigits = phoneKey(phone);
  if (!number || phoneDigits.length < 7) throw commerceError('Enter your order number and the phone used at checkout.');
  const order = pick(await db.get('SELECT * FROM retail_online_orders WHERE LOWER(order_number)=LOWER(?) LIMIT 1', [number]), ['customer_phone']);
  if (!order || phoneKey(order.customer_phone) !== phoneDigits) throw commerceError('No order matched that number and phone.', 404);
  return presentPublicOrder(db, order, { canCancel: false });
}

/**
 * The order a public payment action is for: from the checkout browser's cookie,
 * or from the order number plus checkout phone (Track order). Never reveals
 * whether an order number exists.
 */
export async function resolvePublicOrder(db, { id, order_number, phone } = {}, identity) {
  if (id != null && id !== '') {
    if (!identity?.ownerHash) throw commerceError('Open this order from the browser used at checkout, or use Track order.', 401);
    const row = await db.get('SELECT id FROM retail_online_orders WHERE id=? AND owner_hash=?', [Number(id) || -1, identity.ownerHash]);
    if (!row) throw commerceError('Order not found.', 404);
    return { id: row.id, view: () => publicOrder(db, row.id, identity) };
  }
  const number = String(order_number || '').trim().slice(0, 40);
  const phoneDigits = phoneKey(phone);
  const row = number && phoneDigits.length >= 7 ? await db.get('SELECT id,customer_phone FROM retail_online_orders WHERE LOWER(order_number)=LOWER(?) LIMIT 1', [number]) : null;
  if (!row || phoneKey(row.customer_phone) !== phoneDigits) throw commerceError('No order matched that number and phone.', 404);
  return { id: row.id, view: () => trackPublicOrder(db, { order_number: number, phone }) };
}

export async function placePublicOrder(db, input, identity) {
  if (!identity.ownerHash) throw commerceError('Please refresh checkout before placing an order.', 401);
  const key = String(input.idempotency_key || '');
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(key)) throw commerceError('A checkout request key is required.');
  const email = String(input.customer_email || '').trim().slice(0, 160);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw commerceError('Enter a valid email, or leave it blank.');
  const clean = {
    lines: cleanPublicLines(input.lines),
    fulfillment_type: input.fulfillment_type || 'PICKUP',
    coupon_code: String(input.coupon_code || '').trim().slice(0, 80),
    customer_name: String(input.customer_name || '').trim(),
    customer_phone: String(input.customer_phone || '').trim(),
    customer_email: email || null,
    shipping_address: String(input.shipping_address || '').trim(),
    delivery_notes: String(input.delivery_notes || '').trim(),
    payment_method: input.payment_method || 'cash',
    pickup_branch_id: input.pickup_branch_id == null || input.pickup_branch_id === '' ? null : Number(input.pickup_branch_id),
  };
  if (clean.pickup_branch_id !== null && (!Number.isSafeInteger(clean.pickup_branch_id) || clean.pickup_branch_id < 1)) throw commerceError('Choose a valid pickup branch.');
  if (clean.customer_name.length < 2 || clean.customer_name.length > 100 || !/^\+?[0-9 ()-]{7,24}$/.test(clean.customer_phone) || clean.shipping_address.length > 500 || clean.delivery_notes.length > 500) throw commerceError('Enter a valid name, phone and delivery details.');
  if (clean.fulfillment_type === 'DELIVERY' && clean.shipping_address.length < 10) throw commerceError('Enter the complete delivery address.');
  const requestHash = hashToken(JSON.stringify(clean));
  const idempotencyKey = 'public:' + hashToken(identity.ownerHash + ':' + key);
  await ensureClubbingSchema(db);
  const placed = await db.transaction(async (raw) => {
    const tx = transactionScope(raw);
    // Postgres needs these locks across concurrent checkouts; SQLite already serializes writes.
    if (tx.driver === 'postgres') await tx.get('SELECT pg_advisory_xact_lock(hashtext(?))', [idempotencyKey]);
    const prior = await tx.get('SELECT id,request_hash FROM retail_online_orders WHERE idempotency_key=?', [idempotencyKey]);
    if (prior) {
      if (prior.request_hash !== requestHash) throw commerceError('This checkout key was already used for a different order.', 409);
      return publicOrder(tx, prior.id, identity);
    }
    if (tx.driver === 'postgres') await tx.get('SELECT pg_advisory_xact_lock(hashtext(?))', [identity.ownerHash]);
    // Consolidating pickup orders hold stock without expiry, so they count as open too.
    const open = await tx.get(`SELECT COUNT(*) AS count FROM retail_online_orders WHERE owner_hash=? AND retail_sale_id IS NULL AND status NOT IN ('CANCELLED','DELIVERED') AND (${reservationIsLive(tx, 'reservation_expires_at')} OR (pickup_location_id IS NOT NULL AND reservation_expires_at IS NULL))`, [identity.ownerHash]);
    if (Number(open.count) >= 3) throw commerceError('You already have three active orders. Complete or cancel one first.', 429);
    const settings = await onlineSettings(tx);
    const quote = await quoteOnlineCart(tx, clean, identity);
    if (!identity.customerId && !Number(settings.guest_enabled)) {
      if (!await customerProfilesEnabled(tx)) throw commerceError('Checkout is currently unavailable. Contact the store to order.', 403);
      throw commerceError('Please sign in to place an order.', 401);
    }
    if (input.quote_token !== quote.quote_token) throw commerceError('Prices or charges have changed. Review the updated quote and place your order again.', 409);
    if (!quote.payment_methods.includes(clean.payment_method)) throw commerceError('Choose an available payment method.');
    if (quote.conflicts.length) throw commerceError('This item is no longer available.', 409);
    const order = await createOnlineOrder(tx, {
      source: 'WEBSITE', customerId: identity.customerId, customerName: clean.customer_name, customerPhone: clean.customer_phone, customerEmail: clean.customer_email,
      fulfillmentType: clean.fulfillment_type, shippingAddress: clean.shipping_address, deliveryNotes: clean.delivery_notes, deliveryCharge: quote.delivery_charge, locationId: quote.location_id,
      paymentMethod: clean.payment_method, lines: clean.lines, couponCode: clean.coupon_code, idempotencyKey, ownerHash: identity.ownerHash, requestHash,
      expiresAt: new Date(Date.now() + Math.min(1440, Math.max(15, Number(settings.reservation_minutes))) * 60000).toISOString(),
    });
    if (quoteFingerprint(JSON.parse(order.quote_json)) !== quote.quote_token) throw commerceError('Prices changed while placing the order. Review a new quote.', 409);
    // Freeze the supplying branch (and clubbing group) on the order: later group changes never alter it.
    const fulfil = await resolveBagBranches(tx, clean.lines, { fulfillmentType: clean.fulfillment_type, pickupBranchId: clean.pickup_branch_id });
    if (fulfil.conflicts.length || Number(fulfil.orderPlace) !== Number(order.location_id)) throw commerceError(fulfil.conflicts[0] || 'Your branch choice changed. Review your bag.', 409);
    await tx.run('UPDATE retail_online_orders SET fulfillment_snapshot=?, pickup_location_id=? WHERE id=?', [fulfillmentSnapshot(fulfil), fulfil.pickup?.id ?? null, order.id]);
    // Each line keeps its supplying branch; the order's place is where it is sold (the pickup branch for pickups).
    for (const line of fulfil.lines) await tx.run('UPDATE retail_online_order_lines SET location_id=? WHERE retail_online_order_id=? AND variant_id=?', [fulfil.placeOf(line), order.id, line.variant_id]);
    await confirmOrder(tx, order.id);
    await startConsolidation(tx, order.id);
    return publicOrder(tx, order.id, identity);
  });
  if (clean.customer_email) {
    try {
      await ensureOnlineStoreSettings(db);
      const smtp = await db.get('SELECT smtp_host,smtp_port,smtp_user,smtp_pass,smtp_from,smtp_secure FROM retail_online_settings WHERE id=1');
      await sendOrderConfirmationEmail({ order: placed, email: clean.customer_email, phone: clean.customer_phone, smtp });
    } catch (error) {
      logger.warn('order_confirmation_email_failed', { message: error?.message, order: placed.order_number });
    }
  }
  return placed;
}
export async function cancelPublicOrder(db,id,identity){
  return db.transaction(async raw=>{const tx=transactionScope(raw);await publicOrder(tx,id,identity);if(!await customerMayCancel(tx,Number(id)))throw commerceError('Your items are already on their way to the pickup branch. Contact the store to cancel.',409);if(await paymentInFlight(tx,Number(id)))throw commerceError('Your payment is with the store. Contact the store to cancel so they can arrange your refund.',409);await cancelOnlineOrder(tx,id,{reason:'Customer cancelled online'});return publicOrder(tx,id,identity);});
}

/** Only the owner can accept changed economics. No stock, payment or journal effect. */
export async function repricePublicOrder(db,input,identity){
  return db.transaction(async raw=>{
    const tx=transactionScope(raw);
    await publicOrder(tx,input.id,identity);
    const order=await tx.get(`SELECT * FROM retail_online_orders WHERE id=?${raw.driver==='postgres'?' FOR UPDATE':''}`,[input.id]);
    if(order.retail_sale_id||order.status==='CANCELLED')throw commerceError('This order can no longer be requoted.',409);
    const lines=await tx.all('SELECT variant_id,quantity FROM retail_online_order_lines WHERE retail_online_order_id=? ORDER BY variant_id',[order.id]);
    const quote=await quoteRetailSale(tx,{lines,customer_id:order.customer_id,coupon_code:order.coupon_code},{channel:'online',deliveryFee:Number(order.delivery_charge)});
    const token=quoteFingerprint(quote);
    if(input.accept===true){
      if(await paymentInFlight(tx,order.id))throw commerceError('Your payment for the current total is already with the store, so the price cannot change. Contact the store.',409);
      if(input.quote_token!==token)throw commerceError('Prices changed again. Review the new total.',409);
      await tx.run('UPDATE retail_online_orders SET quote_json=?,subtotal=?,discount_amount=?,tax_amount=?,total=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',[JSON.stringify(quote),quote.subtotal,quote.discount,quote.tax,quote.total,order.id]);
      for(const price of quote.pricing)await tx.run('UPDATE retail_online_order_lines SET unit_price=? WHERE retail_online_order_id=? AND variant_id=?',[price.unit_price,order.id,price.variant_id]);
      await tx.run('INSERT INTO retail_online_events(order_id,event) VALUES (?,?)',[order.id,'PRICE_ACCEPTED']);
    }
    return {previous_total:Number(order.total),total:quote.total,quote_token:token,accepted:input.accept===true};
  });
}
