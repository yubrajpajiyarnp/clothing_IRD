/**
 * Location scope: who may see and act on which business locations.
 *
 * Every location-aware endpoint goes through here; nothing trusts a location
 * the browser sends. The browser's choice (the header switcher) is only a
 * request: it is checked against the caller's grants on every call.
 *
 * Grants (location_access) are scoped to an organization, a legal entity, a
 * franchise operator, a region (with its sub-regions) or one location. A grant
 * only counts inside the user's own organization, so one tenant's grant can
 * never reach another tenant's locations.
 *
 * Backward compatibility: a user with no grants keeps today's behaviour. An
 * admin is a headquarters administrator of their organization; everyone else
 * works at the organization's default location.
 */
import { ensureLocationSchema } from './schema.js';

export const SCOPE_TYPES = ['organization', 'legal_entity', 'franchise_operator', 'region', 'location'];
export const ACCESS_ROLES = {
  org_owner: 'Organization owner',
  hq_admin: 'Headquarters administrator',
  regional_manager: 'Regional manager',
  franchise_owner: 'Franchise owner',
  franchise_manager: 'Franchise manager',
  store_manager: 'Store manager',
  accountant: 'Accountant',
  warehouse_manager: 'Warehouse manager',
  purchasing_staff: 'Purchasing staff',
  inventory_staff: 'Inventory staff',
  cashier: 'Cashier',
};

const deny = (message, status = 403, code = 'location_forbidden') => Object.assign(new Error(message), { status, code, expose: true });

/* ---------------------------------------------------------------- cache -- */
// Small per-process cache of each organization's location tree. Writers call
// invalidateLocationCache(); other workers pick changes up within TTL_MS.
const TTL_MS = 10_000;
const treeCache = new Map();
let defaultOrgCache = null;
export function invalidateLocationCache() { treeCache.clear(); defaultOrgCache = null; }

export async function defaultOrganization(db) {
  if (defaultOrgCache && Date.now() - defaultOrgCache.at < TTL_MS) return defaultOrgCache.row;
  await ensureLocationSchema(db);
  const row = await db.get('SELECT id, code, name FROM organizations WHERE is_default = 1 ORDER BY id LIMIT 1');
  defaultOrgCache = { at: Date.now(), row };
  return row;
}

/** Every location of an organization with the ids it is grouped by. */
export async function organizationTree(db, organizationId) {
  const hit = treeCache.get(organizationId);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.tree;
  await ensureLocationSchema(db);
  const [locations, regions] = await Promise.all([
    db.all(`SELECT id, organization_id, legal_entity_id, brand_id, franchise_operator_id, region_id, code, name, location_type, ownership, status, is_default
      FROM business_locations WHERE organization_id = ? ORDER BY is_default DESC, name, id`, [organizationId]),
    db.all('SELECT id, parent_id FROM regions WHERE organization_id = ?', [organizationId]),
  ]);
  const defaultLocationId = locations.find((l) => Number(l.is_default) === 1)?.id ?? null;
  const entity = await db.get('SELECT id FROM legal_entities WHERE organization_id = ? AND is_default = 1 ORDER BY id LIMIT 1', [organizationId]);
  const tree = { organizationId, locations, regions, defaultLocationId, defaultEntityId: entity?.id ?? null,
    operationalIds: await operationalLocationIds(db, organizationId, defaultLocationId) };
  treeCache.set(organizationId, { at: Date.now(), tree });
  return tree;
}

/**
 * Locations that hold operational records: a register or a stock place. Only
 * the default organization has those tables' rows; an unlinked row belongs to
 * its main location. Used by the legacy gate below.
 */
async function operationalLocationIds(db, organizationId, defaultLocationId) {
  const org = await defaultOrganization(db);
  if (Number(org?.id) !== Number(organizationId) || defaultLocationId == null) return [];
  const ids = new Set([Number(defaultLocationId)]);
  for (const table of ['inventory_locations', 'cash_drawers']) {
    const rows = await db.all(`SELECT DISTINCT business_location_id AS id FROM ${table} WHERE business_location_id IS NOT NULL`).catch(() => []);
    for (const r of rows) ids.add(Number(r.id));
  }
  return [...ids];
}

/** Region ids under (and including) a region. */
function regionDescendants(regions, rootId) {
  const out = new Set([Number(rootId)]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const r of regions) if (r.parent_id != null && out.has(Number(r.parent_id)) && !out.has(Number(r.id))) { out.add(Number(r.id)); grew = true; }
  }
  return out;
}

/** Location ids a (scope_type, scope_id) covers within one organization's tree. */
export function locationsInScope(tree, scopeType, scopeId) {
  const id = Number(scopeId);
  const pick = (test) => tree.locations.filter(test).map((l) => Number(l.id));
  switch (scopeType) {
    case 'organization': return id === Number(tree.organizationId) ? pick(() => true) : [];
    case 'legal_entity': return pick((l) => Number(l.legal_entity_id) === id);
    case 'franchise_operator': return pick((l) => Number(l.franchise_operator_id) === id);
    case 'region': { const set = regionDescendants(tree.regions, id); return pick((l) => l.region_id != null && set.has(Number(l.region_id))); }
    case 'location': return pick((l) => Number(l.id) === id);
    default: return [];
  }
}

/* --------------------------------------------------------------- access -- */

/**
 * What this user may reach. Pure data; callers decide what to do with it.
 * { organizationId, isDefaultOrganization, orgWide, locationIds: number[], grants, implicit, defaultLocationId }
 */
export async function getLocationAccess(db, user) {
  if (!user?.id) throw deny('Please sign in again to continue.', 401, 'unauthenticated');
  const org = await defaultOrganization(db);
  const row = await db.get('SELECT organization_id FROM users WHERE id = ?', [user.id]);
  const organizationId = Number(row?.organization_id ?? org?.id);
  const tree = await organizationTree(db, organizationId);
  const grants = await db.all(`SELECT id, scope_type, scope_id, access_role, register_id, is_primary FROM location_access
    WHERE user_id = ? AND organization_id = ? AND revoked_at IS NULL ORDER BY is_primary DESC, id`, [user.id, organizationId]);
  let effective = grants;
  let implicit = false;
  if (!grants.length) {
    implicit = true;
    effective = user.role === 'admin'
      ? [{ scope_type: 'organization', scope_id: organizationId, access_role: 'hq_admin', implicit: true }]
      : tree.defaultLocationId ? [{ scope_type: 'location', scope_id: tree.defaultLocationId, access_role: user.role, implicit: true }] : [];
  }
  const ids = new Set();
  for (const g of effective) for (const id of locationsInScope(tree, g.scope_type, g.scope_id)) ids.add(id);
  const orgWide = effective.some((g) => g.scope_type === 'organization' && Number(g.scope_id) === organizationId);
  return {
    organizationId,
    isDefaultOrganization: Number(organizationId) === Number(org?.id),
    orgWide,
    locationIds: [...ids],
    grants: effective,
    implicit,
    defaultLocationId: tree.defaultLocationId,
    tree,
  };
}

export function canAccessLocation(access, locationId) {
  return access.locationIds.includes(Number(locationId));
}

export function assertLocationAccess(access, locationId) {
  if (!canAccessLocation(access, locationId)) throw deny('You do not have access to that location.');
}

/**
 * Modules not yet split by branch (reports, finance, dashboard …) return the
 * whole company's records: every branch that holds a register or stock place.
 * A caller may use them only when all of those branches are inside their
 * scope. In a single-store business that is just the main store, so nothing
 * changes; once a branch operates, staff limited to some branches are refused
 * instead of shown other branches' figures.
 */
export function legacyModulesAllowed(access) {
  if (!access.isDefaultOrganization || access.defaultLocationId == null || !canAccessLocation(access, access.defaultLocationId)) return false;
  return (access.tree.operationalIds || []).every((id) => canAccessLocation(access, id));
}

/* ------------------------------------------------------------ selection -- */

const parseScope = (value) => {
  if (!value || value === 'all') return { type: 'all', id: null };
  const [type, raw] = String(value).split(':');
  const id = Number(raw);
  if (!SCOPE_TYPES.includes(type) || !Number.isInteger(id) || id <= 0) throw deny('Unknown location selection.', 400, 'bad_scope');
  return { type, id };
};

/**
 * Turn a requested scope ("all", "location:5", "region:2", …) into the
 * location ids it covers for this user. A scope is allowed only when every
 * location in it is inside the user's access; "all" means all authorized.
 */
export function resolveSelection(access, requested) {
  const { type, id } = typeof requested === 'object' && requested ? requested : parseScope(requested);
  if (type === 'all') return { type: 'all', id: null, locationIds: [...access.locationIds] };
  const ids = locationsInScope(access.tree, type, id);
  if (!ids.length || ids.some((x) => !canAccessLocation(access, x))) throw deny('You do not have access to that location selection.');
  return { type, id, locationIds: ids };
}

/** The selection for this request: header X-Location-Scope, else the saved preference, else all authorized. */
export async function requestSelection(db, request, access, userId) {
  const header = request?.headers?.get?.('x-location-scope');
  if (header) return resolveSelection(access, header);
  const pref = await db.get('SELECT scope_type, scope_id FROM location_preferences WHERE user_id = ?', [userId]);
  if (pref) {
    try { return resolveSelection(access, pref.scope_type === 'all' ? 'all' : `${pref.scope_type}:${pref.scope_id}`); } catch { /* a revoked grant falls back */ }
  }
  // No saved choice: the main store when the user may use it, else their only branch, else everything they cover.
  const start = access.defaultLocationId && canAccessLocation(access, access.defaultLocationId) ? access.defaultLocationId
    : access.locationIds?.length === 1 ? access.locationIds[0] : null;
  if (start) {
    try { return resolveSelection(access, `location:${start}`); } catch { /* fall through */ }
  }
  return resolveSelection(access, 'all');
}

/** Switcher options: only scopes the user fully covers. */
export async function selectionOptions(db, access) {
  const t = access.tree;
  const inScope = (type, id) => { const ids = locationsInScope(t, type, id); return ids.length > 0 && ids.every((x) => canAccessLocation(access, x)); };
  const [entities, regions, operators, org] = await Promise.all([
    db.all('SELECT id, legal_name AS name FROM legal_entities WHERE organization_id = ? ORDER BY is_default DESC, legal_name', [t.organizationId]),
    db.all("SELECT id, name FROM regions WHERE organization_id = ? AND status = 'active' ORDER BY name", [t.organizationId]),
    db.all('SELECT id, name FROM franchise_operators WHERE organization_id = ? ORDER BY name', [t.organizationId]),
    db.get('SELECT id, name FROM organizations WHERE id = ?', [t.organizationId]),
  ]);
  const options = [{ value: 'all', label: access.orgWide ? 'All locations' : 'All my locations', group: 'All', kind: 'all' }];
  if (access.orgWide && org) options.push({ value: `organization:${org.id}`, label: org.name, group: 'Organization' });
  for (const e of entities) if (inScope('legal_entity', e.id)) options.push({ value: `legal_entity:${e.id}`, label: e.name, group: 'Legal entity' });
  for (const r of regions) if (inScope('region', r.id)) options.push({ value: `region:${r.id}`, label: r.name, group: 'Region' });
  for (const o of operators) if (inScope('franchise_operator', o.id)) options.push({ value: `franchise_operator:${o.id}`, label: o.name, group: 'Franchise' });
  const groupOf = (l) => (l.ownership === 'franchise' ? 'Franchise store' : ['warehouse', 'distribution_centre', 'fulfillment_centre'].includes(l.location_type) ? 'Warehouse' : 'Store');
  for (const l of t.locations) if (canAccessLocation(access, l.id) && l.status !== 'archived') {
    options.push({ value: `location:${l.id}`, label: `${l.name} (${l.code})`, group: groupOf(l), status: l.status,
      kind: 'location', name: l.name, code: l.code, ownership: l.ownership, location_type: l.location_type, is_main: Number(l.is_default) === 1 });
  }
  return options;
}
