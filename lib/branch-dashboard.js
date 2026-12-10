/**
 * Branch-aware executive dashboard (read-only).
 *
 * Every money figure comes from the canonical analytics in
 * lib/retail-analytics.js (getExecutiveDashboard, getSalesByDimension) run with
 * a stock-place filter; nothing here re-derives revenue, profit, COGS, tax or
 * payment rules. The few queries below only count or group rows the same way
 * those functions read them (payments by method, posted returns by refund
 * total, online-order and transfer statuses).
 *
 * Scope: `placeIds` null = the whole company (company-wide users with "All
 * locations"); otherwise the stock places of the branches the caller selected,
 * already authorized by lib/locations/branch.js.
 */
import { getExecutiveDashboard, getRetailSalesTotals, getSalesByDimension } from './retail-analytics.js';
import { getDeadStock, getLowStock, getOutOfStock } from './retail-inventory-reports.js';
import { businessDayContext } from './business-days.js';
import { listCashVariances } from './cash-variance-review.js';
import { documentScopeSql } from './locations/journal-branch.js';

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const MAIN_SQL = '(SELECT bl.id FROM business_locations bl WHERE bl.is_default = 1 ORDER BY bl.id LIMIT 1)';
const BRANCH_OF = () => `COALESCE(il.business_location_id, ${MAIN_SQL})`; // il = inventory_locations of the sale

function inPlaces(column, placeIds) {
  if (!Array.isArray(placeIds)) return { sql: '', params: [] };
  if (!placeIds.length) return { sql: ' AND 1=0', params: [] };
  return { sql: ` AND ${column} IN (${placeIds.map(() => '?').join(',')})`, params: placeIds.map(Number) };
}

function daysBetween(from, to) {
  const out = [];
  const d = new Date(`${from}T12:00:00Z`);
  const end = new Date(`${to}T12:00:00Z`);
  while (d <= end && out.length < 400) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  return out;
}

/** A non-critical widget that fails is reported as unavailable; the dashboard still loads. */
async function safe(label, work, failures) {
  try { return await work(); } catch (error) { failures.push(label); console.warn(`[dashboard] ${label} unavailable: ${error?.message}`); return null; }
}

/**
 * @param opts.from/to       selected range (YYYY-MM-DD, Nepal dates)
 * @param opts.trendFrom     first day of the sales trend window
 * @param opts.placeIds      null (whole company) or the selected branches' stock places
 * @param opts.branches      selected selling branches [{ id, name, code, is_main, placeIds }]
 * @param opts.financeScope  from branchFinanceScope (expense ownership)
 * @param opts.can           permission check for the caller's role
 */
const plural = (n, one, many) => `${Number(n)} ${Number(n) === 1 ? one : many}`;

export async function getBranchDashboard(db, { from, to, trendFrom, placeIds, branches, financeScope, mainId, companyWide, can }) {
  const failures = [];
  const network = branches.length > 1;
  const range = { clause: ' AND s.completed_at >= ? AND s.completed_at <= ?', params: [from, `${to} 23:59:59`] };
  const places = inPlaces('s.location_id', placeIds);

  const [exec, byBranch, byDay, byHour, byCategory, byPayment, byChannel, bySize, byColour, byProduct] = await Promise.all([
    getExecutiveDashboard(db, { from, to, placeIds }),
    network ? getSalesByDimension(db, { from, to, groupBy: 'branch', placeIds }) : Promise.resolve([]),
    getSalesByDimension(db, { from: trendFrom, to, groupBy: 'day', placeIds }),
    safe('hourly sales', () => getSalesByDimension(db, { from, to, groupBy: 'hour', placeIds }), failures),
    getSalesByDimension(db, { from, to, groupBy: 'category', placeIds }),
    getSalesByDimension(db, { from, to, groupBy: 'payment_method', placeIds }),
    safe('sales channels', () => getSalesByDimension(db, { from, to, groupBy: 'channel', placeIds }), failures),
    safe('sizes', () => getSalesByDimension(db, { from, to, groupBy: 'size', placeIds }), failures),
    safe('colours', () => getSalesByDimension(db, { from, to, groupBy: 'colour', placeIds }), failures),
    getSalesByDimension(db, { from, to, groupBy: 'product', placeIds }),
  ]);

  // Per-branch collections and returns: the same rows the executive totals read, grouped by branch.
  const [branchTotals, branchPayments, branchReturns, returnsByDay, latest] = await Promise.all([
    // Average order value per branch: the same definition as the headline figure.
    network ? Promise.all(branches.map((b) => getRetailSalesTotals(db, { from, to, placeIds: b.placeIds || [] }))) : [],
    network ? db.all(`SELECT ${BRANCH_OF('il')} AS branch, LOWER(p.method) AS method, COALESCE(SUM(p.amount),0) AS amount
        FROM retail_sale_payments p JOIN retail_sales s ON s.id = p.retail_sale_id LEFT JOIN inventory_locations il ON il.id = s.location_id
       WHERE s.status = 'COMPLETED'${range.clause}${places.sql} GROUP BY ${BRANCH_OF('il')}, LOWER(p.method)`, [...range.params, ...places.params]) : [],
    network ? db.all(`SELECT ${BRANCH_OF('il')} AS branch, COALESCE(SUM(r.refund_total),0) AS value, COUNT(*) AS count
        FROM retail_returns r JOIN retail_sales s ON s.id = r.original_sale_id LEFT JOIN inventory_locations il ON il.id = s.location_id
       WHERE r.status = 'POSTED' AND r.posted_at >= ? AND r.posted_at <= ?${places.sql} GROUP BY ${BRANCH_OF('il')}`,
      [from, `${to} 23:59:59`, ...places.params]) : [],
    db.all(`SELECT date(r.posted_at) AS day, COALESCE(SUM(r.refund_total),0) AS value, COUNT(*) AS count
        FROM retail_returns r JOIN retail_sales s ON s.id = r.original_sale_id
       WHERE r.status = 'POSTED' AND r.posted_at >= ? AND r.posted_at <= ?${places.sql} GROUP BY date(r.posted_at)`,
      [trendFrom, `${to} 23:59:59`, ...places.params]),
    db.all(`SELECT s.id, s.sale_number, s.completed_at, s.grand_total, ${BRANCH_OF('il')} AS branch
        FROM retail_sales s LEFT JOIN inventory_locations il ON il.id = s.location_id
       WHERE s.status = 'COMPLETED'${places.sql} ORDER BY s.completed_at DESC, s.id DESC LIMIT 8`, places.params),
  ]);

  const branchName = new Map(branches.map((b) => [Number(b.id), b]));
  const profitAllowed = can('retail_sale.view_profit');

  // ---- branch ranking (network mode) ----
  const ranking = network ? branches.map((b) => {
    const row = byBranch.find((r) => Number(r.label) === Number(b.id)) || {};
    const pays = branchPayments.filter((p) => Number(p.branch) === Number(b.id));
    const ret = branchReturns.find((r) => Number(r.branch) === Number(b.id)) || {};
    const bills = Number(row.transactions || 0);
    return {
      id: b.id, name: b.name, code: b.code, is_main: !!b.is_main,
      netSales: round2(row.netSales), grossProfit: profitAllowed ? round2(row.grossProfit) : null, bills,
      averageOrder: branchTotals[branches.indexOf(b)]?.averageBasketValue ?? 0,
      cash: round2(pays.find((p) => p.method === 'cash')?.amount), digital: round2(pays.find((p) => p.method === 'online')?.amount),
      returns: round2(ret.value), returnCount: Number(ret.count || 0), items: Number(row.quantity || 0),
    };
  }) : [];
  const ranked = [...ranking].sort((a, b) => b.netSales - a.netSales);
  const leaders = network ? {
    topSales: ranked[0] || null,
    lowestSales: ranked.length > 1 ? ranked[ranked.length - 1] : null,
    topProfit: profitAllowed ? [...ranking].sort((a, b) => b.grossProfit - a.grossProfit)[0] || null : null,
    topOrders: [...ranking].sort((a, b) => b.bills - a.bills)[0] || null,
    highestReturns: [...ranking].filter((r) => r.returns > 0).sort((a, b) => b.returns - a.returns)[0] || null,
    activeBranches: ranking.filter((r) => r.bills > 0).length,
  } : null;

  // ---- stock and alerts, per selected branch ----
  const stock = await Promise.all(branches.map(async (b) => {
    const [low, out] = await Promise.all([
      Promise.all((b.placeIds || []).map((id) => getLowStock(db, { locationId: id }))).then((r) => r.flat()),
      Promise.all((b.placeIds || []).map((id) => getOutOfStock(db, { locationId: id }))).then((r) => r.flat()),
    ]);
    return { branch: b, low, out };
  }));
  const allPlaces = branches.flatMap((b) => b.placeIds || []);
  const orderPlaces = inPlaces('o.location_id', placeIds);
  const [orders, verifications, transfers, day, variances, dead] = await Promise.all([
    can('retail_online_orders.view') ? safe('online orders', () => db.all(`SELECT COALESCE(il.business_location_id, ${MAIN_SQL}) AS branch, COUNT(*) AS count
        FROM retail_online_orders o LEFT JOIN inventory_locations il ON il.id = o.location_id
       WHERE o.status IN ('PENDING','CONFIRMED','READY')${orderPlaces.sql} GROUP BY COALESCE(il.business_location_id, ${MAIN_SQL})`, orderPlaces.params), failures) : null,
    can('retail_online_orders.view') ? safe('payment checks', () => db.all(`SELECT COALESCE(il.business_location_id, ${MAIN_SQL}) AS branch, COUNT(*) AS count
        FROM retail_online_payment_requests q JOIN retail_online_orders o ON o.id = q.order_id LEFT JOIN inventory_locations il ON il.id = o.location_id
       WHERE q.status = 'AWAITING_VERIFICATION'${orderPlaces.sql} GROUP BY COALESCE(il.business_location_id, ${MAIN_SQL})`, orderPlaces.params), failures) : null,
    safe('transfers', () => {
      const src = inPlaces('t.source_location_id', placeIds);
      const dst = inPlaces('t.destination_location_id', placeIds);
      const where = placeIds ? ` AND (1=1${src.sql} OR 1=1${dst.sql})` : '';
      return db.get(`SELECT COUNT(*) AS count FROM retail_transfers t WHERE t.status = 'DISPATCHED'${where}`, [...src.params, ...dst.params]);
    }, failures),
    safe('business day', () => businessDayContext(db), failures),
    // Store sessions count the main store's registers only (see the day-close policy).
    branches.some((b) => Number(b.id) === Number(mainId)) ? safe('cash differences', () => listCashVariances(db), failures) : null,
    !network && allPlaces.length ? safe('dead stock', () => Promise.all(allPlaces.map((id) => getDeadStock(db, { days: 90, locationId: id }))).then((r) => r.flat()), failures) : null,
  ]);

  const alerts = [];
  const push = (type, severity, title, detail, href, branch = null) => alerts.push({ id: `${type}:${branch?.id ?? 'all'}`, type, severity, title, detail, href, branch: branch ? { id: branch.id, name: branch.name } : null });
  if (day?.isStale && !day.staleAcknowledged) push('stale_day', 'high', 'Business day is from an earlier date', 'Continue it or start the next business day before recording more.', '/admin/retail-registers');
  for (const { branch, low, out } of stock) {
    if (out.length) push('out_of_stock', 'high', `${out.length} out of stock`, 'Sellable stock is zero for items with a reorder point.', '/admin/retail-inventory?state=OUT', network ? branch : null);
    if (low.length) push('low_stock', 'medium', `${low.length} low on stock`, 'At or below the reorder point.', '/admin/retail-replenishment', network ? branch : null);
  }
  for (const row of orders || []) {
    const b = branchName.get(Number(row.branch));
    if (Number(row.count)) push('online_orders', 'medium', plural(row.count, 'online order', 'online orders') + ' waiting', 'New, confirmed or ready to hand over.', '/admin/retail-online-orders', network ? b : null);
  }
  for (const row of verifications || []) {
    const b = branchName.get(Number(row.branch));
    if (Number(row.count)) push('payment_verification', 'high', plural(row.count, 'QR payment', 'QR payments') + ' to verify', 'Customers sent payment proof.', '/admin/retail-online-orders', network ? b : null);
  }
  if (Number(transfers?.count)) push('transfers', 'medium', plural(transfers.count, 'stock transfer', 'stock transfers') + ' in transit', 'Dispatched and not yet received.', '/admin/retail-transfers');
  if (variances?.variances?.length) push('cash_variance', 'medium', 'Cash differences need review', 'Closed sessions with an unreviewed difference.', '/admin/retail-cash-variances');
  if (network) for (const r of ranking) if (!r.bills) push('no_sales', 'low', 'No sales in this period', 'No completed bills at this branch.', '/admin/retail-sales-history', r);
  const order = { high: 0, medium: 1, low: 2 };
  alerts.sort((a, b) => order[a.severity] - order[b.severity]);

  // ---- finance snapshot (only figures that already exist, each behind its permission) ----
  const finance = {};
  if (can('expenses.manage')) {
    const scope = documentScopeSql(financeScope, 'expense', 'e.id', mainId);
    finance.expenses = await safe('expenses', async () => round2((await db.get(`SELECT COALESCE(SUM(e.amount),0) AS total FROM expenses e
      WHERE LOWER(COALESCE(e.status,'active')) <> 'voided' AND COALESCE(e.purchase_date, CAST(e.expense_date AS TEXT)) >= ?
        AND COALESCE(e.purchase_date, CAST(e.expense_date AS TEXT)) <= ?${scope.sql}`, [from, to, ...scope.params]))?.total), failures);
  }
  if (can('customer_ledger.access')) {
    finance.receivables = round2((await db.get(`SELECT COALESCE(SUM(s.amount_due),0) AS due FROM retail_sales s
      WHERE s.status = 'COMPLETED' AND s.amount_due > 0.005${places.sql}`, places.params))?.due);
  }
  if (companyWide && can('supplier_ledger.access')) finance.payables = exec.supplierPayables;

  // ---- charts ----
  const dayMap = new Map(byDay.map((r) => [r.label, r]));
  const retMap = new Map(returnsByDay.map((r) => [String(r.day).slice(0, 10), r]));
  const days = daysBetween(trendFrom, to);
  const hours = new Map((byHour || []).map((r) => [String(r.label).padStart(2, '0'), r]));
  const busyHours = [...hours.keys()].map(Number);
  const firstHour = Math.min(8, ...busyHours);
  const lastHour = Math.max(20, ...busyHours);

  return {
    network,
    kpis: {
      netSales: exec.netSales, grossProfit: profitAllowed ? exec.grossProfit : null, marginPercent: profitAllowed ? exec.marginPercent : null,
      bills: exec.transactions, averageOrder: exec.averageBasketValue, items: exec.items,
      cash: exec.cashPayments, digital: exec.digitalPayments, credit: exec.customerCreditSales,
      returns: exec.returnValue, returnCount: exec.returnCount,
    },
    leaders,
    ranking,
    charts: {
      trend: days.map((d) => ({ label: d.slice(5), sub: d, value: round2(dayMap.get(d)?.netSales) })),
      returnsTrend: days.map((d) => ({ label: d.slice(5), sub: d, value: round2(retMap.get(d)?.value), meta: retMap.get(d) ? `${retMap.get(d).count} return(s)` : undefined })),
      hourly: byHour ? Array.from({ length: lastHour - firstHour + 1 }, (_, i) => {
        const h = String(firstHour + i).padStart(2, '0');
        return { label: `${h}:00`, value: round2(hours.get(h)?.netSales), meta: hours.get(h) ? `${hours.get(h).transactions} bill(s)` : undefined };
      }) : null,
      branchShare: network ? ranking.map((r) => ({ id: r.id, label: r.name, value: r.netSales })) : [],
      categories: byCategory.filter((r) => r.netSales > 0).map((r) => ({ label: r.label || 'Uncategorised', value: r.netSales })),
      payments: byPayment.map((r) => ({ label: r.label, value: r.paymentAmount, meta: `${r.transactions} bill(s)` })),
      channels: byChannel ? byChannel.filter((r) => r.netSales > 0).map((r) => ({ label: ({ retail_pos: 'Counter (POS)', online: 'Website', retail_online: 'Website' })[r.label] || r.label.replaceAll('_', ' '), value: r.netSales })) : null,
    },
    products: {
      top: byProduct.filter((r) => r.netSales > 0).slice(0, 6).map((r) => ({ label: r.label, value: r.netSales, quantity: r.quantity })),
      mostReturned: byProduct.filter((r) => r.returnCount > 0).sort((a, b) => b.returnCount - a.returnCount).slice(0, 5).map((r) => ({ label: r.label, returns: r.returnCount })),
      sizes: (bySize || []).filter((r) => r.quantity > 0 && r.label !== 'Not set').sort((a, b) => b.quantity - a.quantity).slice(0, 6).map((r) => ({ label: r.label, value: r.quantity })),
      colours: (byColour || []).filter((r) => r.quantity > 0 && r.label !== 'Not set').sort((a, b) => b.quantity - a.quantity).slice(0, 6).map((r) => ({ label: r.label, value: r.quantity })),
      lowStock: stock.flatMap(({ branch, low, out }) => [...out.map((v) => ({ ...v, state: 'OUT' })), ...low.map((v) => ({ ...v, state: 'LOW' }))]
        .map((v) => ({ variantId: v.variantId, product: v.productName, variant: v.variantName, available: v.available, reorderPoint: v.reorderPoint, state: v.state, branch: network ? branch.name : null })))
        .slice(0, 12),
      deadStockCount: dead ? dead.length : null,
    },
    finance,
    latest: latest.map((s) => ({ id: s.id, number: s.sale_number, at: s.completed_at, total: round2(s.grand_total), branch: network ? branchName.get(Number(s.branch))?.name || null : null })),
    alerts,
    unavailable: failures,
  };
}
