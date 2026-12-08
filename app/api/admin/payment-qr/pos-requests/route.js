import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { createPosPaymentRequest } from '@/lib/retail-pos-qr-payments.js';

/** POST { amount, replaces? }: issue the counter QR for the amount paid by QR. */
export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_pos.use', locationAware: 'company' });
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => ({}));
    const created = await createPosPaymentRequest(Database.getInstance(), { amount: body.amount, replaces: body.replaces || null, actorId: auth.user.id });
    return NextResponse.json({ request: created }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not create the payment QR.');
  }
}
