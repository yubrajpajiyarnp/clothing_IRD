import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { reencryptCredentials } from '@/lib/integrations/service.js';

/** POST: re-seal stored credentials with the current INTEGRATION_ENCRYPTION_KEY. Admin only. */
export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    return NextResponse.json(await reencryptCredentials(Database.getInstance(), auth.user));
  } catch (error) {
    return handleRouteError(error, 'Could not re-encrypt credentials.');
  }
}
