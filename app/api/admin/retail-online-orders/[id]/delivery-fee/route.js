import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { setOnlineOrderDeliveryFee } from '@/lib/retail-online-orders.js';

/** POST { delivery_charge }: confirm the final delivery fee so the customer can pay the exact total. */
export async function POST(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_online_orders.fulfill' });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const data = await request.json().catch(() => ({}));
    await setOnlineOrderDeliveryFee(Database.getInstance(), Number(id), { fee: data.delivery_charge, actorId: auth.user.id });
    return NextResponse.json({ message: 'Delivery fee saved. The customer now sees the final total.' });
  } catch (error) {
    return handleRouteError(error, 'Could not save the delivery fee.');
  }
}
