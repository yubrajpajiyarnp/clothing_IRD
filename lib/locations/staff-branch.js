/**
 * Staff primary branch (People › Staff). No new table: the primary branch is
 * the staff member's location grant flagged `is_primary` in location_access
 * (the same grants Locations › Staff location access manages), and every
 * assignment or move is written to location_audit_log.
 *
 * - Primary branch = where the person works. Other grants stay "authorized
 *   branch access" and are managed in Staff location access.
 * - Assigning never grants organization-wide access. An admin who had the
 *   implicit headquarters access keeps it (made explicit) when given a branch.
 * - Only a headquarters administrator assigns or moves staff between branches.
 *   Other staff managers may only confirm the main store for a new non-admin
 *   employee, which is what such an employee already gets with no grants.
 * - Nothing historical moves: sales keep their stock place, journals their
 *   branch tag, and attendance and payroll carry no branch.
 */
import { ACCESS_ROLES, canAccessLocation, invalidateLocationCache } from './scope.js';
import { getNepaliDateString } from '../time-utils.js';

const fail = (message, status = 400, code) => Object.assign(new Error(message), { status, expose: true, ...(code ? { code } : {}) });

/** The access role a primary-branch grant carries for each staff role. */
export const ROLE_ACCESS = Object.freeze({
  admin: 'store_manager', manager: 'store_manager', cashier: 'cashier', accountant: 'accountant',
  inventory_staff: 'inventory_staff', purchasing_staff: 'purchasing_staff',
});

export const isHqAdmin = (access, user) => !!access?.orgWide && user?.role === 'admin';

const label = (l) => (l ? `${l.name}${l.code ? ` (${l.code})` : ''}` : 'none');

/** Active branches this caller may assign staff to. */
export function assignableBranches(access, user) {
  const active = access.tree.locations.filter((l) => l.status === 'active');
  const list = isHqAdmin(access, user) ? active
    : active.filter((l) => Number(l.id) === Number(access.defaultLocationId) && canAccessLocation(access, l.id));
  return list.map((l) => ({ id: Number(l.id), name: l.name, code: l.code, is_main: Number(l.is_default) === 1, ownership: l.ownership }));
}

/**
 * Primary branch of each user, from their active grants:
 * - assigned:     a location grant flagged primary;
 * - single_grant: exactly one location granted and no wider grant except headquarters;
 * - default:      a non-admin with no grants works at the main store (how access already treats them);
 * - otherwise none, flagged for an administrator to review. Nothing is written here.
 */
export async function primaryBranches(db, access, users) {
  const grants = await db.all(`SELECT id, user_id, scope_type, scope_id, is_primary FROM location_access
    WHERE organization_id = ? AND revoked_at IS NULL ORDER BY id`, [access.organizationId]);
  const byUser = new Map();
  for (const g of grants) {
    if (!byUser.has(Number(g.user_id))) byUser.set(Number(g.user_id), []);
    byUser.get(Number(g.user_id)).push(g);
  }
  const names = new Map(access.tree.locations.map((l) => [Number(l.id), l]));
  const out = new Map();
  for (const u of users) {
    const mine = byUser.get(Number(u.id)) || [];
    const locs = mine.filter((g) => g.scope_type === 'location');
    const flagged = locs.find((g) => Number(g.is_primary) === 1);
    const wider = mine.some((g) => !['location', 'organization'].includes(g.scope_type));
    const distinct = [...new Set(locs.map((g) => Number(g.scope_id)))];
    let id = null; let basis = null; let grantId = null;
    if (flagged) { id = Number(flagged.scope_id); basis = 'assigned'; grantId = flagged.id; }
    else if (distinct.length === 1 && !wider) { id = distinct[0]; basis = 'single_grant'; grantId = locs.length === 1 ? locs[0].id : null; }
    else if (!mine.length && u.role !== 'admin') { id = access.defaultLocationId != null ? Number(access.defaultLocationId) : null; basis = id ? 'default' : null; }
    const loc = id != null ? names.get(id) : null;
    out.set(Number(u.id), {
      primary_location_id: loc ? id : null, primary_location_name: loc?.name || null, primary_location_code: loc?.code || null,
      primary_basis: loc ? basis : null, primary_grant_id: grantId,
      needs_branch_review: !loc, headquarters: mine.some((g) => g.scope_type === 'organization') || (!mine.length && u.role === 'admin'),
    });
  }
  return out;
}

/**
 * Assign or move a staff member's primary branch inside the caller's
 * transaction. Returns { changed, from, to }.
 */
export async function setPrimaryBranch(tx, access, actor, { userId, locationId, reason = '' }) {
  const loc = access.tree.locations.find((l) => Number(l.id) === Number(locationId));
  if (!loc || loc.status !== 'active') throw fail('Choose an active branch.', 400, 'branch_required');
  const target = await tx.get('SELECT id, role, full_name, organization_id FROM users WHERE id = ?', [userId]);
  if (!target || (target.organization_id != null && Number(target.organization_id) !== Number(access.organizationId))) throw fail('Staff member not found in this organization.', 404);
  const grants = await tx.all('SELECT id, scope_type, scope_id, access_role, is_primary FROM location_access WHERE user_id = ? AND organization_id = ? AND revoked_at IS NULL ORDER BY id',
    [target.id, access.organizationId]);
  const current = (await primaryBranches(tx, access, [target])).get(Number(target.id));
  const from = current.primary_location_id != null ? access.tree.locations.find((l) => Number(l.id) === current.primary_location_id) : null;
  if (current.primary_location_id === Number(loc.id) && current.primary_basis === 'assigned') return { changed: false, from, to: loc };

  const hq = isHqAdmin(access, actor);
  const isMain = Number(loc.id) === Number(access.defaultLocationId);
  if (!hq) {
    // Without headquarters rights the only allowed choice is the one the system already makes.
    if (!(isMain && target.role !== 'admin' && !grants.length && canAccessLocation(access, loc.id))) {
      throw fail('Only a headquarters administrator can assign staff to other branches or move them between branches.', 403, 'branch_forbidden');
    }
    await logChange(tx, access, actor, target, from, loc, reason);
    return { changed: true, from, to: loc };
  }

  // An admin with the implicit headquarters access keeps it once they hold any grant.
  if (target.role === 'admin' && !grants.length) {
    await tx.run(`INSERT INTO location_access (user_id, organization_id, scope_type, scope_id, access_role, is_primary, granted_by)
      VALUES (?, ?, 'organization', ?, 'hq_admin', 0, ?)`, [target.id, access.organizationId, access.organizationId, actor.id]);
  }
  // The old primary grant ends (kept as history); other branch access stays.
  if (current.primary_grant_id && current.primary_location_id !== Number(loc.id)) {
    await tx.run('UPDATE location_access SET revoked_at = CURRENT_TIMESTAMP, revoked_by = ? WHERE id = ?', [actor.id, current.primary_grant_id]);
  }
  await tx.run('UPDATE location_access SET is_primary = 0 WHERE user_id = ? AND organization_id = ? AND revoked_at IS NULL', [target.id, access.organizationId]);
  const role = ROLE_ACCESS[target.role] || 'store_manager';
  const existing = grants.find((g) => g.scope_type === 'location' && Number(g.scope_id) === Number(loc.id) && g.id !== current.primary_grant_id)
    || (current.primary_location_id === Number(loc.id) && current.primary_grant_id ? { id: current.primary_grant_id } : null);
  if (existing) await tx.run('UPDATE location_access SET is_primary = 1 WHERE id = ?', [existing.id]);
  else {
    if (!ACCESS_ROLES[role]) throw fail('No access role for this staff role.');
    await tx.run(`INSERT INTO location_access (user_id, organization_id, scope_type, scope_id, access_role, is_primary, granted_by)
      VALUES (?, ?, 'location', ?, ?, 1, ?)`, [target.id, access.organizationId, loc.id, role, actor.id]);
  }
  if (target.organization_id == null) await tx.run('UPDATE users SET organization_id = ? WHERE id = ?', [access.organizationId, target.id]);
  await logChange(tx, access, actor, target, from, loc, reason);
  return { changed: true, from, to: loc };
}

async function logChange(tx, access, actor, target, from, to, reason) {
  const effective = getNepaliDateString();
  const why = String(reason || '').trim().slice(0, 200);
  const fields = { from_location_id: from ? Number(from.id) : null, to_location_id: Number(to.id), effective_date: effective, reason: why || null };
  const summary = from && Number(from.id) !== Number(to.id)
    ? `${target.full_name}: primary branch ${label(from)} → ${label(to)} from ${effective}${why ? `. Reason: ${why}` : ''}`
    : `${target.full_name}: primary branch ${label(to)} from ${effective}${why ? `. Reason: ${why}` : ''}`;
  await tx.run(`INSERT INTO location_audit_log (organization_id, business_location_id, actor_id, action, entity_type, entity_id, changed_fields, summary)
    VALUES (?, ?, ?, ?, 'staff_primary_branch', ?, ?, ?)`, [access.organizationId, to.id, actor.id, from && Number(from.id) !== Number(to.id) ? 'primary_branch_changed' : 'primary_branch_assigned',
    target.id, JSON.stringify(fields), summary.slice(0, 300)]);
}

/** A staff member's primary-branch history, newest first. */
export async function primaryBranchHistory(db, access, userId) {
  const rows = await db.all(`SELECT l.id, l.action, l.changed_fields, l.summary, l.created_at, a.full_name AS actor_name
    FROM location_audit_log l LEFT JOIN users a ON a.id = l.actor_id
    WHERE l.organization_id = ? AND l.entity_type = 'staff_primary_branch' AND l.entity_id = ? ORDER BY l.id DESC`, [access.organizationId, userId]);
  const names = new Map(access.tree.locations.map((l) => [Number(l.id), label(l)]));
  return rows.map((r) => {
    let f = {};
    try { f = JSON.parse(r.changed_fields || '{}') || {}; } catch { /* old row */ }
    return { id: r.id, action: r.action, from: f.from_location_id ? names.get(Number(f.from_location_id)) || null : null, to: names.get(Number(f.to_location_id)) || null,
      effective_date: f.effective_date || null, reason: f.reason || null, by: r.actor_name || null, at: r.created_at, summary: r.summary };
  });
}

export function afterPrimaryBranchChange() { invalidateLocationCache(); }
