/**
 * Branch-level finance isolation (multi-location Phase 4, stage 1; policy 2026-12-09).
 *
 * Three company branches (Main, Kathmandu, Pokhara with no activity) and one
 * franchise store of another legal entity. Expected figures are derived from
 * the source documents (sale -> stock place -> branch, expense amounts), never
 * from the branch tags under test. The statements must be the same engine run
 * on fewer journals: per-branch P&L lines sum to the company-wide P&L, and the
 * company-wide figures equal the engine called with no scope at all.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `branch-finance-${process.pid}-${Date.now()}.db`;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { ensureLocationSchema } = await import('../../lib/locations/schema.js');
const scope = await import('../../lib/locations/scope.js');
const svc = await import('../../lib/locations/service.js');
const { ensureAccountingSchema, journalList } = await import('../../lib/accounting.js');
const { profitAndLoss, trialBalance } = await import('../../lib/accounting-reports.js');
const { reverseJournal } = await import('../../lib/accounting-corrections.js');
const { ensureProductVariantsSchema, ensureStandardVariant } = await import('../../lib/product-variants.js');
const { ensureRetailInventorySchema, receiveStock, getDefaultLocation } = await import('../../lib/retail-inventory.js');
const { ensureRetailSalesSchema } = await import('../../lib/retail-sales.js');
const { ensureRetailCommerceSchema } = await import('../../lib/retail-commerce-schema.js');
const { ensureRetailReturnsSchema } = await import('../../lib/retail-returns.js');
const { openBusinessDay } = await import('../../lib/business-days.js');
const { getNepaliDateString } = await import('../../lib/time-utils.js');
const tags = await import('../../lib/locations/journal-branch.js');
const checkoutRoute = await import('../../app/api/admin/retail-sales/[id]/checkout/route.js');
const drawerRoute = await import('../../app/api/admin/cash-drawer/route.js');
const reportsRoute = await import('../../app/api/admin/financial-reports/route.js');
const ledgerRoute = await import('../../app/api/admin/ledger/route.js');
const expensesRoute = await import('../../app/api/admin/expenses/route.js');
const receivablesRoute = await import('../../app/api/admin/retail-receivables/route.js');
const journalRoute = await import('../../app/api/admin/retail-journals/[id]/route.js');
const varianceRoute = await import('../../app/api/admin/retail-cash-variances/route.js');
const dashboardRoute = await import('../../app/api/admin/branch-dashboard/route.js');
const { getExecutiveDashboard } = await import('../../lib/retail-analytics.js');
const db = Database.getInstance();

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
});

const req = (url, token, init = {}) => new Request(`http://127.0.0.1${url}`, { ...init, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) } });
const post = (url, token, body, headers = {}) => req(url, token, { method: 'POST', body: JSON.stringify(body), headers });
const at = (id) => ({ 'x-location-scope': id === 'all' ? 'all' : `location:${id}` });
async function tokenFor(id) {
  const token = `test-${id}-${randomBytes(8).toString('hex')}`;
  await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [id, token, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
  return token;
}
const ck = (token, body, headers) => checkoutRoute.POST(post('/api/admin/retail-sales/new/checkout', token, body, headers), { params: Promise.resolve({ id: 'new' }) });
const cashSale = (key, quantity) => ({ idempotency_key: key, lines: [{ variant_id: s.variantId, quantity }], payments: [{ method: 'cash', amount: 500 * quantity, cash_tendered: 500 * quantity }] });
const get = async (route, url, token, headers) => {
  const res = await route.GET(req(url, token, { headers }));
  return { status: res.status, body: await res.json() };
};
const pnl = (headers) => get(reportsRoute, '/api/admin/financial-reports?report=pnl', s.adminT, headers);
const lineOf = (report, code) => [...report.income, ...report.expense].find((l) => l.code === code)?.amount || 0;

const s = {};

test('setup: main store, Kathmandu and Pokhara branches, and a franchise store', async () => {
  await ensureAccountingSchema(db);
  await ensureProductVariantsSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailCommerceSchema(db);
  await ensureLocationSchema(db);
  await ensureRetailReturnsSchema(db);
  s.admin = await db.get("SELECT * FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  s.adminT = await tokenFor(s.admin.id);
  s.day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: s.admin.id, full_name: 'Admin', role: 'admin' });
  s.mainPlace = (await getDefaultLocation(db)).id;
  if (!(await db.get('SELECT id FROM product_categories LIMIT 1'))) await db.run("INSERT INTO product_categories (name, display_order) VALUES ('Kurtas', 1)");
  const category = await db.get('SELECT id FROM product_categories ORDER BY id LIMIT 1');
  const productId = (await db.run('INSERT INTO products (name, category_id, base_price, is_available) VALUES (?, ?, 500, 1)', ['Cotton Kurta', category.id])).lastInsertRowid;
  s.variantId = (await ensureStandardVariant(db, productId, { price: 500, stockUnit: 'pcs' }))[0].id;
  await receiveStock(db, { variantId: s.variantId, locationId: s.mainPlace, quantity: 10, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 1, businessDayId: s.day.id });

  const access = await scope.getLocationAccess(db, s.admin);
  s.main = Number(access.defaultLocationId);
  for (const [key, code, name] of [['ktm', 'KTM', 'Kathmandu Store'], ['pkr', 'PKR', 'Pokhara Store']]) {
    s[key] = (await svc.saveLocation(db, access, s.admin, { code, name, location_type: 'retail_store' })).id;
    s[`${key}Place`] = (await svc.addStockPlace(db, access, s.admin, s[key])).id;
  }
  await receiveStock(db, { variantId: s.variantId, locationId: s.ktmPlace, quantity: 10, unitCost: 200, movementType: 'OPENING_STOCK', referenceType: 'test', referenceId: 2, businessDayId: s.day.id });
  const add = await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { action: 'add_drawer', name: 'KTM Till' }, at(s.ktm)));
  s.ktmRegister = (await add.json()).drawer.id;
  assert.equal((await drawerRoute.POST(post('/api/admin/cash-drawer', s.adminT, { opening_amount: 0 }, at(s.ktm)))).status, 201);

  // A franchise store of another legal entity (cannot trade here; must never appear in company figures).
  const entity = await svc.saveLegalEntity(db, await scope.getLocationAccess(db, s.admin), s.admin, { code: 'FRE', legal_name: 'Franchise Pvt Ltd', ownership: 'franchise' });
  const operator = await svc.saveFranchiseOperator(db, await scope.getLocationAccess(db, s.admin), s.admin, { code: 'FOP', name: 'Franchise Operator', legal_entity_id: entity.id });
  s.fr = (await svc.saveLocation(db, await scope.getLocationAccess(db, s.admin), s.admin, { code: 'FR1', name: 'Franchise Store', location_type: 'franchise_store', ownership: 'franchise', legal_entity_id: entity.id, franchise_operator_id: operator.id })).id;
  assert.ok(s.fr);
});

test('activity: sales at Main and Kathmandu, a Kathmandu credit sale, expenses recorded with and without a branch', async () => {
  const ok = async (res) => { assert.equal(res.status, 200, JSON.stringify(await res.clone().json())); return (await res.json()).retail_sale; };
  s.mainSale = await ok(await ck(s.adminT, cashSale('main-1', 1), at(s.main)));
  // An online (bank) sale at the main store funds the bank for the expenses below.
  s.mainOnline = await ok(await ck(s.adminT, { idempotency_key: 'main-online', lines: [{ variant_id: s.variantId, quantity: 2 }],
    payments: [{ method: 'online', amount: 1000, reference: 'BANK-REF-1' }] }, at(s.main)));
  s.ktmSale1 = await ok(await ck(s.adminT, cashSale('ktm-1', 1), at(s.ktm)));
  s.ktmSale2 = await ok(await ck(s.adminT, cashSale('ktm-2', 2), at(s.ktm)));
  const customer = (await db.run("INSERT INTO customers (name, phone) VALUES ('Credit Customer', '9800000001')")).lastInsertRowid;
  await db.run('UPDATE customers SET credit_limit = 100000 WHERE id = ?', [customer]).catch(() => {});
  const credit = await ck(s.adminT, { idempotency_key: 'ktm-credit', customer_id: customer, lines: [{ variant_id: s.variantId, quantity: 1 }],
    payments: [{ method: 'credit', amount: 500, due_date: '2099-01-01' }] }, at(s.ktm));
  s.ktmCredit = await ok(credit);

  const expense = async (amount, headers) => {
    const res = await expensesRoute.POST(post('/api/admin/expenses', s.adminT, { description: `Test ${amount}`, category: 'Other', amount, payment_method: 'online' }, headers));
    assert.ok([200, 201].includes(res.status), JSON.stringify(await res.clone().json()));
    return (await res.json()).expense || (await db.get('SELECT * FROM expenses ORDER BY id DESC LIMIT 1'));
  };
  s.ktmExpense = await expense(300, at(s.ktm));
  s.headOfficeExpense = await expense(100, {});
  s.allExpense = await expense(70, at('all'));
});

test('every journal has exactly one owner, decided from the document, register or selection', async () => {
  const rows = await db.all(`SELECT je.id, je.source_type, je.source_id, t.business_location_id AS loc, t.basis FROM journal_entries je
    LEFT JOIN journal_entry_locations t ON t.journal_id = je.id`);
  assert.ok(rows.length > 0 && rows.every((r) => r.loc != null), 'no untagged journal');
  const tagOf = (type, id) => rows.find((r) => r.source_type === type && Number(r.source_id) === Number(id));
  assert.deepEqual([tagOf('retail_sale', s.mainSale.id).loc, tagOf('retail_sale', s.mainSale.id).basis], [s.main, 'document']);
  for (const sale of [s.ktmSale1, s.ktmSale2, s.ktmCredit]) assert.equal(Number(tagOf('retail_sale', sale.id).loc), Number(s.ktm));
  assert.deepEqual([Number(tagOf('expense', s.ktmExpense.id).loc), tagOf('expense', s.ktmExpense.id).basis], [Number(s.ktm), 'selected_branch']);
  assert.deepEqual([Number(tagOf('expense', s.headOfficeExpense.id).loc), tagOf('expense', s.headOfficeExpense.id).basis], [s.main, 'main_default']);
  assert.deepEqual([Number(tagOf('expense', s.allExpense.id).loc), tagOf('expense', s.allExpense.id).basis], [s.main, 'main_default'], '"All locations" is no branch: head office');
  assert.equal(rows.filter((r) => [s.pkr, s.fr].includes(Number(r.loc))).length, 0);
});

test('P&L per branch: same engine, document-derived figures, and the branches add up to the company', async () => {
  // Independent expectation: 4010 credits of sale journals, grouped by the sale's stock place.
  const salesByPlace = await db.all(`SELECT s.location_id AS place, SUM(jl.credit - jl.debit) AS revenue FROM retail_sales s
    JOIN journal_entries je ON je.source_type = 'retail_sale' AND je.source_id = s.id JOIN journal_lines jl ON jl.journal_id = je.id
    JOIN accounts a ON a.id = jl.account_id WHERE a.code = '4010' GROUP BY s.location_id`);
  const revenueAt = (place) => Number(salesByPlace.find((r) => Number(r.place) === Number(place))?.revenue || 0);

  const [main, ktm, pkr, fr, all] = await Promise.all([pnl(at(s.main)), pnl(at(s.ktm)), pnl(at(s.pkr)), pnl(at(s.fr)), pnl(at('all'))]);
  for (const r of [main, ktm, pkr, fr, all]) assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(lineOf(ktm.body.report, '4010'), revenueAt(s.ktmPlace));
  assert.equal(lineOf(main.body.report, '4010'), revenueAt(s.mainPlace));
  assert.ok(revenueAt(s.ktmPlace) > revenueAt(s.mainPlace) && revenueAt(s.mainPlace) > 0);
  // Expenses: Kathmandu's 300 only at Kathmandu; head office's 100 + 70 only at Main.
  const expenseTotal = (r) => r.body.report.expense.filter((l) => l.code !== '5080').reduce((t, l) => t + l.amount, 0);
  assert.equal(expenseTotal(ktm), 300);
  assert.equal(expenseTotal(main), 170);
  // Empty branches show nothing (never another branch's figures).
  for (const r of [pkr, fr]) assert.deepEqual([r.body.report.income.length, r.body.report.expense.length, r.body.report.netProfit], [0, 0, 0]);
  // Partition: Main + Kathmandu + Pokhara = company; company = the engine with no scope.
  const sum = Math.round((main.body.report.netProfit + ktm.body.report.netProfit + pkr.body.report.netProfit) * 100) / 100;
  assert.equal(sum, all.body.report.netProfit);
  assert.deepEqual(all.body.report, await profitAndLoss(db, {}));
  // Headings name the scope the server actually used.
  assert.deepEqual([ktm.body.scope.branch, ktm.body.scope.branch_code, ktm.body.scope.company_wide, ktm.body.scope.currency], ['Kathmandu Store', 'KTM', false, 'NPR']);
  assert.ok(ktm.body.scope.entity && ktm.body.scope.generated_at);
  assert.deepEqual([all.body.scope.branch, all.body.scope.company_wide], ['All locations', true]);
});

test('Balance Sheet, Trial Balance and Cash Flow stay company-wide and say so', async () => {
  for (const report of ['balance-sheet', 'trial-balance', 'cash-flow']) {
    const r = await get(reportsRoute, `/api/admin/financial-reports?report=${report}`, s.adminT, at(s.ktm));
    assert.equal(r.status, 200);
    assert.deepEqual([r.body.scope.company_wide, r.body.scope.per_branch, r.body.scope.branch, r.body.scope.branch_selected], [true, false, 'All locations', 'Kathmandu Store']);
  }
  const tb = await get(reportsRoute, '/api/admin/financial-reports?report=trial-balance', s.adminT, at(s.ktm));
  assert.deepEqual(tb.body.report, await trialBalance(db, {}));
});

test('journals, ledger, cash book and bank book show only the selected branch', async () => {
  const ktmIds = new Set((await db.all('SELECT journal_id FROM journal_entry_locations WHERE business_location_id = ?', [s.ktm])).map((r) => Number(r.journal_id)));
  const journals = await get(ledgerRoute, '/api/admin/ledger?view=journal&limit=500', s.adminT, at(s.ktm));
  assert.ok(journals.body.journals.length > 0 && journals.body.journals.every((j) => ktmIds.has(Number(j.id))));
  assert.equal((await get(ledgerRoute, '/api/admin/ledger?view=journal', s.adminT, at(s.pkr))).body.journals.length, 0, 'empty branch: empty list');

  const cash = await get(ledgerRoute, '/api/admin/ledger?view=cashbook', s.adminT, at(s.ktm));
  assert.ok(cash.body.lines.length > 0 && cash.body.lines.every((l) => Number(l.drawer_id) === Number(s.ktmRegister)));
  const mainCash = await get(ledgerRoute, '/api/admin/ledger?view=cashbook', s.adminT, at(s.main));
  assert.ok(mainCash.body.lines.every((l) => Number(l.drawer_id) !== Number(s.ktmRegister)));

  const bank = await get(ledgerRoute, '/api/admin/ledger?view=bankbook', s.adminT, at(s.ktm));
  assert.deepEqual(bank.body.lines.map((l) => Number(l.credit)), [300]);
  const meta = await get(ledgerRoute, '/api/admin/ledger?view=meta', s.adminT, at(s.ktm));
  assert.deepEqual(meta.body.drawers.map((d) => Number(d.id)), [Number(s.ktmRegister)], 'only the branch’s registers');
  assert.equal(meta.body.balances_scope.company_wide, true);

  const salesAccount = await db.get("SELECT id FROM accounts WHERE code = '4010'");
  const gl = await get(ledgerRoute, `/api/admin/ledger?view=ledger&account_id=${salesAccount.id}`, s.adminT, at(s.ktm));
  assert.equal(gl.body.lines.reduce((t, l) => t + Number(l.credit) - Number(l.debit), 0),
    (await pnl(at(s.ktm))).body.report.income.find((l) => l.code === '4010').amount);
});

test('expenses and receivables lists, and their CSV exports, follow the branch', async () => {
  const list = async (headers, extra = '') => (await get(expensesRoute, `/api/admin/expenses?status=all${extra}`, s.adminT, headers)).body;
  assert.deepEqual((await list(at(s.ktm))).expenses.map((e) => Number(e.amount)), [300]);
  assert.deepEqual((await list(at(s.main))).expenses.map((e) => Number(e.amount)).sort(), [100, 70].sort());
  assert.equal((await list(at(s.pkr))).expenses.length, 0);
  assert.deepEqual((await list(at(s.ktm), '&export=1')).expenses.map((e) => Number(e.amount)), [300], 'export uses the same scope');
  assert.equal((await list(at('all'))).expenses.length, 3);

  const recv = async (headers) => { const r = await get(receivablesRoute, '/api/admin/retail-receivables', s.adminT, headers); assert.equal(r.status, 200, JSON.stringify(r.body)); return r.body; };
  assert.deepEqual((await recv(at(s.ktm))).receivables.map((r) => r.id), [s.ktmCredit.id]);
  assert.equal((await recv(at(s.main))).receivables.length, 0);
  assert.equal((await recv(at('all'))).summary.open_sales, 1);
});

test('direct links and forged scopes cannot reach another branch', async () => {
  const ktmJournal = (await db.get("SELECT id FROM journal_entries WHERE source_type = 'retail_sale' AND source_id = ?", [s.ktmSale1.id])).id;
  const open = (headers) => journalRoute.GET(req(`/api/admin/retail-journals/${ktmJournal}`, s.adminT, { headers }), { params: Promise.resolve({ id: String(ktmJournal) }) });
  assert.equal((await open(at(s.main))).status, 404, 'another branch’s journal looks absent');
  const ok = await open(at(s.ktm));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).journal.branch_code, 'KTM');
  // Unknown or other-tenant locations are refused, never widened to everything.
  assert.equal((await pnl({ 'x-location-scope': 'location:99999' })).status, 403);
  assert.equal((await pnl({ 'x-location-scope': 'garbage' })).status, 400);
  // Branch-only staff are refused company-wide finance modules (unchanged legacy gate).
  await db.run("INSERT INTO users (username, password_hash, full_name, role) VALUES ('ktm.acct', 'x', 'ktm.acct', 'accountant')");
  const acct = await db.get("SELECT * FROM users WHERE username = 'ktm.acct'");
  await svc.grantAccess(db, await scope.getLocationAccess(db, s.admin), s.admin, { user_id: acct.id, scope_type: 'location', scope_id: s.ktm, access_role: 'accountant' });
  const acctT = await tokenFor(acct.id);
  const refused = await reportsRoute.GET(req('/api/admin/financial-reports?report=pnl', acctT, { headers: at(s.ktm) }));
  assert.equal(refused.status, 403);
});

test('simultaneous sessions under different branches each get their own figures', async () => {
  const runs = await Promise.all([s.ktm, s.main, s.ktm, s.pkr, s.main].map((id) => pnl(at(id))));
  const net = (id) => runs.filter((_, i) => [s.ktm, s.main, s.ktm, s.pkr, s.main][i] === id).map((r) => r.body.report.netProfit);
  assert.equal(new Set(net(s.ktm)).size, 1);
  assert.equal(new Set(net(s.main)).size, 1);
  assert.notEqual(net(s.ktm)[0], net(s.main)[0]);
  assert.deepEqual(net(s.pkr), [0]);
});

test('reversals and history keep their original branch', async () => {
  const expenseJournal = (await db.get("SELECT id FROM journal_entries WHERE source_type = 'expense' AND source_id = ?", [s.ktmExpense.id])).id;
  // Reversed while Main is selected: the reversal still belongs to Kathmandu.
  const reversal = await reverseJournal(db, { journal_id: expenseJournal, reason: 'test', created_by: s.admin.id });
  const reversalId = typeof reversal === 'object' ? reversal.id || reversal.journal_id : reversal;
  assert.equal(Number((await db.get('SELECT business_location_id AS b FROM journal_entry_locations WHERE journal_id = ?', [reversalId])).b), Number(s.ktm));
  // History: drop two tags (as if posted before tagging) and backfill from documents only.
  const mainSaleJournal = (await db.get("SELECT id FROM journal_entries WHERE source_type = 'retail_sale' AND source_id = ?", [s.ktmSale2.id])).id;
  await db.run('DELETE FROM journal_entry_locations WHERE journal_id IN (?, ?)', [mainSaleJournal, expenseJournal]);
  tags.resetJournalBranchCache();
  await tags.tagUntaggedJournals(db);
  const back = await db.all('SELECT journal_id, business_location_id AS b, basis FROM journal_entry_locations WHERE journal_id IN (?, ?) ORDER BY journal_id', [mainSaleJournal, expenseJournal]);
  const byId = Object.fromEntries(back.map((r) => [Number(r.journal_id), r]));
  assert.deepEqual([Number(byId[mainSaleJournal].b), byId[mainSaleJournal].basis], [Number(s.ktm), 'document']);
  assert.equal(byId[expenseJournal].basis, 'assumed_main', 'the selection at the time is unknown, so history is never guessed into a branch');
  // Journal list via the library: unscoped = everything; scoped = the branch.
  assert.ok((await journalList(db, { limit: 1000 })).length >= (await journalList(db, { limit: 1000, scope: { locationIds: [s.ktm] } })).length);
});

test('cash variances: store sessions are the main store’s; a branch sees its own in Registers & cash', async () => {
  const ktm = await get(varianceRoute, '/api/admin/retail-cash-variances?status=ALL', s.adminT, at(s.ktm));
  if (ktm.status === 200) {
    assert.deepEqual(ktm.body.variances, []);
    assert.match(ktm.body.scope, /main store only/);
    const main = await get(varianceRoute, '/api/admin/retail-cash-variances?status=ALL', s.adminT, at(s.main));
    assert.equal(main.body.report_scope.branch, 'Main store');
  } else {
    assert.equal(ktm.status, 403, 'cash-closing time rule (unchanged)');
  }
});

test('dashboard: a branch sees only its own sales, products and bills; an empty branch sees nothing', async () => {
  const dash = async (headers, q = 'range=today') => get(dashboardRoute, `/api/admin/branch-dashboard?${q}`, s.adminT, headers);
  const ktm = await dash(at(s.ktm));
  assert.equal(ktm.status, 200, JSON.stringify(ktm.body));
  // Independent: Kathmandu's completed sales, from the sale documents.
  const docs = await db.get("SELECT COUNT(*) AS n, COALESCE(SUM(grand_total - tax_amount),0) AS net FROM retail_sales WHERE status = 'COMPLETED' AND location_id = ?", [s.ktmPlace]);
  assert.equal(ktm.body.kpis.bills, Number(docs.n));
  assert.equal(ktm.body.kpis.netSales, Math.round(Number(docs.net) * 100) / 100);
  // Same engine: identical to the canonical executive figures for Kathmandu's places.
  const canonical = await getExecutiveDashboard(db, { from: ktm.body.range.from, to: ktm.body.range.to, placeIds: [s.ktmPlace] });
  assert.deepEqual([ktm.body.kpis.netSales, ktm.body.kpis.grossProfit, ktm.body.kpis.cash, ktm.body.kpis.digital],
    [canonical.netSales, canonical.grossProfit, canonical.cashPayments, canonical.digitalPayments]);
  assert.equal(ktm.body.network, false);
  assert.ok(ktm.body.latest.every((sale) => [s.ktmSale1.id, s.ktmSale2.id, s.ktmCredit.id].includes(sale.id)));
  assert.deepEqual([ktm.body.scope.branch, ktm.body.scope.branch_code], ['Kathmandu Store', 'KTM']);
  assert.equal(ktm.body.can_bill, true);

  const pkr = await dash(at(s.pkr));
  assert.deepEqual([pkr.body.kpis.netSales, pkr.body.kpis.bills, pkr.body.latest.length, pkr.body.products.top.length], [0, 0, 0, 0]);
});

test('dashboard: All locations compares branches, and the branches add up to the network', async () => {
  const all = await get(dashboardRoute, '/api/admin/branch-dashboard?range=7d', s.adminT, at('all'));
  assert.equal(all.status, 200, JSON.stringify(all.body));
  assert.equal(all.body.network, true);
  assert.equal(all.body.can_bill, false, 'All locations cannot bill');
  const names = all.body.ranking.map((r) => r.code).sort();
  assert.deepEqual(names, ['KTM', 'MAIN', 'PKR'], 'company selling branches only; the franchise store is never combined');
  const sum = (k) => Math.round(all.body.ranking.reduce((t, r) => t + r[k], 0) * 100) / 100;
  assert.equal(sum('netSales'), all.body.kpis.netSales);
  assert.equal(sum('bills'), all.body.kpis.bills);
  assert.equal(sum('cash'), all.body.kpis.cash);
  assert.equal(sum('digital'), all.body.kpis.digital);
  assert.equal(all.body.leaders.topSales.code, 'KTM');
  assert.equal(all.body.leaders.lowestSales.code, 'PKR');
  assert.equal(all.body.leaders.activeBranches, 2);
  assert.ok(all.body.alerts.some((a) => a.type === 'no_sales' && a.branch?.name === 'Pokhara Store'));
  assert.equal(all.body.charts.trend.length, 7);
});

test('dashboard: branch staff see only their branch; cashiers and forged scopes are refused', async () => {
  await db.run("INSERT INTO users (username, password_hash, full_name, role) VALUES ('ktm.manager', 'x', 'ktm.manager', 'manager')");
  const manager = await db.get("SELECT * FROM users WHERE username = 'ktm.manager'");
  await svc.grantAccess(db, await scope.getLocationAccess(db, s.admin), s.admin, { user_id: manager.id, scope_type: 'location', scope_id: s.ktm, access_role: 'store_manager' });
  const token = await tokenFor(manager.id);
  const mine = await dashboardRoute.GET(req('/api/admin/branch-dashboard', token));
  assert.equal(mine.status, 200);
  const body = await mine.json();
  assert.deepEqual([body.scope.branch_code, body.network], ['KTM', false]);
  const allMine = await (await dashboardRoute.GET(req('/api/admin/branch-dashboard', token, { headers: at('all') }))).json();
  assert.equal(allMine.network, false, '"All my locations" is just Kathmandu for this manager');
  assert.equal(allMine.kpis.netSales, body.kpis.netSales);
  assert.equal((await dashboardRoute.GET(req('/api/admin/branch-dashboard', token, { headers: at(s.main) }))).status, 403);
  const cashier = await db.get("SELECT * FROM users WHERE role = 'cashier' ORDER BY id LIMIT 1");
  assert.equal((await dashboardRoute.GET(req('/api/admin/branch-dashboard', await tokenFor(cashier.id)))).status, 403);
  assert.equal((await dashboardRoute.GET(req('/api/admin/branch-dashboard?range=custom&from=2026-12-09&to=2020-01-01', s.adminT))).status, 400);
});
