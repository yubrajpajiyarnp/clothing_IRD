import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { savePaymentRouting } from '@/lib/integrations/service.js';

/** PUT { pos: [ids], online: [ids], fallback_to_dynamic_qr }: provider priority per channel. Admin only. */
export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => ({}));
    return NextResponse.json({ routing: await savePaymentRouting(Database.getInstance(), body, auth.user) });
  } catch (error) {
    return handleRouteError(error, 'Could not save payment routing.');
  }
}
