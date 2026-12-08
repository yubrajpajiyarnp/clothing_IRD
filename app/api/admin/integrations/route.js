import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureAccountingSchema } from '@/lib/accounting.js';
import { listIntegrations } from '@/lib/integrations/service.js';

/** GET: every integration category, provider cards, payment routing and vault state. Admin only. */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureAccountingSchema(db);
    const data = await listIntegrations(db);
    const banks = await db.all('SELECT id, name, account_number FROM bank_accounts WHERE COALESCE(is_active, 1) = 1 ORDER BY id');
    return NextResponse.json({ ...data, bank_accounts: banks }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not load integrations.');
  }
}
