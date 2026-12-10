import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { isPermissionAllowedSync } from '@/lib/permissions.js';
import { branchScope } from '@/lib/locations/branch.js';
import { ensureRetailCommerceSchema } from '@/lib/retail-commerce-schema.js';
import { ensureRetailOnlineOrderSchema } from '@/lib/retail-online-orders.js';
import { ensureClubbingSchema } from '@/lib/clubbing.js';
import { changePickupBranch, collectPickupOrder, listPickupOrders, PICKUP_STATUSES } from '@/lib/clubbing-pickup.js';

const headers = { 'Cache-Control': 'private, no-store' };
const fail = (message, status) => Object.assign(new Error(message), { status, expose: true });

/**
 * Store pickup desk. Staff see and hand over only orders collected at branches
 * in their scope (the sidebar selection, validated on the server); organization
 * -wide staff with "All locations" see every branch. No financial records here.
 */
async function context(request, permission) {
  const auth = await requireAuth(request, { roles: ['admin', 'manager', 'cashier'], permission, locationAware: 'company' });
  if (auth.error) return { error: auth.error };
  const db = Database.getInstance();
  await ensureRetailCommerceSchema(db);
  await ensureRetailOnlineOrderSchema(db);
  await ensureClubbingSchema(db);
  const ctx = await branchScope(db, request, auth);
  // Organization-wide staff manage every branch's pickups whatever the sidebar shows; others only their selected, authorized branches.
  return { db, auth, ctx, locationIds: ctx.unscoped || ctx.access?.orgWide ? null : ctx.locationIds };
}

export async function GET(request) {
  try {
    const c = await context(request, 'retail_online_orders.view');
    if (c.error) return c.error;
    const status = new URL(request.url).searchParams.get('status') || '';
    if (status && !PICKUP_STATUSES.includes(status)) throw fail('Unknown status.', 400);
    return NextResponse.json({ orders: await listPickupOrders(c.db, { locationIds: c.locationIds, status }), statuses: PICKUP_STATUSES }, { headers });
  } catch (error) {
    return handleRouteError(error, 'Could not load pickup orders.');
  }
}

/** POST { action: 'collect', order_id, code, payment_method, payment_reference } | { action: 'change_pickup', order_id, pickup_branch_id, reason } */
export async function POST(request) {
  try {
    const c = await context(request, 'retail_online_orders.fulfill');
    if (c.error) return c.error;
    const body = await request.json().catch(() => ({}));
    if (body.action === 'collect') {
      const sale = await collectPickupOrder(c.db, body.order_id, { staffId: c.auth.user.id, code: body.code, paymentMethod: body.payment_method || null,
        paymentReference: body.payment_reference || null, allowedLocationIds: c.locationIds });
      return NextResponse.json({ ok: true, sale_number: sale.sale_number }, { headers });
    }
    if (body.action === 'change_pickup') {
      if (!isPermissionAllowedSync(c.auth.user.role, 'retail_online_orders.manage')) throw fail('You cannot change pickup branches.', 403);
      const order = await c.db.get('SELECT pickup_location_id FROM retail_online_orders WHERE id = ?', [Number(body.order_id)]);
      if (!order || (c.locationIds && !c.locationIds.includes(Number(order.pickup_location_id)))) throw fail('Pickup order not found.', 404);
      if (c.locationIds && !c.locationIds.includes(Number(body.pickup_branch_id)) && !c.ctx.access?.orgWide) throw fail('You can move orders only between branches you manage.', 403);
      await changePickupBranch(c.db, body.order_id, { pickupBranchId: body.pickup_branch_id, staffId: c.auth.user.id, reason: body.reason, organizationId: c.ctx.access?.organizationId ?? null });
      return NextResponse.json({ ok: true }, { headers });
    }
    throw fail('Unknown action.', 400);
  } catch (error) {
    return handleRouteError(error, 'Could not update the pickup order.');
  }
}
