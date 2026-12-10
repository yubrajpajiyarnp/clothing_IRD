import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { getLocationAccess } from '@/lib/locations/scope.js';
import { uploadDocument } from '@/lib/tax-switch.js';

/** Upload one supporting document (multipart: kind, file). Stored encrypted in the database. */
export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'], locationAware: 'company' });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    const access = auth.access || await getLocationAccess(db, auth.user);
    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ error: 'Choose a file to upload.' }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Upload a file under 5 MB.' }, { status: 400 });
    const doc = await uploadDocument(db, access, auth.user, { kind: String(form.get('kind') || ''), filename: file.name, buffer: Buffer.from(await file.arrayBuffer()) });
    return NextResponse.json({ document: doc }, { status: 201, headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not upload the document.');
  }
}
