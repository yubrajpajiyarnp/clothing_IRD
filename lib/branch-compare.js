/**
 * Finance › Compare: branches side by side (read-only).
 *
 * Nothing here is a new accounting engine. Every figure comes from an existing
 * authoritative source, run once per branch:
 *  - sales, returns, discounts, COGS, gross profit, payments: getExecutiveDashboard
 *    / getSalesByDimension (lib/retail-analytics.js) with the branch's stock places;
 *  - income, expenses, net profit: profitAndLoss (lib/accounting-reports.js) with
 *    the branch's journal tag scope (approved branch finance policy, 2026-12-09);
 *  - receivables: the Receivables page definition (open credit sales at the branch);
 *  - stock on hand at the branch, valued at the company average cost (the
 *    existing valuation policy: cost is per variant, not per branch);
 *  - register cash differences; inter-branch memo position (lib/inter-branch.js).
 *
 * Under the approved policy the Balance Sheet, Trial Balance, Cash Flow, cash and
 * bank balances and payables are company-wide only. They are returned as
 * unavailable with that reason, never as zero.
 */
import { getExecutiveDashboard, getSalesByDimension } from './retail-analytics.js';
import { profitAndLoss } from './accounting-reports.js';
import { getDeadStock } from './retail-inventory-reports.js';
import { resolvePeriodRange, nepalDateString } from './report-dates.js';
import { adToBsParts, bsToAdIso } from './calendar-system.js';
import { branchPosition, ensureInterBranchSchema } from './inter-branch.js';

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const pct = (a, b) => (Number(b) ? round2((Number(a) / Number(b)) * 100) : null);
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const shift = (iso, days) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
const daysIn = (from, to) => Math.round((new Date(`${to}T12:00:00Z`) - new Date(`${from}T12:00:00Z`)) / 86400000) + 1;
export const COGS_ACCOUNT = '5080';
export const RANGES = ['today', 'yesterday', 'last7', 'last30', 'this_month', 'last_month', 'quarter', 'fiscal_year', 'custom'];

/** Reporting period (Asia/Kathmandu dates; months, quarters and the fiscal year follow Bikram Sambat). */
export function resolveCompareRange(params) {
  const key = RANGES.includes(params.get('range')) ? params.get('range') : 'this_month';
  let from; let to; let label;
  if (key === 'fiscal_year') {
    // Nepal's fiscal year starts on 1 Shrawan (BS month 4).
    const today = nepalDateString(new Date());
    const bs = adToBsParts(today);
    const year = bs.month >= 4 ? bs.year : bs.year - 1;
    from = bsToAdIso(`${year}-04-01`); to = today; label = `Fiscal year ${year}/${String(year + 1).slice(-2)} to date`;
  } else if (key === 'custom') {
    from = params.get('from'); to = params.get('to');
    if (!ISO.test(from || '') || !ISO.test(to || '') || from > to || shift(from, 400) < to) {
      throw Object.assign(new Error('Choose a valid date range of up to 400 days.'), { status: 400, expose: true });
    }
    label = `${from} – ${to}`;
  } else {
    const r = resolvePeriodRange({ last7: 'last7', last30: 'last30', this_month: 'month' }[key] || key, null, null, { calendarSystem: 'BS' });
    from = r.start; to = r.end; label = r.label;
  }
  // Comparison period: the same number of days immediately before.
  const length = daysIn(from, to);
  return { key, from, to, label, days: length, prevFrom: shift(from, -length), prevTo: shift(from, -1) };
}

/**
 * Metric definitions (rows). better: 'high' | 'low' | null (no best/worst).
 * kind: money | pct | int | num. company: true = company-wide only by policy.
 */
export const METRICS = [
  ['sales', 'grossSales', 'Gross sales', 'money', 'high'], ['sales', 'discount', 'Discounts', 'money', null],
  ['sales', 'returns', 'Returns (refunded revenue)', 'money', 'low'], ['sales', 'netSales', 'Net sales', 'money', 'high'],
  ['sales', 'growth', 'Net sales growth vs previous period', 'pct', 'high'], ['sales', 'bills', 'Bills', 'int', 'high'],
  ['sales', 'avgBill', 'Average bill value', 'money', 'high'], ['sales', 'units', 'Units sold', 'int', 'high'],
  ['sales', 'onlineShare', 'Online share of net sales', 'pct', null],
  ['profit', 'cogs', 'Cost of goods sold', 'money', null], ['profit', 'grossProfit', 'Gross profit', 'money', 'high'],
  ['profit', 'grossMargin', 'Gross margin', 'pct', 'high'], ['profit', 'income', 'Total income (P&L)', 'money', 'high'],
  ['profit', 'opex', 'Expenses other than cost of goods sold (P&L)', 'money', 'low'],
  ['profit', 'netProfit', 'Net profit (P&L)', 'money', 'high'], ['profit', 'netMargin', 'Net margin (P&L)', 'pct', 'high'],
  ['expenses', 'expenseRatio', 'Expenses (excl. COGS) to income', 'pct', 'low'],
  ['cash', 'cashCollected', 'Cash collected at sale', 'money', null], ['cash', 'digitalCollected', 'Digital / QR collected at sale', 'money', null],
  ['cash', 'creditSales', 'Sold on customer credit', 'money', null], ['cash', 'cashVariance', 'Register cash difference (closed sessions)', 'money', null],
  ['cash', 'cashBalance', 'Cash balance', 'money', null, true], ['cash', 'bankBalance', 'Bank balance', 'money', null, true],
  ['cash', 'cashFlow', 'Operating / investing / financing cash flow', 'money', null, true],
  ['position', 'receivables', 'Customer receivables (open credit sales, now)', 'money', 'low'], ['position', 'openCreditSales', 'Open credit sales', 'int', 'low'],
  ['position', 'payables', 'Supplier payables', 'money', null, true], ['position', 'loans', 'Loans', 'money', null, true],
  ['position', 'workingCapital', 'Assets, liabilities, working capital, current ratio', 'money', null, true],
  ['inventory', 'stockValue', 'Stock value now (company average cost)', 'money', null], ['inventory', 'stockUnits', 'Units in stock now', 'int', null],
  ['inventory', 'turnover', 'Cost of goods sold ÷ stock value now', 'num', 'high'], ['inventory', 'deadItems', 'Dead-stock items (no sale in 90 days)', 'int', 'low'],
  ['inventory', 'gmroi', 'Gross profit ÷ stock value now', 'num', 'high'],
  ['staff', 'staff', 'Staff assigned to the branch', 'int', null], ['staff', 'salesPerStaff', 'Net sales per assigned staff member', 'money', 'high'],
  ['staff', 'tradingDays', 'Trading days (days with sales)', 'int', null], ['staff', 'salesPerDay', 'Net sales per trading day', 'money', 'high'],
  ['staff', 'profitPerDay', 'Gross profit per trading day', 'money', 'high'],
  ['interbranch', 'ibOwedTo', 'Owed to this branch by other branches (memo)', 'money', null], ['interbranch', 'ibOwedBy', 'Owed by this branch to other branches (memo)', 'money', 'low'],
  ['interbranch', 'ibSettled', 'Inter-branch settlements in period (memo)', 'money', null], ['interbranch', 'ibStock', 'Approved stock requests, transfers and returns in period', 'int', null],
  ['interbranch', 'ibPending', 'Pending inter-branch transactions', 'int', 'low'],
].map(([section, key, label, kind, better, company = false]) => ({ section, key, label, kind, better, company }));

export const SECTIONS = { sales: 'Revenue and sales', profit: 'Profitability', expenses: 'Expenses', cash: 'Cash and collections', position: 'Balances', inventory: 'Inventory', staff: 'Staff and efficiency', interbranch: 'Inter-branch' };
const COMPANY_ONLY = 'Company-wide only: the approved branch finance policy keeps balance sheet, trial balance, cash flow, cash, bank, payables and loans at company level.';

/** Everything for one branch and one period. `profit` = caller may see cost and profit. */
async function branchMetrics(db, branch, { from, to, profit }) {
  const placeIds = branch.placeIds;
  const scope = { companyWide: false, locationIds: [branch.id], tagged: true };
  const [exec, channels, pnl, days] = await Promise.all([
    getExecutiveDashboard(db, { from, to, placeIds }),
    getSalesByDimension(db, { from, to, groupBy: 'channel', placeIds }).catch(() => null),
    profitAndLoss(db, { from, to, scope }),
    getSalesByDimension(db, { from, to, groupBy: 'day', placeIds }).catch(() => []),
  ]);
  const cogsLine = pnl.expense.find((e) => e.code === COGS_ACCOUNT);
  const opex = round2(pnl.totalExpense - (cogsLine?.amount || 0));
  const online = channels ? channels.filter((c) => String(c.label) !== 'retail_pos').reduce((n, c) => n + Number(c.netSales || 0), 0) : null;
  const trading = (days || []).filter((d) => Number(d.transactions || 0) > 0).length;
  return {
    exec, pnl, days: (days || []).map((d) => ({ day: d.label, netSales: round2(d.netSales) })),
    values: {
      grossSales: exec.grossSales, discount: exec.discount, returns: exec.returnedRevenue, netSales: exec.netSales,
      bills: exec.transactions, avgBill: exec.averageBasketValue, units: exec.items,
      onlineShare: channels && exec.netSales > 0 ? pct(online, exec.netSales) : null,
      cogs: profit ? exec.cogs : undefined, grossProfit: profit ? exec.grossProfit : undefined, grossMargin: profit ? (exec.netSales > 0 ? exec.marginPercent : null) : undefined,
      income: pnl.totalIncome, opex, netProfit: pnl.netProfit, netMargin: pct(pnl.netProfit, pnl.totalIncome),
      expenseRatio: pct(opex, pnl.totalIncome),
      cashCollected: exec.cashPayments, digitalCollected: exec.digitalPayments, creditSales: exec.customerCreditSales,
      tradingDays: trading,
    },
  };
}

/** Point-in-time and count figures that do not depend on the period's sales queries. */
async function branchStanding(db, branch, { from, to, mainId }) {
  const placeIds = branch.placeIds.filter((p) => p != null);
  const marks = placeIds.map(() => '?').join(',') || 'NULL';
  const [stock, ar, variance, staff, dead, ib] = await Promise.all([
    db.get(`SELECT COALESCE(SUM(b.quantity_on_hand), 0) AS units, COALESCE(SUM(b.quantity_on_hand * COALESCE(c.average_cost, 0)), 0) AS value
      FROM inventory_balances b LEFT JOIN inventory_costs c ON c.variant_id = b.variant_id WHERE b.location_id IN (${marks}) AND b.quantity_on_hand > 0`, placeIds),
    db.get(`SELECT COUNT(*) AS n, COALESCE(SUM(s.amount_due), 0) AS outstanding FROM retail_sales s
      WHERE s.status = 'COMPLETED' AND s.amount_due > 0.005 AND s.location_id IN (${marks})`, placeIds),
    db.get(`SELECT COUNT(*) AS n, COALESCE(SUM(ds.difference), 0) AS diff FROM drawer_sessions ds JOIN cash_drawers d ON d.id = ds.drawer_id
      WHERE ds.status = 'closed' AND COALESCE(d.business_location_id, ?) = ? AND substr(CAST(ds.closed_at AS TEXT), 1, 10) BETWEEN ? AND ?`, [mainId, branch.id, from, to]).catch(() => null),
    // Staff with an active grant for this branch; at the main store also staff with no grants (they work there by default).
    db.get(`SELECT COUNT(DISTINCT u.id) AS n FROM users u WHERE COALESCE(u.is_active, 1) = 1 AND u.role <> 'admin' AND (
        EXISTS (SELECT 1 FROM location_access a WHERE a.user_id = u.id AND a.revoked_at IS NULL AND a.scope_type = 'location' AND a.scope_id = ?)
        OR (? = 1 AND NOT EXISTS (SELECT 1 FROM location_access a WHERE a.user_id = u.id AND a.revoked_at IS NULL)))`, [branch.id, branch.is_main ? 1 : 0]).catch(() => null),
    Promise.all(placeIds.map((id) => getDeadStock(db, { locationId: id }).catch(() => null))),
    ensureInterBranchSchema(db).then(() => branchPosition(db, branch.id, { from, to })).catch(() => null),
  ]);
  const deadRows = dead.every((d) => Array.isArray(d)) ? dead.flat() : null;
  return {
    stockValue: round2(stock?.value), stockUnits: Number(stock?.units || 0),
    receivables: round2(ar?.outstanding), openCreditSales: Number(ar?.n || 0),
    cashVariance: variance && Number(variance.n) > 0 ? round2(variance.diff) : null,
    staff: staff ? Number(staff.n) : null,
    deadItems: deadRows ? deadRows.length : null,
    ibOwedTo: ib ? round2(ib.owed_to_cents / 100) : null, ibOwedBy: ib ? round2(ib.owed_by_cents / 100) : null,
    ibSettled: ib ? round2(ib.settled_cents / 100) : null, ibStock: ib ? ib.stock_transactions : null, ibPending: ib ? ib.pending : null,
  };
}

/**
 * Compare `branches` ([{ id, name, code, is_main, placeIds }]) over a period.
 * Returns rows of metric values per branch, P&L statements aligned by account,
 * a daily net-sales trend and the executive summary. Values are null when a
 * figure does not apply, with `unavailable[key]` saying why.
 */
export async function compareBranches(db, { branches, range, profit, mainId }) {
  const out = await Promise.all(branches.map(async (b) => {
    const [now, prev, standing] = await Promise.all([
      branchMetrics(db, b, { from: range.from, to: range.to, profit }),
      branchMetrics(db, b, { from: range.prevFrom, to: range.prevTo, profit }),
      branchStanding(db, b, { from: range.from, to: range.to, mainId }),
    ]);
    const v = { ...now.values, ...standing };
    v.growth = prev.values.netSales > 0 ? pct(now.values.netSales - prev.values.netSales, prev.values.netSales) : null;
    v.turnover = profit && v.stockValue > 0 ? round2(now.values.cogs / v.stockValue) : profit ? null : undefined;
    v.gmroi = profit && v.stockValue > 0 ? round2(now.values.grossProfit / v.stockValue) : profit ? null : undefined;
    v.salesPerStaff = v.staff > 0 ? round2(v.netSales / v.staff) : null;
    v.salesPerDay = v.tradingDays > 0 ? round2(v.netSales / v.tradingDays) : null;
    v.profitPerDay = profit ? (v.tradingDays > 0 ? round2(now.values.grossProfit / v.tradingDays) : null) : undefined;
    for (const m of METRICS) if (m.company) v[m.key] = null;
    const p = { ...prev.values };
    return { id: b.id, name: b.name, code: b.code, is_main: !!b.is_main, values: v, previous: p, pnl: now.pnl, trend: now.days };
  }));

  // Expense rows: every P&L expense account any selected branch used (aligned by account code).
  const accounts = new Map();
  for (const b of out) for (const e of b.pnl.expense) if (!accounts.has(e.code)) accounts.set(e.code, e.name);
  const incomeAccounts = new Map();
  for (const b of out) for (const e of b.pnl.income) if (!incomeAccounts.has(e.code)) incomeAccounts.set(e.code, e.name);
  const expenseRows = [...accounts.entries()].sort().map(([code, name]) => ({ section: 'expenses', key: `exp:${code}`, label: `${name} (${code})`, kind: 'money', better: code === COGS_ACCOUNT ? null : 'low', company: false, account: code }));
  for (const b of out) for (const r of expenseRows) b.values[r.key] = b.pnl.expense.find((e) => e.code === r.account)?.amount ?? 0;

  const metrics = [...METRICS.filter((m) => m.section !== 'expenses'), ...expenseRows, ...METRICS.filter((m) => m.section === 'expenses')]
    .filter((m) => profit || !['cogs', 'grossProfit', 'grossMargin', 'turnover', 'gmroi', 'profitPerDay'].includes(m.key));
  const order = Object.keys(SECTIONS);
  metrics.sort((a, b) => order.indexOf(a.section) - order.indexOf(b.section));

  const unavailable = Object.fromEntries(METRICS.filter((m) => m.company).map((m) => [m.key, COMPANY_ONLY]));
  Object.assign(unavailable, {
    growth: 'No sales in the previous period to compare with.',
    cashVariance: 'No closed register sessions in this period.',
    salesPerStaff: 'No staff assigned to this branch.',
  });

  const statement = {
    income: [...incomeAccounts.entries()].sort().map(([code, name]) => ({ code, name, values: out.map((b) => b.pnl.income.find((e) => e.code === code)?.amount ?? 0) })),
    expense: [...accounts.entries()].sort().map(([code, name]) => ({ code, name, values: out.map((b) => b.pnl.expense.find((e) => e.code === code)?.amount ?? 0) })),
    totalIncome: out.map((b) => b.pnl.totalIncome), totalExpense: out.map((b) => b.pnl.totalExpense), netProfit: out.map((b) => b.pnl.netProfit),
  };

  return { range, branches: out.map(({ pnl, ...b }) => b), metrics, sections: SECTIONS, unavailable, statement, summary: summarize(out, profit) };
}

/** Executive summary. A branch is flagged for a loss or cash shortage, never merely for smaller sales. */
function summarize(out, profit) {
  const sum = (k) => round2(out.reduce((n, b) => n + (Number(b.values[k]) || 0), 0));
  const top = (k, dir = 1, filter = () => true) => {
    const list = out.filter((b) => b.values[k] != null && filter(b));
    if (!list.length) return null;
    const best = list.reduce((a, b) => (dir * (b.values[k] - a.values[k]) > 0 ? b : a));
    return { id: best.id, name: best.name, value: best.values[k] };
  };
  const attention = out.filter((b) => (b.values.netProfit < 0 && b.values.income > 0) || (b.values.cashVariance != null && b.values.cashVariance <= -1))
    .map((b) => ({ id: b.id, name: b.name, reasons: [b.values.netProfit < 0 ? 'Net loss in the P&L' : null, b.values.cashVariance <= -1 ? 'Register cash short' : null].filter(Boolean) }));
  return {
    netSales: sum('netSales'), grossProfit: profit ? sum('grossProfit') : null, netProfit: sum('netProfit'), income: sum('income'), opex: sum('opex'),
    // A leader is named only for a real figure: no "highest sales" of Rs 0, no "most profitable" at a loss.
    topSales: top('netSales', 1, (b) => b.values.netSales > 0), topProfit: top('netProfit', 1, (b) => b.values.netProfit > 0),
    topMargin: top('netMargin', 1, (b) => b.values.income > 0), topExpense: top('opex', 1, (b) => b.values.opex > 0),
    fastest: top('growth', 1, (b) => b.values.growth > 0), attention,
  };
}
