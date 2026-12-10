import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { getLocationAccess } from '@/lib/locations/scope.js';
import { assertOrgAdmin } from '@/lib/locations/service.js';
import { ensureRetailCommerceSchema } from '@/lib/retail-commerce-schema.js';
import { ensureRetailOnlineOrderSchema } from '@/lib/retail-online-orders.js';
import {
  availabilityMatrix, branchOrders, clubbingActivity, ensureClubbingSchema, listGroups, onlineBranches, reasonText,
  saveGroup, setBranchOnline, setGroupStatus, MULTI_BRANCH_CHECKOUT, clubbingSettings, setBranchPickup, setPickupSettings, setClubbingEnabled, openClubbedOrders,
} from '@/lib/clubbing.js';

const fail = (message, status) => Object.assign(new Error(message), { status, expose: true });
const headers = { 'Cache-Control': 'private, no-store' };

/**
 * Clubbing workspace. Reads: admins and managers with inventory view, for
 * their own organization only (the storefront's). Writes: a headquarters
 * administrator only. Not split by the sidebar branch: clubbing is
 * organization-wide configuration.
 */
async function context(request, { write = false } = {}) {
  const auth = await requireAuth(request, { roles: ['admin', 'manager'], permission: 'retail_inventory.view' });
  if (auth.error) return { error: auth.error };
  const db = Database.getInstance();
  await ensureRetailCommerceSchema(db);
  await ensureRetailOnlineOrderSchema(db);
  await ensureClubbingSchema(db);
  const access = auth.access || await getLocationAccess(db, auth.user);
  if (!access?.isDefaultOrganization) throw fail('Clubbing belongs to the organization that runs the online store.', 403);
  if (write) assertOrgAdmin(access, auth.user);
  return { db, auth, access, actor: { organizationId: access.organizationId, actorId: auth.user.id } };
}

export async function GET(request) {
  try {
    const ctx = await context(request);
    if (ctx.error) return ctx.error;
    const { db, access, auth } = ctx;
    const params = new URL(request.url).searchParams;
    const view = params.get('view') || 'overview';
    if (view === 'availability') return NextResponse.json(await availabilityMatrix(db, { query: params.get('q') || '' }), { headers });
    if (view === 'orders') return NextResponse.json({ orders: await branchOrders(db) }, { headers });
    if (view === 'activity') return NextResponse.json({ activity: await clubbingActivity(db, access.organizationId) }, { headers });
    const branches = (await onlineBranches(db)).map((b) => ({ ...b, reason_text: b.reason ? reasonText(b.reason) : null }));
    return NextResponse.json({
      groups: await listGroups(db, access.organizationId), branches,
      can_edit: !!access.orgWide && auth.user.role === 'admin',
      multi_branch_checkout: MULTI_BRANCH_CHECKOUT,
      settings: await clubbingSettings(db),
      open_clubbed_orders: await openClubbedOrders(db),
    }, { headers });
  } catch (error) {
    return handleRouteError(error, 'Could not load Clubbing.');
  }
}

/** POST { action: set_clubbing_enabled | save_group | set_status | set_branch_online | set_branch_pickup | set_pickup_settings, ... } */
export async function POST(request) {
  try {
    const ctx = await context(request, { write: true });
    if (ctx.error) return ctx.error;
    const { db, actor } = ctx;
    const body = await request.json().catch(() => ({}));
    if (body.action === 'save_group') return NextResponse.json({ id: await saveGroup(db, actor, body.group || {}) }, { headers });
    if (body.action === 'set_status') { await setGroupStatus(db, actor, body.id, body.status); return NextResponse.json({ ok: true }, { headers }); }
    if (body.action === 'set_branch_pickup') { await setBranchPickup(db, actor, body.location_id, body); return NextResponse.json({ ok: true }, { headers }); }
    if (body.action === 'set_pickup_settings') { await setPickupSettings(db, actor, body); return NextResponse.json({ ok: true }, { headers }); }
    if (body.action === 'set_clubbing_enabled') return NextResponse.json(await setClubbingEnabled(db, actor, body.enabled), { headers });
    if (body.action === 'set_branch_online') { await setBranchOnline(db, actor, body.location_id, body.enabled === true); return NextResponse.json({ ok: true }, { headers }); }
    throw fail('Unknown action.', 400);
  } catch (error) {
    return handleRouteError(error, 'Could not save the change.');
  }
}
