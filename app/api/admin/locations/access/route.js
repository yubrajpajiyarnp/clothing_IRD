import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureLocationSchema } from '@/lib/locations/schema.js';
import { grantAccess, listAccess, revokeAccess } from '@/lib/locations/service.js';

/** Staff location access. Reading: admin or manager (scoped). Changing: headquarters admin. */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'manager'], locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureLocationSchema(db);
    const history = new URL(request.url).searchParams.get('history') === '1';
    return NextResponse.json({ access: await listAccess(db, auth.access, { includeRevoked: history }) });
  } catch (error) {
    return handleRouteError(error, 'Could not load staff access.');
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'], locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureLocationSchema(db);
    return NextResponse.json({ ok: true, grant: await grantAccess(db, auth.access, auth.user, await request.json().catch(() => ({}))) });
  } catch (error) {
    return handleRouteError(error, 'Could not grant access.');
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'], locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureLocationSchema(db);
    const id = new URL(request.url).searchParams.get('id');
    return NextResponse.json({ ok: true, grant: await revokeAccess(db, auth.access, auth.user, id) });
  } catch (error) {
    return handleRouteError(error, 'Could not revoke access.');
  }
}
