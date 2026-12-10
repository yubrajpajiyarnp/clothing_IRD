'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * Customer order tracking: My Orders, Track order and the order tracking view.
 * Every status, date and amount comes from /api/storefront (order, orders,
 * track). The page only presents it; it never infers progress.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Check, CircleDot, Clock, Copy, ExternalLink, MessageCircle, Package, Printer, RefreshCw, Truck, XCircle } from 'lucide-react';
import { formatNepalDate, formatNepalTime } from '@/lib/time-utils.js';
import { storeFetch } from './store-api.js';
import QrPaymentPanel from './qr-payment-panel.jsx';

const cash = (n) => `Rs ${Number(n || 0).toLocaleString('en-NP', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const when = (iso) => (iso ? formatNepalTime(iso) : '');
const day = (iso) => (iso ? formatNepalDate(iso) : '');

const FILTERS = [
  ['all', 'All orders', () => true],
  ['active', 'Active', (o) => ['active', 'shipped'].includes(o.group)],
  ['awaiting', 'Awaiting payment', (o) => ['awaiting', 'failed'].includes(o.payment?.key) && o.group !== 'cancelled'],
  ['shipped', 'Shipped', (o) => o.group === 'shipped'],
  ['delivered', 'Delivered', (o) => o.group === 'delivered'],
  ['cancelled', 'Cancelled', (o) => o.group === 'cancelled'],
  ['returned', 'Returned', (o) => o.group === 'returned' || o.exception?.kind === 'return_requested'],
];

/** Status chip: icon + words, so colour is never the only signal. */
export function StatusChip({ label, tone = 'neutral' }) {
  const Icon = { success: Check, warning: AlertTriangle, danger: XCircle, progress: Truck, neutral: CircleDot }[tone] || CircleDot;
  return <span className={`store-chip store-order-status`} data-tone={tone}><Icon aria-hidden="true" />{label}</span>;
}
const deliveryTone = (o) => {
  const kind = o.exception?.kind || o.tracking?.exception?.kind;
  if (kind === 'cancelled') return 'danger';
  if (kind === 'delayed' || kind === 'returned' || kind === 'return_requested') return 'warning';
  const group = o.group || o.tracking?.group;
  return group === 'delivered' ? 'success' : group === 'shipped' ? 'progress' : 'neutral';
};
const paymentTone = (p) => ({ paid: 'success', verified: 'success', refunded: 'neutral', verifying: 'neutral', failed: 'danger', awaiting: 'warning' }[p?.key] || 'neutral');

function LineItem({ line, href }) {
  const body = <>
    <span className="store-track-thumb">{line.image ? <img src={line.image} alt="" loading="lazy" /> : <Package aria-hidden="true" />}</span>
    <span className="store-track-line-text">
      <strong>{line.title}</strong>
      <span>{line.variant_name || 'Standard'} · Qty {Number(line.quantity)}</span>
      <span>{cash(line.unit_price)} each</span>
    </span>
  </>;
  return href ? <Link className="store-track-line" href={href}>{body}</Link> : <div className="store-track-line">{body}</div>;
}

/* ------------------------------------------------------------ My Orders -- */

export function MyOrders() {
  const [state, setState] = useState({ loading: true, orders: [], signedIn: false, error: '' });
  const [filter, setFilter] = useState('all');
  const load = useCallback(() => storeFetch('orders')
    .then((d) => setState({ loading: false, orders: d.orders || [], signedIn: Boolean(d.signed_in), error: '' }))
    .catch((e) => setState((s) => ({ ...s, loading: false, error: e.status === 401 ? '' : e.message }))), []);
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('filter');
    Promise.resolve().then(() => { if (FILTERS.some(([key]) => key === wanted)) setFilter(wanted); });
    load();
  }, [load]);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map(([key, , test]) => [key, state.orders.filter(test).length])), [state.orders]);
  const shown = state.orders.filter(FILTERS.find(([key]) => key === filter)[2]);

  if (!state.loading && !state.signedIn) {
    return <section className="store-orders store-my-orders">
      <p className="store-eyebrow">My orders</p>
      <h1>Sign in to see your orders</h1>
      <p className="store-note">Orders you place while signed in appear here with their delivery status.</p>
      <div className="store-order-actions"><Link className="sf-btn sf-btn-primary" href="/store/account">Sign in</Link><Link className="store-ghost" href="/store/orders?track=1">Track with an order number</Link></div>
    </section>;
  }
  return <section className="store-orders store-my-orders">
    <p className="store-eyebrow">My account</p>
    <div className="store-my-orders-head"><h1>My orders</h1><Link className="store-ghost" href="/store/orders?track=1">Track another order</Link></div>
    <div className="store-filter-row" role="tablist" aria-label="Filter orders">
      {FILTERS.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={filter === key} className="store-filter" onClick={() => { setFilter(key); window.history.replaceState(null, '', key === 'all' ? '?' : `?filter=${key}`); }}>{label}<span>{counts[key]}</span></button>)}
    </div>
    {state.error && <p className="store-alert" role="alert">{state.error} <button type="button" onClick={load}>Try again</button></p>}
    {state.loading ? <p role="status">Loading your orders…</p> : shown.length === 0
      ? <p className="store-note">{filter === 'all' ? 'No online orders yet.' : 'No orders in this view.'}</p>
      : <div className="store-order-cards">{shown.map((o) => <OrderCard key={o.id} order={o} />)}</div>}
  </section>;
}

export function OrderCard({ order: o }) {
  const href = `/store/orders/${o.id}`;
  const lines = o.lines || [];
  return <article className="store-order-tile" aria-labelledby={`order-${o.id}`}>
    <header>
      <div><h2 id={`order-${o.id}`}>{o.order_number}</h2><p>Placed {day(o.created_at)} · {o.fulfillment_type === 'DELIVERY' ? 'Delivery' : 'Collect in store'}</p></div>
      <div className="store-order-tile-total"><span>Total</span><strong>{cash(o.total)}</strong></div>
    </header>
    <div className="store-order-tile-status">
      <StatusChip label={o.delivery_status} tone={deliveryTone(o)} />
      <StatusChip label={o.payment?.label} tone={paymentTone(o.payment)} />
      {o.estimated_delivery_date && o.group !== 'delivered' && o.group !== 'cancelled' && <span className="store-eta"><Clock aria-hidden="true" />Estimated delivery {day(o.estimated_delivery_date)}</span>}
    </div>
    <div className="store-order-tile-lines">{lines.slice(0, 3).map((l, i) => <LineItem key={i} line={l} href={`${href}#tracking`} />)}{lines.length > 3 && <p className="store-note">+ {lines.length - 3} more item{lines.length - 3 > 1 ? 's' : ''}</p>}</div>
    <footer className="store-order-actions">
      <Link className="sf-btn sf-btn-primary" href={`${href}#tracking`}>Track order</Link>
      <Link className="store-ghost" href={href}>View order details</Link>
      {['awaiting', 'failed'].includes(o.payment?.key) && o.payment_method === 'online' && o.group !== 'cancelled' && <Link className="store-ghost" href={`${href}#payment`}>Pay now</Link>}
      <Link className="store-ghost" href={`${href}#support`}>Contact support</Link>
    </footer>
  </article>;
}

/* --------------------------------------------------- Track / order view -- */

const SUPPORT_TOPICS = ['Delivery status', 'Payment', 'Change or cancel', 'Return or exchange', 'Damaged or wrong item', 'Other'];

function SupportBox({ order, support }) {
  const [topic, setTopic] = useState(SUPPORT_TOPICS[0]);
  const [text, setText] = useState('');
  // Only the order reference, topic and the customer's own words. Never tokens, phone or payment details.
  const message = `Hello, I need help with my order ${order.order_number}.\nTopic: ${topic}${text.trim() ? `\n${text.trim()}` : ''}`;
  const wa = support?.whatsapp ? `https://wa.me/${support.whatsapp}?text=${encodeURIComponent(message)}` : null;
  return <section className="store-track-panel" id="support" aria-labelledby="support-heading">
    <h2 id="support-heading">Need help with this order?</h2>
    <label>Topic<select value={topic} onChange={(e) => setTopic(e.target.value)}>{SUPPORT_TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
    <label>Describe the problem (optional)<textarea maxLength="400" value={text} onChange={(e) => setText(e.target.value)} placeholder="For example: the rider has not called yet" /></label>
    <p className="store-note">We include your order number {order.order_number} and the topic. Do not share passwords or payment PINs.</p>
    <div className="store-order-actions">
      {wa && <a className="sf-btn sf-btn-primary" href={wa} target="_blank" rel="noopener"><MessageCircle aria-hidden="true" />Message on WhatsApp</a>}
      {support?.phone && <a className="store-ghost" href={`tel:${support.phone}`}>Call the store</a>}
      <Link className="store-ghost" href="/contact">Contact page</Link>
    </div>
  </section>;
}

function Timeline({ tracking }) {
  return <ol className="store-track-timeline" aria-label="Delivery progress">
    {tracking.milestones.map((m) => <li key={m.key} data-state={m.state}>
      <span className="store-track-dot" aria-hidden="true">{m.state === 'done' ? <Check /> : null}</span>
      <div><strong>{m.label}</strong><span className="sr-only">{m.state === 'done' ? ' (completed)' : m.state === 'current' ? ' (current step)' : ' (upcoming)'}</span>
        {m.at ? <small>{when(m.at)}</small> : m.state === 'current' ? <small>Current step</small> : null}</div>
    </li>)}
    {tracking.exception && <li data-state="exception" data-kind={tracking.exception.kind}>
      <span className="store-track-dot" aria-hidden="true">{tracking.exception.kind === 'cancelled' ? <XCircle /> : <AlertTriangle />}</span>
      <div><strong>{tracking.exception.label}</strong>{tracking.exception.at && <small>{when(tracking.exception.at)}</small>}{tracking.exception.note && <p>{tracking.exception.note}</p>}</div>
    </li>}
  </ol>;
}

export function OrderView({ data, id, track, busy, reason, setReason, onAct, onReprice, reprice, onAcceptReprice, onUpdated, onRefresh, refreshedAt, stale, support }) {
  const t = data.tracking;
  const d = t?.delivery || {};
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(data.tracking_id || data.order_number).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {});
  const showPayCallout = !data.payment && !!data.payment_intent?.instructions;
  return <div className="store-track">
    <header className="store-track-hero">
      <div>
        <p className="store-eyebrow">Order</p>
        <h1 className="store-order-number" aria-label="Order number">{data.order_number}</h1>
        <p className="store-order-meta">Placed {day(data.created_at)} · {data.fulfillment_type === 'PICKUP' ? 'Collect in store' : 'Delivery'} · {cash(data.total)}</p>
        <p className="store-track-id">Tracking ID <code>{data.tracking_id || data.order_number}</code> <button type="button" className="store-icon-link" onClick={copy} aria-label="Copy tracking ID"><Copy aria-hidden="true" />{copied ? 'Copied' : 'Copy'}</button></p>
      </div>
      <div className="store-order-pills">
        <StatusChip label={t?.delivery_status || data.status} tone={deliveryTone(data)} />
        <StatusChip label={t?.payment?.label || data.payment_status} tone={paymentTone(t?.payment)} />
      </div>
    </header>

    {t?.exception?.kind === 'delayed' && <p className="store-track-banner" data-tone="warning" role="status"><AlertTriangle aria-hidden="true" />Your delivery is delayed{t.exception.note ? `: ${t.exception.note}` : '.'}</p>}
    {t?.exception?.kind === 'cancelled' && <p className="store-track-banner" data-tone="danger" role="status"><XCircle aria-hidden="true" />This order was cancelled{t.exception.at ? ` on ${day(t.exception.at)}` : ''}.</p>}

    <div className="store-track-grid">
      <section className="store-track-panel" id="tracking" aria-labelledby="progress-heading">
        <div className="store-track-panel-head"><h2 id="progress-heading">Delivery progress</h2>
          {onRefresh && <button type="button" className="store-icon-link" onClick={onRefresh} disabled={busy}><RefreshCw aria-hidden="true" />Refresh</button>}</div>
        {t ? <Timeline tracking={t} /> : <p className="store-note">Progress is not available for this order.</p>}
        <p className="store-note store-track-updated">
          {stale ? <><AlertTriangle aria-hidden="true" />Could not refresh. Showing the status as of {when(refreshedAt)}.</> : <>Last updated {when(t?.last_updated)}</>}
        </p>
        {t?.updates?.length > 0 && <div className="store-track-updates"><h3>Updates from the store</h3>{t.updates.map((u, i) => <p key={i}><span>{u.text}</span><small>{when(u.at)}</small></p>)}</div>}
      </section>

      <aside className="store-track-side">
        <section className="store-track-panel" aria-labelledby="delivery-heading">
          <h2 id="delivery-heading">{data.fulfillment_type === 'PICKUP' ? 'Collection' : 'Delivery details'}</h2>
          <dl className="store-track-facts">
            {d.estimated_delivery_date && t?.group !== 'delivered' && t?.group !== 'cancelled' && <div><dt>Estimated delivery</dt><dd>{day(d.estimated_delivery_date)}</dd></div>}
            {d.partner && <div><dt>Delivery partner</dt><dd>{d.partner}</dd></div>}
            {d.tracking_number && <div><dt>Courier tracking</dt><dd>{d.tracking_number}</dd></div>}
            {d.remarks && <div><dt>Remarks</dt><dd>{d.remarks}</dd></div>}
            {data.supplying_branches?.length > 0 && <div><dt>{data.fulfillment_type === 'PICKUP' ? 'Supplied by' : 'Sent from'}</dt><dd>{data.supplying_branches.join(', ')}</dd></div>}
            {data.pickup_branch && <div><dt>Collect from</dt><dd><strong>{data.pickup_branch.name}</strong>{data.pickup_branch.address ? <><br />{data.pickup_branch.address}</> : null}{data.pickup_branch.hours ? <><br />Hours: {data.pickup_branch.hours}</> : null}{data.pickup_branch.instructions ? <><br />{data.pickup_branch.instructions}</> : null}</dd></div>}
            {data.pickup_code && <div><dt>Pickup code</dt><dd><strong className="store-pickup-code">{data.pickup_code}</strong><br /><small>Show this code at the counter. Keep it private.</small></dd></div>}
            {data.fulfillment_type === 'PICKUP' && !data.pickup_branch
              ? <div><dt>Pickup</dt><dd>{data.pickup_instructions || 'Collect from our store when your order is ready.'}</dd></div>
              : data.shipping_address && <div><dt>Deliver to</dt><dd>{data.shipping_address}</dd></div>}
          </dl>
          {d.tracking_url && <a className="store-ghost" href={d.tracking_url} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" />Track with courier</a>}
          {!d.partner && !d.tracking_number && data.fulfillment_type === 'DELIVERY' && t?.group !== 'delivered' && t?.group !== 'cancelled' && <p className="store-note">Courier details appear here once the store ships your order.</p>}
        </section>
        <section className="store-track-panel" id="payment" aria-labelledby="payment-heading">
          <h2 id="payment-heading">Payment</h2>
          <p><StatusChip label={t?.payment?.label || data.payment_status} tone={paymentTone(t?.payment)} /></p>
          <QrPaymentPanel payment={data.payment} order={data} track={track} onUpdated={onUpdated} />
          {showPayCallout && <p className="store-note">{data.payment_intent.instructions}</p>}
          {data.delivery_is_range && <p className="store-note">Delivery is typically {data.delivery_estimate} depending on your area. The store confirms the exact amount.</p>}
        </section>
      </aside>
    </div>

    <section className="store-track-panel" aria-labelledby="items-heading">
      <h2 id="items-heading">Items ({data.lines.length})</h2>
      <div className="store-track-lines">{data.lines.map((l, i) => <div key={i} className="store-track-line-row"><LineItem line={l} href={l.slug ? `/products/${encodeURIComponent(l.slug)}` : null} /><span className="store-order-line-price">{cash(Number(l.unit_price) * Number(l.quantity))}</span></div>)}</div>
      <dl className="store-totals">
        <div><dt>Items</dt><dd>{cash(data.subtotal)}</dd></div>
        {Number(data.discount_amount) > 0 && <div><dt>Discount</dt><dd>−{cash(data.discount_amount)}</dd></div>}
        {Number(data.tax_amount) > 0 && <div><dt>Tax</dt><dd>{cash(data.tax_amount)}</dd></div>}
        {data.fulfillment_type === 'DELIVERY' && <div><dt>Delivery</dt><dd>{Number(data.delivery_charge) > 0 ? cash(data.delivery_charge) : data.delivery_estimate || cash(0)}</dd></div>}
        <div className="store-total"><dt>Total</dt><dd>{cash(data.total)}</dd></div>
      </dl>
      <p className="store-note">A sale receipt is issued when the store completes your order.</p>
    </section>

    {data.can_cancel && id && <div className="store-order-actions">
      <button type="button" className="store-ghost" disabled={busy} onClick={() => onAct('cancel')}>Cancel order</button>
      <button type="button" className="store-ghost" disabled={busy} onClick={onReprice}>Review current price</button>
      {reprice && <div className="store-order-reprice" role="status"><p>Price updated from {cash(reprice.previous_total)} to {cash(reprice.total)}.</p><button type="button" className="store-primary" disabled={busy} onClick={onAcceptReprice}>Accept updated order price</button></div>}
    </div>}

    {data.return_help && <section className="store-order-returns"><h2>Returns and refunds</h2><p>{data.return_help}</p>
      {id && <><label>Reason<textarea value={reason} maxLength="500" onChange={(e) => setReason(e.target.value)} /></label><button type="button" className="store-primary" disabled={busy || reason.trim().length < 5} onClick={() => onAct('return-request')}>Request a return</button></>}
      {(data.returns || []).map((r, i) => <p key={i}>{r.return_number} · {String(r.status).toLowerCase()} · {cash(r.refund_total)}</p>)}</section>}

    <SupportBox order={data} support={support} />
    <div className="store-order-actions no-print"><button type="button" className="store-ghost" onClick={() => window.print()}><Printer aria-hidden="true" />Print order details</button></div>
  </div>;
}

/** /store/orders (track form + this browser's orders) and /store/orders/[id]. */
export function Orders({ id, support, profilesEnabled = false }) {
  const [reprice, setReprice] = useState(null), [data, setData] = useState(null), [list, setList] = useState(null), [error, setError] = useState(''), [reason, setReason] = useState(''), [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const [track, setTrack] = useState({ order_number: '', phone: '' });
  const [refreshedAt, setRefreshedAt] = useState(null), [stale, setStale] = useState(false);
  const fresh = (d) => { setData(d); setRefreshedAt(new Date().toISOString()); setStale(false); };
  const load = useCallback(() => (id ? storeFetch('order?id=' + id) : storeFetch('track', track)).then(fresh), [id, track]);
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    if (!id && params.get('order')) Promise.resolve().then(() => setTrack((t) => ({ ...t, order_number: params.get('order') || '' })));
    if (id) storeFetch('order?id=' + id).then((d) => { if (active) { setData(d); setRefreshedAt(new Date().toISOString()); } }).catch((e) => active && setError(e.message));
    else if (params.get('track') !== '1') storeFetch('orders').then((d) => active && setList(d)).catch(() => {});
    return () => { active = false; };
  }, [id]);
  useEffect(() => {
    if (!data || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [data]);
  const refresh = () => { setBusy(true); load().catch(() => setStale(true)).finally(() => setBusy(false)); };
  const act = async (action) => { setBusy(true); try { const r = await storeFetch(action, { id, reason }); setMessage(r.message || 'Order updated.'); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const lookup = async (e) => { e.preventDefault(); setBusy(true); setError(''); try { fresh(await storeFetch('track', { order_number: track.order_number, phone: track.phone })); } catch (err) { setError(err.message); setData(null); } finally { setBusy(false); } };

  if (data) {
    return <section className="store-orders store-orders-detail">
      {id && <nav className="store-crumbs" aria-label="Breadcrumb"><Link href={profilesEnabled ? '/store/account/orders' : '/store/orders'}>{profilesEnabled ? 'My orders' : 'Orders'}</Link> / <span>{data.order_number}</span></nav>}
      {error && <p className="store-alert" role="alert">{error}</p>}
      <OrderView data={data} id={id} track={id ? null : (track.order_number && track.phone ? track : null)} busy={busy} reason={reason} setReason={setReason}
        onAct={act} reprice={reprice}
        onReprice={async () => { try { setReprice(await storeFetch('reprice', { id })); } catch (e) { setError(e.message); } }}
        onAcceptReprice={async () => { setBusy(true); try { await storeFetch('reprice', { id, accept: true, quote_token: reprice.quote_token }); setReprice(null); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); } }}
        onUpdated={fresh} onRefresh={refresh} refreshedAt={refreshedAt} stale={stale} support={support} />
      {message && <p className="store-order-message" role="status">{message}</p>}
      {!id && <div className="store-order-actions"><button type="button" className="store-ghost" onClick={() => { setData(null); setError(''); setMessage(''); setReason(''); setReprice(null); }}>Track another order</button></div>}
    </section>;
  }
  return <section className="store-orders">
    <p className="store-eyebrow">Order tracking</p><h1>{id ? 'Your order' : 'Track your order'}</h1>
    {error && <p className="store-alert" role="alert">{error}</p>}
    {id && !error && <p role="status">Loading order…</p>}
    {!id && <form className="store-track-form" onSubmit={lookup}>
      <p className="store-note">Enter your order number (your tracking ID) and the phone you used at checkout. No account needed.</p>
      <label>Order number / tracking ID<input required value={track.order_number} onChange={(e) => setTrack({ ...track, order_number: e.target.value })} placeholder="WEB-1001" autoComplete="off" /></label>
      <label>Phone<input required type="tel" value={track.phone} onChange={(e) => setTrack({ ...track, phone: e.target.value })} autoComplete="tel" /></label>
      <button className="store-primary" disabled={busy}>{busy ? 'Looking up…' : 'Track order'}</button>
    </form>}
    {!id && list?.signed_in && <p className="store-note">You are signed in. <Link href="/store/account/orders">See all your orders in My orders</Link>.</p>}
    {!id && list?.orders?.length > 0 && <><h2 className="store-subhead">Orders from this browser</h2><div className="store-order-cards">{list.orders.map((o) => <OrderCard key={o.id} order={o} />)}</div></>}
  </section>;
}
