'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import { CheckCircle2, ImageIcon, QrCode, XCircle } from 'lucide-react';
import { authedRequest, apiJson } from '@/lib/authed-fetch';
import { formatCurrency } from '@/lib/currency';

const LABEL = {
  AWAITING_PAYMENT: 'Awaiting payment', AWAITING_VERIFICATION: 'Awaiting verification', VERIFIED: 'Payment verified',
  REJECTED: 'Rejected', EXPIRED: 'Expired', SUPERSEDED: 'Replaced (amount changed)',
};
const TONE = {
  AWAITING_PAYMENT: 'bg-amber-50 text-amber-800 ring-amber-200', AWAITING_VERIFICATION: 'bg-sky-50 text-sky-800 ring-sky-200',
  VERIFIED: 'bg-emerald-50 text-emerald-800 ring-emerald-200', REJECTED: 'bg-red-50 text-red-700 ring-red-200',
  EXPIRED: 'bg-gray-100 text-gray-600 ring-gray-200', SUPERSEDED: 'bg-gray-100 text-gray-500 ring-gray-200',
};
const when = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kathmandu', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

/** Staff-only screenshot: fetched with the staff token, shown from a blob URL. */
function ProofImage({ orderId, requestId }) {
  const [src, setSrc] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let url = '';
    let live = true;
    authedRequest(`/api/admin/retail-online-orders/${orderId}/payment-proof?request=${requestId}`)
      .then((response) => (response.ok ? response.blob() : Promise.reject()))
      .then((blob) => { url = URL.createObjectURL(blob); if (live) setSrc(url); })
      .catch(() => live && setFailed(true));
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [orderId, requestId]);
  if (failed) return <p className="text-xs text-gray-500">Screenshot unavailable.</p>;
  if (!src) return <div className="h-40 w-32 animate-pulse rounded-lg bg-gray-100" />;
  return <a href={src} target="_blank" rel="noreferrer" className="block w-fit"><img src={src} alt="Customer payment screenshot" className="max-h-72 rounded-lg border border-gray-200" /></a>;
}

/**
 * Online QR payment review. Verifying records the bank reference and announces
 * the credit once; it posts no journal. The sale created at fulfilment is the
 * single financial effect and carries the verified reference.
 */
export default function OnlinePaymentReview({ order, canVerify, onChanged, notify }) {
  const requests = order.payment_requests || [];
  const open = requests.find((r) => r.status === 'AWAITING_VERIFICATION') || requests.find((r) => r.status === 'AWAITING_PAYMENT');
  const verified = requests.find((r) => r.status === 'VERIFIED');
  const [reference, setReference] = useState(open?.customer_reference || '');
  const [checked, setChecked] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { setReference(open?.customer_reference || ''); setChecked(false); setReason(''); }, [open?.id, open?.customer_reference]);
  if (!requests.length) return null;

  const act = async (body) => {
    setBusy(true);
    try {
      await apiJson(`/api/admin/retail-online-orders/${order.id}/payment`, { method: 'POST', body: JSON.stringify(body) });
      notify?.(body.action === 'verify' ? 'Payment verified.' : 'Payment rejected. The customer can send new details.');
      onChanged?.();
    } catch (e) {
      notify?.(e.error || e.message || 'Could not update the payment.', true);
    } finally {
      setBusy(false);
    }
  };

  return <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-4 flex items-start gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><QrCode className="h-4 w-4" aria-hidden /></div>
      <div>
        <h2 className="font-semibold text-gray-900">QR payment</h2>
        <p className="mt-0.5 text-sm text-gray-500">Check your bank or wallet statement before verifying. A screenshot alone is not proof.</p>
      </div>
    </div>

    {verified && <div className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{formatCurrency(verified.amount)} verified {when(verified.decided_at)} · reference <strong>{verified.verified_reference}</strong>. Fulfilment uses this payment; do not collect again.</span>
    </div>}

    {open && !verified && <div className="space-y-4 rounded-xl border border-gray-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-700">Expected <strong className="tabular-nums">{formatCurrency(open.amount)}</strong>{open.amount_in_qr ? ' (amount fixed in the QR)' : ' (customer typed the amount)'}</p>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${TONE[open.status]}`}>{LABEL[open.status]}</span>
      </div>
      {open.status === 'AWAITING_VERIFICATION' && <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
        {open.has_proof ? <ProofImage orderId={order.id} requestId={open.id} /> : <div className="flex h-24 w-32 flex-col items-center justify-center rounded-lg bg-gray-50 text-xs text-gray-400"><ImageIcon className="mb-1 h-4 w-4" aria-hidden />No screenshot</div>}
        <dl className="space-y-1 text-sm">
          <div><dt className="inline text-gray-500">Customer transaction ID: </dt><dd className="inline font-mono">{open.customer_reference || '—'}</dd></div>
          <div><dt className="inline text-gray-500">Sent: </dt><dd className="inline">{when(open.submitted_at)}</dd></div>
          <div><dt className="inline text-gray-500">Stock held until: </dt><dd className="inline">{when(open.expires_at)}</dd></div>
        </dl>
      </div>}
      {open.status === 'AWAITING_PAYMENT' && <p className="text-sm text-gray-500">The customer has not sent payment details yet. If the money has already arrived, you can verify it directly.</p>}

      {canVerify ? <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Bank / wallet reference you checked
            <input className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 font-mono text-sm" value={reference} maxLength={64} onChange={(e) => setReference(e.target.value)} />
          </label>
          <label className="flex items-start gap-2 text-sm text-gray-700"><input type="checkbox" className="mt-1" checked={checked} onChange={(e) => setChecked(e.target.checked)} />I saw {formatCurrency(open.amount)} arrive in the shop&apos;s account.</label>
          <button type="button" disabled={busy || !checked || reference.trim().length < 4} onClick={() => act({ action: 'verify', request_id: open.id, reference })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"><CheckCircle2 className="h-4 w-4" aria-hidden />Verify payment</button>
        </div>
        {open.status === 'AWAITING_VERIFICATION' && <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Reason, shown to the customer
            <input className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm" value={reason} maxLength={300} placeholder="No payment found with this transaction ID" onChange={(e) => setReason(e.target.value)} />
          </label>
          <button type="button" disabled={busy || reason.trim().length < 5} onClick={() => act({ action: 'reject', request_id: open.id, reason })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-40"><XCircle className="h-4 w-4" aria-hidden />Reject</button>
        </div>}
      </div> : <p className="text-sm text-gray-500">You don&apos;t have permission to verify payments. Ask a manager or administrator.</p>}
    </div>}

    {requests.length > (open || verified ? 1 : 0) && <details className="mt-4 text-sm">
      <summary className="cursor-pointer text-gray-600">Payment history ({requests.length})</summary>
      <ul className="mt-2 divide-y divide-gray-100">
        {requests.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span className="tabular-nums">{formatCurrency(r.amount)} · {when(r.created_at)}{r.rejection_reason ? ` · ${r.rejection_reason}` : ''}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${TONE[r.status]}`}>{LABEL[r.status]}</span>
        </li>)}
      </ul>
    </details>}
  </section>;
}
