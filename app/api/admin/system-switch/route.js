import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { getLocationAccess } from '@/lib/locations/scope.js';
import { acknowledgeWarning, activate, importDecision, submitApplication, switchOverview } from '@/lib/tax-switch.js';

const headers = { 'Cache-Control': 'private, no-store' };

/** The newest released version in release.md (Unreleased is never a version). */
async function softwareVersion() {
  try {
    const text = await fs.readFile(path.join(process.cwd(), 'release.md'), 'utf8');
    return text.match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1] || null;
  } catch { return null; }
}

async function context(request) {
  const auth = await requireAuth(request, { roles: ['admin'], locationAware: 'company' });
  if (auth.error) return { error: auth.error };
  const db = Database.getInstance();
  return { auth, db, access: auth.access || await getLocationAccess(db, auth.user) };
}

/** Settings › System Switch. Headquarters administrators only (checked in lib/tax-switch.js). */
export async function GET(request) {
  try {
    const c = await context(request);
    if (c.error) return c.error;
    return NextResponse.json(await switchOverview(c.db, c.access, c.auth.user, { softwareVersion: await softwareVersion() }), { headers });
  } catch (error) {
    return handleRouteError(error, 'Could not load the System Switch.');
  }
}

export async function POST(request) {
  try {
    const c = await context(request);
    if (c.error) return c.error;
    const body = await request.json().catch(() => ({}));
    const { db, access, auth } = c;
    let result;
    if (body.action === 'acknowledge') result = await acknowledgeWarning(db, access, auth.user, body);
    else if (body.action === 'submit_application') result = await submitApplication(db, access, auth.user, body.details || {});
    else if (body.action === 'import_decision') result = await importDecision(db, access, auth.user, body.record);
    else if (body.action === 'activate') result = await activate(db, access, auth.user);
    else return NextResponse.json({ error: 'Unknown action.' }, { status: 400, headers });
    return NextResponse.json({ ok: true, application: result }, { headers });
  } catch (error) {
    return handleRouteError(error, 'Could not update the System Switch.');
  }
}
