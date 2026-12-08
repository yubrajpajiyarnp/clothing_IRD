import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import { ensureRetailSalesSchema } from '../../lib/retail-sales.js';
import { ensureRetailCommerceSchema } from '../../lib/retail-commerce-schema.js';
import { ensureRetailOnlineOrderSchema, updateOnlineOrderStatus, cancelOnlineOrder } from '../../lib/retail-online-orders.js';
import { publicOrder, publicOrderList, trackPublicOrder } from '../../lib/retail-public-orders.js';
import { buildTracking, cleanDeliveryInput, deliveryHistory, isoTime, lastOrderEventId, notifyCustomerOfOrderEvents, paymentState, updateOrderDelivery } from '../../lib/retail-order-tracking.js';

const file = path.join(os.tmpdir(), `order-tracking-${process.pid}-${Date.now()}.db`);
const db = new PosDatabase(file);
test.after(async () => {
  await db.close();
  for (const suffix of ['', '-wal', '-shm']) fs.rmSync(file + suffix, { force: true });
});

let seq = 0;
async function order({ status = 'CONFIRMED', type = 'DELIVERY', owner = 'guest-hash', customerId = null, phone = '9800000001', payment = 'cash', email = null } = {}) {
  seq += 1;
  const r = await db.run(`INSERT INTO retail_online_orders (order_number, source, customer_id, customer_name, customer_phone, customer_email, fulfillment_type, shipping_address, status, payment_status, payment_method, subtotal, total, owner_hash, confirmed_at)
    VALUES (?, 'WEBSITE', ?, 'Asha', ?, ?, ?, 'Birendranagar ward 6', ?, 'UNPAID', ?, 500, 500, ?, CURRENT_TIMESTAMP)`,
  [`WEB-T${seq}`, customerId, phone, email, type, status, payment, owner]);
  const id = Number(r.lastInsertRowid);
  await db.run(`INSERT INTO retail_online_order_lines (retail_online_order_id, variant_id, quantity, unit_price, product_name_snapshot, variant_name_snapshot) VALUES (?, 999999, 2, 250, 'Silk scarf', 'Red / M')`, [id]);
  await db.run(`INSERT INTO retail_online_events (order_id, event) VALUES (?, 'PLACED')`, [id]);
  return id;
}
const counts = async () => ({
  movements: Number((await db.get('SELECT COUNT(*) AS n FROM inventory_movements').catch(() => ({ n: 0 }))).n),
  journals: Number((await db.get('SELECT COUNT(*) AS n FROM journal_entries').catch(() => ({ n: 0 }))).n),
  sales: Number((await db.get('SELECT COUNT(*) AS n FROM retail_sales').catch(() => ({ n: 0 }))).n),
});

test('setup', async () => {
  await ensureRetailCommerceSchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailOnlineOrderSchema(db);
});

test('timeline: shows reached stages, never invents times or skipped stages', () => {
  const base = { fulfillment_type: 'DELIVERY', created_at: '2026-12-01 04:00:00', confirmed_at: '2026-12-01 04:00:05', payment_method: 'cash', payment_status: 'UNPAID' };
  const shipped = buildTracking({ ...base, status: 'SHIPPED' }, [{ event: 'PLACED', created_at: '2026-12-01 04:00:00' }, { event: 'SHIPPED', created_at: '2026-12-02 06:00:00' }]);
  assert.deepEqual(shipped.milestones.map((m) => [m.key, m.state]), [
    ['PLACED', 'done'], ['CONFIRMED', 'done'], ['PROCESSING', 'done'], ['PACKED', 'done'], ['SHIPPED', 'current'], ['OUT_FOR_DELIVERY', 'upcoming'], ['DELIVERED', 'upcoming'],
  ]);
  assert.equal(shipped.milestones.find((m) => m.key === 'PROCESSING').at, null, 'no recorded time for processing, so none is shown');
  assert.equal(shipped.milestones.find((m) => m.key === 'SHIPPED').at, '2026-12-02T06:00:00.000Z');
  assert.equal(shipped.delivery_status, 'Shipped');
  assert.equal(shipped.group, 'shipped');

  const out = buildTracking({ ...base, status: 'SHIPPED' }, [{ event: 'SHIPPED', created_at: '2026-12-02 06:00:00' }, { event: 'OUT_FOR_DELIVERY', created_at: '2026-12-03 03:00:00' }]);
  assert.equal(out.delivery_status, 'Out for delivery');
  assert.equal(out.milestones.find((m) => m.state === 'current').key, 'OUT_FOR_DELIVERY');

  // Fulfilled straight from CONFIRMED: optional stages that never happened are left out.
  const jumped = buildTracking({ ...base, status: 'DELIVERED', fulfilled_at: '2026-12-02 05:00:00' }, []);
  assert.deepEqual(jumped.milestones.map((m) => m.key), ['PLACED', 'CONFIRMED', 'DELIVERED']);
  assert.ok(jumped.milestones.every((m) => m.state === 'done'));

  const cancelled = buildTracking({ ...base, status: 'CANCELLED', cancelled_at: '2026-12-02 01:00:00' }, []);
  assert.equal(cancelled.exception.kind, 'cancelled');
  assert.ok(cancelled.milestones.every((m) => m.state === 'done'));
  assert.ok(!cancelled.milestones.some((m) => m.key === 'DELIVERED'));

  const delayed = buildTracking({ ...base, status: 'PROCESSING' }, [{ event: 'DELIVERY_DELAYED', detail: 'Road closed', created_at: '2026-12-02 01:00:00' }]);
  assert.equal(delayed.exception.kind, 'delayed');
  assert.equal(delayed.exception.note, 'Road closed');
  const resolved = buildTracking({ ...base, status: 'READY' }, [{ event: 'DELIVERY_DELAYED', detail: 'x', created_at: '2026-12-02 01:00:00' }, { event: 'READY', created_at: '2026-12-02 02:00:00' }]);
  assert.equal(resolved.exception, null);

  const pickup = buildTracking({ ...base, fulfillment_type: 'PICKUP', status: 'READY' }, []);
  assert.equal(pickup.delivery_status, 'Ready for pickup');
  assert.ok(!pickup.milestones.some((m) => m.key === 'SHIPPED'));
});

test('payment status is independent of delivery status', () => {
  assert.equal(paymentState({ payment_status: 'UNPAID', payment_method: 'online', status: 'SHIPPED' }, 'VERIFIED').label, 'Payment verified');
  assert.equal(paymentState({ payment_status: 'UNPAID', payment_method: 'online', status: 'CONFIRMED' }, 'AWAITING_VERIFICATION').key, 'verifying');
  assert.equal(paymentState({ payment_status: 'UNPAID', payment_method: 'online', status: 'CONFIRMED' }, 'EXPIRED').key, 'awaiting');
  assert.equal(paymentState({ payment_status: 'PAID', status: 'DELIVERED' }).key, 'paid');
  const verifiedNotShipped = buildTracking({ status: 'CONFIRMED', fulfillment_type: 'DELIVERY', payment_method: 'online', payment_status: 'UNPAID' }, [], [], 'VERIFIED');
  assert.equal(verifiedNotShipped.delivery_status, 'Order confirmed');
  assert.equal(verifiedNotShipped.payment.key, 'verified');
});

test('isoTime reads both drivers the same way', () => {
  assert.equal(isoTime('2026-12-01 04:00:00'), '2026-12-01T04:00:00.000Z');
  assert.equal(isoTime(new Date('2026-12-01T04:00:00Z')), '2026-12-01T04:00:00.000Z');
  assert.equal(isoTime(''), null);
});

test('profiles: a customer sees own and staff-linked orders only; changing the id never leaks', async () => {
  await db.run(`INSERT INTO customers (id, name, phone) VALUES (9101, 'Asha', '9800000001') ON CONFLICT DO NOTHING`);
  await db.run(`INSERT INTO customers (id, name, phone) VALUES (9102, 'Bina', '9800000002') ON CONFLICT DO NOTHING`);
  const asha = { customerId: 9101, ownerHash: 'acct-asha' };
  const bina = { customerId: 9102, ownerHash: 'acct-bina' };
  const own = await order({ owner: 'acct-asha', customerId: 9101 });
  const staffLinked = await order({ owner: null, customerId: 9101 });
  const other = await order({ owner: 'acct-bina', customerId: 9102 });
  const stranger = await order({ owner: 'someone-else', customerId: null, phone: '9800000001' });

  const list = await publicOrderList(db, asha);
  const ids = list.map((o) => o.id);
  assert.ok(ids.includes(own) && ids.includes(staffLinked));
  assert.ok(!ids.includes(other), 'never another customer');
  assert.ok(!ids.includes(stranger), 'never linked by phone alone');
  assert.ok('image' in list[0].lines[0], 'line carries its product image (null when the product is gone)');
  assert.equal(list[0].lines[0].variant_name, 'Red / M');
  assert.ok(!('customer_phone' in list[0]) && !('owner_hash' in list[0]));

  const view = await publicOrder(db, own, asha, { account: true });
  assert.equal(view.tracking_id, view.order_number);
  assert.equal(view.can_cancel, true);
  const linked = await publicOrder(db, staffLinked, asha, { account: true });
  assert.equal(linked.can_cancel, false, 'staff-linked orders are view-only');
  await assert.rejects(() => publicOrder(db, other, asha, { account: true }), { status: 404 });
  await assert.rejects(() => publicOrder(db, own, bina, { account: true }), { status: 404 });
  // Without account mode (cancel, reprice, payment) only the checkout owner passes.
  await assert.rejects(() => publicOrder(db, staffLinked, asha), { status: 404 });
  // A guest browser sees only its own cookie's orders.
  const guestList = await publicOrderList(db, { customerId: null, ownerHash: 'someone-else' });
  assert.deepEqual(guestList.map((o) => o.id), [stranger]);
});

test('staff delivery update: details, milestones and history, with no stock, sale or journal effect', async () => {
  const id = await order({ status: 'CONFIRMED', owner: 'guest-x', phone: '9811111111' });
  const before = await counts();
  await assert.rejects(() => updateOrderDelivery(db, id, { milestone: 'OUT_FOR_DELIVERY' }, { actorId: 1 }), { status: 409 });
  await updateOnlineOrderStatus(db, id, 'PROCESSING', { actorId: 1 });
  await updateOnlineOrderStatus(db, id, 'READY', { actorId: 1 });
  await updateOnlineOrderStatus(db, id, 'SHIPPED', { actorId: 1 });
  await assert.rejects(() => updateOrderDelivery(db, id, { tracking_url: 'javascript:alert(1)' }, { actorId: 1 }), { status: 400 });
  await assert.rejects(() => updateOrderDelivery(db, id, { estimated_delivery_date: '12/05/2026' }, { actorId: 1 }), { status: 400 });
  const saved = await updateOrderDelivery(db, id, {
    delivery_partner: 'Surkhet Express', tracking_number: 'SE-4471', tracking_url: 'https://courier.example/track/SE-4471',
    estimated_delivery_date: '2026-12-09', delivery_remarks: 'Call before arrival', milestone: 'OUT_FOR_DELIVERY', customer_note: 'Rider is on the way',
  }, { actorId: 1 });
  assert.deepEqual(saved.recorded.map((e) => e.event), ['OUT_FOR_DELIVERY', 'DELIVERY_DETAILS_UPDATED', 'CUSTOMER_UPDATE']);
  // Replaying the same update records nothing new except the note.
  const replay = await updateOrderDelivery(db, id, { delivery_partner: 'Surkhet Express', milestone: 'OUT_FOR_DELIVERY' }, { actorId: 1 });
  assert.deepEqual(replay.recorded, []);
  assert.deepEqual(await counts(), before, 'no stock movement, sale or journal');

  const tracked = await trackPublicOrder(db, { order_number: `WEB-T${seq}`, phone: '9811111111' });
  assert.equal(tracked.tracking.delivery_status, 'Out for delivery');
  assert.equal(tracked.tracking.delivery.partner, 'Surkhet Express');
  assert.equal(tracked.tracking.delivery.tracking_number, 'SE-4471');
  assert.equal(tracked.tracking.delivery.estimated_delivery_date, '2026-12-09');
  assert.equal(tracked.tracking.updates[0].text, 'Rider is on the way');
  assert.ok(tracked.tracking.milestones.find((m) => m.key === 'SHIPPED').at, 'shipped time recorded on SQLite too');
  assert.ok(!(tracked.events || []).some((e) => 'detail' in e), 'staff event details stay private');

  const history = await deliveryHistory(db, id);
  assert.ok(history.some((h) => h.event === 'SHIPPED'));
  assert.ok(history.some((h) => h.event === 'DELIVERY_DETAILS_UPDATED' && /tracking_number/.test(h.detail)));
});

test('customer notifications are sent at most once per event', async () => {
  const id = await order({ status: 'CONFIRMED', owner: 'guest-n', email: null });
  const afterId = await lastOrderEventId(db, id);
  await updateOnlineOrderStatus(db, id, 'PROCESSING', { actorId: 1 });
  await updateOnlineOrderStatus(db, id, 'READY', { actorId: 1 });
  const first = await notifyCustomerOfOrderEvents(db, id, { afterId });
  assert.equal(first.events, 1, 'only READY is customer-facing');
  assert.equal(first.status, 'NO_CHANNEL', 'no email on the order: nothing sent, timeline still shows it');
  const again = await notifyCustomerOfOrderEvents(db, id, { afterId });
  assert.equal(again.events, 0);
  // Older history is never re-sent.
  const later = await lastOrderEventId(db, id);
  assert.equal((await notifyCustomerOfOrderEvents(db, id, { afterId: later })).events, 0);
});

test('unpaid orders are not cancelled by tracking; cancelled orders stay visible', async () => {
  const id = await order({ status: 'CONFIRMED', owner: 'guest-u', payment: 'online' });
  const view = await publicOrder(db, id, { ownerHash: 'guest-u' });
  assert.equal(view.status, 'CONFIRMED');
  assert.equal(view.tracking.payment.key, 'awaiting');
  await cancelOnlineOrder(db, id, { reason: 'test' });
  const after = await publicOrder(db, id, { ownerHash: 'guest-u' });
  assert.equal(after.tracking.group, 'cancelled');
  assert.equal(after.tracking.exception.kind, 'cancelled');
});

test('delivery input is validated and bounded', () => {
  assert.throws(() => cleanDeliveryInput({ milestone: 'DELIVERED' }), { status: 400 });
  assert.throws(() => cleanDeliveryInput({ delivery_partner: 'x'.repeat(81) }), { status: 400 });
  assert.deepEqual(cleanDeliveryInput({ tracking_url: '' }).fields, { tracking_url: null });
});
