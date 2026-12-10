/**
 * Branch context for operational routes (Phase 3): which branch a request acts
 * at, which stock place it sells from and which register takes its cash.
 *
 * The branch comes from the caller's validated selection (header
 * X-Location-Scope or the saved preference, see scope.js), never from a
 * location id in the request body. Viewing may span several authorized
 * branches; anything that moves stock or money needs exactly one branch.
 *
 * Money policy (approved 2026-12-08): one business day for the company; a
 * branch sale takes its cash on an open register of that branch. The main
 * store keeps today's behaviour. Franchise stores and other legal entities
 * cannot sell here until franchise accounting is approved (Phase 5).
 */
import { ensureLinkedRows } from './schema.js';
import { legacyModulesAllowed, requestSelection } from './scope.js';
import { getDefaultLocation } from '../retail-inventory.js';

const fail = (message, status, code) => Object.assign(new Error(message), { status, code, expose: true });

/** Location types that run a till. The main store always can, whatever its type. */
export const SELLING_TYPES = new Set(['retail_store', 'temporary_outlet']);

/**
 * Same tenant and same company as the main store: may read the company's
 * shared master data (catalog, settings, customers) and work at its branches.
 */
export function companyStaff(access) {
  if (!access?.isDefaultOrganization) return false;
  const entity = access.tree.defaultEntityId;
  return access.tree.locations.some((l) => access.locationIds.includes(Number(l.id))
    && l.ownership === 'company' && Number(l.legal_entity_id) === Number(entity));
}

/**
 * What this request sees and where it acts.
 * { unscoped, access, locationIds, branchId, branch, isMain, legacy }
 * `unscoped` is true only when the location schema is missing (an un-migrated
 * PostgreSQL server): everything then behaves exactly as a single store.
 */
export async function branchScope(db, request, auth) {
  const access = auth?.access;
  if (!access) return { unscoped: true, access: null, locationIds: null, branchId: null, branch: null, isMain: true, legacy: true };
  const selection = await requestSelection(db, request, access, auth.user.id);
  const branchId = selection.locationIds.length === 1 ? Number(selection.locationIds[0]) : null;
  const branch = branchId ? access.tree.locations.find((l) => Number(l.id) === branchId) || null : null;
  return {
    unscoped: false, access, selection, locationIds: selection.locationIds.map(Number), branchId, branch,
    isMain: !!branch && access.isDefaultOrganization && Number(branch.id) === Number(access.defaultLocationId),
    legacy: legacyModulesAllowed(access),
  };
}

async function linkedIds(db, table, locationIds) {
  const mainId = await ensureLinkedRows(db);
  const rows = await db.all(`SELECT id, COALESCE(business_location_id, ?) AS loc FROM ${table}`, [mainId]).catch(() => []);
  const wanted = new Set(locationIds.map(Number));
  return rows.filter((r) => wanted.has(Number(r.loc))).map((r) => Number(r.id));
}

/** Stock places (inventory_locations) of the branches in scope; null = no filter. */
export async function scopePlaceIds(db, ctx) {
  if (ctx.unscoped) return null;
  return linkedIds(db, 'inventory_locations', ctx.locationIds);
}

/** Registers (cash_drawers) of the branches in scope; null = no filter. */
export async function scopeRegisterIds(db, ctx) {
  if (ctx.unscoped) return null;
  return linkedIds(db, 'cash_drawers', ctx.locationIds);
}

/** The one branch an operation acts at. Refuses "All locations" and multi-branch selections. */
export function requireBranch(ctx, action = 'record this') {
  if (ctx.unscoped) return null;
  if (!ctx.branch) throw fail(`Choose a branch in the sidebar to ${action}. “All locations” is for viewing and reports only.`, 409, 'branch_required');
  if (ctx.branch.status !== 'active') throw fail(`${ctx.branch.name} is ${ctx.branch.status}. Reactivate it in Locations before recording anything there.`, 409, 'branch_inactive');
  return ctx.branch;
}

/**
 * Where a sale at the selected branch takes its stock from.
 * { branch, placeId, isMain }. Throws 409 with a reason when the branch cannot sell.
 */
export async function sellingBranch(db, ctx) {
  if (ctx.unscoped) return { branch: null, placeId: Number((await getDefaultLocation(db))?.id) || null, isMain: true };
  const branch = requireBranch(ctx, 'bill a sale');
  if (!ctx.isMain) {
    if (!ctx.access.isDefaultOrganization || branch.ownership !== 'company' || Number(branch.legal_entity_id) !== Number(ctx.access.tree.defaultEntityId)) {
      throw fail(`${branch.name} cannot bill here yet: franchise and other-company accounting is not set up.`, 409, 'branch_not_sellable');
    }
    if (!SELLING_TYPES.has(branch.location_type)) throw fail(`${branch.name} is not a store, so it does not bill sales.`, 409, 'branch_not_sellable');
  }
  const place = ctx.isMain
    ? await getDefaultLocation(db)
    : await db.get('SELECT id FROM inventory_locations WHERE business_location_id = ? AND is_active = 1 AND is_sellable = 1 ORDER BY id LIMIT 1', [branch.id]);
  if (!place) throw fail(`${branch.name} has no sales floor yet. Add one in Locations › Manage, then transfer stock to it.`, 409, 'branch_no_stock_place');
  return { branch, placeId: Number(place.id), isMain: ctx.isMain };
}

/** Stock place to show availability for, without refusing (search, catalog browsing). */
export async function displayPlaceId(db, ctx) {
  try { return (await sellingBranch(db, ctx)).placeId; } catch { return Number((await getDefaultLocation(db))?.id) || null; }
}

/**
 * Register that takes a sale's cash. A branch needs an open register; the main
 * store keeps today's behaviour (null = the existing default register rule).
 */
export async function saleRegisterId(db, sell) {
  if (!sell.branch) return null;
  const mainId = await ensureLinkedRows(db);
  const open = await db.get(`SELECT s.drawer_id FROM drawer_sessions s JOIN cash_drawers d ON d.id = s.drawer_id
    WHERE s.status = 'open' AND COALESCE(d.business_location_id, ?) = ? ORDER BY s.id DESC LIMIT 1`, [mainId, sell.branch.id]).catch(() => null);
  if (open) return Number(open.drawer_id);
  if (sell.isMain) return null;
  throw fail(`Open a register at ${sell.branch.name} before billing.`, 409, 'register_required');
}

/**
 * A sale (held or completed) must belong to a stock place in scope. Returns
 * 404, not 403, so other branches' sale ids cannot be probed.
 */
export async function assertSaleInScope(db, ctx, saleId, { placeId = null } = {}) {
  if (ctx.unscoped) return;
  const sale = await db.get('SELECT id, location_id FROM retail_sales WHERE id = ?', [saleId]);
  if (!sale) return; // the route's own 404
  if (placeId != null) {
    if (Number(sale.location_id) !== Number(placeId)) {
      throw fail('This sale belongs to another branch. Switch to that branch to continue it.', 409, 'sale_other_branch');
    }
    return;
  }
  const places = await scopePlaceIds(db, ctx);
  if (!places.includes(Number(sale.location_id))) throw fail('Sale not found.', 404, 'not_found');
}

/** For routes that are only partly branch-aware: refuse the rest to staff who do not cover every branch. */
export function assertWholeCompany(ctx) {
  if (!ctx.unscoped && !ctx.legacy) throw fail('This part is not split by branch yet, so it is available only to staff who cover every branch.', 403, 'location_scope_unsupported');
}

/** Finance scope of a request (journal filter + report heading). See journal-branch.js. */
export async function branchFinanceScope(db, request, auth) {
  const { financeScope } = await import('./journal-branch.js');
  const ctx = await branchScope(db, request, auth);
  return Object.assign(await financeScope(db, ctx), { ctx });
}
