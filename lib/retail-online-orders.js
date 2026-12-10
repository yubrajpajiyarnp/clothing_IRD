/** Online orders orchestrate canonical quote, reservations and sale posting in one transaction. */
import { assertPickupReady, cancelConsolidation } from '@/lib/clubbing-pickup.js';
import { ensureSqliteTable } from '@/lib/db/ensure-sqlite-table.js';
import { ensureOnlinePaymentSchema, paymentInFlight, verifiedPayment } from '@/lib/retail-online-qr-payments.js';
import { captureDocument } from '@/lib/sync/outbox.js';
import { ensureColumn } from '@/lib/db/schema-helpers.js';
import { getDefaultLocation } from '@/lib/retail-inventory.js';
import { ensureRetailReservationSchema, createReservation, releaseReservations, consumeReservations, listReservationsForSource } from '@/lib/retail-reservations.js';
import { transactionScope } from '@/lib/db/transaction-scope.js';
import { lockRetailStock } from '@/lib/retail-stock-lock.js';
import { holdSale, checkoutSale, getRetailSale, quoteRetailSale } from '@/lib/retail-sales.js';
import { ensureDocumentNumberSchema, nextDocumentNumber } from '@/lib/document-numbers.js';
import { quoteFingerprint } from '@/lib/retail-public-price.js';
import { notifyOnlineOrder } from './transaction-notifications.js';
import { ensureOrderTrackingSchema } from './retail-order-tracking.js';

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400) => Object.assign(new Error(message), { status });

export const ORDER_SOURCES = ['WEBSITE', 'MANUAL_ONLINE'];
export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'READY', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
export const PAYMENT_STATUSES = ['UNPAID', 'PENDING', 'PARTIAL', 'PAID', 'REFUNDED'];
const TERMINAL_STATUSES = new Set(['DELIVERED', 'CANCELLED']);

export async function ensureRetailOnlineOrderSchema(db) {
  await ensureRetailReservationSchema(db);
  await ensureDocumentNumberSchema(db);
  await ensureOnlinePaymentSchema(db);
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS retail_online_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE,
    source TEXT NOT NULL DEFAULT 'MANUAL_ONLINE',
    customer_id INTEGER,
    customer_name TEXT,
    customer_phone TEXT,
    customer_email TEXT,
    fulfillment_type TEXT NOT NULL DEFAULT 'PICKUP',
    shipping_address TEXT,
    delivery_phone TEXT,
    delivery_notes TEXT,
    delivery_charge NUMERIC(14,2) NOT NULL DEFAULT 0,
    location_id INTEGER,
    status TEXT NOT NULL DEFAULT 'PENDING',
    payment_status TEXT NOT NULL DEFAULT 'UNPAID',
    payment_method TEXT,
    payment_reference TEXT,
    subtotal NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    total NUMERIC(14,2) NOT NULL DEFAULT 0,
    notes TEXT,
    retail_sale_id INTEGER,
    idempotency_key TEXT UNIQUE,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    fulfilled_at TIMESTAMP
  )`);
  await ensureSqliteTable(db, `CREATE TABLE IF NOT EXISTS retail_online_order_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_online_order_id INTEGER NOT NULL,
    variant_id INTEGER NOT NULL,
    quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(14,2) NOT NULL,
    product_name_snapshot TEXT,
    variant_name_snapshot TEXT
  )`);
  // Never expose cost/COGS through a public catalog/order endpoint — see
  // spec §38. No cost column exists on this table by design.
  await ensureColumn(db, 'retail_online_orders', 'cancel_reason', 'TEXT');
  for(const name of ['owner_hash','request_hash','quote_json','coupon_code'])await ensureColumn(db,'retail_online_orders',name,'TEXT');
  await ensureColumn(db,'retail_online_orders','reservation_expires_at','TIMESTAMP');
  // Clubbing (migrations 018/019 on PostgreSQL): per-line supplying place and the pickup branch.
  if(db.driver!=='postgres'){await ensureColumn(db,'retail_online_order_lines','location_id','INTEGER');await ensureColumn(db,'retail_online_orders','pickup_location_id','INTEGER');}
  await ensureOrderTrackingSchema(db);
}

async function loadOrder(db, id) {
  const order = await db.get(
    `SELECT o.*, rs.sale_number AS retail_sale_number FROM retail_online_orders o LEFT JOIN retail_sales rs ON rs.id = o.retail_sale_id WHERE o.id = ?`,
    [id]
  );
  if (!order) throw bad('Online order not found.', 404);
  const lines = await db.all(
    `SELECT ol.*, v.variant_name,v.tracking_mode FROM retail_online_order_lines ol LEFT JOIN product_variants v ON v.id = ol.variant_id WHERE ol.retail_online_order_id = ? ORDER BY ol.id`,
    [id]
  );
  const reservations = await listReservationsForSource(db, 'retail_online_order', id);
  // Both drivers record order events (retail_online_events), so both show the history.
  const events=await db.all('SELECT e.id,e.event,e.detail,e.created_at,e.actor_id,u.full_name AS actor_name FROM retail_online_events e LEFT JOIN users u ON u.id=e.actor_id WHERE e.order_id=? ORDER BY e.id DESC LIMIT 100',[id]);
  return { ...order, lines, reservations,events };
}

export async function getOnlineOrder(db, id) {
  await ensureRetailOnlineOrderSchema(db);
  return loadOrder(db, id);
}

export async function listOnlineOrders(db, { status = null, source = null, query='', page=1, limit = 50 } = {}) {
  await ensureRetailOnlineOrderSchema(db);
  const clauses = [];
  const params = [];
  if (status) { clauses.push('status = ?'); params.push(status); }
  if (source) { clauses.push('source = ?'); params.push(source); }
  if(query){clauses.push("(lower(order_number) LIKE ? ESCAPE '\\' OR lower(COALESCE(customer_name,'')) LIKE ? ESCAPE '\\' OR customer_phone LIKE ? ESCAPE '\\')");const q='%'+String(query).trim().slice(0,100).toLowerCase().replace(/[\\%_]/g,'\\$&')+'%';params.push(q,q,q);}
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const size=Math.min(100,Math.max(1,Math.trunc(Number(limit))||50));params.push(size,(Math.min(10000,Math.max(1,Math.trunc(Number(page))||1))-1)*size);
  return db.all(`SELECT * FROM retail_online_orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, params);
}

/** Creates a PENDING order. No stock effect — same as a HELD POS cart. */
export async function createOnlineOrder(db, data) {
  const lines = data.lines || [];
  if (!lines.length) throw bad('Add at least one item.');
  await ensureRetailOnlineOrderSchema(db);

  return db.transaction(async (tx) => {
    if (data.idempotencyKey) {
      if(tx.driver==='postgres')await tx.get('SELECT pg_advisory_xact_lock(hashtext(?))',[String(data.idempotencyKey)]);
      const existing = await tx.get(`SELECT id FROM retail_online_orders WHERE idempotency_key = ?`, [data.idempotencyKey]);
      if (existing) return loadOrder(tx, existing.id);
    }
    const locationId = data.locationId || (await getDefaultLocation(tx))?.id;
    const source = ORDER_SOURCES.includes(data.source) ? data.source : 'MANUAL_ONLINE';
    const fulfillmentType = data.fulfillmentType === 'DELIVERY' ? 'DELIVERY' : 'PICKUP';
    const orderNumber = await nextDocumentNumber(tx, { type: 'retail_online_order', prefix: 'WEB' });

    const quote=await quoteRetailSale(tx,{lines,customer_id:data.customerId,coupon_code:data.couponCode},{channel:'online',deliveryFee:Math.max(0,Number(data.deliveryCharge)||0)});
    let subtotal = 0;
    const resolvedLines = [];
    for (const l of lines) {
      const variant = await tx.get(
        `SELECT v.*, mi.name AS product_name FROM product_variants v JOIN products mi ON mi.id = v.product_id WHERE v.id = ?`,
        [Number(l.variantId ?? l.variant_id)]
      );
      if (!variant) throw bad(`Variant ${l.variantId ?? l.variant_id} not found.`);
      const quantity = Number(l.quantity);
      if (!(quantity > 0)) throw bad('Every line needs a positive quantity.');
      const unitPrice = quote.pricing.find(p=>p.variant_id===Number(variant.id)).unit_price; // catalog price only — never trust a client-sent price for a public/online order
      resolvedLines.push({ variantId: variant.id, quantity, unitPrice, productName: variant.product_name, variantName: variant.variant_name });
      subtotal = round2(subtotal + unitPrice * quantity);
    }
    const deliveryCharge = Math.max(0, Number(data.deliveryCharge) || 0);
    subtotal=quote.subtotal;
    const total=quote.total;

    const result = await tx.run(
      `INSERT INTO retail_online_orders
         (order_number, source, customer_id, customer_name, customer_phone, customer_email, fulfillment_type,
          shipping_address, delivery_phone, delivery_notes, delivery_charge, location_id, status, payment_status,
          payment_method, subtotal, total, notes, idempotency_key, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 'UNPAID', ?, ?, ?, ?, ?, ?)`,
      [orderNumber, source, data.customerId ?? null, data.customerName || null, data.customerPhone || null, data.customerEmail || null,
        fulfillmentType, data.shippingAddress || null, data.deliveryPhone || null, data.deliveryNotes || null, deliveryCharge,
        locationId, data.paymentMethod || null, subtotal, total, data.notes || null, data.idempotencyKey || null, data.createdBy ?? null]
    );
    const orderId = result.lastInsertRowid;
    // Neutral: an order placed is not money received.
    await notifyOnlineOrder(tx, { orderId, orderNumber, total, method: data.paymentMethod || null });
    if(data.paymentMethod==='online')await tx.run("UPDATE retail_online_orders SET payment_status='PENDING' WHERE id=?",[orderId]);
    await tx.run('UPDATE retail_online_orders SET discount_amount=?,tax_amount=?,quote_json=?,coupon_code=?,owner_hash=?,request_hash=?,reservation_expires_at=? WHERE id=?',[quote.discount,quote.tax,JSON.stringify(quote),data.couponCode||null,data.ownerHash||null,data.requestHash||null,data.expiresAt||new Date(Date.now()+120*60000).toISOString(),orderId]);
    for (const l of resolvedLines) {
      await tx.run(
        `INSERT INTO retail_online_order_lines (retail_online_order_id, variant_id, quantity, unit_price, product_name_snapshot, variant_name_snapshot)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, l.variantId, l.quantity, l.unitPrice, l.productName, l.variantName]
      );
    }
    {
      await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)',[orderId,'PLACED',data.createdBy??null]);
      if(data.paymentMethod==='online')await tx.run('INSERT INTO retail_online_events(order_id,event) VALUES (?,?)',[orderId,'PAYMENT_PENDING']);
    }
    await captureDocument(tx, 'online_order.created', 'online_order', orderId);
    return loadOrder(tx, orderId);
  });
}

/** Replace a lapsed hold while the caller holds the order lock. */
export async function renewOrderReservation(tx, order, { actorId = null } = {}) {
  if (!order.reservation_expires_at || new Date(order.reservation_expires_at) > new Date()) return order;
  const settings = await tx.get('SELECT reservation_minutes FROM retail_online_settings WHERE id = 1');
  const minutes = Math.min(1440, Math.max(15, Number(settings?.reservation_minutes) || 120));
  const expiresAt = new Date(Date.now() + minutes * 60000).toISOString();
  const lines = await tx.all('SELECT variant_id, quantity, location_id FROM retail_online_order_lines WHERE retail_online_order_id = ? ORDER BY variant_id', [order.id]);
  // Each line is held at its supplying branch (Clubbing); lines without one use the order's place.
  for (const place of new Set(lines.map(line => Number(line.location_id ?? order.location_id)))) await lockRetailStock(tx, lines.filter(line => Number(line.location_id ?? order.location_id) === place).map(line => line.variant_id), place);
  await releaseReservations(tx, { sourceType: 'retail_online_order', sourceId: order.id });
  for (const line of lines) {
    await createReservation(tx, {
      variantId: line.variant_id, locationId: line.location_id ?? order.location_id, quantity: line.quantity,
      sourceType: 'retail_online_order', sourceId: order.id, expiresAt, createdBy: actorId,
    });
  }
  await tx.run('UPDATE retail_online_orders SET reservation_expires_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [expiresAt, order.id]);
  return { ...order, reservation_expires_at: expiresAt };
}

/** PENDING -> CONFIRMED — reserves every line's stock atomically; rejects the whole order if any line can't be covered. */
export async function confirmOrder(db, id, { confirmedBy = null } = {}) {
  await ensureRetailOnlineOrderSchema(db);
  return db.transaction(async (tx) => {
    const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
    const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${lock}`, [id]);
    if (!order) throw bad('Online order not found.', 404);
    if (order.status === 'CONFIRMED') return loadOrder(tx, id); // idempotent replay
    if (order.status !== 'PENDING') throw bad(`Cannot confirm an order in status ${order.status}.`, 409);

    if (await renewOrderReservation(tx, order, { actorId: confirmedBy }) === order) {
      const lines = await tx.all(`SELECT * FROM retail_online_order_lines WHERE retail_online_order_id = ? ORDER BY variant_id`, [id]);
      for (const place of new Set(lines.map(l=>Number(l.location_id??order.location_id)))) await lockRetailStock(tx,lines.filter(l=>Number(l.location_id??order.location_id)===place).map(l=>l.variant_id),place);
      for (const line of lines) {
        await createReservation(tx, {
          variantId: line.variant_id, locationId: line.location_id ?? order.location_id, quantity: line.quantity,
          sourceType: 'retail_online_order', sourceId: id, createdBy: confirmedBy, expiresAt:order.reservation_expires_at,
        });
      }
    }
    await tx.run(`UPDATE retail_online_orders SET status = 'CONFIRMED', confirmed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [id]);
    await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)',[id,'CONFIRMED',confirmedBy]);
    return loadOrder(tx, id);
  });
}

/** Any non-terminal status -> CANCELLED. Releases whatever reservation exists (no-op if none). */
export async function cancelOnlineOrder(db, id, { reason = null, cancelledBy = null } = {}) {
  await ensureRetailOnlineOrderSchema(db);
  return db.transaction(async (tx) => {
    const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${tx.driver==='postgres'?' FOR UPDATE':''}`, [id]);
    if (!order) throw bad('Online order not found.', 404);
    if (order.status === 'CANCELLED') return loadOrder(tx, id);
    if(order.retail_sale_id)throw bad('This order was fulfilled. Use its canonical return workflow.',409);
    if (TERMINAL_STATUSES.has(order.status)) throw bad(`Cannot cancel a ${order.status} order.`, 409);
    await releaseReservations(tx, { sourceType: 'retail_online_order', sourceId: id });
    await cancelConsolidation(tx, id);
    await tx.run(`UPDATE retail_online_orders SET status = 'CANCELLED', cancel_reason = ?, cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [reason, id]);
    await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)',[id,'CANCELLED',cancelledBy,reason]);
    if(order.payment_method==='online')await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)',[id,'PAYMENT_REVIEW_REQUIRED',cancelledBy,'Check for a bank transfer before closing the cancellation. No automated refund was issued.']);
    return loadOrder(tx, id);
  });
}

/** State transitions do not recognize revenue. */
export async function updateOnlineOrderStatus(db,id,status,{actorId=null}={}) {
  await ensureRetailOnlineOrderSchema(db);
  return db.transaction(async tx=>{
    const order=await tx.get(`SELECT * FROM retail_online_orders WHERE id=?${tx.driver==='postgres'?' FOR UPDATE':''}`,[id]);
    if(!order)throw bad('Online order not found.',404);
    if(order.status===status)return loadOrder(tx,id);
    const allowed={CONFIRMED:['PROCESSING'],PROCESSING:['READY'],READY:order.fulfillment_type==='DELIVERY'?['SHIPPED']:[]};
    if(!allowed[order.status]?.includes(status)||order.retail_sale_id)throw bad('Invalid order transition. Completion requires payment collection and fulfillment.',409);
    await renewOrderReservation(tx, order, { actorId });
    await tx.run('UPDATE retail_online_orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',[status,id]);
    await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)',[id,status,actorId]);
    return loadOrder(tx,id);
  });
}

/**
 * Set the final delivery fee before fulfilment (checkout showed a range), so the
 * customer can be asked for the exact total. Reprices through the canonical
 * quote; no stock, payment or journal effect. Refused once the customer has
 * submitted or staff verified a payment for the current total.
 */
export async function setOnlineOrderDeliveryFee(db,id,{fee,actorId=null}={}) {
  await ensureRetailOnlineOrderSchema(db);
  const value=Number(fee);
  if(fee===''||fee==null||!Number.isFinite(value)||value<0||value>999999)throw bad('Enter a valid delivery charge.');
  return db.transaction(async raw=>{
    const tx=transactionScope(raw);
    const order=await tx.get(`SELECT * FROM retail_online_orders WHERE id=?${tx.driver==='postgres'?' FOR UPDATE':''}`,[id]);
    if(!order)throw bad('Online order not found.',404);
    if(order.fulfillment_type!=='DELIVERY')throw bad('This order is for collection in store.',409);
    if(order.retail_sale_id||['CANCELLED','DELIVERED'].includes(order.status))throw bad('This order can no longer change.',409);
    if(round2(value)===round2(order.delivery_charge)&&Number(order.delivery_charge)>0)return loadOrder(tx,id);
    if(await paymentInFlight(tx,id))throw bad('The customer already sent a payment for the current total. Resolve that payment first.',409);
    const lines=await tx.all('SELECT variant_id,quantity FROM retail_online_order_lines WHERE retail_online_order_id=? ORDER BY variant_id',[id]);
    const priced=await quoteRetailSale(tx,{lines,customer_id:order.customer_id,coupon_code:order.coupon_code},{channel:'online',deliveryFee:value});
    await tx.run('UPDATE retail_online_orders SET delivery_charge=?,total=?,discount_amount=?,tax_amount=?,subtotal=?,quote_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',
      [value,priced.total,priced.discount,priced.tax,priced.subtotal,JSON.stringify(priced),id]);
    await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)',[id,'DELIVERY_FEE_SET',actorId,String(value)]);
    return loadOrder(tx,id);
  });
}

export async function fulfillOrder(db,id,{cashierId=null,paymentMethod=null,paymentReference=null,paymentVerified=false,serials={},deliveryCharge=undefined}={}) {
  await ensureRetailOnlineOrderSchema(db);
  return db.transaction(async raw=>{
    const tx=transactionScope(raw);
    const locked=await tx.get(`SELECT * FROM retail_online_orders WHERE id=?${tx.driver==='postgres'?' FOR UPDATE':''}`,[id]);
    if(!locked)throw bad('Online order not found.',404);
    if(locked.retail_sale_id)return getRetailSale(tx,locked.retail_sale_id);
    let order=await loadOrder(tx,id);
    if(!['CONFIRMED','PROCESSING','READY','SHIPPED'].includes(order.status))throw bad('Confirm the order before fulfillment.',409);
    // A QR payment verified by staff is the payment: same method, same bank reference.
    const prepaid=await verifiedPayment(tx,id);
    const awaiting=await tx.get(`SELECT id FROM retail_online_payment_requests WHERE order_id=? AND status='AWAITING_VERIFICATION'`,[id]);
    if(awaiting)throw bad('The customer submitted a QR payment. Verify or reject it before fulfilling.',409);
    if(prepaid){
      if(paymentMethod&&paymentMethod!=='online')throw bad('This order was already paid by QR. Do not collect payment again.',409);
      paymentMethod='online';paymentReference=prepaid.verified_reference;paymentVerified=true;
    }
    const method=paymentMethod||order.payment_method||'cash';
    if(!['cash','online'].includes(method))throw bad('Choose collected cash or a verified manual bank payment.');
    if(order.owner_hash&&!paymentVerified)throw bad('Confirm payment collection before fulfillment.');
    if(method==='online'&&!String(paymentReference||'').trim())throw bad('Verified bank payment reference is required.');
    // Staff may set the real delivery fee when checkout only showed a location range.
    if(order.fulfillment_type==='DELIVERY'&&deliveryCharge!==undefined&&deliveryCharge!==null&&deliveryCharge!==''){
      const fee=Number(deliveryCharge);
      if(!Number.isFinite(fee)||fee<0||fee>999999)throw bad('Enter a valid delivery charge.');
      if(prepaid&&round2(fee)!==round2(order.delivery_charge))throw bad('The customer already paid the verified total. The delivery fee cannot change now.',409);
      const linesForQuote=order.lines.map(l=>({variant_id:l.variant_id,quantity:l.quantity}));
      const priced=await quoteRetailSale(tx,{lines:linesForQuote,customer_id:order.customer_id,coupon_code:order.coupon_code},{channel:'online',deliveryFee:fee});
      await tx.run('UPDATE retail_online_orders SET delivery_charge=?,total=?,discount_amount=?,tax_amount=?,subtotal=?,quote_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',
        [fee,priced.total,priced.discount,priced.tax,priced.subtotal,JSON.stringify(priced),id]);
      await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)',[id,'DELIVERY_FEE_SET',cashierId,String(fee)]);
      order=await loadOrder(tx,id);
    }
    await renewOrderReservation(tx, order, { actorId: cashierId });
    // Store pickup: every item must be at the pickup branch before it is sold there.
    await assertPickupReady(tx, locked);
    await lockRetailStock(tx,order.lines.map(l=>l.variant_id),order.location_id);
    const lines=order.lines.map(l=>({variant_id:l.variant_id,quantity:l.quantity,serial_numbers:serials[l.variant_id]||[]}));
    const quote=await quoteRetailSale(tx,{lines,customer_id:order.customer_id,coupon_code:order.coupon_code},{channel:'online',deliveryFee:Number(order.delivery_charge)});
    if(round2(quote.total)!==round2(order.total)||(order.owner_hash&&quoteFingerprint(quote)!==quoteFingerprint(JSON.parse(order.quote_json))))throw bad('The order price changed. Customer approval of a new quote is required.',409);
    // Consumed inside the outer transaction: any failure restores the reservation.
    await consumeReservations(tx,{sourceType:'retail_online_order',sourceId:id});
    // An order supplied by a branch (Clubbing) takes that branch's open register, as branch billing does.
    // Main-store orders keep the existing register rule (drawerId null).
    const supplier=await tx.get('SELECT bl.id,bl.name,bl.is_default FROM inventory_locations il JOIN business_locations bl ON bl.id=il.business_location_id WHERE il.id=?',[order.location_id]).catch(()=>null);
    let drawerId=null;
    if(supplier&&Number(supplier.is_default)!==1){
      const open=await tx.get("SELECT s.drawer_id FROM drawer_sessions s JOIN cash_drawers d ON d.id=s.drawer_id WHERE s.status='open' AND d.business_location_id=? ORDER BY s.id DESC LIMIT 1",[supplier.id]);
      if(!open)throw bad(`Open a register at ${supplier.name} before completing this order.`,409);
      drawerId=Number(open.drawer_id);
    }
    const held=await holdSale(tx,{locationId:order.location_id,customerId:order.customer_id,cashierId,channel:'online',lines,notes:'Online order '+order.order_number});
    const sale=await checkoutSale(tx,held.id,{channel:'online',deliveryFee:Number(order.delivery_charge),expectedTotal:Number(order.total),couponCode:order.coupon_code,
      lines,payments:[{method,amount:quote.total,reference:paymentReference||undefined,cash_tendered:method==='cash'?quote.total:undefined}],customerId:order.customer_id,cashierId,idempotencyKey:'online-order-'+id,drawerId,
      // Verification already announced this money; fulfilment must not credit it again.
      notify:!prepaid,
      // A verified QR payment is booked to the bank account of the integration that received it.
      onlineBankAccountId:prepaid?.bank_account_id||null});
    await tx.run("UPDATE retail_online_orders SET retail_sale_id=?,status='DELIVERED',payment_status='PAID',payment_method=?,payment_reference=?,fulfilled_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?",[sale.id,method,paymentReference,id]);
    {
      await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)',[id,'PAYMENT_CONFIRMED',cashierId]);
      await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)',[id,'FULFILLED',cashierId,'Payment collected/verified; canonical sale '+sale.sale_number]);
    }
    return sale;
  });
}
