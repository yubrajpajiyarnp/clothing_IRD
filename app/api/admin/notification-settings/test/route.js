import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { recordTransactionEvent } from '@/lib/transaction-notifications.js';

/**
 * Sends a test notification through the real pipeline, so every connected
 * device that receives "Test notification" proves live sync works. It is a
 * neutral, non-financial row.
 */
export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => ({}));
    const amount = Math.min(10000000, Math.max(0, Math.round(Number(body?.amount ?? 1500.5) * 100)));
    const ok = await recordTransactionEvent(Database.getInstance(), {
      key: `test:${randomUUID()}`, kind: 'test', phrase: 'test', direction: 'neutral', amountCents: amount, totalCents: amount,
      method: 'cash', reference: 'TEST', status: 'TEST', link: '/admin/notification-settings', actorId: auth.user.id,
    });
    if (!ok) return NextResponse.json({ error: 'The test notification could not be recorded. Check that migration 009 has been applied.' }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error, 'Could not send a test notification.');
  }
}
