/**
 * Store pickup (Click & Collect) for Clubbing.
 *
 * Approved policy (owner, 2026-12-09): the pickup branch is the consolidation
 * point. Each item stays reserved at its supplying branch; one DRAFT transfer
 * per supplying branch (existing Transfers module) brings the items to the
 * pickup branch's sales floor; the pickup branch completes the one canonical
 * sale at collection (cash/QR on its own register). Supplying branches move
 * stock at cost and record no revenue.
 *
 * Stock is deducted exactly once:
 * - Dispatch: the units leave the source (TRANSFER_OUT) and are in transit,
 *   which is not sellable. The order's reservation at the source shrinks by the
 *   same amount, so the source's other stock is not under-reported.
 * - Receipt: the units arrive at the pickup branch and are reserved there for
 *   the order at once, so nobody else can sell them.
 * - Collection: the sale issues them from the pickup branch and consumes the
 *   reservations. No other step posts stock or money.
 *
 * Consolidating orders hold their reservations without expiry (staff cancel an
 * uncollected order; nothing is cancelled automatically).
 */
import { randomInt } from 'node:crypto';
import { transactionScope } from '@/lib/db/transaction-scope.js';
import { clubbingSettings, ensureClubbingSchema, pickupOptions } from '@/lib/clubbing.js';

const bad = (message, status = 400, code) => Object.assign(new Error(message), { status, expose: true, code });
const SOURCE = 'retail_online_order';
export const PICKUP_STATUSES = ['AWAITING_PREPARATION', 'AWAITING_TRANSFER', 'IN_TRANSIT', 'PARTIALLY_RECEIVED', 'READY', 'COLLECTED', 'EXCEPTION', 'CANCELLED'];

const event = (tx, orderId, name, actorId = null, detail = null) =>
  tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [orderId, name, actorId, detail]);

async function orderLines(tx, orderId) {
  return tx.all('SELECT id, variant_id, quantity, location_id, product_name_snapshot, variant_name_snapshot FROM retail_online_order_lines WHERE retail_online_order_id = ? ORDER BY id', [orderId]);
}

async function createTransfers(tx, order, { actorId = null } = {}) {
  const { createTransfer } = await import('@/lib/retail-transfers.js');
  const lines = await orderLines(tx, order.id);
  const bySource = new Map();
  for (const l of lines) {
    const source = Number(l.location_id ?? order.location_id);
    if (source === Number(order.location_id)) continue; // already at the pickup branch: no transfer
    bySource.set(source, [...(bySource.get(source) || []), { variantId: l.variant_id, quantity: Number(l.quantity) }]);
  }
  const made = [];
  for (const [source, transferLines] of bySource) {
    const transfer = await createTransfer(tx, { sourceLocationId: source, destinationLocationId: order.location_id, requestedBy: actorId,
      reason: 'online_pickup', notes: `Online order ${order.order_number}: for customer pickup`, lines: transferLines });
    await tx.run('INSERT INTO online_order_transfers (order_id, transfer_id, source_location_id) VALUES (?, ?, ?)', [order.id, transfer.id, source]);
    made.push(transfer);
  }
  return made;
}

/**
 * After a pickup order is confirmed (its lines reserved at their supplying
 * branches): issue the pickup code and the transfers that bring the items to
 * the pickup branch. Runs inside the order's transaction.
 */
export async function startConsolidation(rawTx, orderId, { actorId = null } = {}) {
  const tx = transactionScope(rawTx);
  const order = await tx.get('SELECT * FROM retail_online_orders WHERE id = ?', [orderId]);
  if (!order?.pickup_location_id) return [];
  const settings = await clubbingSettings(tx);
  if (settings.pickup_verification === 'code' && !order.pickup_code) {
    await tx.run('UPDATE retail_online_orders SET pickup_code = ? WHERE id = ?', [String(randomInt(0, 1000000)).padStart(6, '0'), order.id]);
  }
  const made = await createTransfers(tx, order, { actorId });
  if (made.length) {
    // Hold the items for the whole consolidation: no lapse while they travel.
    await tx.run('UPDATE retail_online_orders SET reservation_expires_at = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [order.id]);
    await tx.run("UPDATE inventory_reservations SET expires_at = NULL WHERE source_type = ? AND source_id = ? AND status = 'ACTIVE'", [SOURCE, order.id]);
    await event(tx, order.id, 'CONSOLIDATING', actorId, made.map((t) => t.transfer_number).join(', '));
  }
  return made;
}

async function linkFor(tx, transferId) {
  return tx.get(`SELECT t.order_id, o.status, o.retail_sale_id, o.location_id, o.order_number FROM online_order_transfers t
    JOIN retail_online_orders o ON o.id = t.order_id WHERE t.transfer_id = ?`, [transferId]).catch(() => null);
}
const live = (link) => link && !link.retail_sale_id && link.status !== 'CANCELLED';

/** Move `qty` of the order's reservation for `variantId` away from `placeId` (release, keep the rest). */
async function shrinkReservation(tx, orderId, variantId, placeId, qty) {
  const rows = await tx.all(`SELECT id, quantity, expires_at FROM inventory_reservations WHERE source_type = ? AND source_id = ? AND variant_id = ? AND location_id = ? AND status = 'ACTIVE'`, [SOURCE, orderId, variantId, placeId]);
  const held = rows.reduce((sum, r) => sum + Number(r.quantity), 0);
  for (const r of rows) await tx.run("UPDATE inventory_reservations SET status = 'RELEASED', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [r.id]);
  const rest = held - Number(qty);
  if (rest > 0.0005) await tx.run(`INSERT INTO inventory_reservations (variant_id, location_id, quantity, status, source_type, source_id, expires_at) VALUES (?, ?, ?, 'ACTIVE', ?, ?, NULL)`, [variantId, placeId, rest, SOURCE, orderId]);
}
/** Earmark units that physically arrived (or came back) for the order. */
async function holdArrived(tx, orderId, variantId, placeId, qty) {
  if (!(Number(qty) > 0)) return;
  await tx.run(`INSERT INTO inventory_reservations (variant_id, location_id, quantity, status, source_type, source_id, expires_at) VALUES (?, ?, ?, 'ACTIVE', ?, ?, NULL)`, [variantId, placeId, Number(qty), SOURCE, orderId]);
}

/** Called by dispatchTransfer inside its transaction. */
export async function onTransferDispatched(tx, transfer) {
  const link = await linkFor(tx, transfer.id);
  if (!live(link)) return;
  const lines = await tx.all('SELECT variant_id, dispatched_quantity FROM retail_transfer_lines WHERE retail_transfer_id = ?', [transfer.id]);
  for (const l of lines) await shrinkReservation(tx, link.order_id, l.variant_id, transfer.source_location_id, l.dispatched_quantity);
}

/** Called by receiveTransfer inside its transaction. Marks the order ready only when every item is at the pickup branch. */
export async function onTransferReceived(tx, transfer, { actorId = null } = {}) {
  const link = await linkFor(tx, transfer.id);
  if (!live(link)) return;
  const lines = await tx.all('SELECT variant_id, dispatched_quantity, received_quantity FROM retail_transfer_lines WHERE retail_transfer_id = ?', [transfer.id]);
  for (const l of lines) await holdArrived(tx, link.order_id, l.variant_id, transfer.destination_location_id, l.received_quantity);
  if (lines.some((l) => Number(l.received_quantity) + 0.0005 < Number(l.dispatched_quantity))) {
    await event(tx, link.order_id, 'PICKUP_EXCEPTION', actorId, `Transfer ${transfer.transfer_number} arrived short.`);
  }
  const state = await consolidationState(tx, link.order_id);
  if (state.complete && ['CONFIRMED', 'PROCESSING'].includes(link.status)) {
    await tx.run("UPDATE retail_online_orders SET status = 'READY', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [link.order_id]);
    await event(tx, link.order_id, 'READY', actorId, 'All items are at the pickup branch.');
  }
}

/** Called by reverseDispatchedTransfer: the units went back to the source, so hold them there again. */
export async function onTransferReversed(tx, transfer, { actorId = null } = {}) {
  const link = await linkFor(tx, transfer.id);
  if (!live(link)) return;
  const lines = await tx.all('SELECT variant_id, dispatched_quantity, received_quantity FROM retail_transfer_lines WHERE retail_transfer_id = ?', [transfer.id]);
  for (const l of lines) await holdArrived(tx, link.order_id, l.variant_id, transfer.source_location_id, Number(l.dispatched_quantity) - Number(l.received_quantity || 0));
  await event(tx, link.order_id, 'PICKUP_EXCEPTION', actorId, `Transfer ${transfer.transfer_number} was reversed.`);
}

/** Called by cancelDraftTransfer. */
export async function onTransferCancelled(tx, transfer, { actorId = null } = {}) {
  const link = await linkFor(tx, transfer.id);
  if (!live(link)) return;
  await event(tx, link.order_id, 'PICKUP_EXCEPTION', actorId, `Transfer ${transfer.transfer_number} was cancelled.`);
}

/** Where the order's items are: every line held at the pickup branch = complete. */
export async function consolidationState(db, orderId) {
  const order = await db.get('SELECT id, location_id, status, retail_sale_id, pickup_location_id FROM retail_online_orders WHERE id = ?', [orderId]);
  const transfers = await db.all(`SELECT t.id, t.transfer_number, t.status, t.source_location_id, il.name AS source_name FROM online_order_transfers x
    JOIN retail_transfers t ON t.id = x.transfer_id LEFT JOIN inventory_locations il ON il.id = t.source_location_id WHERE x.order_id = ? ORDER BY t.id`, [orderId]).catch(() => []);
  const lines = await orderLines(db, orderId);
  const held = await db.all(`SELECT variant_id, SUM(quantity) AS q FROM inventory_reservations WHERE source_type = ? AND source_id = ? AND location_id = ? AND status = 'ACTIVE' GROUP BY variant_id`, [SOURCE, orderId, order.location_id]);
  const atPickup = new Map(held.map((r) => [Number(r.variant_id), Number(r.q)]));
  const complete = lines.every((l) => (atPickup.get(Number(l.variant_id)) || 0) + 0.0005 >= Number(l.quantity));
  return { order, transfers, lines, complete };
}

/** Collection-desk status, derived from the order, its transfers and its holds (never stored separately). */
export function pickupStatus({ order, transfers, complete }, events = []) {
  if (order.status === 'CANCELLED') return 'CANCELLED';
  if (order.retail_sale_id) return 'COLLECTED';
  if (transfers.some((t) => t.status === 'CANCELLED') || events.includes('PICKUP_EXCEPTION')) return complete ? 'READY' : 'EXCEPTION';
  if (!transfers.length) return order.status === 'READY' ? 'READY' : 'AWAITING_PREPARATION';
  if (complete) return 'READY';
  const received = transfers.filter((t) => t.status === 'RECEIVED').length;
  if (transfers.some((t) => t.status === 'DRAFT')) return received ? 'PARTIALLY_RECEIVED' : 'AWAITING_TRANSFER';
  return received ? 'PARTIALLY_RECEIVED' : 'IN_TRANSIT';
}

/** fulfillOrder guard: a consolidating order is sold only when every item is at the pickup branch. */
export async function assertPickupReady(tx, order) {
  if (!order.pickup_location_id) return;
  const state = await consolidationState(tx, order.id);
  if (state.transfers.length && !state.complete) {
    throw bad('Not every item has arrived at the pickup branch yet. Receive the transfers first.', 409, 'pickup_not_ready');
  }
}

/** On cancellation: drop transfers not yet sent. Sent ones stay for staff to reverse or receive (stock only, no money). */
export async function cancelConsolidation(tx, orderId) {
  await tx.run(`UPDATE retail_transfers SET status = 'CANCELLED', updated_at = CURRENT_TIMESTAMP WHERE status = 'DRAFT'
    AND id IN (SELECT transfer_id FROM online_order_transfers WHERE order_id = ?)`, [orderId]).catch(() => {});
}

/** Customers may cancel only before any item has been sent. */
export async function customerMayCancel(tx, orderId) {
  const moving = await tx.get(`SELECT COUNT(*) AS n FROM online_order_transfers x JOIN retail_transfers t ON t.id = x.transfer_id
    WHERE x.order_id = ? AND t.status IN ('DISPATCHED', 'RECEIVED')`, [orderId]).catch(() => ({ n: 0 }));
  return Number(moving?.n || 0) === 0;
}

/* ------------------------------------------------------------ staff desk -- */

/**
 * Pickup orders, newest first. `locationIds` limits them to pickup branches in
 * the caller's scope (null = every branch, for organization-wide staff).
 */
export async function listPickupOrders(db, { locationIds = null, status = '' } = {}) {
  await ensureClubbingSchema(db);
  if (Array.isArray(locationIds) && !locationIds.length) return [];
  const rows = await db.all(`SELECT o.id, o.order_number, o.customer_name, o.customer_phone, o.status, o.payment_status, o.payment_method, o.total, o.created_at,
    o.pickup_location_id, o.pickup_code, o.collected_at, o.fulfillment_snapshot, o.retail_sale_id, bl.name AS pickup_name, u.full_name AS collected_by_name
    FROM retail_online_orders o LEFT JOIN business_locations bl ON bl.id = o.pickup_location_id LEFT JOIN users u ON u.id = o.collected_by
    WHERE o.pickup_location_id IS NOT NULL ${Array.isArray(locationIds) ? `AND o.pickup_location_id IN (${locationIds.map(() => '?').join(',')})` : ''}
    ORDER BY o.id DESC LIMIT 300`, Array.isArray(locationIds) ? locationIds : []);
  const out = [];
  for (const r of rows) {
    const state = await consolidationState(db, r.id);
    const events = (await db.all('SELECT event FROM retail_online_events WHERE order_id = ?', [r.id])).map((e) => e.event);
    let snapshot = null;
    try { snapshot = JSON.parse(r.fulfillment_snapshot || 'null'); } catch { snapshot = null; }
    const { pickup_code: code, fulfillment_snapshot: _s, ...rest } = r;
    out.push({ ...rest, has_code: !!code, pickup_status: pickupStatus(state, events), supplying: snapshot?.branches?.map((b) => b.name) || [],
      lines: state.lines.map((l) => ({ product: l.product_name_snapshot, variant: l.variant_name_snapshot, quantity: Number(l.quantity) })),
      transfers: state.transfers.map((t) => ({ id: t.id, number: t.transfer_number, status: t.status, from: t.source_name })) });
  }
  return status ? out.filter((o) => o.pickup_status === status) : out;
}

/**
 * Hand the order over. Checks the pickup code (when required), that every
 * item is here, and records the sale through the canonical fulfilment with the
 * payment the staff member collected now (or the verified QR). Collection never
 * marks an unpaid order paid by itself; a second collection is refused.
 */
export async function collectPickupOrder(db, orderId, { staffId, code = '', paymentMethod = null, paymentReference = null, allowedLocationIds = null } = {}) {
  await ensureClubbingSchema(db);
  const { fulfillOrder } = await import('@/lib/retail-online-orders.js');
  const settings = await clubbingSettings(db);
  return db.transaction(async (raw) => {
    const tx = transactionScope(raw);
    const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [Number(orderId)]);
    if (!order?.pickup_location_id) throw bad('Pickup order not found.', 404);
    if (Array.isArray(allowedLocationIds) && !allowedLocationIds.includes(Number(order.pickup_location_id))) throw bad('Pickup order not found.', 404);
    if (order.retail_sale_id || order.collected_at) throw bad('This order was already collected.', 409, 'already_collected');
    if (order.status === 'CANCELLED') throw bad('This order was cancelled.', 409);
    if (settings.pickup_verification === 'code' && order.pickup_code && String(code || '').trim() !== order.pickup_code) {
      throw bad('The pickup code does not match. Ask the customer for the code on their order page.', 403, 'pickup_code_mismatch');
    }
    const sale = await fulfillOrder(tx, order.id, { cashierId: staffId, paymentMethod, paymentReference, paymentVerified: true });
    await tx.run('UPDATE retail_online_orders SET collected_by = ?, collected_at = CURRENT_TIMESTAMP WHERE id = ?', [staffId, order.id]);
    await event(tx, order.id, 'COLLECTED', staffId, null);
    return sale;
  });
}

/**
 * Staff amendment: change a confirmed order's pickup branch while nothing has
 * been sent yet. Re-checks the latest clubbing rules, re-plans the transfers
 * and records who changed it and why. Prices and payment are unchanged.
 */
export async function changePickupBranch(db, orderId, { pickupBranchId, staffId, reason = '', organizationId = null } = {}) {
  await ensureClubbingSchema(db);
  const why = String(reason || '').trim();
  if (why.length < 3) throw bad('Give a reason for changing the pickup branch.');
  return db.transaction(async (raw) => {
    const tx = transactionScope(raw);
    const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [Number(orderId)]);
    if (!order?.pickup_location_id) throw bad('Pickup order not found.', 404);
    if (order.retail_sale_id || order.status === 'CANCELLED') throw bad('This order can no longer change.', 409);
    if (!await customerMayCancel(tx, order.id)) throw bad('Items are already on their way. Receive or reverse the transfers first.', 409);
    let snapshot = {};
    try { snapshot = JSON.parse(order.fulfillment_snapshot || '{}'); } catch { snapshot = {}; }
    const supplying = (snapshot.branches || []).map((b) => b.id);
    const options = await pickupOptions(tx, supplying);
    const next = options.find((o) => o.id === Number(pickupBranchId));
    if (!next) throw bad('That branch cannot collect this order under the current clubbing rules.', 409);
    if (Number(next.id) === Number(order.pickup_location_id)) return order;
    await cancelConsolidation(tx, order.id);
    await tx.run('DELETE FROM online_order_transfers WHERE order_id = ? AND transfer_id IN (SELECT id FROM retail_transfers WHERE status = \'CANCELLED\')', [order.id]);
    const prior = snapshot.pickup;
    snapshot.pickup = { id: next.id, name: next.name, place_id: next.place_id, address: next.address, needs_transfer: next.needs_transfer };
    snapshot.amended = [...(snapshot.amended || []), { at: new Date().toISOString(), by: staffId, from: prior?.id ?? null, to: next.id, reason: why.slice(0, 300) }];
    await tx.run("UPDATE retail_online_orders SET pickup_location_id = ?, location_id = ?, fulfillment_snapshot = ?, status = CASE WHEN status = 'READY' THEN 'CONFIRMED' ELSE status END, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [next.id, next.place_id, JSON.stringify(snapshot), order.id]);
    const fresh = await tx.get('SELECT * FROM retail_online_orders WHERE id = ?', [order.id]);
    const made = await createTransfers(tx, fresh, { actorId: staffId });
    if (made.length) {
      await tx.run('UPDATE retail_online_orders SET reservation_expires_at = NULL WHERE id = ?', [order.id]);
      await tx.run("UPDATE inventory_reservations SET expires_at = NULL WHERE source_type = ? AND source_id = ? AND status = 'ACTIVE'", [SOURCE, order.id]);
    }
    await event(tx, order.id, 'PICKUP_CHANGED', staffId, `${prior?.name || '—'} → ${next.name}: ${why.slice(0, 200)}`);
    if (organizationId) {
      await tx.run(`INSERT INTO location_audit_log (organization_id, business_location_id, actor_id, action, entity_type, entity_id, changed_fields, summary)
        VALUES (?, ?, ?, 'pickup_branch_changed', 'online_order', ?, ?, ?)`, [organizationId, next.id, staffId, order.id, JSON.stringify(['pickup_location_id']),
        JSON.stringify({ order: order.order_number, before: prior?.name || null, after: next.name, reason: why.slice(0, 200) })]);
    }
    return tx.get('SELECT * FROM retail_online_orders WHERE id = ?', [order.id]);
  });
}
