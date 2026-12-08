import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureRetailOnlineOrderSchema } from '@/lib/retail-online-orders.js';
import { deliveryHistory, lastOrderEventId, notifyCustomerOfOrderEvents, updateOrderDelivery } from '@/lib/retail-order-tracking.js';

/** Staff delivery history with who recorded each change. */
export async function GET(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_online_orders.view' });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const db = Database.getInstance();
    await ensureRetailOnlineOrderSchema(db);
    return NextResponse.json({ history: await deliveryHistory(db, id) });
  } catch (error) {
    return handleRouteError(error, 'Could not load the delivery history.');
  }
}

/**
 * PATCH { delivery_partner, tracking_number, tracking_url, estimated_delivery_date,
 *         delivery_remarks, milestone?: OUT_FOR_DELIVERY | DELIVERY_DELAYED | DELIVERY_ON_TRACK, customer_note? }
 * Courier details and delivery milestones only: no stock, payment or journal effect.
 * Workflow status uses /status; "Delivered" is fulfilment (/fulfill).
 */
export async function PATCH(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_online_orders.manage' });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const db = Database.getInstance();
    await ensureRetailOnlineOrderSchema(db);
    const afterId = await lastOrderEventId(db, id);
    const result = await updateOrderDelivery(db, id, body, { actorId: auth.user.id });
    await notifyCustomerOfOrderEvents(db, result.order_id, { afterId });
    return NextResponse.json({ ok: true, recorded: result.recorded.map((e) => e.event), history: await deliveryHistory(db, id) });
  } catch (error) {
    return handleRouteError(error, 'Could not save the delivery update.');
  }
}
