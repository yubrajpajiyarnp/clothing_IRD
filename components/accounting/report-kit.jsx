'use client';

/**
 * Presentation kit for financial statements. PRESENTATION ONLY: nothing here
 * computes a financial figure. Every amount passed in comes straight from the
 * reporting API (lib/accounting-reports.js); these components only format,
 * group (by fields the API already returns), filter by text and expand/collapse.
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight, Maximize2, Minimize2, Printer, Search } from 'lucide-react';
import { money } from '@/components/accounting/ledger-table';
import { formatNepalDate } from '@/lib/time-utils';

/** Formatting only: a negative amount is shown in parentheses, e.g. (Rs 1,200.00). */
export function statementAmount(value) {
  if (value === null || value === undefined || value === '') return '';
  const n = Number(value);
  return n < 0 ? `(${money(-n)})` : money(n);
}

/** Report date wording, e.g. "As at 30 Jun 2026" or "For the period 1 Jan 2026 to 31 Dec 2026". */
export function periodText({ kind, from, to }) {
  const d = (v) => formatNepalDate(v);
  if (kind === 'as_at') return to ? `As at ${d(to)}` : 'As at today · all posted entries';
  if (from && to) return `For the period ${d(from)} to ${d(to)}`;
  if (to) return `For the period ended ${d(to)} · all posted entries to that date`;
  if (from) return `For the period from ${d(from)} · all posted entries since`;
  return 'All posted entries to date';
}

const VIEW_KEY = 'shop99.finance.view';
/** Owner or Accountant presentation. Same data either way; remembered on this computer. */
export function useReportView(defaultView = 'owner') {
  const [view, setViewState] = useState(defaultView);
  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem(VIEW_KEY); } catch { saved = null; }
    if (saved === 'owner' || saved === 'accountant') Promise.resolve().then(() => setViewState(saved));
  }, []);
  const setView = useCallback((next) => {
    setViewState(next);
    try { localStorage.setItem(VIEW_KEY, next); } catch { /* still switches */ }
  }, []);
  return [view, setView];
}

/** Which groups are open. `null` key = default for groups not toggled yet. */
export function useExpansion(defaultOpen) {
  const [state, setState] = useState({ all: defaultOpen, groups: {} });
  const isOpen = (id) => (id in state.groups ? state.groups[id] : state.all);
  return {
    isOpen,
    toggle: (id) => setState((s) => ({ ...s, groups: { ...s.groups, [id]: !(id in s.groups ? s.groups[id] : s.all) } })),
    expandAll: () => setState({ all: true, groups: {} }),
    collapseAll: () => setState({ all: false, groups: {} }),
  };
}

const btn = 'inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50';

export function ViewSwitch({ view, onChange }) {
  return (
    <div className="inline-flex rounded-lg border border-gray-300 bg-white p-0.5" role="group" aria-label="Presentation">
      {[['owner', 'Owner view'], ['accountant', 'Accountant view']].map(([id, label]) => (
        <button key={id} type="button" aria-pressed={view === id} onClick={() => onChange(id)}
          className={`h-8 rounded-md px-3 text-sm font-medium ${view === id ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900'}`}>{label}</button>
      ))}
    </div>
  );
}

/** Search, expand/collapse, full screen and print. Hidden when printing. */
export function ReportToolbar({ search, onSearch, expansion, fullScreen, onFullScreen, children }) {
  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      {onSearch && (
        <label className="relative">
          <span className="sr-only">Search accounts</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
          <input type="search" value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search accounts"
            className="h-9 w-52 rounded-lg border border-gray-300 bg-white pl-8 pr-3 text-sm text-gray-900" />
        </label>
      )}
      {expansion && <>
        <button type="button" className={btn} onClick={expansion.expandAll}>Expand all</button>
        <button type="button" className={btn} onClick={expansion.collapseAll}>Collapse all</button>
      </>}
      {children}
      <span className="ml-auto flex gap-2">
        {onFullScreen && <button type="button" className={btn} onClick={onFullScreen} aria-pressed={fullScreen}>{fullScreen ? <Minimize2 className="h-4 w-4" aria-hidden /> : <Maximize2 className="h-4 w-4" aria-hidden />}{fullScreen ? 'Exit full screen' : 'Full screen'}</button>}
        <button type="button" className={btn} onClick={() => window.print()}><Printer className="h-4 w-4" aria-hidden />Print / PDF</button>
      </span>
    </div>
  );
}

/** The statement sheet: centred heading block like a printed statement. */
/**
 * The scope the server says it used for a report (entity, branch, currency,
 * generation time). Pages provide it; every StatementSheet and ReportScopeLine
 * prints it, so a heading can only name what the data actually covers.
 */
export const ReportScopeContext = createContext(null);

export function ReportScopeLine({ scope: given, className = '' }) {
  const fromContext = useContext(ReportScopeContext);
  const scope = given || fromContext;
  if (!scope) return null;
  const branch = scope.company_wide ? 'All locations (company-wide)' : `${scope.branch}${scope.branch_code ? ` (${scope.branch_code})` : ''}`;
  const generated = scope.generated_at ? new Date(scope.generated_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kathmandu' }) : null;
  return (
    <div className={className}>
      <p className="text-xs text-gray-600" data-report-scope>
        <span className="font-semibold text-gray-800">Branch: {branch}</span> · Amounts in {scope.currency || 'NPR'}{generated ? ` · Generated ${generated}` : ''}
      </p>
      {scope.per_branch === false && scope.branch_selected && (
        <p role="note" className="mx-auto mt-2 max-w-xl rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          This statement is company-wide. It cannot be produced for {scope.branch_selected} alone, because branch balances would need inter-branch accounting.
        </p>
      )}
    </div>
  );
}

export function StatementSheet({ entity, title, period, note, children }) {
  const scope = useContext(ReportScopeContext);
  return (
    <article data-report-root className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none">
      <header className="border-b border-gray-200 px-6 py-5 text-center">
        {(scope?.entity || entity) && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500">{scope?.entity || entity}</p>}
        <h2 className="mt-1 text-xl font-semibold text-gray-900">{title}</h2>
        <p className="mt-0.5 text-sm text-gray-600">{period}</p>
        <ReportScopeLine className="mt-1" />
        {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
      </header>
      {children}
    </article>
  );
}

/**
 * A statement table. `columns` are the amount column headings (right-aligned);
 * the header row sticks while scrolling.
 */
export function StatementTable({ columns = ['Amount'], showCode = false, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500 shadow-[0_1px_0_0_rgb(229,231,235)]">
          <tr>
            {showCode && <th scope="col" className="w-24 px-4 py-2.5 text-left">Code</th>}
            <th scope="col" className="px-4 py-2.5 text-left">Account</th>
            {columns.map((c) => <th key={c} scope="col" className="w-40 px-4 py-2.5 text-right">{c}</th>)}
          </tr>
        </thead>
        {children}
      </table>
    </div>
  );
}

const matches = (row, q) => !q || `${row.code || ''} ${row.name || ''}`.toLowerCase().includes(q.toLowerCase());

/**
 * One account group: heading row (click to expand), indented account rows,
 * and the group total exactly as the API returned it.
 *  rows:   [{ code, name, amount }]  (amount from the API)
 *  values: optional extra columns per row, e.g. previous period, by code
 */
export function GroupRows({ id, title, rows = [], total, totalLabel, expansion, showCode, search = '', href, extra = null, extraTotal, emptyText = 'No balances.', columns = 1, hideTotal = false }) {
  const visible = rows.filter((r) => matches(r, search));
  const open = search ? true : expansion.isOpen(id);
  const span = (showCode ? 2 : 1);
  const hidden = search && visible.length === 0;
  if (hidden) return null;
  return (
    <tbody className="border-b border-gray-200">
      <tr className="bg-white">
        <th scope="rowgroup" colSpan={span} className="px-4 pb-1.5 pt-4 text-left">
          <button type="button" onClick={() => expansion.toggle(id)} aria-expanded={open} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900">
            {open ? <ChevronDown className="h-4 w-4 text-gray-500 print:hidden" aria-hidden /> : <ChevronRight className="h-4 w-4 text-gray-500 print:hidden" aria-hidden />}
            {title}
            {!open && <span className="ml-1 text-xs font-normal text-gray-500">({rows.length} {rows.length === 1 ? 'account' : 'accounts'})</span>}
          </button>
        </th>
        {Array.from({ length: columns }, (_, i) => <td key={i} />)}
      </tr>
      {open && visible.map((r) => (
        <tr key={`${r.code}-${r.name}`} className="hover:bg-gray-50">
          {showCode && <td className="py-1.5 pl-10 pr-4 font-mono text-xs text-gray-500">{r.code && r.code !== '—' ? r.code : ''}</td>}
          <td className={`py-1.5 pr-4 text-gray-800 ${showCode ? 'pl-4' : 'pl-10'}`}>
            {href && r.code && r.code !== '—' ? <Link className="hover:underline" href={href(r)}>{r.name}</Link> : r.name}
          </td>
          <td className="px-4 py-1.5 text-right tabular-nums text-gray-900">{statementAmount(r.amount)}</td>
          {extra && extra(r)}
        </tr>
      ))}
      {open && rows.length === 0 && <tr><td colSpan={span + columns} className="pl-10 pr-4 py-1.5 text-gray-500">{emptyText}</td></tr>}
      {!hideTotal && <tr className="font-semibold text-gray-900">
        <td colSpan={span} className="px-4 py-2">{totalLabel || `Total ${title}`}</td>
        <td className="border-t border-gray-400 px-4 py-2 text-right tabular-nums">{statementAmount(total)}</td>
        {extraTotal}
      </tr>}
    </tbody>
  );
}

/** A result line (e.g. Net profit) or grand total, with the accounting double rule when `grand`. */
export function ResultRow({ label, amount, grand = false, showCode, extra, hint }) {
  return (
    <tbody>
      <tr className={grand ? 'text-base font-bold text-gray-900' : 'font-semibold text-gray-900'}>
        <td colSpan={showCode ? 2 : 1} className="px-4 py-3">{label}{hint && <span className="ml-2 text-xs font-normal text-gray-500">{hint}</span>}</td>
        <td className={`px-4 py-3 text-right tabular-nums ${grand ? 'border-b-[3px] border-double border-t border-gray-900' : 'border-t border-gray-400'}`}>{statementAmount(amount)}</td>
        {extra}
      </tr>
    </tbody>
  );
}

export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="no-print text-sm text-gray-500">
      {items.map(([label, href], i) => (
        <span key={label}>{i > 0 && <span className="mx-1.5 text-gray-300">/</span>}{href ? <Link className="hover:text-gray-900 hover:underline" href={href}>{label}</Link> : <span className="text-gray-900">{label}</span>}</span>
      ))}
    </nav>
  );
}
