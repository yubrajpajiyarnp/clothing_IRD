import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureLocationSchema } from '@/lib/locations/schema.js';
import { ACCESS_ROLES } from '@/lib/locations/scope.js';
import {
  LOCATION_TYPES, assignRegister, addStockPlace, listStructure, locationAudit, saveBrand, saveFranchiseOperator, saveLegalEntity,
  saveLocation, saveRegion, setLocationStatus, setOperatorStatus,
} from '@/lib/locations/service.js';

const STAFF = ['admin', 'manager', 'accountant', 'inventory_staff', 'purchasing_staff', 'cashier'];

/** GET: the organization structure the caller may see (scoped on the server). ?view=audit for the change log. */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: STAFF, locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureLocationSchema(db);
    const view = new URL(request.url).searchParams.get('view');
    if (view === 'audit') {
      if (auth.user.role !== 'admin' && auth.user.role !== 'manager') return NextResponse.json({ error: 'You do not have access to this action.' }, { status: 403 });
      return NextResponse.json({ audit: await locationAudit(db, auth.access) });
    }
    const users = auth.access.orgWide ? await db.all('SELECT id, full_name, role FROM users WHERE is_active = 1 AND (organization_id = ? OR organization_id IS NULL) ORDER BY full_name', [auth.access.organizationId]) : [];
    return NextResponse.json({ ...(await listStructure(db, auth.access)), location_types: LOCATION_TYPES, access_roles: ACCESS_ROLES, users });
  } catch (error) {
    return handleRouteError(error, 'Could not load locations.');
  }
}

const ACTIONS = {
  save_location: (db, a, u, b) => saveLocation(db, a, u, b.data || {}),
  location_status: (db, a, u, b) => setLocationStatus(db, a, u, b.id, b.status, b.reason),
  save_operator: (db, a, u, b) => saveFranchiseOperator(db, a, u, b.data || {}),
  operator_status: (db, a, u, b) => setOperatorStatus(db, a, u, b.id, b.status),
  save_region: (db, a, u, b) => saveRegion(db, a, u, b.data || {}),
  save_entity: (db, a, u, b) => saveLegalEntity(db, a, u, b.data || {}),
  save_brand: (db, a, u, b) => saveBrand(db, a, u, b.data || {}),
  assign_register: (db, a, u, b) => assignRegister(db, a, u, b.register_id, b.location_id),
  add_stock_place: (db, a, u, b) => addStockPlace(db, a, u, b.location_id),
};

/** POST { action, ... }: headquarters administrators only (checked again in the service). */
export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'], locationAware: true });
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => ({}));
    const run = ACTIONS[body.action];
    if (!run) return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
    const db = Database.getInstance();
    await ensureLocationSchema(db);
    return NextResponse.json({ ok: true, row: await run(db, auth.access, auth.user, body) });
  } catch (error) {
    return handleRouteError(error, 'Could not save.');
  }
}
