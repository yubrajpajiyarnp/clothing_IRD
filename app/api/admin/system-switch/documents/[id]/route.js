import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { getLocationAccess } from '@/lib/locations/scope.js';
import { readDocument } from '@/lib/tax-switch.js';

/** Download a decrypted supporting document (headquarters administrators only, never cached). */
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'], locationAware: 'company' });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    const access = auth.access || await getLocationAccess(db, auth.user);
    const { id } = await params;
    const doc = await readDocument(db, access, auth.user, Number(id));
    return new NextResponse(doc.buffer, { headers: {
      'Content-Type': doc.mime, 'Content-Disposition': `attachment; filename="${doc.filename.replace(/"/g, '')}"`,
      'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
    } });
  } catch (error) {
    return handleRouteError(error, 'Could not open the document.');
  }
}
