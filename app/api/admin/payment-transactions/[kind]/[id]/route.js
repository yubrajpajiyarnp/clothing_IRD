import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { getPaymentTransaction } from '@/lib/integrations/transactions.js';
import { checkAndApply } from '@/lib/integrations/payments.js';

/** GET: one payment with its provider messages (redacted). Admin only. */
export async function GET(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const { kind, id } = await context.params;
    return NextResponse.json(await getPaymentTransaction(Database.getInstance(), kind, id), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not load the payment.');
  }
}

/** POST { action: 'retry' }: ask the provider again (automatic providers only). */
export async function POST(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const { kind, id } = await context.params;
    const body = await request.json().catch(() => ({}));
    if (body.action !== 'retry' || !['online', 'pos'].includes(kind)) return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
    const db = Database.getInstance();
    const result = await checkAndApply(db, kind, id);
    return NextResponse.json({ outcome: result.outcome, ...(await getPaymentTransaction(db, kind, id)) });
  } catch (error) {
    return handleRouteError(error, 'Could not check the payment.');
  }
}
