import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { cancelPosPaymentRequest, getPosPaymentRequest } from '@/lib/retail-pos-qr-payments.js';
import { checkAndApply } from '@/lib/integrations/payments.js';
import { getProvider } from '@/lib/integrations/registry.js';

/** GET: current status (automatic providers are asked again, throttled by the client's polling). */
export async function GET(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_pos.use', locationAware: 'company' });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const db = Database.getInstance();
    let current = await getPosPaymentRequest(db, id);
    if (current.status === 'AWAITING_PAYMENT' && getProvider(current.provider)?.capabilities?.checkStatus) {
      await checkAndApply(db, 'pos', id).catch(() => null);
      current = await getPosPaymentRequest(db, id);
    }
    return NextResponse.json({ request: current }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not load the payment QR.');
  }
}

/** DELETE: the cashier abandoned this QR (other payment method or cancelled bill). */
export async function DELETE(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_pos.use', locationAware: 'company' });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    return NextResponse.json({ request: await cancelPosPaymentRequest(Database.getInstance(), id, { actorId: auth.user.id }) });
  } catch (error) {
    return handleRouteError(error, 'Could not cancel the payment QR.');
  }
}
