'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowLeft, Download, Loader2, Receipt, RefreshCw, Search, X } from 'lucide-react';
import AdminLayout from '@/components/admin/admin-layout';
import { apiJson, authedRequest } from '@/lib/authed-fetch';
import { Notice, PageHeader, inputClass, secondaryButton, smallButton } from '@/components/commerce/catalog-ui';

const TONE = {
  VERIFIED: 'bg-emerald-50 text-emerald-800', AWAITING_PAYMENT: 'bg-sky-50 text-sky-800', AWAITING_VERIFICATION: 'bg-amber-50 text-amber-900',
  PAYMENT_DETECTED: 'bg-sky-50 text-sky-800', REJECTED: 'bg-red-50 text-red-800', FAILED: 'bg-red-50 text-red-800', EXPIRED: 'bg-gray-100 text-gray-600',
  CANCELLED: 'bg-gray-100 text-gray-600', SUPERSEDED: 'bg-gray-100 text-gray-600', AMOUNT_MISMATCH: 'bg-red-50 text-red-800',
  DUPLICATE_PAYMENT: 'bg-red-50 text-red-800', RECONCILIATION_REQUIRED: 'bg-orange-50 text-orange-900',
};
const STATUS_FILTERS = ['AWAITING_PAYMENT', 'AWAITING_VERIFICATION', 'VERIFIED', 'FAILED', 'EXPIRED', 'CANCELLED', 'AMOUNT_MISMATCH', 'DUPLICATE_PAYMENT', 'RECONCILIATION_REQUIRED'];
const money = (n) => (n == null ? '—' : `Rs ${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
const when = (v) => (v ? new Date(v).toLocaleString() : '—');

function Detail({ item, onClose, onChanged }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  useEffect(() => {
    apiJson(`/api/admin/payment-transactions/${item.kind}/${item.id}`).then(setData).catch((e) => setMessage({ tone: 'error', text: e.error || 'Could not load the payment.' }));
  }, [item]);
  const retry = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const out = await apiJson(`/api/admin/payment-transactions/${item.kind}/${item.id}`, { method: 'POST', body: JSON.stringify({ action: 'retry' }) });
      setData(out);
      setMessage({ tone: 'info', text: `Provider answered: ${out.outcome.replaceAll('_', ' ').toLowerCase()}.` });
      onChanged();
    } catch (e) {
      setMessage({ tone: 'error', text: e.error || 'Could not check the payment.' });
    } finally { setBusy(false); }
  };
  const t = data?.transaction;
  return (
    <Dialog.Root open onOpenChange={(o) => { if (!o) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="erp-overlay" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[110] max-h-[90vh] w-[min(40rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-lg font-semibold text-gray-900">Payment {item.reference}</Dialog.Title>
              <Dialog.Description className="text-sm text-gray-500">{item.channel} · {item.provider_name}</Dialog.Description>
            </div>
            <Dialog.Close className={smallButton} aria-label="Close"><X className="h-4 w-4" /></Dialog.Close>
          </div>
          {message && <div className="mt-3"><Notice tone={message.tone} onClose={() => setMessage(null)}>{message.text}</Notice></div>}
          {!t && !message && <p className="mt-4 flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
          {t && <>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {[
                ['Status', t.status_label], ['Reconciliation', t.reconciliation], ['Expected amount', money(t.expected_amount)], ['Received amount', money(t.received_amount)],
                ['Provider reference', t.provider_reference || '—'], ['Verification', t.verification_method], ['Merchant account', t.merchant_account || 'Primary bank'],
                ['Configuration version', `v${t.config_version}`], ['Created', when(t.created_at)], ['Paid / decided', when(t.paid_at)], ['Last provider check', when(t.last_checked_at)],
                ['Document', t.document || '—'],
              ].map(([k, v]) => <div key={k}><dt className="text-xs text-gray-500">{k}</dt><dd className="font-medium text-gray-900">{v}</dd></div>)}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {t.kind === 'online' && t.order_id && <Link href={`/admin/retail-online-orders/${t.order_id}`} className={secondaryButton}>Open order (verify / reject)</Link>}
              {t.retail_sale_id && <Link href={`/admin/retail-sales-history/${t.retail_sale_id}`} className={secondaryButton}>Open sale</Link>}
              {data.can_retry && <button type="button" className={secondaryButton} onClick={retry} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Retry verification</button>}
            </div>
            <p className="mt-2 text-xs text-gray-500">Completed payments cannot be edited here. Corrections go through rejection, returns or a reversing entry.</p>
            <h3 className="mt-5 text-sm font-semibold text-gray-900">Provider responses</h3>
            {data.events.length === 0 ? <p className="mt-1 text-sm text-gray-500">None. {t.provider === 'dynamic_qr' ? 'Dynamic QR payments are confirmed by staff.' : ''}</p> : (
              <ul className="mt-2 space-y-2">
                {data.events.map((e) => (
                  <li key={e.id} className="rounded-xl border border-gray-200 p-3 text-xs">
                    <div className="flex flex-wrap justify-between gap-2"><span className="font-semibold">{e.outcome.replaceAll('_', ' ')}</span><span className="text-gray-500">{e.source} · {when(e.received_at)}</span></div>
                    <p className="mt-1 text-gray-600">{e.provider_txn_id || '—'} · {money(e.amount)} {e.currency || ''}</p>
                    <pre className="mt-2 max-h-40 overflow-auto rounded bg-gray-50 p-2 text-[11px] text-gray-700">{JSON.stringify(e.detail, null, 2)}</pre>
                  </li>
                ))}
              </ul>
            )}
            {data.timeline.length > 0 && <>
              <h3 className="mt-5 text-sm font-semibold text-gray-900">Order payment history</h3>
              <ul className="mt-2 space-y-1 text-xs text-gray-600">{data.timeline.map((e, i) => <li key={i}>{when(e.created_at)} · {e.event.replaceAll('_', ' ').toLowerCase()}{e.detail ? ` · ${e.detail}` : ''}</li>)}</ul>
            </>}
          </>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function PaymentTransactionsPage() {
  const [filters, setFilters] = useState({ channel: '', provider: '', status: '', q: '', from: '', to: '' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();

  const load = useCallback(() => apiJson(`/api/admin/payment-transactions${query ? `?${query}` : ''}`)
    .then((out) => { setData(out); setError(''); })
    .catch((e) => setError(e.error || 'Could not load payment transactions.')), [query]);
  useEffect(() => { load(); }, [load]);

  const exportCsv = async () => {
    const res = await authedRequest(`/api/admin/payment-transactions?${query}${query ? '&' : ''}format=csv`);
    if (!res.ok) { setError('Could not export.'); return; }
    const url = URL.createObjectURL(await res.blob());
    const a = Object.assign(document.createElement('a'), { href: url, download: 'payment-transactions.csv' });
    a.click();
    URL.revokeObjectURL(url);
  };
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));

  return (
    <AdminLayout>
      <PageHeader icon={Receipt} title="Payment transactions" description="Every QR payment from the counter and the online store, how it was verified, and what providers reported."
        actions={<>
          <Link href="/admin/integrations" className={secondaryButton}><ArrowLeft className="h-4 w-4" /> Integration</Link>
          <button type="button" className={secondaryButton} onClick={exportCsv}><Download className="h-4 w-4" /> Export CSV</button>
        </>} />
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        {error && <Notice>{error}</Notice>}
        <div className="grid gap-2 rounded-2xl border border-gray-200 bg-white p-3 sm:grid-cols-3 lg:grid-cols-6">
          <label className="relative sm:col-span-2"><span className="sr-only">Search</span><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input className={`${inputClass} pl-9`} placeholder="Order, sale, QR or bank reference" value={filters.q} onChange={(e) => set({ q: e.target.value })} /></label>
          <select aria-label="Channel" className={inputClass} value={filters.channel} onChange={(e) => set({ channel: e.target.value })}>
            <option value="">All channels</option><option value="pos">POS</option><option value="online">Online checkout</option>
          </select>
          <select aria-label="Provider" className={inputClass} value={filters.provider} onChange={(e) => set({ provider: e.target.value })}>
            <option value="">All providers</option><option value="dynamic_qr">Dynamic QR</option><option value="fonepay">Fonepay</option><option value="nepalpay">NEPALPAY QR</option>
          </select>
          <select aria-label="Status" className={inputClass} value={filters.status} onChange={(e) => set({ status: e.target.value })}>
            <option value="">All statuses</option>
            {STATUS_FILTERS.map((s) => <option key={s} value={s}>{data?.statuses?.[s] || s}</option>)}
          </select>
          <div className="flex gap-2">
            <input aria-label="From date" type="date" className={inputClass} value={filters.from} onChange={(e) => set({ from: e.target.value })} />
            <input aria-label="To date" type="date" className={inputClass} value={filters.to} onChange={(e) => set({ to: e.target.value })} />
          </div>
        </div>
        {!data && !error && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
        {data && (
          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>{['Transaction', 'Reference', 'Provider', 'Channel', 'Expected', 'Received', 'Provider ref.', 'Verification', 'Status', 'Paid', 'Last check', 'Reconciliation'].map((h) => <th key={h} className="whitespace-nowrap px-3 py-2">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.transactions.length === 0 && <tr><td colSpan={12} className="px-3 py-8 text-center text-gray-500">No QR payments match these filters.</td></tr>}
                {data.transactions.map((t) => (
                  <tr key={t.key} className="cursor-pointer hover:bg-gray-50" onClick={() => setOpen(t)}>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-xs">{t.key}</td>
                    <td className="whitespace-nowrap px-3 py-2 font-medium text-gray-900">{t.reference}</td>
                    <td className="whitespace-nowrap px-3 py-2">{t.provider_name}{t.merchant_account ? <span className="block text-xs text-gray-500">{t.merchant_account}</span> : null}</td>
                    <td className="whitespace-nowrap px-3 py-2">{t.channel}</td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums">{money(t.expected_amount)}</td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums">{money(t.received_amount)}</td>
                    <td className="max-w-[10rem] truncate px-3 py-2 text-xs">{t.provider_reference || '—'}</td>
                    <td className="whitespace-nowrap px-3 py-2 capitalize">{t.verification_method}</td>
                    <td className="whitespace-nowrap px-3 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${TONE[t.status] || 'bg-gray-100 text-gray-700'}`}>{t.status_label}</span></td>
                    <td className="whitespace-nowrap px-3 py-2 text-xs">{when(t.paid_at)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-xs">{when(t.last_checked_at)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-xs">{t.reconciliation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data?.unmatched?.length > 0 && (
          <section className="rounded-2xl border border-orange-200 bg-orange-50 p-4">
            <h2 className="text-sm font-semibold text-orange-900">Provider payments that need reconciliation</h2>
            <p className="text-xs text-orange-900/80">Reported by a provider but not matched to a QR the shop issued (or failed merchant, currency or authentication checks). Nothing was credited.</p>
            <ul className="mt-2 space-y-1 text-xs text-orange-900">
              {data.unmatched.map((u) => <li key={u.id}>{when(u.received_at)} · {u.provider} · {u.outcome.replaceAll('_', ' ').toLowerCase()} · {u.provider_txn_id || 'no reference'} · {money(u.amount)}</li>)}
            </ul>
          </section>
        )}
      </div>
      {open && <Detail item={open} onClose={() => setOpen(null)} onChanged={load} />}
    </AdminLayout>
  );
}
