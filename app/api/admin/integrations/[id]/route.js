import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureAccountingSchema } from '@/lib/accounting.js';
import {
  getIntegration, resetIntegration, saveIntegration, setIntegrationState, testIntegration, testQrGeneration,
} from '@/lib/integrations/service.js';

const noStore = { 'Cache-Control': 'no-store' };

/** GET ?environment=: the configuration dialog (secrets masked). Admin only. */
export async function GET(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const environment = new URL(request.url).searchParams.get('environment');
    return NextResponse.json(await getIntegration(Database.getInstance(), id, { environment }), { headers: noStore });
  } catch (error) {
    return handleRouteError(error, 'Could not load the integration.');
  }
}

/** PUT { environment, settings, secrets, clear_secrets, qr }: save the configuration. */
export async function PUT(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const db = Database.getInstance();
    await ensureAccountingSchema(db);
    const input = { environment: body.environment, settings: body.settings || {}, secrets: body.secrets || {}, clear_secrets: Array.isArray(body.clear_secrets) ? body.clear_secrets : [], qr: body.qr || null };
    return NextResponse.json(await saveIntegration(db, id, input, auth.user), { headers: noStore });
  } catch (error) {
    return handleRouteError(error, 'Could not save the integration.');
  }
}

/**
 * POST { action }:
 *  'state'   { enabled?, pos_enabled?, online_enabled?, environment? }
 *  'test'    test the connection with the saved configuration
 *  'test_qr' { amount, payload? } sample QR
 *  'reset'   { environment } remove that environment's configuration
 */
export async function POST(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const db = Database.getInstance();
    await ensureAccountingSchema(db);
    if (body.action === 'state') {
      const input = {};
      for (const key of ['enabled', 'pos_enabled', 'online_enabled']) if (typeof body[key] === 'boolean') input[key] = body[key];
      if (typeof body.environment === 'string') input.environment = body.environment;
      return NextResponse.json({ integration: await setIntegrationState(db, id, input, auth.user) });
    }
    if (body.action === 'test') return NextResponse.json(await testIntegration(db, id, auth.user));
    if (body.action === 'test_qr') return NextResponse.json(await testQrGeneration(db, id, { amount: body.amount, payload: typeof body.payload === 'string' ? body.payload : null }));
    if (body.action === 'reset') return NextResponse.json(await resetIntegration(db, id, { environment: body.environment }, auth.user));
    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    return handleRouteError(error, 'Could not update the integration.');
  }
}
