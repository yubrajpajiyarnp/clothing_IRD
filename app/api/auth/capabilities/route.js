import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import {
  PERMISSION_CATALOG,
  ensurePermissionCache,
  isPermissionAllowedSync,
} from '@/lib/permissions.js';

/** Current user's dynamic capabilities for navigation and action visibility. */
export async function GET(request) {
  try {
    // Role permissions are organization-wide settings, not store data: every location may read its own.
    const auth = await requireAuth(request, { locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensurePermissionCache(db);
    return NextResponse.json(
      {
        role: auth.user.role,
        capabilities: Object.fromEntries(
          PERMISSION_CATALOG.map(({ key }) => [key, isPermissionAllowedSync(auth.user.role, key)]),
        ),
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } },
    );
  } catch (error) {
    return handleRouteError(error, 'Could not load staff permissions.');
  }
}
