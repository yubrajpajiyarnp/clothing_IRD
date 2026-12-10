'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle, ArrowDown, ArrowUp, Banknote, Building2, CheckCircle2, CircleDollarSign, CreditCard, Info, Layers,
  Moon, Package, PackageCheck, PackagePlus, Receipt, RotateCcw, Search, ShoppingBag, ShoppingCart, Sun, Sunrise, Sunset,
  TrendingUp, Trophy, Wallet,
} from 'lucide-react';
import AdminLayout from '@/components/admin/admin-layout';
import { BarChart, ChartCard, DonutChart, RankBars, TrendChart } from '@/components/admin/report-kit';
import { apiJson } from '@/lib/authed-fetch';
import { useAuth } from '@/lib/auth-context';
import { formatCalendarDate } from '@/lib/calendar-system.js';
import { formatCurrency } from '@/lib/currency';
import { formatNepalTime } from '@/lib/time-utils';
import { useCapabilities } from '@/lib/use-capabilities';

/*
 * Executive dashboard. Every figure comes from /api/admin/branch-dashboard,
 * which reads the canonical analytics for the branch(es) the server allows.
 * This page only formats, sorts and links: it computes no money.
 */
const RANGES = [
  { key: 'today', label: 'Today' }, { key: 'yesterday', label: 'Yesterday' }, { key: '7d', label: '7 days' },
  { key: '14d', label: '14 days' }, { key: '30d', label: '30 days' }, { key: 'month', label: 'This month' }, { key: 'custom', label: 'Custom' },
];
const SEVERITY = {
  critical: { icon: AlertTriangle, tone: 'bg-red-100 text-red-700' },
  high: { icon: AlertTriangle, tone: 'bg-amber-100 text-amber-700' },
  medium: { icon: Info, tone: 'bg-sky-100 text-sky-700' },
};
const RANK_COLUMNS = [
  { key: 'name', label: 'Branch', align: 'left' },
  { key: 'netSales', label: 'Net sales', money: true },
  { key: 'grossProfit', label: 'Gross profit', money: true },
  { key: 'bills', label: 'Bills' },
  { key: 'averageOrder', label: 'Avg bill', money: true },
  { key: 'digital', label: 'Digital', money: true },
  { key: 'cash', label: 'Cash', money: true },
  { key: 'returns', label: 'Returns', money: true },
];

function greetingFor(hour) {
  if (hour < 5) return { text: 'Good evening', icon: Moon };
  if (hour < 12) return { text: 'Good morning', icon: Sunrise };
  if (hour < 17) return { text: 'Good afternoon', icon: Sun };
  return { text: 'Good evening', icon: Sunset };
}
const money = (value) => (value == null ? 'Hidden for your role' : formatCurrency(value));
const count = (value) => (value == null ? '—' : Number(value).toLocaleString());
function rangeText(range) {
  if (!range) return '';
  return range.from === range.to ? formatCalendarDate(range.from) : `${formatCalendarDate(range.from)} – ${formatCalendarDate(range.to)}`;
}

/** Switch the sidebar branch (validated by the server) and reload, so every widget re-reads in the new scope. */
async function openBranch(id) {
  if (!id) return;
  await apiJson('/api/admin/locations/scope', { method: 'PUT', body: JSON.stringify({ scope: `location:${id}` }) });
  window.location.reload();
}

function Kpi({ icon: Icon, tone, label, value, href, hint, loading }) {
  const Tile = href ? Link : 'div';
  return <Tile href={href || undefined} title={hint} className="group min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-indigo-200">
    <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" aria-hidden /></span>
    {loading ? <span className="mt-3 block h-7 w-24 animate-pulse rounded-lg bg-gray-100" /> : <p className="mt-3 truncate text-xl font-extrabold tabular-nums text-gray-900 sm:text-2xl">{value}</p>}
    <p className="mt-0.5 truncate text-sm font-semibold text-gray-600">{label}</p>
  </Tile>;
}

function Panel({ id, title, action, children, className = '' }) {
  return <section aria-labelledby={id} className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm ${className}`}>
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 id={id} className="text-base font-bold text-gray-900">{title}</h2>{action}
    </div>
    {children}
  </section>;
}

function Leader({ label, item, value, icon: Icon }) {
  return <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500"><Icon className="h-3.5 w-3.5" aria-hidden />{label}</p>
    {item ? <button type="button" onClick={() => openBranch(item.id)} className="mt-2 block w-full truncate text-left text-base font-bold text-gray-900 hover:text-indigo-700">{item.name}</button>
      : <p className="mt-2 text-base font-bold text-gray-400">—</p>}
    <p className="truncate text-sm tabular-nums text-gray-600">{item ? value(item) : 'No data'}</p>
  </div>;
}

export default function ExecutiveDashboard() {
  const { can } = useCapabilities();
  const { user } = useAuth();
  const [range, setRange] = useState('today');
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ key: 'netSales', dir: 'desc' });
  const request = useRef(0);

  const load = useCallback(async () => {
    if (range === 'custom' && (!custom.from || !custom.to)) return;
    const id = ++request.current;
    setLoading(true);
    const qs = new URLSearchParams({ range });
    if (range === 'custom') { qs.set('from', custom.from); qs.set('to', custom.to); }
    try {
      const next = await apiJson(`/api/admin/branch-dashboard?${qs}`);
      if (id === request.current) { setData(next); setError(''); }
    } catch (cause) {
      if (id === request.current) { setData(null); setError(cause.error || cause.message || 'The dashboard is unavailable.'); }
    } finally { if (id === request.current) setLoading(false); }
  }, [range, custom.from, custom.to]);
  useEffect(() => { load(); }, [load]);

  const ranking = useMemo(() => {
    const rows = [...(data?.ranking || [])];
    const { key, dir } = sort;
    rows.sort((a, b) => {
      const x = a[key]; const y = b[key];
      const cmp = typeof x === 'string' ? String(x).localeCompare(String(y)) : (Number(x) || 0) - (Number(y) || 0);
      return dir === 'asc' ? cmp : -cmp;
    });
    return rows;
  }, [data, sort]);

  const greeting = greetingFor(new Date().getHours());
  const GreetingIcon = greeting.icon;
  const firstName = String(user?.full_name || user?.username || '').trim().split(/\s+/)[0];
  const k = data?.kpis;
  const network = !!data?.network;
  const busy = loading && !data;
  const hasSales = (k?.bills || 0) > 0;
  const scopeLabel = data?.scope ? `${data.scope.branch}${data.scope.branch_code ? ` (${data.scope.branch_code})` : ''}` : '';
  const rangeLabel = RANGES.find((r) => r.key === range)?.label || '';

  const quick = [
    { label: 'New sale', href: '/admin/billing', icon: ShoppingBag, show: can('retail_pos.use') && data?.can_bill },
    { label: 'Add a product', href: '/admin/products', icon: PackagePlus, show: can('catalog.manage') },
    { label: 'Receive stock', href: '/admin/retail-goods-receipts', icon: PackageCheck, show: can('retail_purchasing.grn.receive') && !network },
    { label: 'Record an expense', href: '/admin/expenses', icon: Wallet, show: can('expenses.manage') && !network },
    { label: 'Find a bill', href: '/admin/retail-transactions', icon: Search, show: can('retail_sale.view') },
    { label: 'Sales analytics', href: '/admin/retail-analytics', icon: TrendingUp, show: can('retail_sale.view') },
  ].filter((item) => item.show);

  const kpiTiles = k ? [
    { id: 'net-sales', icon: CircleDollarSign, tone: 'bg-indigo-50 text-indigo-600', label: network ? 'Network net sales' : 'Net sales', value: money(k.netSales), href: '/admin/retail-sales-history', hint: 'Completed sales after discounts, less posted returns' },
    { id: 'gross-profit', icon: TrendingUp, tone: 'bg-emerald-50 text-emerald-600', label: `Gross profit${k.marginPercent != null && k.grossProfit != null ? ` · ${k.marginPercent}%` : ''}`, value: money(k.grossProfit), href: can('retail_sale.view_profit') ? '/admin/financial-reports' : undefined },
    { id: 'bills', icon: Receipt, tone: 'bg-sky-50 text-sky-600', label: 'Bills', value: count(k.bills), href: '/admin/retail-sales-history' },
    { id: 'average-bill', icon: ShoppingCart, tone: 'bg-violet-50 text-violet-600', label: 'Average bill', value: money(k.averageOrder) },
    { id: 'digital', icon: CreditCard, tone: 'bg-fuchsia-50 text-fuchsia-600', label: 'Digital payments', value: money(k.digital) },
    { id: 'cash', icon: Banknote, tone: 'bg-teal-50 text-teal-600', label: 'Cash received', value: money(k.cash) },
    { id: 'returns', icon: RotateCcw, tone: 'bg-amber-50 text-amber-600', label: `Returns · ${count(k.returnCount)}`, value: money(k.returns), href: '/admin/retail-returns' },
    network
      ? { id: 'branches', icon: Building2, tone: 'bg-gray-100 text-gray-700', label: 'Active branches', value: `${count(data.leaders?.activeBranches)} / ${count(data.scope?.branch_count)}` }
      : { id: 'items', icon: Package, tone: 'bg-gray-100 text-gray-700', label: 'Items sold', value: count(k.items) },
  ] : [];

  return <AdminLayout>
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gray-100 text-gray-700"><GreetingIcon className="h-6 w-6" aria-hidden /></span>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">{greeting.text}{firstName ? `, ${firstName}` : ''}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-600">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                  {network ? <Layers className="h-3.5 w-3.5" aria-hidden /> : <Building2 className="h-3.5 w-3.5" aria-hidden />}
                  {scopeLabel || 'Loading scope…'}
                </span>
                <span>{rangeText(data?.range)}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Date range" className="flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1">
              {RANGES.map((r) => <button key={r.key} type="button" aria-pressed={range === r.key} onClick={() => setRange(r.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${range === r.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>{r.label}</button>)}
            </div>
            <button type="button" onClick={load} disabled={loading} aria-label="Refresh" title="Refresh" className="grid h-10 w-10 place-items-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-60">
              <RotateCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden />
            </button>
          </div>
        </div>
        {range === 'custom' && <div className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label className="grid gap-1 font-semibold text-gray-700">From<input type="date" value={custom.from} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} className="h-10 rounded-lg border border-gray-300 bg-white px-3" /></label>
          <label className="grid gap-1 font-semibold text-gray-700">To<input type="date" value={custom.to} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} className="h-10 rounded-lg border border-gray-300 bg-white px-3" /></label>
          <span className="pb-2 text-xs text-gray-500">Up to one year.</span>
        </div>}
        {quick.length > 0 && <nav aria-label="Quick actions" className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {quick.map((item) => <Link key={item.href} href={item.href} className="flex items-center gap-2.5 rounded-2xl border border-gray-100 bg-white px-3 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:border-indigo-200 hover:text-indigo-800">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><item.icon className="h-4 w-4" aria-hidden /></span>{item.label}
          </Link>)}
        </nav>}
        {network && <p className="mt-4 text-xs text-gray-500">Consolidated view: billing and branch actions need one branch. Pick a branch below or in the sidebar.</p>}
      </section>

      {error && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error} <button type="button" onClick={load} className="font-semibold underline">Try again</button></p>}
      {data?.unavailable?.length > 0 && <p className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">Some sections could not load: {data.unavailable.join(', ')}. The other figures are complete.</p>}

      <section aria-labelledby="kpi-title">
        <h2 id="kpi-title" className="mb-3 text-xs font-extrabold uppercase tracking-widest text-gray-500">{rangeLabel}{network ? ' · all branches' : ''}</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {(busy ? Array.from({ length: 8 }, (_, i) => ({ id: `placeholder-${i}`, icon: CircleDollarSign, tone: 'bg-gray-50 text-gray-300', label: ' ' })) : kpiTiles)
            .map(({ id, ...tile }) => <Kpi key={id} {...tile} loading={busy} />)}
        </div>
      </section>

      {data && network && <section aria-labelledby="leaders-title">
        <h2 id="leaders-title" className="mb-3 text-xs font-extrabold uppercase tracking-widest text-gray-500">Branch leaders</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
          <Leader label="Top sales" icon={Trophy} item={data.leaders?.topSales} value={(b) => money(b.netSales)} />
          <Leader label="Lowest sales" icon={ArrowDown} item={data.leaders?.lowestSales} value={(b) => money(b.netSales)} />
          {k?.grossProfit != null && <Leader label="Top profit" icon={TrendingUp} item={data.leaders?.topProfit} value={(b) => money(b.grossProfit)} />}
          <Leader label="Most bills" icon={Receipt} item={data.leaders?.topOrders} value={(b) => `${count(b.bills)} bills`} />
          <Leader label="Highest returns" icon={RotateCcw} item={data.leaders?.highestReturns} value={(b) => money(b.returns)} />
        </div>
      </section>}

      {data && <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard className="lg:col-span-2" title="Sales trend" hint={data.range.from === data.range.to ? 'Net sales per day, last 14 days' : 'Net sales per day in the chosen range'}
          isEmpty={!data.charts?.trend?.some((d) => Number(d.value))} empty="No sales in this period yet.">
          <TrendChart data={data.charts?.trend || []} color="pink" height={250} />
        </ChartCard>
        {network
          ? <ChartCard title="Branch contribution" hint="Share of network net sales · click a branch to open it" isEmpty={!data.charts?.branchShare?.some((d) => Number(d.value) > 0)} empty="No branch has sold in this period.">
            <DonutChart data={data.charts?.branchShare || []} onSelect={(slice) => openBranch(slice?.id)} />
          </ChartCard>
          : <ChartCard title="Payment mix" hint="Money received by method" isEmpty={!data.charts?.payments?.length} empty="No payments in this period.">
            <DonutChart data={data.charts?.payments || []} />
          </ChartCard>}
      </div>}

      {data && network && <Panel id="ranking-title" title="Branch ranking" action={<span className="text-xs text-gray-500">Click a branch to open its dashboard</span>}>
        {ranking.length ? <div className="-mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
              <th className="py-2 pr-2 text-left">#</th>
              {RANK_COLUMNS.filter((c) => c.key !== 'grossProfit' || k?.grossProfit != null).map((c) => <th key={c.key} className={`py-2 px-2 ${c.align === 'left' ? 'text-left' : 'text-right'}`}>
                <button type="button" onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key && s.dir === 'desc' ? 'asc' : 'desc' }))} className="inline-flex items-center gap-1 font-bold uppercase hover:text-gray-900">
                  {c.label}{sort.key === c.key && (sort.dir === 'desc' ? <ArrowDown className="h-3 w-3" aria-hidden /> : <ArrowUp className="h-3 w-3" aria-hidden />)}
                </button>
              </th>)}
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {ranking.map((b, i) => <tr key={b.id} onClick={() => openBranch(b.id)} className="cursor-pointer hover:bg-indigo-50/50">
                <td className="py-2.5 pr-2 font-bold text-gray-400">{i + 1}</td>
                {RANK_COLUMNS.filter((c) => c.key !== 'grossProfit' || k?.grossProfit != null).map((c) => <td key={c.key} className={`px-2 py-2.5 tabular-nums ${c.align === 'left' ? 'text-left font-bold text-gray-900' : 'text-right text-gray-700'}`}>
                  {c.key === 'name' ? <span>{b.name} <span className="text-xs font-semibold text-gray-400">{b.code}{b.is_main ? ' · main' : ''}</span></span> : c.money ? money(b[c.key]) : count(b[c.key])}
                </td>)}
              </tr>)}
            </tbody>
          </table>
        </div> : <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">No selling branches in this view.</p>}
      </Panel>}

      {data && <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {network && <ChartCard title="Branch comparison" hint="Net sales by branch" isEmpty={!data.charts?.branchShare?.length} empty="No branches to compare.">
          <RankBars data={(data.charts?.branchShare || []).map((d) => ({ label: d.label, value: d.value }))} color="pink" limit={10} />
        </ChartCard>}
        {network && <ChartCard title="Payment mix" hint="Money received by method" isEmpty={!data.charts?.payments?.length} empty="No payments in this period.">
          <DonutChart data={data.charts?.payments || []} />
        </ChartCard>}
        <ChartCard title="Category mix" hint="Net sales by category" isEmpty={!data.charts?.categories?.length} empty="Appears once products have sold.">
          <DonutChart data={data.charts?.categories || []} />
        </ChartCard>
        <ChartCard title="Sales by hour" hint="Net sales by hour of day (Nepal time)" isEmpty={!data.charts?.hourly?.some((d) => Number(d.value))} empty="No sales in this period yet.">
          <BarChart data={data.charts?.hourly || []} color="blue" height={220} />
        </ChartCard>
        {data.charts?.channels?.length > 1 && <ChartCard title="Sales channel" hint="Counter and online sales" isEmpty={false}>
          <DonutChart data={data.charts.channels} />
        </ChartCard>}
        <ChartCard title="Returns trend" hint="Posted returns per day" isEmpty={!data.charts?.returnsTrend?.some((d) => Number(d.value))} empty="No returns in this period.">
          <TrendChart data={data.charts?.returnsTrend || []} color="amber" height={220} />
        </ChartCard>
      </div>}

      {data && <div className="grid gap-4 lg:grid-cols-3">
        <Panel id="alerts-title" title="Needs attention" action={<span className="text-xs font-semibold text-gray-500">{data.alerts?.length ? `${data.alerts.length} to check` : ''}</span>}>
          {data.alerts?.length ? <ul className="space-y-2">
            {data.alerts.map((a) => {
              const style = SEVERITY[a.severity] || SEVERITY.medium;
              const Row = a.href ? Link : 'div';
              return <li key={a.id}><Row href={a.href || undefined} className="flex items-start gap-3 rounded-xl border border-gray-100 p-3 hover:border-indigo-200 hover:bg-indigo-50/40">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${style.tone}`}><style.icon className="h-4 w-4" aria-hidden /></span>
                <span className="min-w-0"><span className="block text-sm font-bold text-gray-900">{a.title}</span>
                  <span className="block text-xs text-gray-500">{[a.branch?.name, a.detail].filter(Boolean).join(' · ')}</span></span>
              </Row></li>;
            })}
          </ul> : <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800"><CheckCircle2 className="h-5 w-5" aria-hidden />All clear for this view.</p>}
        </Panel>

        <Panel id="latest-title" title="Latest sales" action={<Link href="/admin/retail-sales-history" className="text-sm font-semibold text-indigo-700 hover:underline">All sales →</Link>}>
          {data.latest?.length ? <ul className="divide-y divide-gray-100">
            {data.latest.map((s) => <li key={s.id}><Link href={`/admin/retail-sales-history/${s.id}`} className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 hover:bg-indigo-50/60">
              <span className="min-w-0"><span className="block truncate font-bold text-gray-900">{s.number}</span>
                <span className="block truncate text-xs text-gray-500">{[s.at ? formatNepalTime(s.at) : '', network ? s.branch : ''].filter(Boolean).join(' · ')}</span></span>
              <span className="shrink-0 font-bold tabular-nums text-gray-900">{formatCurrency(s.total)}</span>
            </Link></li>)}
          </ul> : <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">No sales in this period.</p>}
        </Panel>

        <Panel id="finance-title" title="Finance snapshot">
          {data.finance && Object.keys(data.finance).length ? <dl className="space-y-3 text-sm">
            {data.finance.expenses != null && <div className="flex justify-between gap-3"><dt className="text-gray-600"><Link href="/admin/expenses" className="hover:underline">Expenses in period</Link></dt><dd className="font-bold tabular-nums">{formatCurrency(data.finance.expenses)}</dd></div>}
            {data.finance.receivables != null && <div className="flex justify-between gap-3"><dt className="text-gray-600"><Link href="/admin/retail-receivables" className="hover:underline">Customers owe</Link></dt><dd className="font-bold tabular-nums">{formatCurrency(data.finance.receivables)}</dd></div>}
            {data.finance.payables != null && <div className="flex justify-between gap-3"><dt className="text-gray-600">You owe suppliers <span className="text-xs">(company-wide)</span></dt><dd className="font-bold tabular-nums">{formatCurrency(data.finance.payables)}</dd></div>}
            <p className="pt-2 text-xs text-gray-500">{scopeLabel}. Full statements are under Financial reports.</p>
          </dl> : <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">Finance figures are not shown for your role.</p>}
        </Panel>
      </div>}

      {data && <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ChartCard title="Top products" hint="By net sales" isEmpty={!data.products?.top?.length} empty="Appears once products have sold.">
          <RankBars data={data.products?.top || []} color="pink" limit={8} />
        </ChartCard>
        <ChartCard title="Sizes sold" hint="Net sales by size option" isEmpty={!data.products?.sizes?.some((d) => d.label !== 'Not set')} empty="No sized products sold in this period.">
          <RankBars data={data.products?.sizes || []} color="blue" limit={8} />
        </ChartCard>
        <ChartCard title="Colours sold" hint="Net sales by colour option" isEmpty={!data.products?.colours?.some((d) => d.label !== 'Not set')} empty="No coloured products sold in this period.">
          <RankBars data={data.products?.colours || []} color="slate" limit={8} />
        </ChartCard>
        <ChartCard title="Most returned" hint="Returned value by product" isEmpty={!data.products?.mostReturned?.length} empty="No returns in this period.">
          <RankBars data={data.products?.mostReturned || []} color="amber" limit={8} />
        </ChartCard>
        <Panel id="stock-title" title="Low and out of stock" className="md:col-span-2 xl:col-span-2" action={<Link href="/admin/retail-inventory" className="text-sm font-semibold text-indigo-700 hover:underline">Inventory →</Link>}>
          {data.products?.lowStock?.length ? <ul className="grid gap-2 sm:grid-cols-2">
            {data.products.lowStock.slice(0, 12).map((p, i) => <li key={`${p.variantId}-${p.branch || ''}-${i}`} className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 px-3 py-2">
              <span className="min-w-0"><span className="block truncate text-sm font-bold text-gray-900">{p.product}</span>
                <span className="block truncate text-xs text-gray-500">{[p.variant, network ? p.branch : ''].filter(Boolean).join(' · ')}</span></span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${p.state === 'OUT' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{p.state === 'OUT' ? 'Out' : `${count(p.available)} left`}</span>
            </li>)}
          </ul> : <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800"><CheckCircle2 className="h-5 w-5" aria-hidden />Stock levels look fine.</p>}
          {data.products?.deadStockCount > 0 && <p className="mt-3 text-xs text-gray-500">{data.products.deadStockCount} item{data.products.deadStockCount === 1 ? '' : 's'} in stock with no sale in 90 days.</p>}
        </Panel>
      </div>}

      {data && !hasSales && !loading && <p className="text-center text-sm text-gray-500">No completed sales for {scopeLabel} in this period.</p>}
    </div>
  </AdminLayout>;
}
