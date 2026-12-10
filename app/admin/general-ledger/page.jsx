'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import { useToast } from '@/components/ui/toast';
import { friendlyFromError } from '@/lib/friendly-message';
import { apiJson } from '@/lib/authed-fetch';
import Link from 'next/link';
import { accountingSource } from '@/lib/accounting-source-registry';
import LedgerTable, { money } from '@/components/accounting/ledger-table';
import { formatNepalDate } from '@/lib/time-utils';
import DateInput from '@/components/ui/date-input.jsx';
import { Breadcrumb, ReportScopeLine, statementAmount } from '@/components/accounting/report-kit';

const DEBIT_NORMAL = new Set(['asset', 'expense']);

export default function GeneralLedgerPage() {
  const { addToast } = useToast();
  const [tab, setTab] = useState('ledger');
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState('');
  const [range, setRange] = useState({ from: '', to: '' });
  const [lines, setLines] = useState([]);
  const [journals, setJournals] = useState([]);
  const [scope, setScope] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiJson('/api/admin/ledger?view=meta')
      .then((d) => {
        setAccounts(d.accounts || []);
        const query = new URLSearchParams(window.location.search);
        const firstWithBalance = (d.accounts || []).find((a) => a.code === query.get('account_code')) ||
          (d.accounts || []).find((a) => Number(a.balance) !== 0) || (d.accounts || [])[1];
        if (firstWithBalance) setAccountId(String(firstWithBalance.id));
        if (query.get('from') || query.get('to')) setRange({ from: query.get('from') || '', to: query.get('to') || '' });
      })
      .catch((e) => addToast(friendlyFromError(e, 'load_failed')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab !== 'ledger' || !accountId) return;
    setLoading(true);
    const q = new URLSearchParams({ view: 'ledger', account_id: accountId });
    if (range.from) q.set('from', range.from);
    if (range.to) q.set('to', range.to);
    apiJson(`/api/admin/ledger?${q}`).then((d) => { setLines(d.lines || []); setScope(d.scope || null); }).catch(() => { setLines([]); setScope(null); }).finally(() => setLoading(false));
  }, [tab, accountId, range]);

  useEffect(() => {
    if (tab !== 'journal') return;
    setLoading(true);
    const q = new URLSearchParams({ view: 'journal' });
    if (range.from) q.set('from', range.from);
    if (range.to) q.set('to', range.to);
    apiJson(`/api/admin/ledger?${q}`).then((d) => { setJournals(d.journals || []); setScope(d.scope || null); }).catch(() => { setJournals([]); setScope(null); }).finally(() => setLoading(false));
  }, [tab, range]);

  const account = accounts.find((a) => String(a.id) === String(accountId));
  const debitNormal = account ? DEBIT_NORMAL.has(account.type) : true;

  return (
    <AdminLayout>
      <div className="hidden px-6 pt-4 text-center print:block">
        <h2 className="text-xl font-semibold text-gray-900">{tab === 'journal' ? 'Journal' : 'General ledger'}</h2>
        <p className="text-sm text-gray-600">{range.from || 'Beginning'} to {range.to || 'today'}</p>
        <ReportScopeLine scope={scope} />
      </div>
      <header className="no-print border-b border-gray-200 bg-white px-4 py-5 sm:px-6 lg:px-8">
        <Breadcrumb items={[['Finance', '/admin/finance-dashboard'], ['Financial reports', '/admin/financial-reports'], ['General ledger', tab === 'ledger' ? null : '/admin/general-ledger'], ...(tab === 'ledger' && account ? [[`${account.code} ${account.name}`]] : tab === 'journal' ? [['Journal']] : [])].map(([l, h]) => [l, h || undefined])} />
        <h1 className="mt-2 text-2xl font-semibold text-gray-900">General ledger</h1>
        <ReportScopeLine scope={scope} className="mt-1" />
        <p className="mt-1 text-sm text-gray-500">Every posting, straight from the journals. Nothing here is a stored balance.</p>
      </header>

      <div className="space-y-5 bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex rounded-lg border border-gray-300 bg-white p-0.5" role="group" aria-label="Ledger view">
            {['ledger', 'journal'].map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={`h-8 rounded-md px-4 text-sm font-medium ${tab === t ? 'bg-gray-900 text-white' : 'text-gray-600'}`}>
                {t === 'ledger' ? 'Account ledger' : 'Journal (day book)'}
              </button>
            ))}
          </div>
          {tab === 'ledger' && (
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-500">Account</span>
              <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="h-10 min-w-64 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900">
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.code} — {a.name}</option>)}
              </select>
            </label>
          )}
          <label className="block"><span className="mb-1 block text-xs font-medium text-gray-500">From</span><DateInput value={range.from} onChange={(v) => setRange((r) => ({ ...r, from: v }))} className="h-10 rounded-lg border border-gray-300 px-3 text-sm" /></label>
          <label className="block"><span className="mb-1 block text-xs font-medium text-gray-500">To</span><DateInput value={range.to} onChange={(v) => setRange((r) => ({ ...r, to: v }))} className="h-10 rounded-lg border border-gray-300 px-3 text-sm" /></label>
          {tab === 'journal' && <label className="block"><span className="mb-1 block text-xs font-medium text-gray-500">Search</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Voucher, memo or account" className="h-10 w-64 rounded-lg border border-gray-300 bg-white px-3 text-sm" /></label>}
          <button type="button" onClick={() => window.print()} className="no-print ml-auto h-10 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50">Print / PDF</button>
        </div>

        {tab === 'ledger' ? (
          <>
            {account && (
              <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
                <div><p className="font-mono text-xs text-gray-500">{account.code} · {account.type}</p><p className="text-lg font-semibold text-gray-900">{account.name}</p></div>
                <p className="text-sm text-gray-600">Account balance <span className="ml-2 text-lg font-semibold tabular-nums text-gray-900">{statementAmount(account.balance)}</span></p>
              </div>
            )}
            <LedgerTable lines={lines} debitNormal={debitNormal} loading={loading} empty="No postings for this account in range." />
          </>
        ) : (
          <div className="space-y-3">
            {journals.filter((j) => !search || `JV-${j.id} ${j.id} ${j.memo || ''} ${j.source_type || ''} ${(j.lines || []).map((l) => `${l.account_code} ${l.account_name}`).join(' ')}`.toLowerCase().includes(search.toLowerCase())).map((j) => (
              <div key={j.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-gray-50 px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-gray-700">JV-{j.id}</span>
                    <span className="text-sm font-semibold text-gray-900">{j.memo || 'Journal'}</span>
                    {j.source_type && <span className="rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-gray-500">{String(j.source_type).replaceAll('_', ' ')}</span>}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span>{formatNepalDate(j.entry_date)}{j.created_by_name ? ` · ${j.created_by_name}` : ''}</span>
                    {accountingSource(j).href && <Link className="font-semibold text-gray-700 underline hover:text-gray-900" href={accountingSource(j).href}>Original document</Link>}
                    <Link className="font-semibold text-gray-700 underline hover:text-gray-900" href={`/admin/retail-journals/${j.id}`}>Voucher detail</Link>
                  </div>
                </div>
                <table className="w-full text-sm">
                  <thead><tr className="text-xs uppercase tracking-wide text-gray-500"><th className="w-24 px-4 py-1.5 text-left font-medium">Code</th><th className="px-4 py-1.5 text-left font-medium">Account</th><th className="w-40 px-4 py-1.5 text-right font-medium">Debit</th><th className="w-40 px-4 py-1.5 text-right font-medium">Credit</th></tr></thead>
                  <tbody>
                    {(j.lines || []).map((l) => {
                      const debitAdds = DEBIT_NORMAL.has(l.account_type);
                      return <tr key={l.id} className="border-t border-gray-100">
                        <td className="px-4 py-1.5 font-mono text-xs text-gray-500">{l.account_code}</td>
                        <td className={`px-4 py-1.5 text-gray-900 ${Number(l.credit) ? 'pl-10' : ''}`}>{l.account_name}</td>
                        <JournalAmount value={l.debit} added={debitAdds} />
                        <JournalAmount value={l.credit} added={!debitAdds} />
                      </tr>
                    })}
                  </tbody>
                </table>
              </div>
            ))}
            {!loading && journals.length === 0 && <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-gray-500">No journals in range.</div>}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

/** Debit or credit as posted. The small +/− says whether it adds to or reduces the account. */
function JournalAmount({ value, added }) {
  if (!Number(value)) return <td className="px-4 py-1.5 text-right" />;
  return <td className="px-4 py-1.5 text-right tabular-nums text-gray-900"><span className="mr-1 text-xs text-gray-400" title={added ? 'Increases the account' : 'Decreases the account'}>{added ? '+' : '−'}</span>{money(value)}</td>;
}
