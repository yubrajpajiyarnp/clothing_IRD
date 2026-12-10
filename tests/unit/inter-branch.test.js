/**
 * Inter-Branch Transactions: stock through Transfers, memo ledger (no journals),
 * settlements, ownership and access. Policy (owner, 2026-12-10): memo only.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `inter-branch-${process.pid}-${Date.now()}.db`;
delete process.env.DATABASE_URL;
delete process.env.SYNC_NODE_ROLE;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const svc = await import('../../lib/locations/service.js');
const { ensureAccountingSchema } = await import('../../lib/accounting.js');
const { ensureProductVariantsSchema, ensureStandardVariant } = await import('../../lib/product-variants.js');
const { ensureRetailInventorySchema, receiveStock } = await import('../../lib/retail-inventory.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { ensureRetailTransfersSchema, dispatchTransfer, receiveTransfer } = await import('../../lib/retail-transfers.js');
const { openBusinessDay } = await import('../../lib/business-days.js');
const { getNepaliDateString } = await import('../../lib/time-utils.js');
const ib = await import('../../lib/inter-branch.js');
const route = await import('../../app/api/admin/inter-branch/route.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

const s = {};
const req = (url, token, init = {}) => new Request(`http://127.0.0.1${url}`, { ...init, headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, ...(init.headers || {}) } });
async function tokenFor(id) {
  const token = `test-${id}-${randomBytes(8).toString('hex')}`;
  await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [id, token, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
  return token;
}
const at = async (variantId, placeId) => Number((await db.get('SELECT COALESCE(SUM(quantity_on_hand),0) AS q FROM inventory_balances WHERE variant_id = ? AND location_id = ?', [variantId, placeId])).q);
const journals = async () => Number((await db.get('SELECT COUNT(*) AS n FROM journal_entries')).n);
const asCtx = async (user) => ({ access: await scope.getLocationAccess(db, user), user });

test('setup: Kathmandu holds shirts; Bhaktapur manager; Pokhara third branch', async () => {
  await ensureAccountingSchema(db);
  await ensureProductVariantsSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailCommerceSchema(db);
  await ensureRetailTransfersSchema(db);
  await ensureLocationSchema(db);
  s.admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  s.day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: s.admin.id, full_name: 'Admin', role: 'admin' });
  const category = (await db.run("INSERT INTO product_categories (name, display_order, is_active) VALUES ('IBT Test', 1, 1)")).lastInsertRowid;
  const id = (await db.run('INSERT INTO products (name, category_id, base_price, is_available) VALUES (?, ?, 1000, 1)', ['IBT Shirt', category])).lastInsertRowid;
  s.shirt = (await ensureStandardVariant(db, id, { price: 1000, stockUnit: 'pcs' }))[0].id;
  const access = await scope.getLocationAccess(db, s.admin);
  for (const [key, code, name] of [['ktm', 'KTM', 'Kathmandu'], ['bkt', 'BKT', 'Bhaktapur'], ['pkr', 'PKR', 'Pokhara']]) {
    const loc = await svc.saveLocation(db, access, s.admin, { code, name, location_type: 'retail_store' });
    s[key] = Number(loc.id);
    s[`${key}Place`] = Number((await svc.addStockPlace(db, access, s.admin, loc.id)).id);
  }
  await receiveStock(db, { variantId: s.shirt, locationId: s.ktmPlace, quantity: 10, unitCost: 400, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 1, businessDayId: s.day.id });
  await db.run('INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)', ['bkt.manager', 'x', 'BKT Manager', 'manager']);
  s.manager = await db.get("SELECT * FROM users WHERE username = 'bkt.manager'");
  await svc.grantAccess(db, access, s.admin, { user_id: s.manager.id, scope_type: 'location', scope_id: s.bkt, access_role: 'store_manager' });
  s.hq = await asCtx(s.admin);
  s.mgr = await asCtx(s.manager);
});

test('stock request: branch asks, headquarters approves once, the transfer moves stock with no journal from this module', async () => {
  const before = await journals();
  const t = await ib.createTransaction(db, s.mgr, { kind: 'STOCK_REQUEST', from_location_id: s.ktm, to_location_id: s.bkt, lines: [{ variant_id: s.shirt, quantity: 3 }], idempotency_key: 'req-1' });
  assert.equal(t.status, 'PENDING');
  assert.equal((await ib.createTransaction(db, s.mgr, { kind: 'STOCK_REQUEST', from_location_id: s.ktm, to_location_id: s.bkt, lines: [{ variant_id: s.shirt, quantity: 3 }], idempotency_key: 'req-1' })).id, t.id, 'a retry returns the same request');
  await assert.rejects(ib.decideTransaction(db, s.mgr, t.id, 'approve'), { status: 403 }, 'branch managers cannot approve');
  const ok = await ib.decideTransaction(db, s.hq, t.id, 'approve');
  assert.equal(ok.status, 'APPROVED');
  assert.equal(ok.transfer_status, 'DRAFT', 'an ordinary draft transfer in Inventory › Transfers');
  await assert.rejects(ib.decideTransaction(db, s.hq, t.id, 'approve'), { status: 409 }, 'no second transfer');
  assert.equal(await journals(), before, 'approval posts no journal');
  assert.equal(await at(s.shirt, s.ktmPlace), 10, 'nothing moves until the transfer is dispatched');
  await dispatchTransfer(db, ok.transfer_id, { dispatchedBy: s.admin.id });
  await receiveTransfer(db, ok.transfer_id, { receivedBy: s.admin.id });
  assert.equal(await at(s.shirt, s.ktmPlace), 7);
  assert.equal(await at(s.shirt, s.bktPlace), 3);
  s.request = t.id;
});

test('return: only what was received, back the other way', async () => {
  await assert.rejects(ib.createTransaction(db, s.hq, { kind: 'STOCK_RETURN', return_of_id: s.request, lines: [{ variant_id: s.shirt, quantity: 4 }] }), { status: 409 });
  const r = await ib.createTransaction(db, s.hq, { kind: 'STOCK_RETURN', return_of_id: s.request, lines: [{ variant_id: s.shirt, quantity: 1 }] });
  assert.equal(Number(r.from_location_id), s.bkt);
  assert.equal(Number(r.to_location_id), s.ktm);
  await assert.rejects(ib.createTransaction(db, s.hq, { kind: 'STOCK_RETURN', return_of_id: s.request, lines: [{ variant_id: s.shirt, quantity: 3 }] }), { status: 409 }, 'pending returns count');
  const ok = await ib.decideTransaction(db, s.hq, r.id, 'approve');
  const tr = await db.get('SELECT source_location_id, destination_location_id FROM retail_transfers WHERE id = ?', [ok.transfer_id]);
  assert.deepEqual([Number(tr.source_location_id), Number(tr.destination_location_id)], [s.bktPlace, s.ktmPlace]);
});

test('memo ledger: obligations, credit limit, partial settlement, statement; never a journal', async () => {
  const before = await journals();
  const fund = await ib.createTransaction(db, s.hq, { kind: 'FUND_TRANSFER', from_location_id: s.ktm, to_location_id: s.bkt, amount: '1000' });
  await ib.decideTransaction(db, s.hq, fund.id, 'approve');
  const exp = await ib.createTransaction(db, s.mgr, { kind: 'EXPENSE_REIMBURSEMENT', from_location_id: s.ktm, to_location_id: s.bkt, amount: '250.50', description: 'Shop sign' });
  await ib.decideTransaction(db, s.hq, exp.id, 'approve');
  assert.deepEqual((await ib.branchBalances(db, s.hq)).map((b) => [b.creditor_id, b.debtor_id, b.outstanding_cents]), [[s.ktm, s.bkt, 125050]]);

  await ib.setBranchSettings(db, s.hq, s.bkt, { participating: true, credit_limit: '1300' });
  const credit = await ib.createTransaction(db, s.hq, { kind: 'CREDIT', from_location_id: s.ktm, to_location_id: s.bkt, amount: '100' });
  await assert.rejects(ib.decideTransaction(db, s.hq, credit.id, 'approve'), { code: 'credit_limit' });

  const over = await ib.createTransaction(db, s.hq, { kind: 'SETTLEMENT', from_location_id: s.bkt, to_location_id: s.ktm, amount: '2000' });
  await assert.rejects(ib.decideTransaction(db, s.hq, over.id, 'approve'), { code: 'over_settlement' });
  await ib.decideTransaction(db, s.hq, over.id, 'cancel');
  const part = await ib.createTransaction(db, s.hq, { kind: 'SETTLEMENT', from_location_id: s.bkt, to_location_id: s.ktm, amount: '1000' });
  await ib.decideTransaction(db, s.hq, part.id, 'approve');
  assert.equal((await ib.getTransaction(db, s.hq, fund.id)).outstanding_cents, 0, 'oldest amount settled first');
  assert.equal((await ib.getTransaction(db, s.hq, exp.id)).outstanding_cents, 25050, 'partial settlement leaves the rest');
  await assert.rejects(ib.decideTransaction(db, s.hq, part.id, 'approve'), { status: 409 }, 'no duplicate settlement');

  const st = await ib.branchStatement(db, s.mgr, s.bkt);
  assert.equal(st.closing_cents, -25050, 'Bhaktapur still owes Rs 250.50');
  assert.equal(st.lines.length, 3);
  assert.equal(await journals(), before, 'the memo ledger posts nothing');
});

test('journal links are unique; franchise and switched-off branches are refused', async () => {
  const j = Number((await db.run("INSERT INTO journal_entries (entry_date, memo, source_type, source_id) VALUES ('2026-12-10', 'Cash moved', 'test', 1)")).lastInsertRowid);
  await ib.createTransaction(db, s.hq, { kind: 'FUND_TRANSFER', from_location_id: s.ktm, to_location_id: s.pkr, amount: '10', journal_id: j });
  await assert.rejects(ib.createTransaction(db, s.hq, { kind: 'FUND_TRANSFER', from_location_id: s.ktm, to_location_id: s.pkr, amount: '10', journal_id: j }), { status: 409 });
  await ib.setBranchSettings(db, s.hq, s.pkr, { participating: false });
  await assert.rejects(ib.createTransaction(db, s.hq, { kind: 'CREDIT', from_location_id: s.ktm, to_location_id: s.pkr, amount: '5' }), { code: 'branch_not_eligible' });
  await ib.setBranchSettings(db, s.hq, s.pkr, { participating: true });
  await db.run("UPDATE business_locations SET ownership = 'franchise' WHERE id = ?", [s.pkr]);
  scope.invalidateLocationCache();
  await assert.rejects(ib.createTransaction(db, s.hq, { kind: 'STOCK_TRANSFER', from_location_id: s.ktm, to_location_id: s.pkr, lines: [{ variant_id: s.shirt, quantity: 1 }] }), { code: 'branch_not_eligible' });
  await db.run("UPDATE business_locations SET ownership = 'company' WHERE id = ?", [s.pkr]);
  scope.invalidateLocationCache();
});

test('access: branch managers see and act only for their branches; settings are headquarters-only', async () => {
  await assert.rejects(ib.createTransaction(db, s.mgr, { kind: 'CREDIT', from_location_id: s.ktm, to_location_id: s.pkr, amount: '5' }), { status: 403 });
  await assert.rejects(ib.setInterBranchSettings(db, s.mgr, { require_approval: false }), { status: 403 });
  await assert.rejects(ib.branchStatement(db, s.mgr, s.ktm), { status: 403 });
  const mine = await ib.listTransactions(db, s.mgr);
  assert.ok(mine.length > 0 && mine.every((t) => [Number(t.from_location_id), Number(t.to_location_id)].includes(s.bkt)), 'Kathmandu–Pokhara entries are hidden');

  const mt = await tokenFor(s.manager.id);
  const get = await route.GET(req('/api/admin/inter-branch', mt, { headers: { 'x-location-scope': `location:${s.bkt}` } }));
  assert.equal(get.status, 200);
  const body = await get.json();
  assert.equal(body.is_hq_admin, false);
  assert.ok(body.branches.every((b) => b.id === s.bkt));
  const denied = await route.POST(req('/api/admin/inter-branch', mt, { method: 'POST', body: JSON.stringify({ action: 'settings', require_approval: false }) }));
  assert.equal(denied.status, 403);

  // Headquarters works across branches whatever the sidebar shows; approval can be switched off for its own entries.
  const at = await tokenFor(s.admin.id);
  const set = await route.POST(req('/api/admin/inter-branch', at, { method: 'POST', body: JSON.stringify({ action: 'settings', require_approval: false }), headers: { 'x-location-scope': `location:${s.bkt}` } }));
  assert.equal(set.status, 200);
  const auto = await route.POST(req('/api/admin/inter-branch', at, { method: 'POST', body: JSON.stringify({ action: 'create', kind: 'CREDIT', from_location_id: s.ktm, to_location_id: s.pkr, amount: '5' }) }));
  assert.equal(auto.status, 201);
  assert.equal((await auto.json()).transaction.status, 'APPROVED');
  assert.equal((await ib.createTransaction(db, s.mgr, { kind: 'CREDIT', from_location_id: s.ktm, to_location_id: s.bkt, amount: '1' })).status, 'PENDING', 'branch staff still need approval');
});
