import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { authorizeDrawerOpen } from '@/lib/hardware/store.js';

/**
 * POST { kind: 'sale', sale_id } | { kind: 'manual'|'test', reason }.
 * Allows and audits one drawer opening. Needs the cash drawer permission;
 * a sale opens it only once, and only when the sale took cash.
 */
export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'cash_drawer.manage' });
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => ({}));
    if (body.kind === 'test' && auth.user.role !== 'admin') return NextResponse.json({ error: 'Only an administrator can run the drawer test.' }, { status: 403 });
    const pulse = await authorizeDrawerOpen(Database.getInstance(), { kind: body.kind, saleId: body.sale_id, reason: body.reason }, auth.user);
    return NextResponse.json({ allowed: true, pulse });
  } catch (error) {
    return handleRouteError(error, 'Could not open the cash drawer.');
  }
}
