/**
 * Organizations, legal entities, brands, regions, franchise operators,
 * business locations and staff location access.
 *
 * Every write runs in one transaction, is checked against the caller's
 * organization and scope, and records location_audit_log (field names, never
 * secrets). Nothing is ever deleted: locations and operators are suspended or
 * archived, and grants are revoked with the row kept as history.
 */
import { ensureLinkedRows, ensureLocationSchema } from './schema.js';
import { ACCESS_ROLES, assertLocationAccess, invalidateLocationCache, locationsInScope, SCOPE_TYPES } from './scope.js';

const bad = (message, status = 400) => Object.assign(new Error(message), { status, expose: true });

export const LOCATION_TYPES = {
  retail_store: 'Retail store',
  franchise_store: 'Franchise store',
  warehouse: 'Warehouse',
  distribution_centre: 'Distribution centre',
  fulfillment_centre: 'Online fulfillment centre',
  temporary_outlet: 'Temporary outlet',
};
export const WAREHOUSE_TYPES = ['warehouse', 'distribution_centre', 'fulfillment_centre'];

const text = (v, max, label, required = false) => {
  const s = v == null ? '' : String(v).trim();
  if (required && !s) throw bad(`${label} is required.`);
  if (s.length > max) throw bad(`${label} must be ${max} characters or fewer.`);
  return s || null;
};
const code = (v, label = 'Code') => {
  const s = String(v ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{1,23}$/.test(s)) throw bad(`${label}: use 2–24 letters, digits or dashes.`);
  return s;
};
const date = (v, label) => {
  const s = text(v, 10, label);
  if (s && !/^\d{4}-\d{2}-\d{2}$/.test(s)) throw bad(`${label}: use YYYY-MM-DD.`);
  return s;
};
const email = (v) => {
  const s = text(v, 160, 'Email');
  if (s && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw bad('Enter a valid email address.');
  return s;
};
const idOrNull = (v) => (v === '' || v == null ? null : Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : (() => { throw bad('Invalid reference.'); })());
const uniqueViolation = (e) => /unique|duplicate/i.test(String(e?.message));

async function audit(tx, { organizationId, locationId = null, actorId, action, entityType, entityId, fields = [], summary = '' }) {
  await tx.run(`INSERT INTO location_audit_log (organization_id, business_location_id, actor_id, action, entity_type, entity_id, changed_fields, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [organizationId, locationId, actorId ?? null, action, entityType, entityId ?? null, JSON.stringify(fields), String(summary).slice(0, 300)]);
}

/** Only an organization-wide administrator manages the structure. */
export function assertOrgAdmin(access, user) {
  if (!access?.orgWide || user?.role !== 'admin') throw bad('Only a headquarters administrator can change locations and franchises.', 403);
}

async function ownedRow(tx, table, id, organizationId, label) {
  if (id == null) return null;
  const row = await tx.get(`SELECT * FROM ${table} WHERE id = ? AND organization_id = ?`, [id, organizationId]);
  if (!row) throw bad(`${label} not found in this organization.`, 404);
  return row;
}

/* ------------------------------------------------------------------ reads -- */

export async function listStructure(db, access) {
  await ensureLocationSchema(db);
  const org = access.organizationId;
  // Unlinked rows belong to the default organization's main store, never to the caller's own default.
  const mainId = await ensureLinkedRows(db);
  const [organization, entities, brands, regions, operators, locations, registers, stockPlaces] = await Promise.all([
    db.get('SELECT id, code, name, status FROM organizations WHERE id = ?', [org]),
    db.all('SELECT * FROM legal_entities WHERE organization_id = ? ORDER BY is_default DESC, legal_name', [org]),
    db.all('SELECT * FROM brands WHERE organization_id = ? ORDER BY is_default DESC, name', [org]),
    db.all('SELECT * FROM regions WHERE organization_id = ? ORDER BY name', [org]),
    db.all('SELECT * FROM franchise_operators WHERE organization_id = ? ORDER BY name', [org]),
    db.all(`SELECT l.*, u.full_name AS manager_name FROM business_locations l LEFT JOIN users u ON u.id = l.manager_user_id
      WHERE l.organization_id = ? ORDER BY l.is_default DESC, l.name`, [org]),
    db.all('SELECT id, name, business_location_id FROM cash_drawers ORDER BY id').catch(() => []),
    db.all('SELECT id, name, location_type, business_location_id, is_active FROM inventory_locations ORDER BY id').catch(() => []),
  ]);
  const visible = new Set(access.locationIds);
  const at = (row) => Number(row.business_location_id ?? mainId);
  const shownLocations = locations.filter((l) => visible.has(Number(l.id))).map((l) => ({
    ...l,
    registers: registers.filter((r) => at(r) === Number(l.id)).map(({ id, name }) => ({ id, name })),
    stock_places: stockPlaces.filter((s) => at(s) === Number(l.id)).map(({ id, name, location_type, is_active }) => ({ id, name, location_type, is_active })),
  }));
  // Scoped staff see only what their locations reference.
  const ref = (key) => new Set(shownLocations.map((l) => Number(l[key])).filter(Boolean));
  const full = access.orgWide;
  return {
    organization,
    legal_entities: full ? entities : entities.filter((e) => ref('legal_entity_id').has(Number(e.id))),
    brands: full ? brands : brands.filter((b) => ref('brand_id').has(Number(b.id))),
    regions: full ? regions : regions.filter((r) => ref('region_id').has(Number(r.id))),
    franchise_operators: full ? operators : operators.filter((o) => ref('franchise_operator_id').has(Number(o.id))),
    locations: shownLocations,
    can_manage: full,
  };
}

export async function locationAudit(db, access, { limit = 100 } = {}) {
  const rows = await db.all(`SELECT a.*, u.full_name AS actor_name FROM location_audit_log a LEFT JOIN users u ON u.id = a.actor_id
    WHERE a.organization_id = ? ORDER BY a.id DESC LIMIT ?`, [access.organizationId, Math.min(500, Math.max(1, Number(limit) || 100))]);
  return access.orgWide ? rows : rows.filter((r) => r.business_location_id != null && access.locationIds.includes(Number(r.business_location_id)));
}

/* ---------------------------------------------------------- org entities -- */

export async function saveLegalEntity(db, access, user, input) {
  assertOrgAdmin(access, user);
  const org = access.organizationId;
  const values = {
    legal_name: text(input.legal_name, 160, 'Legal name', true),
    trade_name: text(input.trade_name, 160, 'Trade name'),
    pan_vat_number: text(input.pan_vat_number, 20, 'PAN/VAT number'),
    vat_registered: input.vat_registered ? 1 : 0,
    ownership: input.ownership === 'franchise' ? 'franchise' : 'company',
  };
  if (values.pan_vat_number && !/^\d{9}$/.test(values.pan_vat_number)) throw bad('PAN/VAT number must be 9 digits.');
  return writeSimple(db, { table: 'legal_entities', org, user, input, values, label: 'Legal entity', entityType: 'legal_entity', codeLabel: 'Entity code' });
}

export async function saveBrand(db, access, user, input) {
  assertOrgAdmin(access, user);
  const values = { name: text(input.name, 120, 'Brand name', true) };
  return writeSimple(db, { table: 'brands', org: access.organizationId, user, input, values, label: 'Brand', entityType: 'brand', codeLabel: 'Brand code' });
}

export async function saveRegion(db, access, user, input) {
  assertOrgAdmin(access, user);
  const org = access.organizationId;
  const values = { name: text(input.name, 120, 'Region name', true), parent_id: idOrNull(input.parent_id) };
  return db.transaction(async (tx) => {
    if (values.parent_id) {
      await ownedRow(tx, 'regions', values.parent_id, org, 'Parent region');
      if (input.id) {
        // No loops: the new parent may not sit under this region.
        let cursor = values.parent_id;
        const seen = new Set();
        while (cursor && !seen.has(cursor)) {
          if (Number(cursor) === Number(input.id)) throw bad('A region cannot sit inside itself.');
          seen.add(cursor);
          cursor = (await tx.get('SELECT parent_id FROM regions WHERE id = ?', [cursor]))?.parent_id;
        }
      }
    }
    return writeSimple(tx, { table: 'regions', org, user, input, values, label: 'Region', entityType: 'region', codeLabel: 'Region code', inTx: true });
  });
}

export async function saveFranchiseOperator(db, access, user, input) {
  assertOrgAdmin(access, user);
  const org = access.organizationId;
  const values = {
    name: text(input.name, 160, 'Operator name', true),
    legal_entity_id: idOrNull(input.legal_entity_id),
    owner_name: text(input.owner_name, 120, 'Owner name'),
    phone: text(input.phone, 32, 'Phone'),
    email: email(input.email),
    territory: text(input.territory, 300, 'Territory'),
    agreement_reference: text(input.agreement_reference, 80, 'Agreement reference'),
    agreement_start: date(input.agreement_start, 'Agreement start'),
    agreement_end: date(input.agreement_end, 'Agreement end'),
    renewal_date: date(input.renewal_date, 'Renewal date'),
    support_contact: text(input.support_contact, 200, 'Support contact'),
  };
  if (values.agreement_start && values.agreement_end && values.agreement_end < values.agreement_start) throw bad('Agreement end must be after its start.');
  return db.transaction(async (tx) => {
    if (values.legal_entity_id) {
      const entity = await ownedRow(tx, 'legal_entities', values.legal_entity_id, org, 'Legal entity');
      if (entity.ownership !== 'franchise') throw bad('A franchise operator must use a franchise-owned legal entity, not the company entity.');
    }
    return writeSimple(tx, { table: 'franchise_operators', org, user, input, values, label: 'Franchise operator', entityType: 'franchise_operator', codeLabel: 'Operator code', inTx: true });
  });
}

async function writeSimple(db, { table, org, user, input, values, label, entityType, codeLabel, inTx = false }) {
  const run = async (tx) => {
    const fields = Object.keys(values);
    if (input.id) {
      const before = await ownedRow(tx, table, idOrNull(input.id), org, label);
      const changed = fields.filter((k) => (before[k] ?? null) !== (values[k] ?? null));
      if (changed.length) {
        await tx.run(`UPDATE ${table} SET ${changed.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...changed.map((k) => values[k]), before.id]);
        await audit(tx, { organizationId: org, actorId: user.id, action: 'updated', entityType, entityId: before.id, fields: changed, summary: `${label} ${before.code} updated` });
      }
      return tx.get(`SELECT * FROM ${table} WHERE id = ?`, [before.id]);
    }
    const c = code(input.code, codeLabel);
    try {
      await tx.run(`INSERT INTO ${table} (organization_id, code, ${fields.join(', ')}) VALUES (?, ?, ${fields.map(() => '?').join(', ')})`, [org, c, ...fields.map((k) => values[k])]);
    } catch (e) {
      if (uniqueViolation(e)) throw bad(`${codeLabel} ${c} is already used.`, 409);
      throw e;
    }
    const row = await tx.get(`SELECT * FROM ${table} WHERE organization_id = ? AND code = ?`, [org, c]);
    await audit(tx, { organizationId: org, actorId: user.id, action: 'created', entityType, entityId: row.id, fields, summary: `${label} ${c} created` });
    return row;
  };
  const row = inTx ? await run(db) : await db.transaction(run);
  invalidateLocationCache();
  return row;
}

/* ------------------------------------------------------------- locations -- */

function cleanLocation(input) {
  const type = String(input.location_type || 'retail_store');
  if (!LOCATION_TYPES[type]) throw bad('Choose a location type.');
  const ownership = type === 'franchise_store' || input.ownership === 'franchise' ? 'franchise' : 'company';
  const v = {
    name: text(input.name, 120, 'Location name', true),
    location_type: type,
    ownership,
    legal_entity_id: idOrNull(input.legal_entity_id),
    brand_id: idOrNull(input.brand_id),
    franchise_operator_id: idOrNull(input.franchise_operator_id),
    region_id: idOrNull(input.region_id),
    address: text(input.address, 300, 'Address'),
    country: text(input.country, 60, 'Country') || 'Nepal',
    province: text(input.province, 60, 'Province'),
    city: text(input.city, 80, 'City'),
    phone: text(input.phone, 32, 'Contact number'),
    email: email(input.email),
    manager_user_id: idOrNull(input.manager_user_id),
    opening_date: date(input.opening_date, 'Opening date'),
    business_hours: text(input.business_hours, 200, 'Business hours'),
    pan_vat_number: text(input.pan_vat_number, 20, 'PAN/VAT number'),
    timezone: text(input.timezone, 60, 'Timezone') || 'Asia/Kathmandu',
    currency: (text(input.currency, 3, 'Currency') || 'NPR').toUpperCase(),
    supplying_warehouse_id: idOrNull(input.supplying_warehouse_id),
  };
  if (v.pan_vat_number && !/^\d{9}$/.test(v.pan_vat_number)) throw bad('PAN/VAT number must be 9 digits.');
  if (!/^[A-Za-z]+\/[A-Za-z_]+$/.test(v.timezone)) throw bad('Enter a timezone such as Asia/Kathmandu.');
  if (!/^[A-Z]{3}$/.test(v.currency)) throw bad('Currency must be a 3-letter code such as NPR.');
  if (ownership === 'franchise' && !v.franchise_operator_id) throw bad('Choose the franchise operator for a franchise location.');
  if (ownership === 'company' && v.franchise_operator_id) throw bad('A company-owned location has no franchise operator.');
  return v;
}

/** Cross-checks that every reference belongs to the organization and matches ownership. */
async function checkLocationRefs(tx, org, v, selfId = null) {
  if (!v.legal_entity_id) {
    v.legal_entity_id = v.ownership === 'company'
      ? (await tx.get('SELECT id FROM legal_entities WHERE organization_id = ? AND is_default = 1', [org]))?.id
      : (await ownedRow(tx, 'franchise_operators', v.franchise_operator_id, org, 'Franchise operator'))?.legal_entity_id;
    if (!v.legal_entity_id) throw bad('Choose the legal entity that owns this location.');
  }
  const entity = await ownedRow(tx, 'legal_entities', v.legal_entity_id, org, 'Legal entity');
  if (entity.ownership !== v.ownership) throw bad(v.ownership === 'franchise' ? 'A franchise location must belong to the franchise operator’s own legal entity.' : 'A company location must belong to a company legal entity.');
  if (v.franchise_operator_id) {
    const op = await ownedRow(tx, 'franchise_operators', v.franchise_operator_id, org, 'Franchise operator');
    if (op.legal_entity_id && Number(op.legal_entity_id) !== Number(v.legal_entity_id)) throw bad('The legal entity must be the franchise operator’s registered entity.');
    if (['terminated', 'archived'].includes(op.status)) throw bad('That franchise operator is not active.');
  }
  if (v.brand_id) await ownedRow(tx, 'brands', v.brand_id, org, 'Brand');
  if (v.region_id) await ownedRow(tx, 'regions', v.region_id, org, 'Region');
  if (v.supplying_warehouse_id) {
    const wh = await ownedRow(tx, 'business_locations', v.supplying_warehouse_id, org, 'Supplying warehouse');
    if (!WAREHOUSE_TYPES.includes(wh.location_type)) throw bad('The supplying location must be a warehouse or distribution centre.');
    if (selfId && Number(wh.id) === Number(selfId)) throw bad('A location cannot supply itself.');
  }
  if (v.manager_user_id) {
    const m = await tx.get('SELECT id, organization_id FROM users WHERE id = ? AND is_active = 1', [v.manager_user_id]);
    if (!m || (m.organization_id != null && Number(m.organization_id) !== Number(org))) throw bad('Manager not found in this organization.');
  }
}

export async function saveLocation(db, access, user, input) {
  assertOrgAdmin(access, user);
  const org = access.organizationId;
  const v = cleanLocation(input);
  const row = await db.transaction(async (tx) => {
    if (input.id) {
      const before = await ownedRow(tx, 'business_locations', idOrNull(input.id), org, 'Location');
      if (Number(before.is_default) === 1 && v.ownership !== 'company') throw bad('The main location stays company-owned.');
      await checkLocationRefs(tx, org, v, before.id);
      const changed = Object.keys(v).filter((k) => String(before[k] ?? '') !== String(v[k] ?? ''));
      if (changed.length) {
        await tx.run(`UPDATE business_locations SET ${changed.map((k) => `${k} = ?`).join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [...changed.map((k) => v[k]), before.id]);
        await audit(tx, { organizationId: org, locationId: before.id, actorId: user.id, action: 'updated', entityType: 'location', entityId: before.id, fields: changed, summary: `Location ${before.code} updated` });
      }
      return tx.get('SELECT * FROM business_locations WHERE id = ?', [before.id]);
    }
    const c = code(input.code, 'Location code');
    await checkLocationRefs(tx, org, v);
    const fields = Object.keys(v);
    try {
      await tx.run(`INSERT INTO business_locations (organization_id, code, ${fields.join(', ')}) VALUES (?, ?, ${fields.map(() => '?').join(', ')})`, [org, c, ...fields.map((k) => v[k])]);
    } catch (e) {
      if (uniqueViolation(e)) throw bad(`Location code ${c} is already used.`, 409);
      throw e;
    }
    const created = await tx.get('SELECT * FROM business_locations WHERE organization_id = ? AND code = ?', [org, c]);
    await audit(tx, { organizationId: org, locationId: created.id, actorId: user.id, action: 'created', entityType: 'location', entityId: created.id, fields, summary: `Location ${c} (${LOCATION_TYPES[v.location_type]}) created` });
    return created;
  });
  invalidateLocationCache();
  return row;
}

/** Activate, suspend or archive. History stays; the main location cannot be suspended or archived. */
export async function setLocationStatus(db, access, user, id, status, reason = '') {
  assertOrgAdmin(access, user);
  if (!['active', 'suspended', 'archived'].includes(status)) throw bad('Choose active, suspended or archived.');
  const why = text(reason, 300, 'Reason');
  if (status !== 'active' && !why) throw bad('Give a reason.');
  const row = await db.transaction(async (tx) => {
    const loc = await ownedRow(tx, 'business_locations', idOrNull(id), access.organizationId, 'Location');
    if (Number(loc.is_default) === 1 && status !== 'active') throw bad('The main location cannot be suspended or archived.', 409);
    if (loc.status === status) return loc;
    await tx.run('UPDATE business_locations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, loc.id]);
    await audit(tx, { organizationId: access.organizationId, locationId: loc.id, actorId: user.id, action: status === 'active' ? 'reactivated' : status, entityType: 'location', entityId: loc.id, fields: ['status'], summary: `${loc.code}: ${loc.status} → ${status}${why ? ` (${why})` : ''}` });
    return tx.get('SELECT * FROM business_locations WHERE id = ?', [loc.id]);
  });
  invalidateLocationCache();
  return row;
}

export async function setOperatorStatus(db, access, user, id, status) {
  assertOrgAdmin(access, user);
  if (!['prospect', 'active', 'suspended', 'terminated', 'archived'].includes(status)) throw bad('Unknown status.');
  const row = await db.transaction(async (tx) => {
    const op = await ownedRow(tx, 'franchise_operators', idOrNull(id), access.organizationId, 'Franchise operator');
    if (op.status === status) return op;
    await tx.run('UPDATE franchise_operators SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, op.id]);
    await audit(tx, { organizationId: access.organizationId, actorId: user.id, action: 'status', entityType: 'franchise_operator', entityId: op.id, fields: ['status'], summary: `${op.code}: ${op.status} → ${status}` });
    return tx.get('SELECT * FROM franchise_operators WHERE id = ?', [op.id]);
  });
  invalidateLocationCache();
  return row;
}

/** Move a register (cash drawer) to a location. Never moves its past sessions. */
export async function assignRegister(db, access, user, registerId, locationId) {
  assertOrgAdmin(access, user);
  const mainId = await ensureLinkedRows(db);
  const row = await db.transaction(async (tx) => {
    const loc = await ownedRow(tx, 'business_locations', idOrNull(locationId), access.organizationId, 'Location');
    if (loc.status === 'archived') throw bad('Archived locations cannot receive registers.', 409);
    const reg = await tx.get('SELECT id, name, business_location_id FROM cash_drawers WHERE id = ?', [idOrNull(registerId)]);
    if (!reg) throw bad('Register not found.', 404);
    const current = reg.business_location_id ?? mainId;
    if (!access.locationIds.includes(Number(current))) throw bad('That register belongs to a location outside your organization.', 403);
    const open = await tx.get("SELECT id FROM drawer_sessions WHERE drawer_id = ? AND status = 'open' LIMIT 1", [reg.id]).catch(() => null);
    if (open && Number(current) !== Number(loc.id)) throw bad('Close the register’s open session before moving it.', 409);
    await tx.run('UPDATE cash_drawers SET business_location_id = ? WHERE id = ?', [loc.id, reg.id]);
    await audit(tx, { organizationId: access.organizationId, locationId: loc.id, actorId: user.id, action: 'register_assigned', entityType: 'register', entityId: reg.id, fields: ['business_location_id'], summary: `Register ${reg.name} → ${loc.code}` });
    return { id: reg.id, name: reg.name, business_location_id: loc.id };
  });
  invalidateLocationCache();
  return row;
}

/**
 * Give a company location its own stock place, so stock can be transferred to
 * it and (for a store) sold there. Stores get a sellable sales floor; warehouse
 * types a non-sellable store room. Franchise stock belongs to another company
 * and is not managed here.
 */
export async function addStockPlace(db, access, user, locationId) {
  assertOrgAdmin(access, user);
  await ensureLinkedRows(db);
  const row = await db.transaction(async (tx) => {
    const loc = await ownedRow(tx, 'business_locations', idOrNull(locationId), access.organizationId, 'Location');
    if (loc.status === 'archived') throw bad('Archived locations cannot receive stock.', 409);
    if (loc.ownership !== 'company') throw bad('Franchise stock belongs to the franchisee’s company and is not managed here yet.', 409);
    const store = ['retail_store', 'temporary_outlet'].includes(loc.location_type);
    const name = `${loc.name} ${store ? 'sales floor' : 'store room'}`.slice(0, 120);
    const code = `${loc.code}-${store ? 'FLOOR' : 'ROOM'}`.slice(0, 40);
    if (await tx.get('SELECT id FROM inventory_locations WHERE code = ? OR (business_location_id = ? AND name = ?)', [code, loc.id, name])) {
      throw bad(`${loc.name} already has its ${store ? 'sales floor' : 'store room'}.`, 409);
    }
    await tx.run(`INSERT INTO inventory_locations (name, code, location_type, is_default, is_active, is_sellable, business_location_id)
      VALUES (?, ?, ?, 0, 1, ?, ?)`, [name, code, store ? 'shop' : 'warehouse', store ? 1 : 0, loc.id]);
    const place = await tx.get('SELECT id, name, code, is_sellable FROM inventory_locations WHERE code = ?', [code]);
    await audit(tx, { organizationId: access.organizationId, locationId: loc.id, actorId: user.id, action: 'stock_place_added', entityType: 'stock_place', entityId: place.id, fields: ['name', 'is_sellable'], summary: `Stock place ${place.name} added to ${loc.code}` });
    return place;
  });
  invalidateLocationCache();
  return row;
}

/* ---------------------------------------------------------- staff access -- */

export async function listAccess(db, access, { includeRevoked = false } = {}) {
  const rows = await db.all(`SELECT a.*, u.full_name, u.username, u.role AS job_role, g.full_name AS granted_by_name, r.full_name AS revoked_by_name
    FROM location_access a JOIN users u ON u.id = a.user_id
    LEFT JOIN users g ON g.id = a.granted_by LEFT JOIN users r ON r.id = a.revoked_by
    WHERE a.organization_id = ? ${includeRevoked ? '' : 'AND a.revoked_at IS NULL'} ORDER BY u.full_name, a.id DESC`, [access.organizationId]);
  if (access.orgWide) return rows;
  return rows.filter((g) => locationsInScope(access.tree, g.scope_type, g.scope_id).every((id) => access.locationIds.includes(id)));
}

export async function grantAccess(db, access, user, input) {
  assertOrgAdmin(access, user);
  if (input.register_id) await ensureLinkedRows(db);
  const org = access.organizationId;
  const scopeType = String(input.scope_type);
  if (!SCOPE_TYPES.includes(scopeType)) throw bad('Choose what the access covers.');
  const scopeId = idOrNull(input.scope_id);
  const role = String(input.access_role);
  if (!ACCESS_ROLES[role]) throw bad('Choose an access role.');
  const row = await db.transaction(async (tx) => {
    const target = await tx.get('SELECT id, role, organization_id, full_name FROM users WHERE id = ?', [idOrNull(input.user_id)]);
    if (!target || (target.organization_id != null && Number(target.organization_id) !== Number(org))) throw bad('Staff member not found in this organization.', 404);
    const tableFor = { organization: 'organizations', legal_entity: 'legal_entities', franchise_operator: 'franchise_operators', region: 'regions', location: 'business_locations' }[scopeType];
    const scoped = scopeType === 'organization'
      ? (Number(scopeId) === Number(org) ? { id: org } : null)
      : await tx.get(`SELECT id FROM ${tableFor} WHERE id = ? AND organization_id = ?`, [scopeId, org]);
    if (!scoped) throw bad('That scope is not in this organization.', 404);
    if (['org_owner', 'hq_admin'].includes(role) && scopeType !== 'organization') throw bad('Headquarters roles cover the whole organization.');
    if (scopeType === 'organization' && target.role !== 'admin') throw bad('Organization-wide access needs an admin login.');
    if (role === 'cashier' && scopeType !== 'location') throw bad('Cashiers are assigned to one location.');
    let registerId = null;
    if (input.register_id) {
      if (scopeType !== 'location') throw bad('A register is assigned together with its location.');
      const reg = await tx.get('SELECT id, business_location_id FROM cash_drawers WHERE id = ?', [idOrNull(input.register_id)]);
      if (!reg || reg.business_location_id == null || Number(reg.business_location_id) !== Number(scopeId)) throw bad('That register is not at this location.');
      registerId = reg.id;
    }
    const dupe = await tx.get('SELECT id FROM location_access WHERE user_id = ? AND scope_type = ? AND scope_id = ? AND access_role = ? AND revoked_at IS NULL', [target.id, scopeType, scopeId, role]);
    if (dupe) throw bad('This staff member already has that access.', 409);
    if (input.is_primary) await tx.run('UPDATE location_access SET is_primary = 0 WHERE user_id = ? AND revoked_at IS NULL', [target.id]);
    await tx.run(`INSERT INTO location_access (user_id, organization_id, scope_type, scope_id, access_role, register_id, is_primary, granted_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [target.id, org, scopeType, scopeId, role, registerId, input.is_primary ? 1 : 0, user.id]);
    if (target.organization_id == null) await tx.run('UPDATE users SET organization_id = ? WHERE id = ?', [org, target.id]);
    const grant = await tx.get('SELECT * FROM location_access WHERE user_id = ? AND scope_type = ? AND scope_id = ? AND access_role = ? AND revoked_at IS NULL', [target.id, scopeType, scopeId, role]);
    await audit(tx, { organizationId: org, locationId: scopeType === 'location' ? scopeId : null, actorId: user.id, action: 'access_granted', entityType: 'location_access', entityId: grant.id,
      fields: [scopeType, role], summary: `${target.full_name}: ${ACCESS_ROLES[role]} (${scopeType} #${scopeId})` });
    return grant;
  });
  invalidateLocationCache();
  return row;
}

export async function revokeAccess(db, access, user, grantId) {
  assertOrgAdmin(access, user);
  const row = await db.transaction(async (tx) => {
    const grant = await tx.get('SELECT * FROM location_access WHERE id = ? AND organization_id = ?', [idOrNull(grantId), access.organizationId]);
    if (!grant) throw bad('Access not found.', 404);
    if (grant.revoked_at) return grant;
    if (Number(grant.user_id) === Number(user.id) && grant.scope_type === 'organization') {
      const others = await tx.get("SELECT COUNT(*) AS n FROM location_access WHERE user_id = ? AND scope_type = 'organization' AND revoked_at IS NULL AND id <> ?", [user.id, grant.id]);
      if (!Number(others.n)) throw bad('You cannot remove your own headquarters access.', 409);
    }
    await tx.run('UPDATE location_access SET revoked_at = CURRENT_TIMESTAMP, revoked_by = ? WHERE id = ?', [user.id, grant.id]);
    await audit(tx, { organizationId: access.organizationId, locationId: grant.scope_type === 'location' ? grant.scope_id : null, actorId: user.id, action: 'access_revoked', entityType: 'location_access', entityId: grant.id, fields: [grant.scope_type, grant.access_role], summary: `Access #${grant.id} revoked` });
    return tx.get('SELECT * FROM location_access WHERE id = ?', [grant.id]);
  });
  invalidateLocationCache();
  return row;
}

/** Save the header switcher choice after validating it. */
export async function saveSelection(db, access, user, selection) {
  const value = selection.type === 'all' ? ['all', null] : [selection.type, selection.id];
  await db.run(`INSERT INTO location_preferences (user_id, scope_type, scope_id, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT (user_id) DO UPDATE SET scope_type = excluded.scope_type, scope_id = excluded.scope_id, updated_at = CURRENT_TIMESTAMP`, [user.id, ...value]);
}

export { assertLocationAccess };
