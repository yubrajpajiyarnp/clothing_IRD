'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';

const cash = (n) => `Rs ${Number(n || 0).toLocaleString('en-NP', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const when = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kathmandu', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const TONE = { AWAITING_PAYMENT: 'pending', AWAITING_VERIFICATION: 'pending', VERIFIED: 'ok', REJECTED: 'bad', EXPIRED: 'bad' };

/**
 * Online QR payment for one order. Everything shown comes from the server:
 * the amount, the QR (already carrying that amount when the merchant QR
 * supports it) and the status. Submitting proof never marks the order paid.
 */
export default function QrPaymentPanel({ payment, order, track, onUpdated }) {
  const [reference, setReference] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [large, setLarge] = useState(false);
  const status0 = payment?.status;
  const live = status0 === 'AWAITING_PAYMENT' || status0 === 'AWAITING_VERIFICATION';
  const fast = payment?.verification === 'automatic' && status0 === 'AWAITING_PAYMENT';
  // Live status: re-read the order (server re-checks the provider) while a payment is open.
  useEffect(() => {
    if (!live || !onUpdated) return undefined;
    const url = track
      ? `/api/storefront/track?order_number=${encodeURIComponent(track.order_number)}&phone=${encodeURIComponent(track.phone)}`
      : order?.id ? `/api/storefront/order?id=${order.id}` : null;
    if (!url) return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      fetch(url, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((next) => { if (next?.payment) onUpdated(next); }).catch(() => {});
    }, fast ? 5000 : 20000);
    return () => clearInterval(timer);
  }, [live, fast, track, order?.id, onUpdated]);
  if (!payment) return null;
  const needRef = Boolean(payment.requires?.reference);
  const needShot = Boolean(payment.requires?.screenshot);
  const automatic = payment.verification === 'automatic';
  const { status } = payment;
  const showQr = Boolean(payment.qr_image) && (status === 'AWAITING_PAYMENT' || (status === 'REJECTED' && payment.can_submit));

  const renew = async () => {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/storefront/renew-payment', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(track || { id: order.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not refresh your payment QR.');
      onUpdated?.(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const form = new FormData();
      if (track) { form.set('order_number', track.order_number); form.set('phone', track.phone); } else form.set('order_id', String(order.id));
      if (reference.trim()) form.set('reference', reference.trim());
      if (file) form.set('file', file);
      const response = await fetch('/api/storefront/payment-proof', { method: 'POST', body: form, cache: 'no-store' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not send your payment details. Please try again.');
      setReference(''); setFile(null);
      onUpdated?.(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return <section className="store-pay" aria-labelledby="store-pay-title">
    <div className="store-pay-head">
      <h2 id="store-pay-title">{payment.display_name || 'Pay by QR'}</h2>
      {payment.status_label && <span className="store-pay-status" data-tone={TONE[status]}>{payment.status_label}</span>}
    </div>
    {payment.message && <p className="store-pay-note">{payment.message}</p>}

    {showQr && <div className="store-pay-qr">
      <figure>
        <img src={payment.qr_image} alt={`Payment QR for ${cash(payment.amount)} to ${payment.merchant_name}`} width="256" height="256" />
        <span className="store-pay-qr-actions">
          <a className="store-ghost" href={payment.qr_image} download={`${payment.order_reference}-payment-qr.png`}>Download QR</a>
          <button type="button" className="store-ghost" onClick={() => setLarge(true)}>Enlarge QR</button>
        </span>
      </figure>
      {large && <div role="dialog" aria-modal="true" aria-label="Payment QR, enlarged" className="store-pay-zoom" onClick={() => setLarge(false)} onKeyDown={(e) => { if (e.key === 'Escape') setLarge(false); }}>
        <img src={payment.qr_image} alt={`Payment QR for ${cash(payment.amount)} to ${payment.merchant_name}`} />
        <p>{payment.merchant_name} · <strong>{cash(payment.amount)}</strong> · {payment.order_reference}</p>
        <button type="button" className="store-primary" autoFocus onClick={() => setLarge(false)}>Close</button>
      </div>}
      <dl className="store-pay-facts">
        <div><dt>Pay to</dt><dd>{payment.merchant_name}</dd></div>
        <div><dt>Amount</dt><dd className="store-pay-amount">{cash(payment.amount)}</dd></div>
        <div><dt>Order reference</dt><dd><code>{payment.order_reference}</code></dd></div>
        {payment.expires_at && status === 'AWAITING_PAYMENT' && <div><dt>Pay before</dt><dd>{when(payment.expires_at)}</dd></div>}
      </dl>
      <ol className="store-pay-steps">
        <li>Open your mobile banking or wallet app and choose Scan QR. On this phone, download the QR and pick it from your gallery.</li>
        <li>{payment.amount_in_qr ? `Check that the app shows ${cash(payment.amount)} to ${payment.merchant_name}.` : `Enter exactly ${cash(payment.amount)} as the amount.`} Add {payment.order_reference} in the remarks if your app allows it.</li>
        <li>{automatic
          ? `Keep this page open. It updates by itself once ${payment.provider_name} confirms your payment.`
          : 'After paying, send us the transaction ID or a screenshot below. The store checks every payment before your order is released.'}</li>
      </ol>
      {payment.instructions && <p className="store-pay-note">{payment.instructions}</p>}
    </div>}

    {status === 'AWAITING_VERIFICATION' && <p className="store-pay-note">We received your payment details{payment.customer_reference ? ` (transaction ${payment.customer_reference})` : ''}. The store will verify them with the bank. {payment.expires_at && new Date(payment.expires_at) > new Date() ? `Your items stay reserved until ${when(payment.expires_at)}.` : 'The store will also check stock before preparing your order.'}</p>}
    {status === 'VERIFIED' && <p className="store-pay-note">{automatic ? `${payment.provider_name} confirmed your payment of ${cash(payment.amount)}.` : `The store confirmed your payment of ${cash(payment.amount)}.`} Thank you.</p>}
    {status === 'REJECTED' && <p className="store-pay-note store-pay-note--bad">The store could not confirm your payment: {payment.rejection_reason} {payment.can_submit ? 'Check the details and send them again.' : 'Please contact the store.'}</p>}
    {payment.can_renew && <div className="store-pay-note">
      {payment.can_submit && <p>If you already paid, send your original payment details below. Pay only once.</p>}
      <button type="button" className="store-primary" onClick={renew} disabled={busy}>{busy ? 'Checking…' : 'Check stock and get a new QR'}</button>
    </div>}
    {error && <p className="store-alert" role="alert">{error}</p>}

    {payment.can_submit && <form className="store-pay-form" onSubmit={submit}>
      <h3>I have paid</h3>
      <label>Transaction ID{needRef ? '' : ' (or a screenshot)'}<input value={reference} onChange={(e) => setReference(e.target.value)} maxLength="64" autoComplete="off" inputMode="text" placeholder="As shown in your banking app" required={needRef} /></label>
      <label>Payment screenshot {needShot ? '(required)' : '(optional)'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} required={needShot} /></label>
      <button className="store-primary" disabled={busy || (!reference.trim() && !file) || (needRef && !reference.trim()) || (needShot && !file)}>{busy ? 'Sending…' : 'Send payment details'}</button>
      <p className="store-note">Sending details does not mark your order paid. The store verifies the payment first.</p>
    </form>}
  </section>;
}
