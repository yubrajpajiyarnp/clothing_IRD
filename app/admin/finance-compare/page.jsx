'use client';

/**
 * Finance › Compare. Branches side by side, read-only. Every figure comes from
 * /api/admin/finance-compare (lib/branch-compare.js), which reuses the existing
 * sales analytics and branch P&L. Choosing branches here never changes the
 * sidebar branch, register or POS context.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ChevronDown, Download, GitCompareArrows, Loader2, Printer, Search } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { toCsv } from '@/lib/csv';
import { Notice, PageHeader, Panel, inputClass, smallButton } from '@/components/commerce/catalog-ui';

const RANGES = [['today', 'Today'], ['yesterday', 'Yesterday'], ['last7', 'Last 7 days'], ['last30', 'Last 30 days'], ['this_month', 'This month'],
  ['last_month', 'Last month'], ['quarter', 'This quarter'], ['fiscal_year', 'This fiscal year'], ['custom', 'Custom']];
const MODES = [['table', 'Branch vs branch'], ['charts', 'Charts'], ['period', 'Period vs period'], ['ranking', 'Ranking'], ['statements', 'Statements']];
// Consistent branch colours across the page (index = branch order in the selection).
const COLORS = ['#2563eb', '#0d9488', '#d97706', '#7c3aed', '#db2777', '#16a34a', '#0891b2', '#ea580c', '#4f46e5', '#65a30d', '#be123c', '#475569'];
const DRILL = { sales: '/admin/retail-sales-history', profit: '/admin/financial-reports', expenses: '/admin/expenses', cash: '/admin/retail-registers',
  position: '/admin/retail-receivables', inventory: '/admin/retail-inventory', interbranch: '/admin/locations/inter-branch' };
const KEY_METRICS = ['netSales', 'grossProfit', 'grossMargin', 'netProfit', 'opex', 'bills', 'avgBill', 'returns', 'receivables', 'stockValue'];

const money = (v) => `Rs ${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
function fmt(v, kind) {
  if (v == null) return '—';
  if (kind === 'money') return money(v);
  if (kind === 'pct') return `${Number(v).toFixed(1)}%`;
  if (kind === 'int') return Number(v).toLocaleString('en-IN');
  return Number(v).toFixed(2);
}
const shortMoney = (v) => (Math.abs(v) >= 100000 ? `${(v / 100000).toFixed(1)}L` : Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v)));

/** Best and worst branch ids for a row; none when the row has no direction or values tie. */
function extremes(metric, branches) {
  if (!metric.better) return {};
  const vals = branches.map((b) => [b.id, b.values[metric.key]]).filter(([, v]) => v != null);
  if (vals.length < 2) return {};
  const sorted = [...vals].sort((a, b) => a[1] - b[1]);
  if (sorted[0][1] === sorted[sorted.length - 1][1]) return {};
  const [low, high] = [sorted[0][0], sorted[sorted.length - 1][0]];
  return metric.better === 'high' ? { best: high, worst: low } : { best: low, worst: high };
}

function BranchPicker({ branches, selected, setSelected }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const shown = branches.filter((b) => `${b.name} ${b.code || ''}`.toLowerCase().includes(q.trim().toLowerCase()));
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  return <div ref={box} className="relative">
    <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`${inputClass} flex w-full items-center sm:w-auto sm:min-w-[15rem] justify-between gap-2 text-left`}>
      <span className="truncate">{selected.length ? `${selected.length} branch${selected.length === 1 ? '' : 'es'}: ${branches.filter((b) => selected.includes(b.id)).map((b) => b.name).join(', ')}` : 'Choose branches'}</span>
      <ChevronDown className="h-4 w-4 shrink-0 text-gray-500" aria-hidden />
    </button>
    {open && <div className="absolute z-30 mt-1 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
      <div className="relative"><Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
        <input autoFocus className={`${inputClass} pl-8`} placeholder="Search branches" aria-label="Search branches" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="my-2 flex gap-2"><button type="button" className={smallButton} onClick={() => setSelected(branches.slice(0, 12).map((b) => b.id))}>Select all{branches.length > 12 ? ' (first 12)' : ''}</button>
        <button type="button" className={smallButton} onClick={() => setSelected([])}>Clear</button></div>
      <ul role="listbox" aria-multiselectable="true" className="max-h-64 overflow-y-auto">
        {shown.map((b) => <li key={b.id}><label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-gray-50">
          <input type="checkbox" checked={selected.includes(b.id)} onChange={() => toggle(b.id)} disabled={!selected.includes(b.id) && selected.length >= 12} />
          <span className="flex-1">{b.name}{b.is_main ? ' · Main' : ''}</span><span className="text-xs text-gray-500">{b.code}</span></label></li>)}
        {!shown.length && <li className="px-2 py-2 text-sm text-gray-500">No branches match.</li>}
      </ul>
    </div>}
  </div>;
}

function Summary({ data }) {
  const s = data.summary;
  const card = (label, value, hint, accent = false) => <div className={`rounded-xl bg-white/[0.06] p-3 ring-1 ${accent ? 'ring-brand-gold/60' : 'ring-white/10'}`}>
    <dt className="text-xs font-medium text-white/70">{label}</dt><dd className={`mt-1 text-lg font-semibold ${accent ? 'text-brand-gold' : ''}`}>{value}</dd>{hint && <dd className="text-xs text-white/60">{hint}</dd>}</div>;
  const who = (x, kind = 'money') => (x ? [x.name, fmt(x.value, kind)] : ['—', null]);
  return <section aria-label="Comparison summary" className="rounded-2xl border border-white/5 bg-brand-charcoal p-5 text-brand-on-charcoal sm:p-6">
    <h2 className="text-lg font-semibold">{data.range.label}</h2>
    <p className="text-sm text-white/70">{data.branches.length} branch{data.branches.length === 1 ? '' : 'es'} · NPR · combined figures add the selected branches</p>
    <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
      {card('Combined net sales', money(s.netSales))}
      {s.grossProfit != null && card('Combined gross profit', money(s.grossProfit))}
      {card('Combined expenses excl. COGS (P&L)', money(s.opex))}
      {card('Combined net profit (P&L)', money(s.netProfit))}
      {card('Highest net sales', ...who(s.topSales))}
      {card('Most profitable (net profit)', ...who(s.topProfit))}
      {card('Highest net margin', ...who(s.topMargin, 'pct'))}
      {card('Highest expenses excl. COGS', ...who(s.topExpense))}
      {card('Fastest growing (net sales)', ...who(s.fastest, 'pct'))}
      {card('Needs financial attention', s.attention.length ? s.attention.map((a) => a.name).join(', ') : 'None flagged', s.attention.length ? s.attention.map((a) => `${a.name}: ${a.reasons.join(', ')}`).join(' · ') : 'Flagged only for a net loss or a register cash shortage', s.attention.length > 0)}
    </dl>
  </section>;
}

function CompareTable({ data, reference, setReference }) {
  const [q, setQ] = useState('');
  const [closed, setClosed] = useState({});
  const [order, setOrder] = useState(null); // { key, dir }
  const branches = useMemo(() => {
    if (!order) return data.branches;
    return [...data.branches].sort((a, b) => order.dir * ((a.values[order.key] ?? -Infinity) - (b.values[order.key] ?? -Infinity)));
  }, [data.branches, order]);
  const ref = data.branches.find((b) => b.id === Number(reference));
  const rows = data.metrics.filter((m) => m.label.toLowerCase().includes(q.trim().toLowerCase()));
  const sections = Object.entries(data.sections).filter(([k]) => rows.some((m) => m.section === k));
  return <Panel>
    <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4 print:hidden">
      <div className="relative"><Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
        <input className={`${inputClass} w-64 pl-8`} placeholder="Search metrics" aria-label="Search metrics" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <label className="flex items-center gap-2 text-sm text-gray-700">Compare with
        <select className={`${inputClass} w-48`} value={reference} onChange={(e) => setReference(e.target.value)}><option value="">No reference</option>{data.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      {order && <button type="button" className={smallButton} onClick={() => setOrder(null)}>Reset column order</button>}
      <p className="text-xs text-gray-500">Green = best, red = weakest for that row (lower is better for costs, returns and amounts owed). Click a metric to order branches by it.</p>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-separate border-spacing-0 text-sm">
        <thead><tr>
          <th scope="col" className="sticky left-0 z-10 border-b border-gray-200 bg-gray-50 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Metric</th>
          {branches.map((b) => <th key={b.id} scope="col" className="min-w-[11rem] border-b border-gray-200 bg-gray-50 px-4 py-2.5 text-right text-xs font-semibold text-gray-700">
            <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[data.branches.indexOf(b) % COLORS.length] }} />{b.name}</span>
            {b.id === Number(reference) && <span className="block text-[11px] font-normal text-gray-500">Reference</span>}</th>)}
        </tr></thead>
        {sections.map(([key, title]) => <tbody key={key}>
          <tr><th colSpan={branches.length + 1} scope="colgroup" className="sticky left-0 border-b border-gray-100 bg-white px-4 py-2 text-left">
            <div className="flex items-center gap-3"><button type="button" aria-expanded={!closed[key]} onClick={() => setClosed((c) => ({ ...c, [key]: !c[key] }))} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900">
              <ChevronDown className={`h-4 w-4 transition-transform ${closed[key] ? '-rotate-90' : ''}`} aria-hidden />{title}</button>
              {DRILL[key] && <Link href={DRILL[key]} className="text-xs font-medium text-brand-teal underline">Open report</Link>}</div></th></tr>
          {!closed[key] && rows.filter((m) => m.section === key).map((m) => {
            const ex = extremes(m, data.branches);
            return <tr key={m.key} className="align-top">
              <th scope="row" className="sticky left-0 z-10 border-b border-gray-100 bg-white px-4 py-2 text-left font-medium text-gray-700">
                <button type="button" className="text-left hover:underline" title="Order branches by this metric" onClick={() => setOrder((o) => ({ key: m.key, dir: o?.key === m.key ? -o.dir : -1 }))}>{m.label}</button></th>
              {branches.map((b) => {
                const v = b.values[m.key];
                const why = v == null ? (m.company ? data.unavailable[m.key] : data.unavailable[m.key] || 'Not applicable') : null;
                const tone = ex.best === b.id ? 'bg-emerald-50 text-emerald-900' : ex.worst === b.id ? 'bg-red-50 text-red-900' : '';
                const diff = ref && ref.id !== b.id && v != null && ref.values[m.key] != null && !m.company ? v - ref.values[m.key] : null;
                return <td key={b.id} className={`border-b border-gray-100 px-4 py-2 text-right tabular-nums ${tone}`} title={why || undefined}>
                  {v == null ? <span className="text-gray-400">{m.company ? 'Company-wide only' : '—'}</span> : fmt(v, m.kind)}
                  {diff != null && diff !== 0 && <span className="block text-[11px] text-gray-500">{diff > 0 ? '+' : '−'}{m.kind === 'pct' ? `${Math.abs(diff).toFixed(1)} pts` : fmt(Math.abs(diff), m.kind)}
                    {m.kind !== 'pct' && ref.values[m.key] ? ` (${diff > 0 ? '+' : '−'}${Math.abs((diff / Math.abs(ref.values[m.key])) * 100).toFixed(1)}%)` : ''}</span>}
                </td>;
              })}
            </tr>;
          })}
        </tbody>)}
      </table>
    </div>
  </Panel>;
}

function ChartBox({ title, hint, children }) {
  return <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"><h3 className="text-sm font-semibold text-gray-900">{title}</h3>
    {hint && <p className="mb-2 text-xs text-gray-500">{hint}</p>}<div className="h-64">{children}</div></section>;
}

function Charts({ data }) {
  const [hidden, setHidden] = useState([]);
  const [metric, setMetric] = useState('netSales');
  const color = (b) => COLORS[data.branches.indexOf(b) % COLORS.length];
  const shown = data.branches.filter((b) => !hidden.includes(b.id));
  const moneyMetrics = data.metrics.filter((m) => m.kind === 'money' && !m.company && !m.key.startsWith('exp:'));
  const metricDef = data.metrics.find((m) => m.key === metric) || moneyMetrics[0];
  const rows = (keys) => shown.map((b) => ({ name: b.name, id: b.id, ...Object.fromEntries(keys.map((k) => [k, b.values[k]])) }));
  const contribution = shown.map((b) => ({ name: b.name, value: b.values.netSales, fill: color(b) }));
  const donutOk = contribution.length > 1 && contribution.every((c) => c.value >= 0) && contribution.some((c) => c.value > 0);
  const expenseKeys = data.metrics.filter((m) => m.key.startsWith('exp:') && !m.key.endsWith(':5080'));
  const days = [...new Set(shown.flatMap((b) => b.trend.map((t) => t.day)))].sort();
  const trend = days.map((day) => ({ day, ...Object.fromEntries(shown.map((b) => [b.name, b.trend.find((t) => t.day === day)?.netSales ?? 0])) }));
  const tip = (kind = 'money') => ({ formatter: (v) => fmt(v, kind) });
  const has = (k) => data.metrics.some((m) => m.key === k);
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <span className="text-sm font-medium text-gray-700">Show branches:</span>
      {data.branches.map((b) => <button key={b.id} type="button" aria-pressed={!hidden.includes(b.id)} onClick={() => setHidden((h) => (h.includes(b.id) ? h.filter((x) => x !== b.id) : [...h, b.id]))}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${hidden.includes(b.id) ? 'border-gray-200 text-gray-400' : 'border-gray-300 text-gray-800'}`}>
        <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: hidden.includes(b.id) ? '#d1d5db' : color(b) }} />{b.name}</button>)}
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartBox title="Compare a metric" hint={<label className="inline-flex items-center gap-2">Metric <select className="rounded border border-gray-300 bg-white px-1 py-0.5 text-xs" value={metric} onChange={(e) => setMetric(e.target.value)}>{moneyMetrics.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}</select></label>}>
        <ResponsiveContainer><BarChart data={rows([metricDef.key])}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tickFormatter={shortMoney} tick={{ fontSize: 11 }} /><Tooltip {...tip()} />
          <Bar dataKey={metricDef.key} name={metricDef.label}>{rows([metricDef.key]).map((r) => <Cell key={r.id} fill={color(data.branches.find((b) => b.id === r.id))} />)}</Bar></BarChart></ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Share of net sales" hint={donutOk ? 'Net sales of the branches shown.' : 'Shown as bars: a share chart needs two or more branches with positive net sales.'}>
        <ResponsiveContainer>{donutOk
          ? <PieChart><Pie data={contribution} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%">{contribution.map((c) => <Cell key={c.name} fill={c.fill} />)}</Pie><Tooltip {...tip()} /><Legend /></PieChart>
          : <BarChart data={contribution}><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tickFormatter={shortMoney} tick={{ fontSize: 11 }} /><Tooltip {...tip()} /><Bar dataKey="value" name="Net sales">{contribution.map((c) => <Cell key={c.name} fill={c.fill} />)}</Bar></BarChart>}</ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Profit" hint={has('grossProfit') ? 'Gross profit (sales) and net profit (branch P&L).' : 'Net profit from the branch P&L.'}>
        <ResponsiveContainer><BarChart data={rows(['grossProfit', 'netProfit'])}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tickFormatter={shortMoney} tick={{ fontSize: 11 }} /><Tooltip {...tip()} /><Legend />
          {has('grossProfit') && <Bar dataKey="grossProfit" name="Gross profit" fill="#0d9488" />}<Bar dataKey="netProfit" name="Net profit (P&L)" fill="#2563eb" /></BarChart></ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Margins" hint="Percent of net sales (gross) and of P&L income (net).">
        <ResponsiveContainer><BarChart data={rows(['grossMargin', 'netMargin'])}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis unit="%" tick={{ fontSize: 11 }} /><Tooltip {...tip('pct')} /><Legend />
          {has('grossMargin') && <Bar dataKey="grossMargin" name="Gross margin" fill="#0d9488" />}<Bar dataKey="netMargin" name="Net margin" fill="#2563eb" /></BarChart></ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Expenses by account (excl. COGS)" hint={expenseKeys.length ? 'From each branch P&L.' : 'No expenses recorded for these branches in this period.'}>
        <ResponsiveContainer><BarChart data={rows(expenseKeys.map((m) => m.key))}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tickFormatter={shortMoney} tick={{ fontSize: 11 }} /><Tooltip {...tip()} /><Legend wrapperStyle={{ fontSize: 11 }} />
          {expenseKeys.map((m, i) => <Bar key={m.key} dataKey={m.key} name={m.label} stackId="e" fill={COLORS[(i + 3) % COLORS.length]} />)}</BarChart></ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Net sales trend" hint="Daily net sales.">
        <ResponsiveContainer><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="day" tick={{ fontSize: 11 }} /><YAxis tickFormatter={shortMoney} tick={{ fontSize: 11 }} /><Tooltip {...tip()} /><Legend />
          {shown.map((b) => <Line key={b.id} type="monotone" dataKey={b.name} stroke={color(b)} dot={false} strokeWidth={2} />)}</LineChart></ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Collections at sale" hint="Cash flow statements are company-wide only, so this shows how sales were paid.">
        <ResponsiveContainer><BarChart data={rows(['cashCollected', 'digitalCollected', 'creditSales'])}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tickFormatter={shortMoney} tick={{ fontSize: 11 }} /><Tooltip {...tip()} /><Legend />
          <Bar dataKey="cashCollected" name="Cash" stackId="c" fill="#16a34a" /><Bar dataKey="digitalCollected" name="Digital / QR" stackId="c" fill="#2563eb" /><Bar dataKey="creditSales" name="Customer credit" stackId="c" fill="#d97706" /></BarChart></ResponsiveContainer>
      </ChartBox>
      <ChartBox title="Receivables and stock value (now)" hint="Supplier payables are company-wide only, so they are not split by branch.">
        <ResponsiveContainer><BarChart data={rows(['receivables', 'stockValue'])}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tickFormatter={shortMoney} tick={{ fontSize: 11 }} /><Tooltip {...tip()} /><Legend />
          <Bar dataKey="receivables" name="Customer receivables" fill="#db2777" /><Bar dataKey="stockValue" name="Stock value" fill="#7c3aed" /></BarChart></ResponsiveContainer>
      </ChartBox>
    </div>
  </div>;
}

function PeriodTable({ data }) {
  const metrics = data.metrics.filter((m) => KEY_METRICS.includes(m.key) && !['receivables', 'stockValue'].includes(m.key));
  return <Panel title="This period vs the previous period" description={`${data.range.from} – ${data.range.to} compared with ${data.range.prevFrom} – ${data.range.prevTo} (same number of days).`}>
    <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
      <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th scope="col" className="px-4 py-2.5 text-left">Branch</th><th scope="col" className="px-4 py-2.5 text-left">Metric</th><th scope="col" className="px-4 py-2.5 text-right">This period</th><th scope="col" className="px-4 py-2.5 text-right">Previous</th><th scope="col" className="px-4 py-2.5 text-right">Change</th></tr></thead>
      <tbody className="divide-y divide-gray-100">{data.branches.flatMap((b) => metrics.map((m, i) => {
        const now = b.values[m.key]; const prev = b.previous[m.key];
        const change = now != null && prev != null ? now - prev : null;
        const good = change == null || change === 0 || !m.better ? '' : (change > 0) === (m.better === 'high') ? 'text-emerald-700' : 'text-red-700';
        return <tr key={`${b.id}-${m.key}`}><td className="px-4 py-2 font-medium text-gray-900">{i === 0 ? b.name : ''}</td><td className="px-4 py-2 text-gray-700">{m.label}</td>
          <td className="px-4 py-2 text-right tabular-nums">{fmt(now, m.kind)}</td><td className="px-4 py-2 text-right tabular-nums text-gray-600">{fmt(prev, m.kind)}</td>
          <td className={`px-4 py-2 text-right tabular-nums ${good}`}>{change == null ? '—' : `${change > 0 ? '+' : change < 0 ? '−' : ''}${m.kind === 'pct' ? `${Math.abs(change).toFixed(1)} pts` : fmt(Math.abs(change), m.kind)}`}</td></tr>;
      }))}</tbody></table></div>
  </Panel>;
}

function Ranking({ data }) {
  const options = data.metrics.filter((m) => m.better && !m.company);
  const [key, setKey] = useState('netSales');
  const m = options.find((o) => o.key === key) || options[0];
  const list = data.branches.filter((b) => b.values[m.key] != null).sort((a, b) => (m.better === 'high' ? b.values[m.key] - a.values[m.key] : a.values[m.key] - b.values[m.key]));
  const missing = data.branches.filter((b) => b.values[m.key] == null);
  return <Panel title="Branch ranking" actions={<select aria-label="Rank by" className={`${inputClass} w-72`} value={m.key} onChange={(e) => setKey(e.target.value)}>{options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}</select>}>
    <ol className="divide-y divide-gray-100">{list.map((b, i) => <li key={b.id} className="flex items-center gap-4 px-4 py-3">
      <span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${i === 0 ? 'bg-brand-gold text-brand-on-gold' : 'bg-gray-100 text-gray-700'}`}>{i + 1}</span>
      <span className="flex-1 font-medium text-gray-900">{b.name}</span><span className="tabular-nums text-gray-900">{fmt(b.values[m.key], m.kind)}</span></li>)}</ol>
    <p className="border-t border-gray-100 px-4 py-2 text-xs text-gray-500">{m.better === 'high' ? 'Higher is better.' : 'Lower is better.'}{missing.length ? ` Not ranked (no figure): ${missing.map((b) => b.name).join(', ')}.` : ''}</p>
  </Panel>;
}

function Statements({ data }) {
  const st = data.statement;
  const row = (label, values, strong = false) => <tr className={strong ? 'font-semibold text-gray-900' : 'text-gray-700'}><th scope="row" className="sticky left-0 bg-white px-4 py-2 text-left font-[inherit]">{label}</th>
    {values.map((v, i) => <td key={i} className={`px-4 py-2 text-right tabular-nums ${v < 0 ? 'text-red-700' : ''}`}>{money(v)}</td>)}</tr>;
  return <div className="space-y-4">
    <Panel title="Profit & loss by branch" description="Each column is the branch P&L from the same generator as Financial reports, aligned by account.">
      <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th scope="col" className="sticky left-0 bg-gray-50 px-4 py-2.5 text-left">Account</th>{data.branches.map((b) => <th key={b.id} scope="col" className="px-4 py-2.5 text-right">{b.name}</th>)}</tr></thead>
        <tbody className="divide-y divide-gray-100">
          <tr><th colSpan={data.branches.length + 1} className="bg-white px-4 pt-3 text-left text-xs font-semibold uppercase text-gray-500">Income</th></tr>
          {st.income.map((a) => <tr key={a.code} className="text-gray-700"><th scope="row" className="sticky left-0 bg-white px-4 py-2 text-left font-normal">{a.code} {a.name}</th>{a.values.map((v, i) => <td key={i} className="px-4 py-2 text-right tabular-nums">{money(v)}</td>)}</tr>)}
          {row('Total income', st.totalIncome, true)}
          <tr><th colSpan={data.branches.length + 1} className="bg-white px-4 pt-3 text-left text-xs font-semibold uppercase text-gray-500">Expenses</th></tr>
          {st.expense.map((a) => <tr key={a.code} className="text-gray-700"><th scope="row" className="sticky left-0 bg-white px-4 py-2 text-left font-normal">{a.code} {a.name}</th>{a.values.map((v, i) => <td key={i} className="px-4 py-2 text-right tabular-nums">{money(v)}</td>)}</tr>)}
          {row('Total expenses', st.totalExpense, true)}
          {row('Net profit', st.netProfit, true)}
        </tbody></table></div>
    </Panel>
    <Notice tone="info">Balance sheet, trial balance and cash flow are kept for the whole company (approved branch finance policy), so branches do not have separately balanced books. See them in <Link className="underline" href="/admin/financial-reports">Financial reports</Link>. Targets are not compared: there is no budget or target system yet.</Notice>
  </div>;
}

export default function FinanceComparePage() {
  const [branches, setBranches] = useState(null);
  const [selected, setSelected] = useState([]);
  const [range, setRange] = useState('this_month');
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [mode, setMode] = useState('table');
  const [reference, setReference] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiJson('/api/admin/finance-compare').then((d) => { setBranches(d.branches); setSelected(d.branches.slice(0, 12).map((b) => b.id)); })
      .catch((e) => setError(e.error || 'Could not load branches.'));
  }, []);
  const ready = selected.length > 0 && (range !== 'custom' || (custom.from && custom.to));
  const load = useCallback(() => {
    if (!ready) return;
    setLoading(true); setError('');
    const p = new URLSearchParams({ branches: selected.join(','), range, ...(range === 'custom' ? custom : {}) });
    apiJson(`/api/admin/finance-compare?${p}`).then(setData).catch((e) => setError(e.error || 'Could not compare branches.')).finally(() => setLoading(false));
  }, [ready, selected, range, custom]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const exportCsv = () => {
    const names = data.branches.map((b) => b.name);
    const meta = data.branches_meta;
    const head = ['Section', 'Metric', ...names];
    const rows = [
      { Section: 'Report', Metric: `Branch comparison · ${data.range.label} (${data.range.from} to ${data.range.to}) · NPR · generated ${data.generated_at}` },
      { Section: 'Report', Metric: 'Legal entity', ...Object.fromEntries(meta.map((b) => [b.name, b.legal_entity || ''])) },
      ...data.metrics.map((m) => ({ Section: data.sections[m.section], Metric: m.label,
        ...Object.fromEntries(data.branches.map((b) => [b.name, b.values[m.key] == null ? (m.company ? 'Company-wide only' : '') : b.values[m.key]])) })),
    ];
    const url = URL.createObjectURL(new Blob([toCsv(head, rows)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `branch-comparison-${data.range.from}-${data.range.to}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  return <div className="min-h-full bg-brand-cloud">
    <PageHeader icon={GitCompareArrows} title="Compare branches" description="Branch finances side by side, from the same sales records and branch P&L as the rest of the system. Choosing branches here does not change your selected branch."
      actions={data && <div className="flex gap-2 print:hidden"><button type="button" className={smallButton} onClick={exportCsv}><Download className="h-3.5 w-3.5" aria-hidden />CSV / Excel</button>
        <button type="button" className={smallButton} onClick={() => window.print()}><Printer className="h-3.5 w-3.5" aria-hidden />Print / PDF</button></div>} />
    <div className="space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <Panel><div className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end print:hidden">
        <div><p className="mb-1.5 text-sm font-medium text-gray-700">Branches</p>{branches ? <BranchPicker branches={branches} selected={selected} setSelected={setSelected} /> : <Loader2 className="h-4 w-4 animate-spin" aria-label="Loading branches" />}</div>
        <div className="min-w-0 flex-1"><p className="mb-1.5 text-sm font-medium text-gray-700">Period</p>
          <div className="flex flex-wrap gap-1.5">{RANGES.map(([k, l]) => <button key={k} type="button" aria-pressed={range === k} onClick={() => setRange(k)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${range === k ? 'border-brand-teal bg-brand-mint-light text-brand-teal' : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}>{l}</button>)}</div></div>
        {range === 'custom' && <div className="flex gap-2"><label className="text-sm">From<input type="date" className={inputClass} value={custom.from} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} /></label>
          <label className="text-sm">To<input type="date" className={inputClass} value={custom.to} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} /></label></div>}
      </div></Panel>

      {error && <Notice>{error}</Notice>}
      {branches && !branches.length && <Notice tone="info">No branches with stock places are in your access.</Notice>}
      {!selected.length && branches?.length > 0 && <Notice tone="info">Choose at least one branch.</Notice>}
      {loading && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Comparing…</p>}

      {data && <>
        <Summary data={data} />
        <nav role="tablist" aria-label="Comparison views" className="flex gap-1 overflow-x-auto border-b border-gray-200 print:hidden">
          {MODES.map(([k, l]) => <button key={k} role="tab" type="button" aria-selected={mode === k} onClick={() => setMode(k)}
            className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${mode === k ? 'border-brand-teal text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{l}</button>)}
        </nav>
        {mode === 'table' && <CompareTable data={data} reference={reference} setReference={setReference} />}
        {mode === 'charts' && <Charts data={data} />}
        {mode === 'period' && <PeriodTable data={data} />}
        {mode === 'ranking' && <Ranking data={data} />}
        {mode === 'statements' && <Statements data={data} />}
        <p className="text-xs text-gray-500">
          Sales figures use each branch&apos;s stock places; profit and expenses use the branch P&amp;L (journals tagged to the branch). Stock value is quantity at the branch × company average cost.
          Cash, bank, payables, loans, balance sheet and cash flow are company-wide only and are never shown as zero. Growth compares with the same number of days just before.
        </p>
      </>}
    </div>
  </div>;
}
