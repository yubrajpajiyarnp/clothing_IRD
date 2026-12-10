/**
 * Clubbing: which branches may fulfil one online order together.
 *
 * The single authority for online branch eligibility and branch compatibility.
 * Stock comes from the existing inventory read (`availableOnline`: sellable
 * stock at the branch's sales floor, less live reservations). Nothing here
 * posts stock, money or journals.
 *
 * Rules:
 * - A bag with one branch is always compatible (that branch must be eligible).
 * - Several branches are compatible only if ONE active group contains every
 *   one of them (no transitive chaining across overlapping groups), within the
 *   group's branch limit, and all of them belong to the same legal entity.
 * - The main store sells online by default (today's behaviour). Every other
 *   branch is off until an administrator turns it on.
 * - Franchise / other-entity branches can be grouped, but never sold online:
 *   cross-entity settlement is not supported.
 * - In hybrid sync mode, branch stock that this node does not own is not
 *   confirmed, so those branches are shown as "being confirmed" and cannot be
 *   chosen.
 *
 * Approved policy (2026-12-09): a multi-branch order is consolidated through
 * Transfers into the dispatch branch, which records the one sale. Stage 1
 * blocks multi-branch checkout until that flow is built.
 */
import { ensureColumn } from '@/lib/db/schema-helpers.js';
import { getDefaultLocation } from '@/lib/retail-inventory.js';
import { defaultOrganization, organizationTree, invalidateLocationCache } from '@/lib/locations/scope.js';
import { ensureLocationSchema } from '@/lib/locations/schema.js';
import { SELLING_TYPES } from '@/lib/locations/branch.js';
import { reservationIsLive } from '@/lib/retail-reservations.js';

const bad = (message, status = 400, code) => Object.assign(new Error(message), { status, expose: true, code });
const ensured = new WeakSet();
export const SHIPMENT_MODES = ['COMBINED', 'SEPARATE'];
export const GROUP_STATUSES = ['ACTIVE', 'INACTIVE', 'ARCHIVED'];
/** Home delivery from several branches (consolidation at a dispatch branch) is not built: several branches combine only for store pickup. */
export const MULTI_BRANCH_CHECKOUT = false;
export const PICKUP_MODES = ['ANY', 'LISTED', 'OFF'];

/** SQLite tables and columns. PostgreSQL: migration 018. */
export async function ensureClubbingSchema(db) {
  if (!db || ensured.has(db)) return;
  await ensureLocationSchema(db);
  if (db.driver !== 'postgres') {
    for (const sql of [
      `CREATE TABLE IF NOT EXISTS clubbing_groups (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL, name TEXT NOT NULL,
        description TEXT, status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','INACTIVE','ARCHIVED')),
        consolidation_location_id INTEGER, shipment_mode TEXT NOT NULL DEFAULT 'COMBINED' CHECK (shipment_mode IN ('COMBINED','SEPARATE')),
        max_branches INTEGER, delivery_coverage TEXT, revision INTEGER NOT NULL DEFAULT 1, created_by INTEGER, updated_by INTEGER,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (organization_id, name))`,
      `CREATE TABLE IF NOT EXISTS clubbing_group_members (group_id INTEGER NOT NULL, location_id INTEGER NOT NULL, added_by INTEGER,
        added_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (group_id, location_id))`,
      `CREATE TABLE IF NOT EXISTS branch_online_settings (location_id INTEGER PRIMARY KEY, online_enabled INTEGER NOT NULL DEFAULT 0,
        updated_by INTEGER, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
      'CREATE INDEX IF NOT EXISTS idx_clubbing_members_location ON clubbing_group_members (location_id)',
    ]) await db.run(sql);
    await ensureColumn(db, 'retail_online_orders', 'fulfillment_snapshot', 'TEXT');
    await ensureColumn(db, 'retail_online_order_lines', 'location_id', 'INTEGER');
    // Store pickup (Click & Collect): migration 019 on PostgreSQL.
    for (const sql of [
      `CREATE TABLE IF NOT EXISTS clubbing_settings (id INTEGER PRIMARY KEY CHECK (id = 1), pickup_enabled INTEGER NOT NULL DEFAULT 1,
        pickup_verification TEXT NOT NULL DEFAULT 'code' CHECK (pickup_verification IN ('code','none')), updated_by INTEGER, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
      `CREATE TABLE IF NOT EXISTS clubbing_group_pickup (group_id INTEGER NOT NULL, location_id INTEGER NOT NULL, PRIMARY KEY (group_id, location_id))`,
      `CREATE TABLE IF NOT EXISTS online_order_transfers (order_id INTEGER NOT NULL, transfer_id INTEGER NOT NULL, source_location_id INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (order_id, transfer_id))`,
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_online_order_transfers_transfer ON online_order_transfers (transfer_id)',
    ]) await db.run(sql);
    for (const [table, column, type] of [
      ['clubbing_groups', 'pickup_mode', "TEXT NOT NULL DEFAULT 'ANY'"], ['clubbing_groups', 'prep_hours', 'INTEGER'],
      ['branch_online_settings', 'pickup_enabled', 'INTEGER'], ['branch_online_settings', 'pickup_hours', 'TEXT'], ['branch_online_settings', 'pickup_instructions', 'TEXT'],
      ['retail_online_orders', 'pickup_location_id', 'INTEGER'], ['retail_online_orders', 'pickup_code', 'TEXT'],
      ['retail_online_orders', 'collected_by', 'INTEGER'], ['retail_online_orders', 'collected_at', 'TEXT'],
      ['clubbing_settings', 'clubbing_enabled', 'INTEGER'],
    ]) await ensureColumn(db, table, column, type);
    // Global Clubbing switch (migration 020): off for new installs, on where groups already exist.
    await db.run(`INSERT OR IGNORE INTO clubbing_settings (id, pickup_enabled, pickup_verification, clubbing_enabled)
      VALUES (1, 1, 'code', CASE WHEN EXISTS (SELECT 1 FROM clubbing_groups) THEN 1 ELSE 0 END)`);
    await db.run('UPDATE clubbing_settings SET clubbing_enabled = CASE WHEN EXISTS (SELECT 1 FROM clubbing_groups) THEN 1 ELSE 0 END WHERE id = 1 AND clubbing_enabled IS NULL');
  }
  ensured.add(db);
}

/* ------------------------------------------------------------- branches -- */

/** Hybrid mode: only the node's own stock is confirmed. The main store is the node's own. */
const hybridUnverified = (branch) => !!process.env.SYNC_NODE_ROLE && !branch.is_main;

/**
 * Every location of the default organization (the online store's), with its
 * sales floor and whether customers may choose it now. `reason` explains why not.
 */
export async function onlineBranches(db) {
  await ensureClubbingSchema(db);
  const org = await defaultOrganization(db);
  if (!org) return [];
  const tree = await organizationTree(db, org.id);
  const rows = await db.all('SELECT location_id, online_enabled, pickup_enabled, pickup_hours, pickup_instructions FROM branch_online_settings').catch(() => db.all('SELECT location_id, online_enabled FROM branch_online_settings'));
  const settings = new Map(rows.map((r) => [Number(r.location_id), Number(r.online_enabled) === 1]));
  const pickupRows = new Map(rows.map((r) => [Number(r.location_id), r]));
  const main = await getDefaultLocation(db);
  const places = new Map((await db.all('SELECT business_location_id, MIN(id) AS id FROM inventory_locations WHERE is_active = 1 AND is_sellable = 1 AND business_location_id IS NOT NULL GROUP BY business_location_id'))
    .map((r) => [Number(r.business_location_id), Number(r.id)]));
  return tree.locations.map((l) => {
    const isMain = Number(l.is_default) === 1;
    const enabled = settings.has(Number(l.id)) ? settings.get(Number(l.id)) : isMain;
    const placeId = isMain ? Number(main?.id) || null : places.get(Number(l.id)) || null;
    const sameEntity = l.ownership === 'company' && Number(l.legal_entity_id) === Number(tree.defaultEntityId);
    let reason = null;
    if (l.status !== 'active') reason = 'inactive';
    else if (!sameEntity) reason = 'other_entity';
    else if (!isMain && !SELLING_TYPES.has(l.location_type)) reason = 'not_a_store';
    else if (!placeId) reason = 'no_stock_place';
    else if (!enabled) reason = 'online_off';
    const branch = { id: Number(l.id), name: l.name, code: l.code, is_main: isMain, status: l.status, ownership: l.ownership,
      legal_entity_id: l.legal_entity_id == null ? null : Number(l.legal_entity_id), location_type: l.location_type, place_id: placeId, online_enabled: enabled };
    if (!reason && hybridUnverified(branch)) reason = 'unverified';
    // Collection point: same base rules; pickup on/off defaults to the branch's online switch.
    const p = pickupRows.get(Number(l.id));
    const pickupOn = p?.pickup_enabled == null ? enabled : Number(p.pickup_enabled) === 1;
    let pickupReason = null;
    if (l.status !== 'active') pickupReason = 'inactive';
    else if (!sameEntity) pickupReason = 'other_entity';
    else if (!isMain && !SELLING_TYPES.has(l.location_type)) pickupReason = 'not_a_store';
    else if (!placeId) pickupReason = 'no_stock_place';
    else if (!pickupOn) pickupReason = 'pickup_off';
    else if (hybridUnverified(branch)) pickupReason = 'unverified';
    return { ...branch, eligible: !reason, reason, pickup_enabled: pickupOn, pickup_ok: !pickupReason, pickup_reason: pickupReason,
      address: [l.address, l.city].filter(Boolean).join(', ') || null, phone: l.phone || null,
      pickup_hours: p?.pickup_hours || l.business_hours || null, pickup_instructions: p?.pickup_instructions || null };
  });
}

const REASONS = {
  inactive: 'This branch is not open.', other_entity: 'Franchise and other-company branches cannot take online orders yet.',
  not_a_store: 'This location is not a store.', no_stock_place: 'This branch has no sales floor yet.',
  online_off: 'Online orders are switched off for this branch.', unverified: 'Stock at this branch is being confirmed.',
  pickup_off: 'Store pickup is switched off for this branch.',
};
export const reasonText = (code) => REASONS[code] || 'Not available.';

/** Active groups (with members) of the organization. */
async function activeGroups(db, organizationId) {
  // Clubbing switched off: no group combines branches. Groups are kept, untouched, for when it is switched back on.
  if (!(await clubbingSettings(db)).clubbing_enabled) return [];
  const groups = await db.all("SELECT * FROM clubbing_groups WHERE organization_id = ? AND status = 'ACTIVE' ORDER BY id", [organizationId]);
  if (!groups.length) return [];
  const ids = groups.map((g) => g.id);
  const members = await db.all(`SELECT group_id, location_id FROM clubbing_group_members WHERE group_id IN (${ids.map(() => '?').join(',')})`, ids);
  const points = await db.all(`SELECT group_id, location_id FROM clubbing_group_pickup WHERE group_id IN (${ids.map(() => '?').join(',')})`, ids).catch(() => []);
  const setOf = (rows, g) => new Set(rows.filter((m) => Number(m.group_id) === Number(g.id)).map((m) => Number(m.location_id)));
  return groups.map((g) => ({ ...g, pickup_mode: g.pickup_mode || 'ANY', members: setOf(members, g), points: setOf(points, g) }));
}

/**
 * Can these branches fulfil one order together? One group must hold them all.
 * Returns { ok, group } — group is null for a single branch.
 */
export async function branchesCompatible(db, branchIds, { branches = null, groups = null } = {}) {
  const ids = [...new Set(branchIds.map(Number))];
  if (ids.length <= 1) return { ok: true, group: null };
  const list = branches || await onlineBranches(db);
  const byId = new Map(list.map((b) => [b.id, b]));
  const entities = new Set(ids.map((id) => byId.get(id)?.legal_entity_id));
  if (entities.size !== 1 || ids.some((id) => byId.get(id)?.ownership !== 'company')) return { ok: false, group: null, reason: 'other_entity' };
  const org = await defaultOrganization(db);
  const candidates = groups || await activeGroups(db, org.id);
  const group = candidates.find((g) => ids.every((id) => g.members.has(id)) && (g.max_branches == null || ids.length <= Number(g.max_branches)));
  return group ? { ok: true, group: { id: Number(group.id), name: group.name, revision: Number(group.revision) } } : { ok: false, group: null, reason: 'not_clubbed' };
}

export async function clubbingSettings(db) {
  await ensureClubbingSchema(db);
  const row = await db.get('SELECT pickup_enabled, pickup_verification, clubbing_enabled FROM clubbing_settings WHERE id = 1').catch(() => null);
  // Read on every request (no cache), inside the caller's transaction when there is one. Unknown = off (fail closed).
  return { clubbing_enabled: Number(row?.clubbing_enabled) === 1,
    pickup_enabled: row ? Number(row.pickup_enabled) === 1 : true, pickup_verification: row?.pickup_verification || 'code' };
}

/** May collection at `pickupId` happen through group `g`? */
const groupAllowsPickup = (g, pickupId) => g.pickup_mode !== 'OFF'
  && (g.pickup_mode === 'LISTED' ? g.points.has(pickupId) : g.members.has(pickupId) || g.points.has(pickupId));

/**
 * Pickup branches for a whole bag supplied by `supplyingIds`. The pickup branch
 * need not hold any of the stock. Collecting at the only supplying branch needs
 * no group; anything else needs one ACTIVE group (pickup not OFF) holding every
 * supplying branch and allowing that collection point. Same legal entity only.
 * Returns [{ id, name, address, pickup_hours, pickup_instructions, needs_transfer, group, prep_hours }].
 */
export async function pickupOptions(db, supplyingIds, { branches = null, groups = null } = {}) {
  const ids = [...new Set(supplyingIds.map(Number))];
  const settings = await clubbingSettings(db);
  if (!ids.length || !settings.pickup_enabled) return [];
  const list = branches || await onlineBranches(db);
  const byId = new Map(list.map((b) => [b.id, b]));
  const supply = ids.map((id) => byId.get(id));
  if (supply.some((b) => !b)) return [];
  const entity = supply[0].legal_entity_id;
  if (supply.some((b) => b.legal_entity_id !== entity || b.ownership !== 'company')) return [];
  const org = await defaultOrganization(db);
  const candidates = groups || await activeGroups(db, org.id);
  const fitting = candidates.filter((g) => ids.every((id) => g.members.has(id)) && (g.max_branches == null || ids.length <= Number(g.max_branches)));
  const out = new Map();
  const add = (b, group) => {
    if (!b?.pickup_ok || b.legal_entity_id !== entity || b.ownership !== 'company' || out.has(b.id)) return;
    out.set(b.id, { id: b.id, name: b.name, address: b.address, phone: b.phone, pickup_hours: b.pickup_hours, pickup_instructions: b.pickup_instructions,
      place_id: b.place_id, needs_transfer: !(ids.length === 1 && ids[0] === b.id),
      group: group ? { id: Number(group.id), name: group.name, revision: Number(group.revision) } : null, prep_hours: group?.prep_hours == null ? null : Number(group.prep_hours) });
  };
  if (ids.length === 1) add(byId.get(ids[0]), null);
  for (const g of fitting) for (const b of list) if (groupAllowsPickup(g, b.id)) add(b, g);
  return [...out.values()];
}

/** Sellable stock at one sales floor, less live reservations (the existing online availability rule). */
async function availableAt(db, variantIds, placeId) {
  const { getSellableStockBulk } = await import('@/lib/retail-inventory.js');
  const ids = [...new Set(variantIds.map(Number))];
  if (!ids.length || !placeId) return {};
  const stock = await getSellableStockBulk(db, ids, { locationId: placeId });
  const reserved = await db.all(`SELECT variant_id, SUM(quantity) AS quantity FROM inventory_reservations WHERE location_id = ? AND variant_id IN (${ids.map(() => '?').join(',')})
    AND status = 'ACTIVE' AND (expires_at IS NULL OR ${reservationIsLive(db)}) GROUP BY variant_id`, [placeId, ...ids]);
  const out = {};
  for (const id of ids) out[id] = Number(stock[id] || 0);
  for (const row of reserved) out[row.variant_id] = Math.max(0, out[row.variant_id] - Number(row.quantity));
  return out;
}

/** Best availability of each variant at any branch a customer may choose (product page and catalog). */
export async function bestOnlineAvailability(db, variantIds) {
  const branches = (await onlineBranches(db)).filter((b) => b.eligible);
  const best = {};
  for (const b of branches) {
    const stock = await availableAt(db, variantIds, b.place_id);
    for (const [id, n] of Object.entries(stock)) best[id] = Math.max(best[id] || 0, n);
  }
  return best;
}

/** The bag's branch for a line: an explicit choice, else the main store (bags saved before branches). */
const lineBranch = (line, mainId) => (line.branch_id == null ? mainId : Number(line.branch_id));

const CLUBBING_OFF = 'Ordering from several branches together is temporarily unavailable.';

/**
 * Public: which branches can supply this exact SKU and quantity, and which of
 * them combine with the branches already in the bag. Never returns quantities.
 */
export async function branchAvailability(db, { variantId, quantity = 1, bag = [] } = {}) {
  const id = Number(variantId);
  const qty = Number(quantity);
  if (!Number.isSafeInteger(id) || id < 1 || !Number.isInteger(qty) || qty < 1 || qty > 99) throw bad('Choose a valid option and quantity.');
  const branches = await onlineBranches(db);
  const main = branches.find((b) => b.is_main);
  const org = await defaultOrganization(db);
  const groups = await activeGroups(db, org.id);
  const clubbing = (await clubbingSettings(db)).clubbing_enabled;
  const bagLines = Array.isArray(bag) ? bag.slice(0, 50) : [];
  const bagBranches = [...new Set(bagLines.map((l) => lineBranch(l, main?.id)).filter(Boolean))];
  // Quantity already in the bag for this SKU at each branch counts against its stock.
  const inBag = new Map();
  for (const l of bagLines) if (Number(l.variant_id) === id) inBag.set(lineBranch(l, main?.id), (inBag.get(lineBranch(l, main?.id)) || 0) + Number(l.quantity || 0));
  const out = [];
  let pending = false;
  for (const b of branches) {
    if (b.reason === 'unverified') { pending = true; out.push({ id: b.id, name: b.name, selectable: false, status: 'pending', message: reasonText('unverified') }); continue; }
    if (!b.eligible) continue;
    const stock = (await availableAt(db, [id], b.place_id))[id] || 0;
    if (stock < qty + (inBag.get(b.id) || 0)) continue;
    const set = [...new Set([...bagBranches, b.id])];
    const fits = await branchesCompatible(db, set, { branches, groups });
    // Several branches combine only for store pickup, at a branch the group allows.
    const combinable = fits.ok && (set.length <= 1 || (await pickupOptions(db, set, { branches, groups })).length > 0);
    out.push({ id: b.id, name: b.name, selectable: combinable, status: combinable ? 'available' : 'incompatible',
      message: combinable ? (set.length > 1 ? 'Combines with your bag for store pickup.' : null)
        : !clubbing ? `In stock here. ${CLUBBING_OFF} Order it separately, or choose the branch already in your bag.`
        : 'In stock here, but it cannot be combined with the items in your bag. Order it separately, or choose another branch.' });
  }
  return { branches: out, any_stock: out.length > 0, pending };
}

/**
 * Checkout: resolve every bag line's branch, and check eligibility and that
 * the bag's branches may be ordered together. Lines are { variant_id, quantity, branch_id? }.
 */
export async function resolveBagBranches(db, lines, { fulfillmentType = 'PICKUP', pickupBranchId = null } = {}) {
  const branches = await onlineBranches(db);
  const byId = new Map(branches.map((b) => [b.id, b]));
  const main = branches.find((b) => b.is_main);
  const conflicts = [];
  const resolved = lines.map((l) => {
    const b = byId.get(lineBranch(l, main?.id));
    if (!b) { conflicts.push('A branch in your bag is no longer available. Choose another branch for that item.'); return { ...l, branch: null }; }
    if (!b.eligible) conflicts.push(`${b.name}: ${reasonText(b.reason)} Choose another branch for that item.`);
    return { ...l, branch: b };
  });
  const ids = [...new Set(resolved.filter((l) => l.branch).map((l) => l.branch.id))];
  const variants = resolved.map((l) => l.variant_id);
  if (new Set(variants).size !== variants.length) conflicts.push('The same item is in your bag from two branches. Choose one branch for it.');
  const fit = await branchesCompatible(db, ids, { branches });
  const names = ids.map((id) => byId.get(id)?.name).join(', ');
  const clubbing = (await clubbingSettings(db)).clubbing_enabled;
  // Clubbing off: say so once; the bag is never changed for the customer.
  const clubOff = !clubbing && ids.length > 1;
  if (clubOff) conflicts.push(`${CLUBBING_OFF} Your bag has items from ${names}: keep items from one branch, or place separate orders.`);
  else if (ids.length > 1 && !fit.ok) conflicts.push(`Items from ${names} cannot be ordered together. Remove some items, choose another branch, or order them separately.`);
  // Store pickup: the whole order is collected at one branch the customer chooses (never assigned for them).
  let pickup = null;
  let options = [];
  if (fulfillmentType === 'PICKUP') {
    options = await pickupOptions(db, ids, { branches });
    const wanted = pickupBranchId == null || pickupBranchId === '' ? null : Number(pickupBranchId);
    if (wanted != null) {
      pickup = options.find((o) => o.id === wanted) || null;
      if (!pickup) conflicts.push(`${byId.get(wanted)?.name || 'That branch'} cannot be the pickup branch for this order. Choose another pickup branch.`);
    } else if (ids.length === 1 && options.some((o) => o.id === ids[0])) {
      pickup = options.find((o) => o.id === ids[0]); // bags from one branch collect there unless the shopper picks another
    } else if (options.length) conflicts.push('Choose a pickup branch.');
    if (!options.length && ids.length && !clubOff) conflicts.push('Store pickup is not available for these items. Choose home delivery, or change branches.');
  } else if (ids.length > 1 && !clubOff) {
    conflicts.push(`Home delivery is for items from one branch. Choose Pickup from Store to collect items from ${names} together.`);
  }
  const used = ids.map((id) => byId.get(id));
  const mainPlace = main?.place_id ?? null;
  return {
    lines: resolved, conflicts, clubbing_enabled: clubbing,
    branch: used.length === 1 ? used[0] : null,
    mode: used.length > 1 ? 'multi' : 'single',
    group: pickup?.group || fit.group,
    branches: used.map((b) => ({ id: b.id, name: b.name })),
    pickup, pickupOptions: options,
    // The sale happens at the pickup branch for pickups, else at the (only) supplying branch.
    orderPlace: pickup ? pickup.place_id : used.length === 1 ? used[0].place_id : mainPlace,
    placeOf: (line) => line.branch?.place_id ?? mainPlace,
  };
}

/** The fulfilment facts frozen on a placed order (never rewritten when groups change). */
export function fulfillmentSnapshot(resolved) {
  return JSON.stringify({ version: 2, mode: resolved.mode,
    pickup: resolved.pickup ? { id: resolved.pickup.id, name: resolved.pickup.name, place_id: resolved.pickup.place_id, address: resolved.pickup.address, needs_transfer: resolved.pickup.needs_transfer } : null,
    branches: resolved.lines.filter((l) => l.branch).reduce((acc, l) => {
    if (!acc.some((b) => b.id === l.branch.id)) acc.push({ id: l.branch.id, name: l.branch.name, code: l.branch.code, place_id: l.branch.place_id });
    return acc;
  }, []), group: resolved.group, at: new Date().toISOString() });
}

/* ---------------------------------------------------------------- admin -- */

async function audit(tx, { organizationId, actorId, action, entityType, entityId, locationId = null, fields = [], summary = '' }) {
  await tx.run(`INSERT INTO location_audit_log (organization_id, business_location_id, actor_id, action, entity_type, entity_id, changed_fields, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [organizationId, locationId, actorId ?? null, action, entityType, entityId ?? null, JSON.stringify(fields), String(summary).slice(0, 300)]);
}

export async function listGroups(db, organizationId) {
  await ensureClubbingSchema(db);
  return readGroups(db, organizationId);
}
async function readGroups(db, organizationId) {
  const groups = await db.all(`SELECT g.*, cl.name AS consolidation_name, u.full_name AS updated_by_name FROM clubbing_groups g
    LEFT JOIN business_locations cl ON cl.id = g.consolidation_location_id LEFT JOIN users u ON u.id = g.updated_by
    WHERE g.organization_id = ? ORDER BY CASE g.status WHEN 'ACTIVE' THEN 0 WHEN 'INACTIVE' THEN 1 ELSE 2 END, g.name`, [organizationId]);
  const members = await db.all(`SELECT m.group_id, m.location_id, l.name, l.code FROM clubbing_group_members m JOIN business_locations l ON l.id = m.location_id
    JOIN clubbing_groups g ON g.id = m.group_id WHERE g.organization_id = ? ORDER BY l.name`, [organizationId]);
  const points = await db.all(`SELECT p.group_id, p.location_id, l.name FROM clubbing_group_pickup p JOIN business_locations l ON l.id = p.location_id
    JOIN clubbing_groups g ON g.id = p.group_id WHERE g.organization_id = ? ORDER BY l.name`, [organizationId]).catch(() => []);
  return groups.map((g) => ({ ...g, pickup_mode: g.pickup_mode || 'ANY',
    members: members.filter((m) => Number(m.group_id) === Number(g.id)).map((m) => ({ id: Number(m.location_id), name: m.name, code: m.code })),
    pickup_points: points.filter((m) => Number(m.group_id) === Number(g.id)).map((m) => ({ id: Number(m.location_id), name: m.name })) }));
}

const clean = (v, max) => { const s = String(v ?? '').trim(); return s ? s.slice(0, max) : null; };

/** Create or edit a group, its members and its settings. Bumps the revision on every change. */
export async function saveGroup(db, { organizationId, actorId }, input) {
  await ensureClubbingSchema(db);
  const name = clean(input.name, 80);
  if (!name || name.length < 2) throw bad('Give the group a name.');
  const memberIds = [...new Set((Array.isArray(input.members) ? input.members : []).map(Number).filter((n) => Number.isSafeInteger(n) && n > 0))];
  if (memberIds.length < 2) throw bad('A group needs at least two branches.');
  if (memberIds.length > 500) throw bad('A group can hold up to 500 branches.');
  const shipment = SHIPMENT_MODES.includes(input.shipment_mode) ? input.shipment_mode : 'COMBINED';
  const max = input.max_branches === '' || input.max_branches == null ? null : Number(input.max_branches);
  if (max != null && (!Number.isInteger(max) || max < 2 || max > 500)) throw bad('The branch limit must be 2 or more, or left empty for no limit.');
  const consolidation = input.consolidation_location_id ? Number(input.consolidation_location_id) : null;
  if (consolidation && !memberIds.includes(consolidation)) throw bad('The dispatch branch must be one of the group\'s branches.');
  const description = clean(input.description, 500);
  const coverage = clean(input.delivery_coverage, 500);
  const pickupMode = PICKUP_MODES.includes(input.pickup_mode) ? input.pickup_mode : 'ANY';
  const points = [...new Set((Array.isArray(input.pickup_points) ? input.pickup_points : []).map(Number).filter((n) => Number.isSafeInteger(n) && n > 0))];
  if (pickupMode === 'LISTED' && !points.length) throw bad('Choose at least one collection branch, or allow pickup at any branch in the group.');
  const prep = input.prep_hours === '' || input.prep_hours == null ? null : Number(input.prep_hours);
  if (prep != null && (!Number.isInteger(prep) || prep < 1 || prep > 720)) throw bad('Preparation time must be 1 to 720 hours, or left empty.');
  return db.transaction(async (tx) => {
    const every = [...new Set([...memberIds, ...points])];
    const owned = await tx.all(`SELECT id FROM business_locations WHERE organization_id = ? AND id IN (${every.map(() => '?').join(',')})`, [organizationId, ...every]);
    if (owned.length !== every.length) throw bad('Every branch must belong to this organization.', 404);
    const id = input.id ? Number(input.id) : null;
    let before = null;
    let groupId = id;
    if (id) {
      before = (await readGroups(tx, organizationId)).find((g) => Number(g.id) === id);
      if (!before) throw bad('Group not found.', 404);
      if (before.status === 'ARCHIVED') throw bad('An archived group cannot be edited.', 409);
      await tx.run(`UPDATE clubbing_groups SET name = ?, description = ?, consolidation_location_id = ?, shipment_mode = ?, max_branches = ?, delivery_coverage = ?,
        pickup_mode = ?, prep_hours = ?, revision = revision + 1, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND organization_id = ?`,
      [name, description, consolidation, shipment, max, coverage, pickupMode, prep, actorId, id, organizationId]).catch((e) => {
        if (/unique|duplicate/i.test(String(e?.message))) throw bad('A group with this name already exists.', 409);
        throw e;
      });
    } else {
      const row = await tx.run(`INSERT INTO clubbing_groups (organization_id, name, description, consolidation_location_id, shipment_mode, max_branches, delivery_coverage, pickup_mode, prep_hours, created_by, updated_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [organizationId, name, description, consolidation, shipment, max, coverage, pickupMode, prep, actorId, actorId]).catch((e) => {
        if (/unique|duplicate/i.test(String(e?.message))) throw bad('A group with this name already exists.', 409);
        throw e;
      });
      groupId = Number(row.lastInsertRowid);
    }
    const had = new Set((before?.members || []).map((m) => m.id));
    const added = memberIds.filter((m) => !had.has(m));
    const removed = [...had].filter((m) => !memberIds.includes(m));
    for (const m of added) await tx.run('INSERT INTO clubbing_group_members (group_id, location_id, added_by) VALUES (?, ?, ?)', [groupId, m, actorId]);
    for (const m of removed) await tx.run('DELETE FROM clubbing_group_members WHERE group_id = ? AND location_id = ?', [groupId, m]);
    await tx.run('DELETE FROM clubbing_group_pickup WHERE group_id = ?', [groupId]);
    for (const m of points) await tx.run('INSERT INTO clubbing_group_pickup (group_id, location_id) VALUES (?, ?)', [groupId, m]);
    const after = { name, description, consolidation_location_id: consolidation, shipment_mode: shipment, max_branches: max, delivery_coverage: coverage, members: memberIds,
      pickup_mode: pickupMode, pickup_points: points.sort((a, b) => a - b), prep_hours: prep };
    const prior = before ? { name: before.name, description: before.description, consolidation_location_id: before.consolidation_location_id, shipment_mode: before.shipment_mode,
      max_branches: before.max_branches, delivery_coverage: before.delivery_coverage, members: before.members.map((m) => m.id),
      pickup_mode: before.pickup_mode, pickup_points: before.pickup_points.map((m) => m.id).sort((a, b) => a - b), prep_hours: before.prep_hours ?? null } : null;
    const fields = prior ? Object.keys(after).filter((k) => JSON.stringify(prior[k]) !== JSON.stringify(after[k])) : Object.keys(after);
    await audit(tx, { organizationId, actorId, action: id ? 'clubbing_group_updated' : 'clubbing_group_created', entityType: 'clubbing_group', entityId: groupId,
      fields, summary: JSON.stringify({ before: prior, after, added, removed }) });
    return groupId;
  });
}

export async function setGroupStatus(db, { organizationId, actorId }, id, status) {
  await ensureClubbingSchema(db);
  if (!GROUP_STATUSES.includes(status)) throw bad('Choose a valid status.');
  return db.transaction(async (tx) => {
    const row = await tx.get('SELECT id, status, name FROM clubbing_groups WHERE id = ? AND organization_id = ?', [Number(id), organizationId]);
    if (!row) throw bad('Group not found.', 404);
    if (row.status === 'ARCHIVED') throw bad('An archived group stays archived. Create a new group instead.', 409);
    if (row.status === status) return;
    await tx.run('UPDATE clubbing_groups SET status = ?, revision = revision + 1, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, actorId, row.id]);
    await audit(tx, { organizationId, actorId, action: `clubbing_group_${status.toLowerCase()}`, entityType: 'clubbing_group', entityId: row.id,
      fields: ['status'], summary: JSON.stringify({ name: row.name, before: row.status, after: status }) });
  });
}

export async function setBranchOnline(db, { organizationId, actorId }, locationId, enabled) {
  await ensureClubbingSchema(db);
  return db.transaction(async (tx) => {
    const loc = await tx.get('SELECT id, name FROM business_locations WHERE id = ? AND organization_id = ?', [Number(locationId), organizationId]);
    if (!loc) throw bad('Branch not found in this organization.', 404);
    const prior = await tx.get('SELECT online_enabled FROM branch_online_settings WHERE location_id = ?', [loc.id]);
    if (prior) await tx.run('UPDATE branch_online_settings SET online_enabled = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE location_id = ?', [enabled ? 1 : 0, actorId, loc.id]);
    else await tx.run('INSERT INTO branch_online_settings (location_id, online_enabled, updated_by) VALUES (?, ?, ?)', [loc.id, enabled ? 1 : 0, actorId]);
    await audit(tx, { organizationId, actorId, locationId: loc.id, action: enabled ? 'branch_online_enabled' : 'branch_online_disabled', entityType: 'branch_online', entityId: loc.id,
      fields: ['online_enabled'], summary: JSON.stringify({ name: loc.name, before: prior ? Number(prior.online_enabled) === 1 : null, after: !!enabled }) });
  }).finally(() => invalidateLocationCache());
}

/** Store pickup on or off, opening hours and instructions for one branch. */
export async function setBranchPickup(db, { organizationId, actorId }, locationId, input = {}) {
  await ensureClubbingSchema(db);
  const enabled = input.enabled === true ? 1 : input.enabled === false ? 0 : null;
  const hours = clean(input.pickup_hours, 200);
  const instructions = clean(input.pickup_instructions, 500);
  return db.transaction(async (tx) => {
    const loc = await tx.get('SELECT id, name, is_default FROM business_locations WHERE id = ? AND organization_id = ?', [Number(locationId), organizationId]);
    if (!loc) throw bad('Branch not found in this organization.', 404);
    const prior = await tx.get('SELECT online_enabled, pickup_enabled, pickup_hours, pickup_instructions FROM branch_online_settings WHERE location_id = ?', [loc.id]);
    if (prior) await tx.run('UPDATE branch_online_settings SET pickup_enabled = ?, pickup_hours = ?, pickup_instructions = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE location_id = ?', [enabled, hours, instructions, actorId, loc.id]);
    // A new row keeps the branch's current online default (main store on, others off).
    else await tx.run('INSERT INTO branch_online_settings (location_id, online_enabled, pickup_enabled, pickup_hours, pickup_instructions, updated_by) VALUES (?, ?, ?, ?, ?, ?)', [loc.id, Number(loc.is_default) === 1 ? 1 : 0, enabled, hours, instructions, actorId]);
    await audit(tx, { organizationId, actorId, locationId: loc.id, action: 'branch_pickup_updated', entityType: 'branch_online', entityId: loc.id,
      fields: ['pickup_enabled', 'pickup_hours', 'pickup_instructions'], summary: JSON.stringify({ name: loc.name, before: prior ? { pickup_enabled: prior.pickup_enabled, pickup_hours: prior.pickup_hours, pickup_instructions: prior.pickup_instructions } : null, after: { pickup_enabled: enabled, pickup_hours: hours, pickup_instructions: instructions } }) });
  });
}

/** Store pickup for the whole shop, and whether collection needs the customer's pickup code. */
export async function setPickupSettings(db, { organizationId, actorId }, input = {}) {
  await ensureClubbingSchema(db);
  const enabled = input.pickup_enabled === false ? 0 : 1;
  const verification = input.pickup_verification === 'none' ? 'none' : 'code';
  return db.transaction(async (tx) => {
    const prior = await tx.get('SELECT pickup_enabled, pickup_verification FROM clubbing_settings WHERE id = 1');
    if (prior) await tx.run('UPDATE clubbing_settings SET pickup_enabled = ?, pickup_verification = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1', [enabled, verification, actorId]);
    else await tx.run('INSERT INTO clubbing_settings (id, pickup_enabled, pickup_verification, updated_by) VALUES (1, ?, ?, ?)', [enabled, verification, actorId]);
    await audit(tx, { organizationId, actorId, action: 'pickup_settings_updated', entityType: 'clubbing_settings', entityId: 1,
      fields: ['pickup_enabled', 'pickup_verification'], summary: JSON.stringify({ before: prior || null, after: { pickup_enabled: enabled, pickup_verification: verification } }) });
  });
}

/** The global Clubbing switch. Groups and settings are never deleted; placed orders keep their own snapshot. */
export async function setClubbingEnabled(db, { organizationId, actorId }, enabled) {
  await ensureClubbingSchema(db);
  if (typeof enabled !== 'boolean') throw bad('Choose on or off.');
  const value = enabled ? 1 : 0;
  return db.transaction(async (tx) => {
    const prior = await tx.get('SELECT clubbing_enabled FROM clubbing_settings WHERE id = 1');
    const before = prior?.clubbing_enabled == null ? null : Number(prior.clubbing_enabled) === 1;
    if (prior) await tx.run('UPDATE clubbing_settings SET clubbing_enabled = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1', [value, actorId]);
    else await tx.run('INSERT INTO clubbing_settings (id, pickup_enabled, pickup_verification, clubbing_enabled, updated_by) VALUES (1, 1, ?, ?, ?)', ['code', value, actorId]);
    if (before !== enabled) await audit(tx, { organizationId, actorId, action: enabled ? 'clubbing_enabled' : 'clubbing_disabled', entityType: 'clubbing_settings', entityId: 1,
      fields: ['clubbing_enabled'], summary: JSON.stringify({ before: { clubbing_enabled: before }, after: { clubbing_enabled: enabled } }) });
    return { clubbing_enabled: enabled };
  });
}

/** Placed orders still being brought together at a pickup branch (they finish under their own snapshot). */
export async function openClubbedOrders(db) {
  await ensureClubbingSchema(db);
  const row = await db.get(`SELECT COUNT(DISTINCT o.id) AS n FROM retail_online_orders o JOIN online_order_transfers t ON t.order_id = o.id
    WHERE o.collected_at IS NULL AND o.status NOT IN ('CANCELLED', 'DELIVERED')`).catch(() => null);
  return Number(row?.n || 0);
}

/** SKU × branch: on hand (sellable), reserved, available. Optional search; capped. */
export async function availabilityMatrix(db, { query = '', limit = 60 } = {}) {
  const branches = (await onlineBranches(db)).filter((b) => b.place_id && b.status === 'active');
  const q = String(query).trim().slice(0, 80).toLowerCase();
  const variants = await db.all(`SELECT v.id, v.sku, v.variant_name, p.name AS product FROM product_variants v JOIN products p ON p.id = v.product_id
    WHERE v.merchandising_active = 1 ${q ? 'AND (LOWER(p.name) LIKE ? OR LOWER(COALESCE(v.sku, \'\')) LIKE ? OR LOWER(COALESCE(v.variant_name, \'\')) LIKE ?)' : ''}
    ORDER BY p.name, v.id LIMIT ?`, q ? [`%${q}%`, `%${q}%`, `%${q}%`, Math.min(200, Number(limit) || 60)] : [Math.min(200, Number(limit) || 60)]);
  const ids = variants.map((v) => Number(v.id));
  const { getSellableStockBulk } = await import('@/lib/retail-inventory.js');
  const cells = new Map();
  for (const b of branches) {
    const onHand = ids.length ? await getSellableStockBulk(db, ids, { locationId: b.place_id }) : {};
    const available = await availableAt(db, ids, b.place_id);
    for (const id of ids) {
      const on = Number(onHand[id] || 0);
      cells.set(`${id}:${b.id}`, { on_hand: on, reserved: Math.max(0, on - Number(available[id] || 0)), available: Number(available[id] || 0) });
    }
  }
  const attrs = ids.length ? await db.all(`SELECT va.variant_id, a.name, av.value FROM variant_attribute_values va JOIN product_attributes a ON a.id = va.attribute_id
    JOIN product_attribute_values av ON av.id = va.attribute_value_id WHERE va.variant_id IN (${ids.map(() => '?').join(',')}) ORDER BY a.display_order, a.id`, ids) : [];
  return {
    branches: branches.map((b) => ({ id: b.id, name: b.name, code: b.code, online: b.eligible, reason: b.reason })),
    rows: variants.map((v) => ({ id: Number(v.id), product: v.product, sku: v.sku, variant: v.variant_name,
      specs: attrs.filter((a) => Number(a.variant_id) === Number(v.id)).map((a) => `${a.name}: ${a.value}`).join(' / '),
      stock: branches.map((b) => ({ branch_id: b.id, ...cells.get(`${v.id}:${b.id}`) })) })),
  };
}

/** Online orders with their frozen branch snapshot, newest first. */
export async function branchOrders(db, { limit = 100 } = {}) {
  await ensureClubbingSchema(db);
  const rows = await db.all(`SELECT o.id, o.order_number, o.customer_name, o.customer_phone, o.status, o.payment_status, o.fulfillment_type, o.total, o.created_at,
    o.fulfillment_snapshot, o.retail_sale_id, il.name AS place_name, il.business_location_id FROM retail_online_orders o LEFT JOIN inventory_locations il ON il.id = o.location_id
    ORDER BY o.id DESC LIMIT ?`, [Math.min(300, Number(limit) || 100)]);
  const ids = rows.map((r) => r.id);
  const lines = ids.length ? await db.all(`SELECT retail_online_order_id AS order_id, product_name_snapshot AS product, variant_name_snapshot AS variant, quantity, location_id
    FROM retail_online_order_lines WHERE retail_online_order_id IN (${ids.map(() => '?').join(',')}) ORDER BY id`, ids) : [];
  return rows.map(({ fulfillment_snapshot: snap, ...r }) => {
    let snapshot = null;
    try { snapshot = snap ? JSON.parse(snap) : null; } catch { snapshot = null; }
    return { ...r, snapshot, lines: lines.filter((l) => Number(l.order_id) === Number(r.id)) };
  });
}

export async function clubbingActivity(db, organizationId, { limit = 200 } = {}) {
  await ensureClubbingSchema(db);
  return db.all(`SELECT a.id, a.action, a.entity_type, a.entity_id, a.changed_fields, a.summary, a.created_at, u.full_name AS actor_name, u.username AS actor_username
    FROM location_audit_log a LEFT JOIN users u ON u.id = a.actor_id
    WHERE a.organization_id = ? AND a.entity_type IN ('clubbing_group', 'branch_online', 'clubbing_settings', 'online_order') ORDER BY a.id DESC LIMIT ?`, [organizationId, Math.min(500, Number(limit) || 200)]);
}
