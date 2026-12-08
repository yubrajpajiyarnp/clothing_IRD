import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureLocationSchema } from '@/lib/locations/schema.js';
import { legacyModulesAllowed, requestSelection, resolveSelection, selectionOptions } from '@/lib/locations/scope.js';
import { saveSelection } from '@/lib/locations/service.js';

const STAFF = ['admin', 'manager', 'accountant', 'inventory_staff', 'purchasing_staff', 'cashier'];

async function describe(db, access, userId, request) {
  const selection = await requestSelection(db, request, access, userId);
  const options = await selectionOptions(db, access);
  const value = selection.type === 'all' ? 'all' : `${selection.type}:${selection.id}`;
  const main = access.tree.locations.find((l) => Number(l.id) === Number(access.defaultLocationId));
  const single = access.locationIds.length === 1;
  const only = single ? options.find((o) => o.value === `location:${access.locationIds[0]}`) : null;
  return {
    current: { value, label: (single && only?.label) || options.find((o) => o.value === value)?.label || 'All locations', location_ids: selection.locationIds,
      // The one branch this selection acts at (sales, registers); null = viewing several.
      branch: selection.locationIds.length === 1 ? options.find((o) => o.value === `location:${selection.locationIds[0]}`) || null : null },
    org_wide: !!access.orgWide,
    options,
    // Cashiers and single-location staff have nothing to switch between.
    can_switch: access.locationIds.length > 1,
    legacy_modules: legacyModulesAllowed(access),
    legacy_location: main ? { id: main.id, name: main.name, code: main.code } : null,
    location_count: access.tree.locations.filter((l) => l.status !== 'archived').length,
    // Locations holding registers or stock: more than one means unsplit pages mix branches.
    operational_count: (access.tree.operationalIds || []).length,
  };
}

/** GET: the header switcher's options and current choice. */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: STAFF, locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureLocationSchema(db);
    return NextResponse.json(await describe(db, auth.access, auth.user.id, request));
  } catch (error) {
    return handleRouteError(error, 'Could not load locations.');
  }
}

/** PUT { scope: 'all' | 'location:5' | 'region:2' | … }: validated against the caller's grants, then remembered. */
export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { roles: STAFF, locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureLocationSchema(db);
    const body = await request.json().catch(() => ({}));
    const selection = resolveSelection(auth.access, String(body.scope || 'all'));
    await saveSelection(db, auth.access, auth.user, selection);
    return NextResponse.json(await describe(db, auth.access, auth.user.id, null));
  } catch (error) {
    return handleRouteError(error, 'Could not change location.');
  }
}
