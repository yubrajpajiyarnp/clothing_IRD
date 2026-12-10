/**
 * People › Staff primary branch: assigned on create and edit through location
 * grants (is_primary), history in location_audit_log, server-side checks,
 * extra branch access kept, and nothing historical moved.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `staff-branch-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
delete process.env.SYNC_NODE_ROLE;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const svc = await import('../../lib/locations/service.js');
const { ensureAccountingSchema } = await import('../../lib/accounting.js');
const { ensureRetailInventorySchema } = await import('../../lib/retail-inventory.js');
const { ensureHrmSchema } = await import('../../lib/hrm.js');
const { ensurePayrollSchema } = await import('../../lib/payroll.js');
const { setRolePermissions } = await import('../../lib/permissions.js');
const listRoute = await import('../../app/api/admin/employees/route.js');
const oneRoute = await import('../../app/api/admin/employees/[id]/route.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

const s = {};
const req = (url, token, init = {}) => new Request(`http://127.0.0.1${url}`, { ...init, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, ...(init.headers || {}) } });
const at = (id) => ({ 'x-location-scope': `location:${id}` });
async function tokenFor(id) {
  const token = `test-${id}-${randomBytes(8).toString('hex')}`;
  await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [id, token, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
  return token;
}
const list = async (token, headers) => { const r = await listRoute.GET(req('/api/admin/employees', token, { headers })); return { status: r.status, body: await r.json() }; };
const create = async (token, body) => { const r = await listRoute.POST(req('/api/admin/employees', token, { method: 'POST', body: JSON.stringify({ role: 'cashier', is_active: true, pin: '4321', ...body }) })); return { status: r.status, body: await r.json() }; };
const edit = async (token, id, body) => { const r = await oneRoute.PUT(req(`/api/admin/employees/${id}`, token, { method: 'PUT', body: JSON.stringify(body) }), { params: Promise.resolve({ id: String(id) }) }); return { status: r.status, body: await r.json() }; };
const one = async (token, id) => { const r = await oneRoute.GET(req(`/api/admin/employees/${id}`, token), { params: Promise.resolve({ id: String(id) }) }); return r.json(); };
const grants = (userId) => db.all('SELECT * FROM location_access WHERE user_id = ? AND revoked_at IS NULL ORDER BY id', [userId]);

test('setup: main store, Kathmandu and Pokhara with stock places', async () => {
  await ensureAccountingSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureLocationSchema(db);
  await ensureHrmSchema(db);
  await ensurePayrollSchema(db);
  s.admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  s.adminT = await tokenFor(s.admin.id);
  const access = await scope.getLocationAccess(db, s.admin);
  s.main = Number(access.defaultLocationId);
  for (const [key, code, name] of [['ktm', 'KTM', 'Kathmandu'], ['pkr', 'PKR', 'Pokhara']]) {
    s[key] = Number((await svc.saveLocation(db, access, s.admin, { code, name, location_type: 'retail_store' })).id);
    await svc.addStockPlace(db, access, s.admin, s[key]);
  }
  s.access = await scope.getLocationAccess(db, s.admin);
});

test('list: real branches, the sidebar branch as default, existing staff derived without writes', async () => {
  const before = await db.get('SELECT COUNT(*) AS n FROM location_access');
  const { status, body } = await list(s.adminT, at(s.ktm));
  assert.equal(status, 200, JSON.stringify(body));
  assert.deepEqual(body.branches.map((b) => b.id).sort(), [s.main, s.ktm, s.pkr].sort());
  assert.equal(body.selected_location_id, s.ktm);
  assert.equal(body.can_assign_any_branch, true);
  assert.equal(body.assignable_branches.length, 3);
  const cashier = body.employees.find((e) => e.role === 'cashier');
  if (cashier) assert.deepEqual([cashier.primary_location_id, cashier.primary_basis], [s.main, 'default'], 'a no-grant cashier already works at the main store');
  const admin = body.employees.find((e) => e.id === s.admin.id);
  assert.equal(admin.needs_branch_review, true, 'an HQ admin with no branch is flagged, not guessed');
  assert.equal((await db.get('SELECT COUNT(*) AS n FROM location_access')).n, before.n, 'reading writes nothing');
});

test('create: a branch is required; the employee gets a primary grant there and no wider access', async () => {
  assert.equal((await create(s.adminT, { username: 'nobranch', full_name: 'No Branch' })).status, 400);
  assert.equal(await db.get("SELECT id FROM users WHERE username = 'nobranch'"), undefined, 'nothing created without a branch');
  const r = await create(s.adminT, { username: 'ktm.cashier', full_name: 'Kathmandu Cashier', primary_location_id: s.ktm });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  s.cashier = r.body.employee;
  const g = await grants(s.cashier.id);
  assert.deepEqual(g.map((x) => [x.scope_type, Number(x.scope_id), x.access_role, Number(x.is_primary)]), [['location', s.ktm, 'cashier', 1]]);
  const access = await scope.getLocationAccess(db, s.cashier);
  assert.deepEqual([access.orgWide, access.locationIds], [false, [s.ktm]], 'works (and bills) at Kathmandu only');
  const counts = (await list(s.adminT)).body.branches;
  assert.equal(counts.find((b) => b.id === s.ktm).employee_count, 1);
});

test('edit: moving branch records history and keeps extra access, attendance and payroll untouched', async () => {
  // Extra (non-primary) access to the main store through Staff location access.
  await svc.grantAccess(db, s.access, s.admin, { user_id: s.cashier.id, scope_type: 'location', scope_id: s.main, access_role: 'cashier' });
  await db.run("INSERT INTO attendance (user_id, business_date, status) VALUES (?, '2026-12-01', 'present')", [s.cashier.id]);
  const journalsBefore = await db.get('SELECT COUNT(*) AS n FROM journal_entries');
  const attendanceBefore = await db.all('SELECT * FROM attendance WHERE user_id = ?', [s.cashier.id]);

  const r = await edit(s.adminT, s.cashier.id, { primary_location_id: s.pkr, branch_reason: 'Opening Pokhara' });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const g = await grants(s.cashier.id);
  assert.deepEqual(g.map((x) => [Number(x.scope_id), Number(x.is_primary)]).sort(), [[s.main, 0], [s.pkr, 1]].sort(), 'Kathmandu primary ended; main-store access kept');
  assert.ok(await db.get('SELECT id FROM location_access WHERE user_id = ? AND scope_id = ? AND revoked_at IS NOT NULL', [s.cashier.id, s.ktm]), 'old grant kept as history');
  const detail = await one(s.adminT, s.cashier.id);
  assert.equal(detail.employee.primary_location_id, s.pkr);
  assert.equal(detail.branch_history[0].from, 'Kathmandu (KTM)');
  assert.equal(detail.branch_history[0].to, 'Pokhara (PKR)');
  assert.equal(detail.branch_history[0].reason, 'Opening Pokhara');
  assert.ok(detail.branch_history[0].effective_date && detail.branch_history[0].by);
  assert.deepEqual(await db.all('SELECT * FROM attendance WHERE user_id = ?', [s.cashier.id]), attendanceBefore);
  assert.equal((await db.get('SELECT COUNT(*) AS n FROM journal_entries')).n, journalsBefore.n, 'no journal posted or moved');

  // Saving again with the same branch changes nothing.
  const historyLen = detail.branch_history.length;
  assert.equal((await edit(s.adminT, s.cashier.id, { full_name: 'Pokhara Cashier' })).status, 200);
  assert.equal((await one(s.adminT, s.cashier.id)).branch_history.length, historyLen);
});

test('an admin given a branch keeps headquarters access', async () => {
  const r = await create(s.adminT, { username: 'branch.admin', full_name: 'Branch Admin', role: 'admin', primary_location_id: s.ktm });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  const access = await scope.getLocationAccess(db, r.body.employee);
  assert.equal(access.orgWide, true);
  assert.equal((await list(s.adminT)).body.employees.find((e) => e.id === r.body.employee.id).primary_location_id, s.ktm);
});

test('without headquarters rights: only the main store, and other branches are refused on the server', async () => {
  await setRolePermissions(db, [{ role: 'cashier', key: 'employees.manage', allowed: true }], s.admin);
  const r0 = await create(s.adminT, { username: 'hr.cashier', full_name: 'HR Cashier', primary_location_id: s.main });
  s.hr = r0.body.employee;
  for (const id of [s.ktm, s.pkr]) await svc.grantAccess(db, s.access, s.admin, { user_id: s.hr.id, scope_type: 'location', scope_id: id, access_role: 'cashier' });
  const hrT = await tokenFor(s.hr.id);
  const view = await list(hrT);
  assert.equal(view.status, 200, JSON.stringify(view.body));
  assert.deepEqual(view.body.assignable_branches.map((b) => b.id), [s.main]);
  const denied = await create(hrT, { username: 'sneaky', full_name: 'Sneaky', primary_location_id: s.ktm });
  assert.equal(denied.status, 403);
  assert.equal(await db.get("SELECT id FROM users WHERE username = 'sneaky'"), undefined);
  const ok = await create(hrT, { username: 'main.helper', full_name: 'Main Helper', primary_location_id: s.main });
  assert.equal(ok.status, 201, JSON.stringify(ok.body));
  assert.equal((await grants(ok.body.employee.id)).length, 0, 'main store by default, as before: no grant needed');
  assert.equal((await edit(hrT, s.cashier.id, { primary_location_id: s.main })).status, 403, 'cannot move staff between branches');
});
