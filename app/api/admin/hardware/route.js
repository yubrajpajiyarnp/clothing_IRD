import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { hardwareHistory, readHardwareSettings, saveHardwareSettings } from '@/lib/hardware/store.js';
import { signingStatus } from '@/lib/hardware/qz-signing.js';

/**
 * GET: shared hardware settings (any POS user, so the counter can print) and,
 * for an admin, signing status and the audit history.
 * PUT: admin only; validated `hardware_*` keys.
 */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_pos.use' });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    const settings = await readHardwareSettings(db);
    if (auth.user.role !== 'admin') return NextResponse.json({ settings });
    return NextResponse.json({ settings, signing: signingStatus(), history: await hardwareHistory(db) });
  } catch (error) {
    return handleRouteError(error, 'Could not load hardware settings.');
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => null);
    const db = Database.getInstance();
    const out = await saveHardwareSettings(db, body?.settings ?? body, auth.user);
    return NextResponse.json({ ...out, history: await hardwareHistory(db) });
  } catch (error) {
    return handleRouteError(error, 'Could not save hardware settings.');
  }
}
