import { lastOrderEventId, notifyCustomerOfOrderEvents } from '@/lib/retail-order-tracking.js';
import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureRetailOnlineOrderSchema } from '@/lib/retail-online-orders.js';
import { rejectPayment, staffPaymentView, verifyPayment } from '@/lib/retail-online-qr-payments.js';

/**
 * POST { action: 'verify', request_id, reference } | { action: 'reject', request_id, reason }
 * Verification is a separate permission from fulfilment (off for cashiers by default).
 * Verifying records no journal: the sale posted at fulfilment is the one financial effect.
 */
export async function POST(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_online_orders.verify_payment' });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const db = Database.getInstance();
    await ensureRetailOnlineOrderSchema(db);
    const orderId = Number(id);
    if (!Number.isInteger(orderId) || orderId < 1) return NextResponse.json({ error: 'Online order not found.' }, { status: 404 });
    const afterId = await lastOrderEventId(db, orderId);
    if (body.action === 'verify') await verifyPayment(db, orderId, { requestId: body.request_id, reference: body.reference, actorId: auth.user.id });
    else if (body.action === 'reject') await rejectPayment(db, orderId, { requestId: body.request_id, reason: body.reason, actorId: auth.user.id });
    else return NextResponse.json({ error: 'Choose verify or reject.' }, { status: 400 });
    if (body.action === 'verify') await notifyCustomerOfOrderEvents(db, orderId, { afterId });
    return NextResponse.json({ payment_requests: await staffPaymentView(db, orderId) });
  } catch (error) {
    return handleRouteError(error, 'Could not update the payment.');
  }
}
