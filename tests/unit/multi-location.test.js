/**
 * Multi-location foundation on a throwaway SQLite DB: default organization
 * bootstrap, scope resolution, franchise and tenant isolation, the legacy
 * module gate, and the locations API.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `multi-location-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const svc = await import('../../lib/locations/service.js');
const locationsRoute = await import('../../app/api/admin/locations/route.js');
const accessRoute = await import('../../app/api/admin/locations/access/route.js');
const scopeRoute = await import('../../app/api/admin/locations/scope/route.js');
const settingsRoute = await import('../../app/api/admin/settings/route.js');
const capabilitiesRoute = await import('../../app/api/auth/capabilities/route.js');
const { ensureRetailInventorySchema } = await import('../../lib/retail-inventory.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

const req = (url, token, init = {}) => new Request(`http://127.0.0.1${url}`, { ...init, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) } });
async function tokenForUser(id) {
  const token = `test-${id}-${randomBytes(8).toString('hex')}`;
  await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [id, token, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
  return token;
}
async function newUser(username, role, organizationId = null) {
  await db.run('INSERT INTO users (username, password_hash, full_name, role, organization_id) VALUES (?, ?, ?, ?, ?)', [username, 'x', username, role, organizationId]);
  return db.get('SELECT * FROM users WHERE username = ?', [username]);
}
const admin = async () => db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");

let ids = {};

test('bootstrap: existing single-location data gets one default organization, entity, brand and location', async () => {
  await ensureRetailInventorySchema(db);
  const placesBefore = await db.all('SELECT id FROM inventory_locations ORDER BY id');
  await ensureLocationSchema(db);
  await ensureLocationSchema(db); // idempotent
  const org = await db.all('SELECT * FROM organizations');
  const locs = await db.all('SELECT * FROM business_locations');
  assert.equal(org.length, 1);
  assert.equal(locs.length, 1);
  assert.equal(locs[0].code, 'MAIN');
  assert.equal(locs[0].ownership, 'company');
  const unlinked = await db.get('SELECT COUNT(*) AS n FROM inventory_locations WHERE business_location_id IS NULL');
  assert.equal(Number(unlinked.n), 0, 'every existing stock place belongs to the main location');
  assert.equal((await db.all('SELECT id FROM inventory_locations ORDER BY id')).length, placesBefore.length, 'nothing created or removed');
  const users = await db.get('SELECT COUNT(*) AS n FROM users WHERE organization_id IS NULL');
  assert.equal(Number(users.n), 0);
  ids.org = org[0].id; ids.main = locs[0].id;
});

test('single location: every existing user keeps working; existing endpoints still answer', async () => {
  const a = await admin();
  const access = await scope.getLocationAccess(db, a);
  assert.ok(access.orgWide && access.implicit);
  assert.ok(scope.legacyModulesAllowed(access));
  const cashier = await db.get("SELECT * FROM users WHERE role = 'cashier' ORDER BY id LIMIT 1");
  const cAccess = await scope.getLocationAccess(db, cashier);
  assert.deepEqual(cAccess.locationIds, [ids.main]);
  assert.ok(scope.legacyModulesAllowed(cAccess));
  const res = await settingsRoute.GET(req('/api/admin/settings', await tokenForUser(a.id)));
  assert.equal(res.status, 200);
});

test('headquarters creates entities, a franchise operator, regions and locations; rules are enforced', async () => {
  const a = await admin();
  const access = await scope.getLocationAccess(db, a);
  const west = await svc.saveRegion(db, access, a, { code: 'WEST', name: 'Western Nepal' });
  const karnali = await svc.saveRegion(db, access, a, { code: 'KARNALI', name: 'Karnali', parent_id: west.id });
  await assert.rejects(() => svc.saveRegion(db, access, a, { id: west.id, name: 'Western Nepal', parent_id: karnali.id }), /inside itself/);
  const ktm = await svc.saveLocation(db, access, a, { code: 'KTM-01', name: 'Kathmandu Store', location_type: 'retail_store', region_id: west.id, city: 'Kathmandu' });
  const wh = await svc.saveLocation(db, access, a, { code: 'WH-01', name: 'Central Warehouse', location_type: 'warehouse' });
  await assert.rejects(() => svc.saveLocation(db, access, a, { code: 'KTM-01', name: 'Dup', location_type: 'retail_store' }), { status: 409 });
  await assert.rejects(() => svc.saveLocation(db, access, a, { code: 'FR-X', name: 'No operator', location_type: 'franchise_store' }), /franchise operator/);

  const feA = await svc.saveLegalEntity(db, access, a, { code: 'FE-A', legal_name: 'Asha Traders Pvt Ltd', ownership: 'franchise', pan_vat_number: '123456789' });
  const feB = await svc.saveLegalEntity(db, access, a, { code: 'FE-B', legal_name: 'Bina Retail Pvt Ltd', ownership: 'franchise' });
  const opA = await svc.saveFranchiseOperator(db, access, a, { code: 'OP-A', name: 'Asha Traders', legal_entity_id: feA.id, agreement_start: '2026-01-01', agreement_end: '2028-12-31' });
  const opB = await svc.saveFranchiseOperator(db, access, a, { code: 'OP-B', name: 'Bina Retail', legal_entity_id: feB.id });
  const mainEntity = await db.get('SELECT id FROM legal_entities WHERE is_default = 1');
  await assert.rejects(() => svc.saveFranchiseOperator(db, access, a, { code: 'OP-C', name: 'Bad', legal_entity_id: mainEntity.id }), /franchise-owned legal entity/);
  const frA1 = await svc.saveLocation(db, access, a, { code: 'FR-A1', name: 'Asha Pokhara', location_type: 'franchise_store', franchise_operator_id: opA.id, region_id: karnali.id, supplying_warehouse_id: wh.id });
  const frA2 = await svc.saveLocation(db, access, a, { code: 'FR-A2', name: 'Asha Butwal', location_type: 'franchise_store', franchise_operator_id: opA.id });
  const frB1 = await svc.saveLocation(db, access, a, { code: 'FR-B1', name: 'Bina Nepalgunj', location_type: 'franchise_store', franchise_operator_id: opB.id });
  assert.equal(frA1.legal_entity_id, feA.id, 'franchise store belongs to the operator’s own entity');
  await assert.rejects(() => svc.saveLocation(db, access, a, { code: 'FR-Z', name: 'Wrong entity', location_type: 'franchise_store', franchise_operator_id: opA.id, legal_entity_id: feB.id }), /registered entity/);
  await assert.rejects(() => svc.saveLocation(db, access, a, { code: 'BAD-WH', name: 'x', location_type: 'retail_store', supplying_warehouse_id: ktm.id }), /warehouse/);
  Object.assign(ids, { west: west.id, karnali: karnali.id, ktm: ktm.id, wh: wh.id, opA: opA.id, opB: opB.id, frA1: frA1.id, frA2: frA2.id, frB1: frB1.id, feA: feA.id });
  assert.equal((await db.all('SELECT id FROM business_locations')).length, 6, 'no limit, dynamic creation');
});

test('franchise owner reaches only their own stores; never the main store’s modules or another franchise', async () => {
  const a = await admin();
  const hq = await scope.getLocationAccess(db, a);
  const ownerA = await newUser('asha.owner', 'manager');
  await svc.grantAccess(db, hq, a, { user_id: ownerA.id, scope_type: 'franchise_operator', scope_id: ids.opA, access_role: 'franchise_owner', is_primary: true });
  const accA = await scope.getLocationAccess(db, ownerA);
  assert.deepEqual(accA.locationIds.sort(), [ids.frA1, ids.frA2].sort(), 'one operator, two stores');
  assert.equal(scope.legacyModulesAllowed(accA), false, 'main-store modules refused');
  assert.throws(() => scope.resolveSelection(accA, `location:${ids.frB1}`), { status: 403 });
  assert.throws(() => scope.resolveSelection(accA, `location:${ids.main}`), { status: 403 });
  assert.throws(() => scope.resolveSelection(accA, `organization:${ids.org}`), { status: 403 });
  assert.deepEqual(scope.resolveSelection(accA, `franchise_operator:${ids.opA}`).locationIds.sort(), [ids.frA1, ids.frA2].sort());

  const tA = await tokenForUser(ownerA.id);
  assert.equal((await settingsRoute.GET(req('/api/admin/settings', tA))).status, 403, 'legacy endpoint refused server-side');
  assert.equal((await capabilitiesRoute.GET(req('/api/auth/capabilities', tA))).status, 200, 'role permissions stay readable');
  const struct = await (await locationsRoute.GET(req('/api/admin/locations', tA))).json();
  assert.deepEqual(struct.locations.map((l) => l.code).sort(), ['FR-A1', 'FR-A2']);
  assert.deepEqual(struct.franchise_operators.map((o) => o.code), ['OP-A'], 'competing operator hidden');
  assert.equal(struct.can_manage, false);
  assert.ok(!struct.legal_entities.some((e) => e.code === 'FE-B'));
  const write = await locationsRoute.POST(req('/api/admin/locations', tA, { method: 'POST', body: JSON.stringify({ action: 'save_location', data: { code: 'HACK', name: 'x', location_type: 'retail_store' } }) }));
  assert.equal(write.status, 403);
  const sw = await scopeRoute.PUT(req('/api/admin/locations/scope', tA, { method: 'PUT', body: JSON.stringify({ scope: `location:${ids.frB1}` }) }));
  assert.equal(sw.status, 403, 'cannot switch to another franchise');
  const forged = await scopeRoute.GET(req('/api/admin/locations/scope', tA, { headers: { 'x-location-scope': `location:${ids.main}` } }));
  assert.equal(forged.status, 403, 'a forged header is rejected, not trusted');
  const ok = await scopeRoute.PUT(req('/api/admin/locations/scope', tA, { method: 'PUT', body: JSON.stringify({ scope: `location:${ids.frA2}` }) }));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).current.label, 'Asha Butwal (FR-A2)');
  const again = await (await scopeRoute.GET(req('/api/admin/locations/scope', tA))).json();
  assert.equal(again.current.value, `location:${ids.frA2}`, 'preference remembered');
  assert.equal(again.legacy_modules, false);
});

test('cashiers stay at one location; store and regional managers see only their scope', async () => {
  const a = await admin();
  const hq = await scope.getLocationAccess(db, a);
  const cashier = await newUser('ktm.cashier', 'cashier');
  await assert.rejects(() => svc.grantAccess(db, hq, a, { user_id: cashier.id, scope_type: 'region', scope_id: ids.west, access_role: 'cashier' }), /one location/);
  await assert.rejects(() => svc.grantAccess(db, hq, a, { user_id: cashier.id, scope_type: 'organization', scope_id: ids.org, access_role: 'hq_admin' }), /admin login/);
  await svc.grantAccess(db, hq, a, { user_id: cashier.id, scope_type: 'location', scope_id: ids.ktm, access_role: 'cashier' });
  const c = await scope.getLocationAccess(db, cashier);
  assert.deepEqual(c.locationIds, [ids.ktm]);
  const opts = await scope.selectionOptions(db, c);
  assert.ok(opts.length <= 2, 'nothing to switch to');
  const regional = await newUser('west.manager', 'manager');
  await svc.grantAccess(db, hq, a, { user_id: regional.id, scope_type: 'region', scope_id: ids.west, access_role: 'regional_manager' });
  const r = await scope.getLocationAccess(db, regional);
  assert.deepEqual(r.locationIds.sort(), [ids.ktm, ids.frA1].sort(), 'region includes its sub-region');
});

test('another organization is a separate tenant', async () => {
  await db.run("INSERT INTO organizations (code, name) VALUES ('OTHER', 'Other Retail Co')");
  const other = await db.get("SELECT id FROM organizations WHERE code = 'OTHER'");
  await db.run("INSERT INTO legal_entities (organization_id, code, legal_name, is_default) VALUES (?, 'OE', 'Other Co', 1)", [other.id]);
  const oe = await db.get("SELECT id FROM legal_entities WHERE organization_id = ? AND code = 'OE'", [other.id]);
  await db.run("INSERT INTO business_locations (organization_id, legal_entity_id, code, name, is_default) VALUES (?, ?, 'MAIN', 'Other main', 1)", [other.id, oe.id]);
  const otherAdmin = await newUser('other.admin', 'admin', other.id);
  const acc = await scope.getLocationAccess(db, otherAdmin);
  const mine = await db.all('SELECT id FROM business_locations WHERE organization_id = ?', [other.id]);
  assert.deepEqual(acc.locationIds, mine.map((m) => m.id));
  assert.ok(!acc.locationIds.includes(ids.main));
  assert.equal(scope.legacyModulesAllowed(acc), false);
  const t = await tokenForUser(otherAdmin.id);
  assert.equal((await settingsRoute.GET(req('/api/admin/settings', t))).status, 403, 'cannot read the first tenant’s settings');
  const struct = await (await locationsRoute.GET(req('/api/admin/locations', t))).json();
  assert.deepEqual(struct.locations.map((l) => l.name), ['Other main']);
  // HQ of tenant 1 cannot grant a tenant-2 user, nor reach tenant-2 rows by id.
  const a = await admin();
  const hq = await scope.getLocationAccess(db, a);
  await assert.rejects(() => svc.grantAccess(db, hq, a, { user_id: otherAdmin.id, scope_type: 'location', scope_id: ids.ktm, access_role: 'store_manager' }), { status: 404 });
  await assert.rejects(() => svc.saveLocation(db, hq, a, { id: mine[0].id, name: 'x', location_type: 'retail_store' }), { status: 404 });
});

test('status changes keep history; access revocation keeps the row; everything is audited', async () => {
  const a = await admin();
  const hq = await scope.getLocationAccess(db, a);
  await assert.rejects(() => svc.setLocationStatus(db, hq, a, ids.main, 'archived', 'closing'), { status: 409 });
  await assert.rejects(() => svc.setLocationStatus(db, hq, a, ids.ktm, 'suspended', ''), /reason/);
  await svc.setLocationStatus(db, hq, a, ids.ktm, 'suspended', 'Renovation');
  await svc.setLocationStatus(db, hq, a, ids.ktm, 'active');
  await svc.setLocationStatus(db, hq, a, ids.frB1, 'archived', 'Agreement ended');
  assert.ok(await db.get('SELECT id FROM business_locations WHERE id = ?', [ids.frB1]), 'archived, not deleted');
  const grants = await svc.listAccess(db, hq);
  const one = grants.find((g) => g.username === 'west.manager');
  await svc.revokeAccess(db, hq, a, one.id);
  const history = await svc.listAccess(db, hq, { includeRevoked: true });
  assert.ok(history.find((g) => g.id === one.id).revoked_at, 'revoked row kept');
  const regional = await db.get("SELECT * FROM users WHERE username = 'west.manager'");
  const now = await scope.getLocationAccess(db, regional);
  assert.deepEqual(now.locationIds, [ids.main], 'falls back to the default location');
  const log = await svc.locationAudit(db, hq);
  for (const action of ['created', 'suspended', 'reactivated', 'archived', 'access_granted', 'access_revoked']) assert.ok(log.some((l) => l.action === action), action);
  assert.ok(log.every((l) => l.organization_id === ids.org));
});

test('registers move only between your locations and not with an open session', async () => {
  const { ensureAccountingSchema } = await import('../../lib/accounting.js');
  await ensureAccountingSchema(db); // registers table created after the location schema (lazy SQLite order)
  const a = await admin();
  const hq = await scope.getLocationAccess(db, a);
  await db.run("INSERT INTO cash_drawers (name) VALUES ('KTM Till 1')");
  const reg = await db.get("SELECT id FROM cash_drawers WHERE name = 'KTM Till 1'");
  await svc.assignRegister(db, hq, a, reg.id, ids.ktm);
  const struct = await svc.listStructure(db, hq);
  assert.ok(struct.locations.find((l) => l.id === ids.ktm).registers.some((r) => r.id === reg.id));
  await db.run("INSERT INTO drawer_sessions (drawer_id, status) VALUES (?, 'open')", [reg.id]);
  await assert.rejects(() => svc.assignRegister(db, hq, a, reg.id, ids.main), /open session/);
  // Another tenant never sees the first tenant's unlinked registers at its own default location.
  const otherAdmin = await db.get("SELECT * FROM users WHERE username = 'other.admin'");
  const other = await svc.listStructure(db, await scope.getLocationAccess(db, otherAdmin));
  assert.equal(other.locations.flatMap((l) => l.registers).length, 0);
  assert.equal(other.locations.flatMap((l) => l.stock_places).length, 0);
});
