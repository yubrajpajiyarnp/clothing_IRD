'use client';

/**
 * Financial statements. PRESENTATION ONLY: every figure comes from
 * /api/admin/financial-reports (lib/accounting-reports.js), unchanged. This
 * page formats, groups by fields the API returns, filters by text and
 * expands/collapses; it never derives a financial figure of its own.
 */
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AdminLayout from '@/components/admin/admin-layout';
import { useToast } from '@/components/ui/toast';
import { friendlyFromError } from '@/lib/friendly-message';
import { apiJson } from '@/lib/authed-fetch';
import { money } from '@/components/accounting/ledger-table';
import DateInput from '@/components/ui/date-input.jsx';
import { useAuth } from '@/lib/auth-context';
import {
  Breadcrumb, GroupRows, ReportScopeContext, ReportToolbar, ResultRow, StatementSheet, StatementTable, ViewSwitch,
  periodText, statementAmount, useExpansion, useReportView,
} from '@/components/accounting/report-kit';

const TABS = [
  { id: 'pnl', label: 'Profit & Loss' },
  { id: 'balance-sheet', label: 'Balance Sheet' },
  { id: 'trial-balance', label: 'Trial Balance' },
  { id: 'cash-flow', label: 'Cash Flow' },
];

export default function FinancialReportsPage() { return <Suspense fallback={<p>Loading financial report…</p>}><FinancialReportsRoute /></Suspense>; }
function FinancialReportsRoute() { const params=useSearchParams(); return <FinancialReportsInner key={params.toString()} params={params} />; }
function FinancialReportsInner({params}) {
  const { addToast } = useToast();
  const { user } = useAuth();
  const [tab, setTab] = useState(TABS.some(t=>t.id===params.get('report')) ? params.get('report') : 'pnl');
  const [range, setRange] = useState({ from: params.get('from') || '', to: params.get('to') || '' });
  const [data, setData] = useState(null);
  const [reportScope, setReportScope] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useReportView(user?.role === 'accountant' ? 'accountant' : 'owner');
  const [search, setSearch] = useState('');
  const [fullScreen, setFullScreen] = useState(false);
  const [entity, setEntity] = useState('');
  const expansion = useExpansion(view === 'accountant');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setData(null);
    setReportScope(null);
    const q = new URLSearchParams({ report: tab });
    if ((tab === 'pnl' || tab === 'cash-flow') && range.from) q.set('from', range.from);
    if (range.to) q.set('to', range.to);
    apiJson(`/api/admin/financial-reports?${q}`)
      .then((d) => {
        if (active) { setData(d.report || null); setReportScope(d.scope || null); }
      })
      .catch((e) => {
        if (active) addToast(friendlyFromError(e, 'load_failed'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    // A slower response for the previous tab must never overwrite the current
    // report shape (for example P&L data while Trial Balance is selected).
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, range]);

  useEffect(() => { apiJson('/api/admin/settings').then((d) => setEntity(d.settings?.shop_name || '')).catch(() => {}); }, []);
  // Owner view opens collapsed, Accountant view expanded.
  const { expandAll, collapseAll } = expansion;
  useEffect(() => { if (view === 'accountant') expandAll(); else collapseAll(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const periodic = tab === 'pnl' || tab === 'cash-flow';
  const label = TABS.find((t) => t.id === tab)?.label;
  const common = { data, view, search, expansion, range, entity };

  const body = loading ? (
    <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-500">Building report…</div>
  ) : <ReportScopeContext.Provider value={reportScope}>{tab === 'pnl' ? (
    <PnL {...common} showOperating={params.get('focus') === 'operating'} />
  ) : tab === 'balance-sheet' ? (
    <BalanceSheet {...common} />
  ) : tab === 'cash-flow' ? (
    <CashFlow {...common} />
  ) : (
    <TrialBalance {...common} />
  )}</ReportScopeContext.Provider>;

  return (
    <AdminLayout>
      <header className="no-print border-b border-gray-200 bg-white px-4 py-5 sm:px-6 lg:px-8">
        <Breadcrumb items={[['Finance', '/admin/finance-dashboard'], ['Financial reports', '/admin/financial-reports'], [label]]} />
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Financial reports</h1>
            <p className="mt-1 text-sm text-gray-500">Profit &amp; Loss, Balance Sheet, Trial Balance and Cash Flow, built live from the journals.</p>
          </div>
          <ViewSwitch view={view} onChange={setView} />
        </div>
        <nav className="mt-4 flex flex-wrap gap-1 border-b border-transparent" aria-label="Reports">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${tab === t.id ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{t.label}</button>
          ))}
        </nav>
      </header>

      <div className={fullScreen ? 'fixed inset-0 z-[60] overflow-auto bg-gray-50 p-4 sm:p-6' : 'space-y-4 bg-gray-50 p-4 sm:p-6 lg:p-8'}>
        <div className={`no-print flex flex-wrap items-end gap-3 ${fullScreen ? 'mb-4' : ''}`}>
          {periodic && (
            <label className="block"><span className="mb-1 block text-xs font-medium text-gray-500">From</span><DateInput value={range.from} onChange={(v) => setRange((r) => ({ ...r, from: v }))} className="h-9 rounded-lg border border-gray-300 px-3 text-sm" /></label>
          )}
          <label className="block"><span className="mb-1 block text-xs font-medium text-gray-500">{periodic ? 'To' : 'As at'}</span><DateInput value={range.to} onChange={(v) => setRange((r) => ({ ...r, to: v }))} className="h-9 rounded-lg border border-gray-300 px-3 text-sm" /></label>
        </div>
        <div className={fullScreen ? 'mb-4' : ''}>
          <ReportToolbar search={search} onSearch={setSearch} expansion={expansion} fullScreen={fullScreen} onFullScreen={() => setFullScreen((f) => !f)} />
        </div>
        <div className="mx-auto max-w-5xl">{body}</div>
      </div>
    </AdminLayout>
  );
}

const glHref = (range) => (r) => `/admin/general-ledger?${new URLSearchParams({ account_code: r.code, ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}) })}`;

/* ------------------------------------------------------- Profit and Loss */

/** The equal-length period just before [from, to]: date arithmetic only. */
function previousPeriod(from, to) {
  if (!from || !to) return null;
  const day = 86400000;
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (!(end >= start)) return null;
  const length = (end - start) / day + 1;
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  return { from: iso(start - length * day), to: iso(start - day) };
}

function PnL({ data, view, search, expansion, range, entity, showOperating }) {
  const [compare, setCompare] = useState(false);
  const [prev, setPrev] = useState(null);
  const prior = previousPeriod(range.from, range.to);
  useEffect(() => {
    if (!compare || !prior) return undefined;
    let live = true;
    // The same report, from the same API, for the earlier period. Nothing is recalculated here.
    apiJson(`/api/admin/financial-reports?${new URLSearchParams({ report: 'pnl', from: prior.from, to: prior.to })}`)
      .then((d) => { if (live) setPrev(d.report || null); })
      .catch(() => { if (live) setPrev(null); });
    return () => { live = false; };
  }, [compare, prior?.from, prior?.to]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!data) return null;
  const owner = view === 'owner';
  const showCode = !owner;
  const comparing = compare && prior && prev;
  const columns = comparing ? ['This period', 'Previous period'] : ['Amount'];
  const prevOf = (list, r) => (list || []).find((p) => p.code === r.code && p.name === r.name)?.amount;
  const prevCell = (list) => (comparing ? (r) => <td className="px-4 py-1.5 text-right tabular-nums text-gray-600">{statementAmount(prevOf(list, r))}</td> : null);
  const prevTotal = (value) => (comparing ? <td className="border-t border-gray-300 px-4 py-2 text-right tabular-nums text-gray-600">{statementAmount(value)}</td> : null);
  const net = Number(data.netProfit);
  const href = glHref(range);
  return (
    <div className="space-y-3">
      <div className="no-print flex flex-wrap items-center gap-2 text-sm">
        <label className={`inline-flex items-center gap-2 ${prior ? 'text-gray-700' : 'text-gray-400'}`}>
          <input type="checkbox" checked={compare} disabled={!prior} onChange={(e) => setCompare(e.target.checked)} className="h-4 w-4" />
          Compare with the previous period
        </label>
        {!prior && <span className="text-xs text-gray-500">Choose both From and To to compare.</span>}
        {compare && prior && <span className="text-xs text-gray-500">Previous period: {periodText({ from: prior.from, to: prior.to })}</span>}
      </div>
      <StatementSheet entity={entity} title={owner ? 'Profit & Loss' : 'Profit and Loss Statement'} period={periodText({ from: range.from, to: range.to })}
        note={owner ? 'Money earned and money spent in this period, from the ledger.' : 'Income and expense accounts as reported by the ledger. Amounts in NPR.'}>
        <StatementTable columns={columns} showCode={showCode}>
          {showOperating && (
            <GroupRows id="operating" title="Operating expenses" rows={data.expense || []} total={Number(data.totalExpense || 0)} expansion={expansion} showCode={showCode} search={search} href={href} columns={columns.length} extra={prevCell(prev?.expense)} extraTotal={prevTotal(prev?.totalExpense)} />
          )}
          <GroupRows id="income" title={owner ? 'Money earned (revenue)' : 'Revenue'} totalLabel={owner ? 'Total money earned' : 'Total revenue'}
            rows={data.income} total={data.totalIncome} expansion={expansion} showCode={showCode} search={search} href={href} columns={columns.length}
            extra={prevCell(prev?.income)} extraTotal={prevTotal(prev?.totalIncome)} />
          <GroupRows id="expense" title={owner ? 'Money spent (costs and expenses)' : 'Expenses'} totalLabel={owner ? 'Total money spent' : 'Total expenses'}
            rows={data.expense} total={data.totalExpense} expansion={expansion} showCode={showCode} search={search} href={href} columns={columns.length}
            extra={prevCell(prev?.expense)} extraTotal={prevTotal(prev?.totalExpense)} />
          <ResultRow grand showCode={showCode} label={net >= 0 ? (owner ? 'Profit for the period' : 'Net profit') : (owner ? 'Loss for the period' : 'Net loss')}
            amount={data.netProfit} extra={comparing ? <td className="border-b-[3px] border-double border-t border-gray-500 px-4 py-3 text-right tabular-nums text-gray-600">{statementAmount(prev.netProfit)}</td> : null} />
        </StatementTable>
        {!owner && <p className="border-t border-gray-100 px-6 py-3 text-xs text-gray-500">Cost of goods sold is one of the expense accounts above. The ledger does not report gross profit, operating profit or tax as separate lines, so they are not shown.</p>}
      </StatementSheet>
    </div>
  );
}

/* ---------------------------------------------------------- Balance Sheet */

function BalanceSheet({ data, view, search, expansion, range, entity }) {
  const [sideBySide, setSideBySide] = useState(false);
  if (!data) return null;
  const owner = view === 'owner';
  const showCode = !owner;
  const href = glHref({ to: range.to });
  const groups = {
    assets: <GroupRows id="assets" title={owner ? 'What the business owns (assets)' : 'Assets'} hideTotal rows={data.assets} total={data.totalAssets} expansion={expansion} showCode={showCode} search={search} href={href} />,
    liabilities: <GroupRows id="liabilities" title={owner ? 'What the business owes (liabilities)' : 'Liabilities'} totalLabel="Total liabilities" rows={data.liabilities} total={data.totalLiabilities} expansion={expansion} showCode={showCode} search={search} href={href} />,
    equity: <GroupRows id="equity" title={owner ? "Owner's equity" : 'Equity'} totalLabel="Total equity" rows={data.equity} total={data.totalEquity} expansion={expansion} showCode={showCode} search={search} href={href} />,
  };
  // Same sum the previous page showed in its balance line (Liabilities + Equity).
  const liabilitiesAndEquity = <ResultRow grand showCode={showCode} label="Total liabilities and equity" amount={data.totalLiabilities + data.totalEquity} />;
  const check = (
    <p role="status" className={`border-t px-6 py-3 text-sm ${data.balanced ? 'border-gray-200 text-gray-700' : 'border-rose-300 bg-rose-50 text-rose-800'}`}>
      {data.balanced
        ? <>✓ <strong>Balanced</strong> (reported by the ledger): Assets {money(data.totalAssets)} = Liabilities + Equity {money(data.totalLiabilities + data.totalEquity)}</>
        : <>⚠ <strong>Out of balance</strong> by {money(data.totalAssets - data.totalLiabilities - data.totalEquity)}. Investigate.</>}
    </p>
  );
  return (
    <div className="space-y-3">
      <label className="no-print inline-flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={sideBySide} onChange={(e) => setSideBySide(e.target.checked)} className="h-4 w-4" />Side by side
      </label>
      <StatementSheet entity={entity} title={owner ? 'Balance Sheet' : 'Balance Sheet (Statement of Financial Position)'} period={periodText({ kind: 'as_at', to: range.to })}
        note={owner ? 'What the business owns, what it owes, and what belongs to the owner.' : 'Accounts as classified in the chart of accounts. Current earnings are shown within equity because income and expense are not closed. Amounts in NPR.'}>
        {sideBySide ? (
          <div className="grid lg:grid-cols-2 lg:divide-x lg:divide-gray-200">
            <StatementTable showCode={showCode}>{groups.assets}<ResultRow grand showCode={showCode} label="Total assets" amount={data.totalAssets} /></StatementTable>
            <StatementTable showCode={showCode}>{groups.liabilities}{groups.equity}{liabilitiesAndEquity}</StatementTable>
          </div>
        ) : (
          <StatementTable showCode={showCode}>
            {groups.assets}
            <ResultRow grand showCode={showCode} label="Total assets" amount={data.totalAssets} />
            {groups.liabilities}
            {groups.equity}
            {liabilitiesAndEquity}
          </StatementTable>
        )}
        {check}
        {!owner && <p className="border-t border-gray-100 px-6 py-3 text-xs text-gray-500">Current and non-current groups are not shown: the report does not return that classification.</p>}
      </StatementSheet>
    </div>
  );
}

/* ---------------------------------------------------------- Trial Balance */

const TYPE_ORDER = [['asset', 'Assets'], ['liability', 'Liabilities'], ['equity', 'Equity'], ['income', 'Income'], ['expense', 'Expenses']];

function TrialBalance({ data, view, search, expansion, range, entity }) {
  if (!data) return null;
  const lines = Array.isArray(data.lines) ? data.lines : [];
  const showCode = view !== 'owner';
  const href = glHref({ to: range.to });
  const known = new Set(TYPE_ORDER.map(([t]) => t));
  const groups = [...TYPE_ORDER, ...[...new Set(lines.map((l) => l.type).filter((t) => !known.has(t)))].map((t) => [t, String(t || 'Other')])];
  const span = showCode ? 2 : 1;
  return (
    <StatementSheet entity={entity} title="Trial Balance" period={periodText({ kind: 'as_at', to: range.to })} note="Closing debit and credit balance of every account with activity. Amounts in NPR.">
      <StatementTable columns={['Debit', 'Credit']} showCode={showCode}>
        {groups.map(([type, title]) => {
          const rows = lines.filter((l) => l.type === type && (!search || `${l.code} ${l.name}`.toLowerCase().includes(search.toLowerCase())));
          if (!rows.length) return null;
          const open = search ? true : expansion.isOpen(`tb-${type}`);
          return (
            <tbody key={type} className="border-b border-gray-200">
              <tr>
                <th scope="rowgroup" colSpan={span + 2} className="px-4 pb-1.5 pt-4 text-left">
                  <button type="button" aria-expanded={open} onClick={() => expansion.toggle(`tb-${type}`)} className="text-sm font-semibold text-gray-900">
                    <span className="print:hidden">{open ? '▾' : '▸'} </span>{title} <span className="text-xs font-normal text-gray-500">({rows.length})</span>
                  </button>
                </th>
              </tr>
              {open && rows.map((l) => (
                <tr key={l.code} className="hover:bg-gray-50">
                  {showCode && <td className="py-1.5 pl-10 pr-4 font-mono text-xs text-gray-500">{l.code}</td>}
                  <td className={`py-1.5 pr-4 text-gray-800 ${showCode ? 'pl-4' : 'pl-10'}`}><a className="hover:underline" href={href(l)}>{l.name}</a></td>
                  <td className="px-4 py-1.5 text-right tabular-nums text-gray-900">{l.debit ? money(l.debit) : ''}</td>
                  <td className="px-4 py-1.5 text-right tabular-nums text-gray-900">{l.credit ? money(l.credit) : ''}</td>
                </tr>
              ))}
            </tbody>
          );
        })}
        {lines.length === 0 && <tbody><tr><td colSpan={span + 2} className="px-5 py-8 text-center text-gray-500">No trial-balance entries in this period.</td></tr></tbody>}
        <tbody>
          <tr className={`text-base font-bold ${data.balanced ? 'text-gray-900' : 'text-rose-800'}`}>
            <td colSpan={span} className="px-4 py-3">Totals {data.balanced ? '(balanced)' : '(OUT OF BALANCE)'}</td>
            <td className="border-b-[3px] border-double border-t border-gray-900 px-4 py-3 text-right tabular-nums">{money(data.totalDebit)}</td>
            <td className="border-b-[3px] border-double border-t border-gray-900 px-4 py-3 text-right tabular-nums">{money(data.totalCredit)}</td>
          </tr>
        </tbody>
      </StatementTable>
      <p className="border-t border-gray-100 px-6 py-3 text-xs text-gray-500">Opening and period movement columns are not shown: the report returns closing balances only.</p>
    </StatementSheet>
  );
}

/* -------------------------------------------------------------- Cash Flow */

function CashFlowGroup({ id, title, bucket, expansion, search }) {
  if (!bucket) return null;
  const filter = (rows) => (rows || []).filter((r) => !search || String(r.name).toLowerCase().includes(search.toLowerCase()));
  const open = search ? true : expansion.isOpen(id);
  const inflows = filter(bucket.inflows);
  const outflows = filter(bucket.outflows);
  const line = (r, i, out) => (
    <tr key={`${out ? 'o' : 'i'}${i}`} className="hover:bg-gray-50">
      <td className="py-1.5 pl-14 pr-4 text-gray-800">{r.name}</td>
      <td className="px-4 py-1.5 text-right tabular-nums text-gray-900">{out ? `(${money(r.amount)})` : money(r.amount)}</td>
    </tr>
  );
  return (
    <tbody className="border-b border-gray-200">
      <tr>
        <th scope="rowgroup" colSpan={2} className="px-4 pb-1.5 pt-4 text-left">
          <button type="button" aria-expanded={open} onClick={() => expansion.toggle(id)} className="text-sm font-semibold text-gray-900"><span className="print:hidden">{open ? '▾' : '▸'} </span>{title}</button>
        </th>
      </tr>
      {open && <>
        <tr><td colSpan={2} className="pl-10 pr-4 pt-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Cash received</td></tr>
        {inflows.length ? inflows.map((r, i) => line(r, i, false)) : <tr><td colSpan={2} className="pl-14 py-1 text-gray-500">None</td></tr>}
        <tr><td colSpan={2} className="pl-10 pr-4 pt-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Cash paid</td></tr>
        {outflows.length ? outflows.map((r, i) => line(r, i, true)) : <tr><td colSpan={2} className="pl-14 py-1 text-gray-500">None</td></tr>}
      </>}
      <tr className="font-semibold text-gray-900">
        <td className="px-4 py-2">Net cash from {title.toLowerCase()}</td>
        <td className="border-t border-gray-400 px-4 py-2 text-right tabular-nums">{statementAmount(bucket.net)}</td>
      </tr>
    </tbody>
  );
}

function CashFlow({ data, view, search, expansion, range, entity }) {
  if (!data) return null;
  const owner = view === 'owner';
  return (
    <StatementSheet entity={entity} title={owner ? 'Cash Flow' : 'Cash Flow Statement'} period={periodText({ from: range.from, to: range.to })}
      note="Movements in cash and bank accounts, grouped by the ledger’s activity classification. Payments are shown in brackets. Amounts in NPR.">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500"><tr><th scope="col" className="px-4 py-2.5 text-left">Activity</th><th scope="col" className="w-40 px-4 py-2.5 text-right">Amount</th></tr></thead>
          <CashFlowGroup id="cf-operating" title={owner ? 'Day-to-day trading' : 'Operating activities'} bucket={data.operating} expansion={expansion} search={search} />
          <CashFlowGroup id="cf-investing" title={owner ? 'Transfers and deposits' : 'Investing activities'} bucket={data.investing} expansion={expansion} search={search} />
          <CashFlowGroup id="cf-financing" title={owner ? 'Owner and loan money' : 'Financing activities'} bucket={data.financing} expansion={expansion} search={search} />
          <tbody>
            <tr className="text-base font-bold text-gray-900">
              <td className="px-4 py-3">Net change in cash and bank</td>
              <td className="border-b-[3px] border-double border-t border-gray-900 px-4 py-3 text-right tabular-nums">{statementAmount(data.netChange)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="border-t border-gray-100 px-6 py-3 text-xs text-gray-500">Opening and closing cash balances are not part of this report. See the Cash Book and Bank Book for balances.</p>
    </StatementSheet>
  );
}
