'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { accountingSource } from '@/lib/accounting-source-registry';
import { formatNepalDate, formatNepalTime } from '@/lib/time-utils';

/**
 * Debit/credit table with a running balance, shared by the General Ledger,
 * Cash Book and Bank Book. `lines` are oldest-first; the balance runs down.
 * `debitNormal` flips the sign so asset/expense books read naturally.
 */

export function money(n) {
  const v = Number(n || 0);
  return `Rs ${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Pure: attach a running balance to each line. Kept out of the component body
// so there is no across-render mutation for the compiler to flag.
function withRunningBalance(lines, debitNormal, opening) {
  let bal = Number(opening) || 0;
  const rows = lines.map((l) => {
    bal += debitNormal ? Number(l.debit || 0) - Number(l.credit || 0) : Number(l.credit || 0) - Number(l.debit || 0);
    return { ...l, _balance: bal };
  });
  return { rows, closing: bal };
}

/** Formatting only: a negative balance is shown in brackets. */
const bracketed = (n) => (Number(n) < 0 ? `(${money(-Number(n))})` : money(n));
const PAGE = 100;

export default function LedgerTable({ lines = [], debitNormal = true, opening = 0, loading = false, empty = 'No entries.' }) {
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(0);
  const { rows, closing: bal } = withRunningBalance(lines, debitNormal, opening);
  const totalDr = lines.reduce((s, l) => s + Number(l.debit || 0), 0);
  const totalCr = lines.reduce((s, l) => s + Number(l.credit || 0), 0);
  // Paging only slices what is shown; balances and totals above cover every line.
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const shown = rows.slice(current * PAGE, current * PAGE + PAGE);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full min-w-[820px] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 shadow-[0_1px_0_0_rgb(229,231,235)]">
            <tr>
              <th scope="col" className="px-4 py-2.5">Date</th>
              <th scope="col" className="px-4 py-2.5">Voucher</th>
              <th scope="col" className="px-4 py-2.5">Particulars</th>
              <th scope="col" className="px-4 py-2.5 text-right">Debit<span className="block text-[10px] font-normal normal-case tracking-normal text-gray-400">{debitNormal ? 'added' : 'removed'}</span></th>
              <th scope="col" className="px-4 py-2.5 text-right">Credit<span className="block text-[10px] font-normal normal-case tracking-normal text-gray-400">{debitNormal ? 'removed' : 'added'}</span></th>
              <th scope="col" className="px-4 py-2.5 text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {opening !== 0 && current === 0 && (
              <tr className="bg-gray-50/60 text-gray-600">
                <td className="px-4 py-2" colSpan={5}>Opening balance</td>
                <td className="px-4 py-2 text-right tabular-nums">{bracketed(opening)}</td>
              </tr>
            )}
            {shown.map((l, i) => (
              <tr key={`${current}-${i}`} tabIndex={0} role="button" aria-label={`Details for ${l.memo || l.line_memo || 'ledger line'}`} onClick={() => setSelected(l)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setSelected(l); }} className="cursor-pointer hover:bg-gray-50 focus:bg-gray-50 focus:outline-none">
                <td className="whitespace-nowrap px-4 py-2 text-gray-600">{l.entry_date ? formatNepalDate(l.entry_date) : '—'}</td>
                <td className="whitespace-nowrap px-4 py-2 font-mono text-xs text-gray-500">{l.journal_id ? `JV-${l.journal_id}` : '—'}</td>
                <td className="px-4 py-2">
                  <span className="text-gray-900">{l.memo || l.line_memo || '—'}</span>
                  {l.source_type && <span className="ml-2 rounded border border-gray-200 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-gray-500">{String(l.source_type).replaceAll('_', ' ')}</span>}
                </td>
                <td className="px-4 py-2 text-right tabular-nums text-gray-900">{Number(l.debit) ? money(l.debit) : ''}</td>
                <td className="px-4 py-2 text-right tabular-nums text-gray-900">{Number(l.credit) ? money(l.credit) : ''}</td>
                <td className="px-4 py-2 text-right font-medium tabular-nums text-gray-900">{bracketed(l._balance)}</td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500">{empty}</td></tr>
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot className="sticky bottom-0 bg-gray-50 font-semibold text-gray-900">
              <tr>
                <td className="px-4 py-3" colSpan={3}>Totals{pages > 1 ? ' (all pages)' : ''}</td>
                <td className="border-t border-gray-400 px-4 py-3 text-right tabular-nums">{money(totalDr)}</td>
                <td className="border-t border-gray-400 px-4 py-3 text-right tabular-nums">{money(totalCr)}</td>
                <td className="border-b-[3px] border-double border-t border-gray-900 px-4 py-3 text-right tabular-nums">{bracketed(bal)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {pages > 1 && (
        <div className="no-print flex items-center justify-between border-t border-gray-200 px-4 py-2 text-sm text-gray-600">
          <span>Rows {current * PAGE + 1}–{Math.min(rows.length, (current + 1) * PAGE)} of {rows.length}</span>
          <span className="flex gap-2">
            <button type="button" className="rounded-lg border border-gray-300 px-3 py-1 disabled:opacity-40" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
            <button type="button" className="rounded-lg border border-gray-300 px-3 py-1 disabled:opacity-40" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
          </span>
        </div>
      )}
      {selected && <LedgerDetail line={selected} debitNormal={debitNormal} onClose={() => setSelected(null)} />}
    </div>
  );
}

function LedgerDetail({ line, debitNormal, onClose }) {
  const debit = Number(line.debit || 0);
  const credit = Number(line.credit || 0);
  const impact = debitNormal ? debit - credit : credit - debit;
  const sourceHref = accountingSource(line).href;
  return <div className="fixed inset-0 z-[110] flex items-center justify-center bg-gray-950/50 p-4" role="dialog" aria-modal="true" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-2xl">
      <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Journal #{line.journal_id || '—'}</p><h3 className="mt-1 text-base font-bold text-gray-950">{line.memo || line.line_memo || 'Ledger movement'}</h3></div><button type="button" onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X className="h-4 w-4"/></button></div>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <Detail label="Date" value={line.created_at ? formatNepalTime(line.created_at) : formatNepalDate(line.entry_date)} />
        <Detail label="Recorded by" value={line.created_by_name || 'Not recorded'} />
        <Detail label="Source" value={String(line.source_type || 'manual').replaceAll('_', ' ')} />
        <Detail label="Source record" value={line.source_id ? `#${line.source_id}` : '—'} />
        {sourceHref && <div><p className="text-xs font-medium text-gray-500">Operational document</p><Link href={sourceHref} className="mt-1 inline-block text-sm font-semibold text-emerald-700 underline">Open source transaction</Link></div>}
        <Detail label={debitNormal ? 'Added' : 'Removed'} value={debit ? money(debit) : '—'} tone={debit ? (debitNormal ? 'green' : 'red') : ''}/>
        <Detail label={debitNormal ? 'Removed' : 'Added'} value={credit ? money(credit) : '—'} tone={credit ? (debitNormal ? 'red' : 'green') : ''}/>
      </div>
      <div className={`border-t px-5 py-4 ${impact < 0 ? 'border-rose-200 bg-rose-50 text-rose-800' : impact > 0 ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-gray-200 bg-gray-50 text-gray-700'}`}><p className="text-xs font-semibold uppercase">Account impact</p><p className="mt-1 text-xl font-bold tabular-nums">{impact > 0 ? '+' : impact < 0 ? '−' : ''}{money(Math.abs(impact))}</p></div>
    </div>
  </div>;
}

function Detail({ label, value, tone = '' }) {
  return <div><p className="text-xs font-medium text-gray-500">{label}</p><p className={`mt-1 text-sm font-semibold ${tone === 'green' ? 'text-emerald-700' : tone === 'red' ? 'text-rose-700' : 'text-gray-900'}`}>{value}</p></div>;
}
