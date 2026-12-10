'use client';
/* eslint-disable @next/next/no-img-element */
import { useCallback,useEffect,useRef,useState } from 'react';
import Link from 'next/link';
import { formatNepalDate } from '@/lib/time-utils.js';
import { addToBag, readBag, writeBag } from '@/lib/store-bag.js';
import Catalog from './catalog.jsx';
import Product from './product.jsx';
import { storeFetch } from './store-api.js';
import { clearCheckoutDraft, mergeAccountBag, readCheckoutDraft, saveAccountBag, writeCheckoutDraft } from '@/lib/store-account-cart.js';
import { safeReturnPath, signInHref } from '@/lib/store-return-path.js';
import { Orders, MyOrders } from './order-tracking.jsx';
export { Catalog, Product, storeFetch, Orders, MyOrders };
const cash=n=>`Rs ${Number(n||0).toLocaleString('en-NP',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const newCheckoutKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');

export function Cart(){
  const [lines,setLines]=useState(null),[quote,setQuote]=useState(null),[customer,setCustomer]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[quoting,setQuoting]=useState(true),[key,setKey]=useState(''),[form,setForm]=useState({customer_name:'',customer_phone:'',customer_email:'',shipping_address:'',delivery_notes:'',fulfillment_type:'PICKUP',pickup_branch_id:'',payment_method:'cash',coupon_code:''});
  // Sync state: the bag is not shown (never as empty) until the signed-in bag has been merged.
  const [profiles,setProfiles]=useState(false),[sync,setSync]=useState({state:'idle',message:''}),synced=useRef(false);
  // A refused sync means the sign-in lapsed or the store switched customer profiles off. Profiles off: carry on as a guest, bag kept.
  const syncFailed=useCallback(async e=>{
    if(e.status===401||e.status===404){
      let session=null;try{session=await storeFetch('session');}catch{}
      if(session&&!session.profiles_enabled){synced.current=false;setProfiles(false);setCustomer(null);setSync({state:'idle',message:''});return;}
      if(e.status===401){synced.current=false;setCustomer(null);setSync({state:'expired',message:''});return;}
    }
    setSync({state:'error',message:e.message});
  },[]);
  const loadBag=useCallback(async()=>{
    let session=null;
    try{session=await storeFetch('session');setCustomer(session.customer);setProfiles(!!session.profiles_enabled);}catch(e){setError(e.message);}
    const draft=readCheckoutDraft();setForm(f=>({...f,...draft,customer_name:f.customer_name||session?.customer?.name||''}));
    if(session?.customer){
      setSync({state:'syncing',message:''});
      try{const cart=await mergeAccountBag();setLines(cart.lines);setSync({state:'idle',message:''});synced.current=true;}
      catch(e){setLines(readBag());await syncFailed(e);}
    }else setLines(readBag());
    setKey(newCheckoutKey());
  },[syncFailed]);
  useEffect(()=>{const t=setTimeout(loadBag,0);return()=>clearTimeout(t);},[loadBag]);
  // Remember coupon and delivery choices on this device (prices are always re-quoted).
  useEffect(()=>{if(lines)writeCheckoutDraft(form);},[lines,form]);
  // Signed in: save bag changes to the account (debounced). A failure keeps the bag on this device.
  useEffect(()=>{
    if(!customer||!lines||!synced.current)return;
    const timer=setTimeout(()=>{saveAccountBag().then(()=>setSync(s=>s.state==='error'?{state:'idle',message:''}:s)).catch(syncFailed);},800);
    return()=>clearTimeout(timer);
  },[customer,lines,form.coupon_code,syncFailed]);
  const retrySync=()=>{setSync({state:'syncing',message:''});mergeAccountBag().then(cart=>{setLines(cart.lines);synced.current=true;setSync({state:'idle',message:''});}).catch(syncFailed);};
  useEffect(()=>{if(!lines?.length)return;let active=true;const timer=setTimeout(()=>{setQuoting(true);storeFetch('quote',{lines,fulfillment_type:form.fulfillment_type,coupon_code:form.coupon_code,pickup_branch_id:form.pickup_branch_id||null}).then(d=>{if(active){setQuote(d);setError('');setQuoting(false);}}).catch(e=>{if(active){setError(e.message);setQuoting(false);setQuote(null);}});},200);return()=>{active=false;clearTimeout(timer);};},[lines,form.fulfillment_type,form.coupon_code,form.pickup_branch_id]);
  const same=(a,b)=>a.variant_id===b.variant_id&&(a.branch_id??null)===(b.branch_id??null);
  const update=(line,q)=>{setQuoting(true);const next=lines.map(l=>same(l,line)?{...l,quantity:q}:l).filter(l=>l.quantity>0);writeBag(next);setLines(next);setKey(newCheckoutKey());};
  // Moving a line to another branch merges it with that branch's line for the same item. The quote re-checks stock and clubbing.
  const moveBranch=(line,branchId)=>{setQuoting(true);const rest=lines.filter(l=>!same(l,line));const target=rest.find(l=>l.variant_id===line.variant_id&&(l.branch_id??null)===branchId);const next=target?rest.map(l=>l===target?{...l,quantity:Math.min(99,l.quantity+line.quantity)}:l):[...rest,{variant_id:line.variant_id,quantity:line.quantity,branch_id:branchId}];writeBag(next);setLines(next);setKey(newCheckoutKey());};
  const field=(name,value)=>{if(['fulfillment_type','coupon_code','pickup_branch_id'].includes(name))setQuoting(true);setForm(f=>({...f,[name]:value}));setKey(newCheckoutKey());};
  const place=async e=>{e.preventDefault();setBusy(true);setError('');try{const fresh=await storeFetch('quote',{...form,lines});if(fresh.quote_token!==quote.quote_token){setQuote(fresh);setError(`Price updated from ${cash(quote.total)} to ${cash(fresh.total)}. Review your items and select Place order to continue.`);setBusy(false);return;}const signature=JSON.stringify({...form,lines});let saved;try{saved=JSON.parse(localStorage.getItem('shop99_checkout_attempt')||'null');}catch{}const requestKey=saved?.signature===signature?saved.key:key;localStorage.setItem('shop99_checkout_attempt',JSON.stringify({signature,key:requestKey}));const order=await storeFetch('orders',{...form,lines,quote_token:quote.quote_token,idempotency_key:requestKey});writeBag([]);clearCheckoutDraft();localStorage.removeItem('shop99_checkout_attempt');window.location.assign('/store/orders/'+order.id);}catch(e){setError(e.message);if(e.status===409){try{setQuote(await storeFetch('quote',{...form,lines}));}catch{setQuote(null);}}setBusy(false);}};
  if(lines===null)return <section className="store-checkout" aria-busy="true"><p className="store-eyebrow">Your bag</p><h1>Bag & checkout</h1><p role="status">{sync.state==='syncing'?'Bringing in your saved bag…':'Loading your bag…'}</p></section>;
  if(lines&&!lines.length)return <section className="store-empty"><h1>Your bag is empty</h1><p>Add your favourite pieces and they will wait here for checkout.</p><Link className="sf-btn sf-btn-primary" href="/store">Explore the collection</Link></section>;
  const deliveryLabel=quote?.delivery_estimate||cash(quote?.delivery_charge);
  return <section className="store-checkout"><p className="store-eyebrow">Your bag</p><h1>Bag & checkout</h1>{error&&<p role="alert" className="store-alert">{error}</p>}{sync.state==='error'&&<p role="alert" className="store-alert">Could not save your bag to your account ({sync.message}). It is kept on this device. <button type="button" className="sf-btn sf-btn-small sf-btn-outline" onClick={retrySync}>Try again</button></p>}{sync.state==='expired'&&<p role="status" className="store-account-message">Your sign-in has expired. Your bag is kept on this device. <Link href={signInHref('/store/cart')}>Sign in again</Link> or continue as a guest.</p>}<div className="store-checkout-columns"><div>{quote?.fulfillment&&quote.fulfillment.branches.length>0&&<p className="store-fulfilment-note">{quote.fulfillment.mode==='single'?`Fulfilled from ${quote.fulfillment.branches[0].name} in one ${form.fulfillment_type==='DELIVERY'?'delivery':'collection'}.`:quote.fulfillment.clubbing===false?`Your bag has items from ${quote.fulfillment.branches.map(b=>b.name).join(', ')}. Ordering from several branches together is temporarily unavailable: keep items from one branch, or place separate orders.`:`Items from ${quote.fulfillment.branches.map(b=>b.name).join(', ')}, collected together at the pickup branch you choose.`}</p>}{quote?.lines.map(l=><article className="store-cart-line" key={`${l.variant_id}:${l.branch_id??''}`}><div className="store-cart-photo">{l.image?<img src={l.image} alt={l.title} loading="lazy" />:<span aria-hidden="true">{l.title?.slice(0,1)}</span>}</div><div className="store-cart-info"><h2>{l.title}</h2><p>{l.variant_name}</p><LineBranch line={l} lines={lines} onMove={b=>moveBranch(l,b)}/><small>{l.price.reason}</small><p>{cash(l.price.unit_price)} each</p>{l.discount>0&&<p>Discount: {cash(l.discount)}</p>}{l.line_total!=null&&<p>Line total: {cash(l.line_total)}</p>}</div><label>Quantity<input aria-label={`Quantity for ${l.title}`} type="number" min="0" max="99" value={lines.find(r=>same(r,l))?.quantity||0} onChange={e=>update(l,Math.min(99,Math.max(0,Math.trunc(Number(e.target.value)||0))))}/></label><button onClick={()=>update(l,0)}>Remove</button></article>)}{!quote&&<p>Checking your selection…</p>}<p className="store-note">Prices and availability are checked again when you place your order. Your bag does not hold stock.</p></div><form className="store-checkout-form" onSubmit={place}><h2>Checkout</h2><p>{customer?`Signed in as ${customer.name}`:'Guest checkout · no account needed'}</p>{!customer&&profiles&&<div className="store-fulfilment-note"><p>Have a profile? Sign in to save your bag and see this order in My orders. Your bag stays as it is.</p><p className="store-account-actions"><Link className="sf-btn sf-btn-small sf-btn-primary" href={signInHref('/store/cart')}>Sign in</Link> <Link className="sf-btn sf-btn-small sf-btn-outline" href={signInHref('/store/cart','register')}>Create a profile</Link></p></div>}<label>Full name<input required maxLength="100" autoComplete="name" value={form.customer_name} onChange={e=>field('customer_name',e.target.value)}/></label><label>Phone<input required type="tel" autoComplete="tel" maxLength="24" value={form.customer_phone} onChange={e=>field('customer_phone',e.target.value)}/></label><label>Email (optional)<input type="email" autoComplete="email" maxLength="160" value={form.customer_email} onChange={e=>field('customer_email',e.target.value)} placeholder="For a copy of your order number"/></label><label>Receive your order<select value={form.fulfillment_type} onChange={e=>field('fulfillment_type',e.target.value)}><option value="PICKUP">Pickup from Store</option>{quote?.delivery_enabled&&<option value="DELIVERY">Home Delivery</option>}</select></label>{form.fulfillment_type==='PICKUP'&&<PickupChoice quote={quote} value={form.pickup_branch_id} onChange={v=>field('pickup_branch_id',v)}/>}{form.fulfillment_type==='DELIVERY'?<><label>Delivery address and area<textarea required minLength="10" maxLength="500" value={form.shipping_address} onChange={e=>field('shipping_address',e.target.value)}/></label><label>Delivery notes<textarea maxLength="500" value={form.delivery_notes} onChange={e=>field('delivery_notes',e.target.value)}/></label>{quote?.delivery_is_range&&<p className="store-note">Delivery is typically {quote.delivery_estimate} depending on your area. The store confirms the exact fee after you order.</p>}</>:<>{!quote?.pickup?.options?.length&&<p className="store-note">{quote?.pickup_instructions}</p>}</>}<label>Coupon<input maxLength="80" value={form.coupon_code} onChange={e=>field('coupon_code',e.target.value)}/></label><label>Payment<select value={form.payment_method} onChange={e=>field('payment_method',e.target.value)}>{(quote?.payment_methods||['cash']).map(m=><option key={m} value={m}>{m==='cash'?'Cash on collection / delivery':quote?.qr_payment?.available?'Pay by QR (mobile banking / wallet)':'Manual bank / QR payment'}</option>)}</select></label>{form.payment_method==='online'&&(quote?.qr_payment?.available?<div className="store-qr-preview" data-testid="qr-preview"><p><strong>{quote.qr_payment.display_name||'Pay by QR'}</strong> · {quote.qr_payment.merchant_name}</p><p>Amount to pay: <strong>{quote?.delivery_is_range&&form.fulfillment_type==='DELIVERY'?`${cash(quote?.total)} + delivery`:cash(quote?.total)}</strong></p><p className="store-note">Your QR{quote.qr_payment.amount_in_qr?', with this exact amount already filled in,':''} appears as soon as you place the order and your items are reserved{quote?.delivery_is_range&&form.fulfillment_type==='DELIVERY'?' and the store confirms the delivery fee':''}. {quote.qr_payment.verification==='automatic'?`${quote.qr_payment.provider_name} confirms the payment automatically.`:'The store verifies every payment before releasing your order.'}</p></div>:<p>{quote?.payment_instructions} Payment is pending until the store verifies it.</p>)}<dl className="store-totals"><div><dt>Items</dt><dd>{cash(quote?.subtotal)}</dd></div><div><dt>Discount</dt><dd>−{cash(quote?.discount)}</dd></div><div><dt>Tax</dt><dd>{cash(quote?.tax)}</dd></div><div><dt>Delivery</dt><dd>{form.fulfillment_type==='DELIVERY'?deliveryLabel:cash(0)}{quote?.delivery_is_range&&form.fulfillment_type==='DELIVERY'?<small className="store-totals-hint"> estimate</small>:null}</dd></div><div className="store-total"><dt>{quote?.delivery_is_range&&form.fulfillment_type==='DELIVERY'?'Items total':'Total'}</dt><dd>{cash(quote?.total)}</dd></div></dl>{quote?.conflicts.map((c,i)=><p role="alert" key={i}>{c}</p>)}<button className="store-primary" disabled={busy||quoting||!quote||!!quote.conflicts.length||(form.fulfillment_type==='PICKUP'&&quote?.pickup?.options?.length>0&&!form.pickup_branch_id)}>{busy?'Placing order…':form.payment_method==='online'&&quote?.qr_payment?.available?'Place order & show QR':'Place order'}</button><p className="store-note">Save your order number from the next page. You can also look it up later with this phone on Track order.</p></form></div></section>;
}
/** Pickup from Store: the customer picks the branch that collects the whole order (never chosen for them). */
function PickupChoice({quote,value,onChange}){
  const options=quote?.pickup?.options||[];
  if(!quote)return null;
  if(!options.length)return <p className="store-note">Store pickup is not available for these items. Choose home delivery or change branches in your bag.</p>;
  const chosen=options.find(o=>String(o.id)===String(value));
  return <div className="branch-picker"><label><span>Pickup branch</span><select required value={value||''} onChange={e=>onChange(e.target.value)}><option value="">Choose where to collect</option>{options.map(o=><option key={o.id} value={o.id}>{o.name}{o.needs_transfer?' · items sent there for you':''}</option>)}</select></label>
    {value&&!chosen&&<p role="alert" className="branch-picker-note">The pickup branch you chose can no longer collect this order. Please choose another.</p>}
    {chosen&&<p className="store-fulfilment-note"><strong>{chosen.name}</strong>{chosen.address&&<><br/>{chosen.address}</>}{chosen.hours&&<><br/>Hours: {chosen.hours}</>}{chosen.instructions&&<><br/>{chosen.instructions}</>}{chosen.estimate&&<><br/>{chosen.estimate}</>}<br/>No collection charge. Pay online now or at the counter when you collect.</p>}
  </div>;
}
/** The line's supplying branch, and a switch to another branch that has it and combines with the rest of the bag. */
function LineBranch({line,lines,onMove}){
  const [options,setOptions]=useState(null),[open,setOpen]=useState(false),[error,setError]=useState('');
  const others=lines.filter(l=>!(l.variant_id===line.variant_id&&(l.branch_id??null)===(line.branch_id??null)));
  const load=()=>{setOpen(true);setError('');storeFetch('branches',{variant_id:line.variant_id,quantity:line.quantity,lines:others}).then(d=>setOptions(d.branches.filter(b=>b.selectable&&b.id!==line.branch?.id))).catch(e=>setError(e.message));};
  return <p className="store-cart-branch">From: <strong>{line.branch?.name||'—'}</strong>{' '}
    {!open?<button type="button" onClick={load}>Change branch</button>:options==null?(error||'Checking…'):options.length?<select aria-label={`Branch for ${line.title}`} defaultValue="" onChange={e=>e.target.value&&onMove(Number(e.target.value))}><option value="">Choose a branch</option>{options.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>:'No other branch can supply this with your bag.'}
  </p>;
}
const prettyStatus=(value)=>String(value||'').replaceAll('_',' ').toLowerCase().replace(/\b\w/g,(c)=>c.toUpperCase());

function PurchaseHistory() {
  const [history, setHistory] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    storeFetch('history')
      .then(data => { if (active) setHistory(data); })
      .catch(error => { if (active) setError(error.message); });
    return () => { active = false; };
  }, [attempt]);

  return (
    <section className="store-purchase-history" aria-labelledby="store-purchases-heading">
      <h2 id="store-purchases-heading">Purchases</h2>
      {error ? (
        <>
          <p className="store-alert" role="alert">{error}</p>
          <button type="button" onClick={() => { setError(''); setAttempt(attempt + 1); }}>Try again</button>
        </>
      ) : !history ? (
        <p role="status">Loading purchases…</p>
      ) : (
        <>
          {history.reviewPrompts?.length > 0 && (
            <section className="store-account-message" aria-labelledby="recent-review-heading">
              <h3 id="recent-review-heading">Review your recent purchases</h3>
              <ul className="store-profile-links">
                {history.reviewPrompts.map(product => (
                  <li key={product.id}><Link href={`/products/${encodeURIComponent(product.slug)}#customer-reviews`}>Review {product.name}</Link></li>
                ))}
              </ul>
            </section>
          )}
          {!history.sales.length && <p>No purchases are linked to your profile yet.</p>}
          {history.sales.length === 50 && <p className="store-note">Showing your 50 most recent sales.</p>}
          {history.sales.map(sale => (
            <article className="store-purchase" key={sale.id}>
              <header className="store-purchase-header">
                <div>
                  <h3>{sale.sale_number || 'Purchase'}</h3>
                  <p>{formatNepalDate(sale.completed_at || sale.created_at)} · {sale.channel === 'online' ? 'Online' : 'In store'}</p>
                </div>
                <div>
                  {sale.is_voided ? <strong>Voided</strong> : (
                    <>
                      <strong>Amount paid {cash(sale.amount_paid)}</strong>
                      {Number(sale.amount_due) > 0 && <p>Balance due {cash(sale.amount_due)}</p>}
                    </>
                  )}
                </div>
              </header>
              {sale.lines.length > 0 && (
                <ul className="store-purchase-items" aria-label="Purchased items">
                  {sale.lines.map(item => (
                    <li key={item.id}>
                      <h4>{item.product_name_snapshot}</h4>
                      {item.variant_name_snapshot && <p>{item.variant_name_snapshot}</p>}
                      <p>Quantity {Number(item.quantity)}</p>
                      <p>Item subtotal <strong>{cash(item.net_amount)}</strong></p>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
          <details className="store-balance-history">
            <summary>View loyalty and store credit history</summary>
            <h3>Loyalty</h3>
            {history.loyalty.length ? history.loyalty.map((entry, index) => (
              <p key={index}>{prettyStatus(entry.type)} · {Number(entry.points) > 0 ? '+' : ''}{entry.points} pts · balance {entry.balance_after} · {formatNepalDate(entry.created_at)}</p>
            )) : <p className="store-note">No loyalty activity yet.</p>}
            <h3>Store credit</h3>
            {history.credit.length ? history.credit.map((entry, index) => (
              <p key={index}>{prettyStatus(entry.type)} · {cash(entry.amount)} · balance {cash(entry.balance_after)} · {formatNepalDate(entry.created_at)}</p>
            )) : <p className="store-note">No store credit activity yet.</p>}
          </details>
        </>
      )}
    </section>
  );
}

export function Account({ recoveryLinks }) {
  const [customer, setCustomer] = useState(undefined);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', username: '', phone: '', password: '' });
  const [resetToken, setResetToken] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [returnTo, setReturnTo] = useState(null);

  // Signed in (now or already): bring the guest bag into the account, then go back where the shopper started.
  async function finishSignIn(next) {
    setMessage(next === '/store/cart' ? 'Signed in. Bringing your bag to checkout…' : 'Signed in. Saving your bag…');
    try { await mergeAccountBag(); } catch { /* the bag stays on this device; checkout retries the merge */ }
    if (next) { window.location.assign(next); return true; }
    setMessage('');
    return false;
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = safeReturnPath(params.get('next'));
    const wantsRegister = params.get('mode') === 'register';
    function readResetLink() {
      const token = new URLSearchParams(window.location.hash.slice(1)).get('reset') || '';
      setResetToken(token);
      setMode(previous => token ? 'reset-confirm' : previous === 'reset-confirm' ? 'login' : previous);
    }
    window.addEventListener('hashchange', readResetLink);
    storeFetch('session').then(async data => {
      setReturnTo(next);
      if (data.customer && next && !window.location.hash.includes('reset=')) { setBusy(true); await finishSignIn(next); return; }
      if (wantsRegister && !data.customer) setMode('register');
      setCustomer(data.customer);
    }).catch(error => {
      setError(error.message);
      setCustomer(null);
    }).finally(readResetLink);
    return () => window.removeEventListener('hashchange', readResetLink);
  }, []);

  async function updateSession(action, body) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (action === 'logout') {
        // Keep the bag in the account, then clear it from this (possibly shared) device. If saving fails, keep it here.
        let saved = false;
        try { await saveAccountBag(); saved = true; } catch { saved = false; }
        if (saved) { writeBag([]); clearCheckoutDraft(); }
      }
      await storeFetch(action, body);
      setForm(previous => ({ ...previous, password: '' }));
      if ((action === 'account' || action === 'register') && await finishSignIn(returnTo)) return;
      if (action === 'logout' || action === 'reset-password') {
        setCustomer(null);
        setMode('login');
        if (action === 'reset-password') {
          clearResetLink();
          setMessage('Password updated. Sign in with your new password.');
        }
      } else if (action === 'recovery-phone') {
        setMessage('Recovery phone saved.');
      } else {
        setCustomer((await storeFetch('session')).customer);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  function clearResetLink() {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setResetToken('');
  }

  function changeMode(next) {
    if (mode === 'reset-confirm') clearResetLink();
    setMode(next);
    setError('');
    setMessage('');
    setForm(previous => ({ ...previous, password: '' }));
  }

  function field(name) {
    return {
      value: form[name],
      onChange: event => setForm({ ...form, [name]: event.target.value }),
    };
  }

  const accountAction = {
    login: 'account',
    register: 'register',
    'reset-confirm': 'reset-password',
  }[mode];
  const submitLabel = {
    login: 'Sign in',
    register: 'Create profile',
    'reset-confirm': 'Reset password',
  }[mode];
  const recoveryKind = mode === 'forgot-password' ? 'password' : mode === 'forgot-username' ? 'username' : null;
  const signedInProfile = customer && mode !== 'reset-confirm';

  return (
    <section className={signedInProfile ? 'store-account store-profile' : 'store-account'}>
      <header className={signedInProfile ? 'store-profile-header' : undefined}>
        <h1>{mode === 'reset-confirm' ? 'Set a new password' : customer ? `Hello, ${customer.name}` : 'Your profile'}</h1>
        {signedInProfile && <button type="button" disabled={busy} onClick={() => updateSession('logout', {})}>Sign out</button>}
      </header>
      {error && <p role="alert" className="store-alert">{error}</p>}
      {message && <p className="store-account-message" role="status">{message}</p>}
      {returnTo === '/store/cart' && !customer && !message && <p className="store-note">Sign in or create a profile to continue to checkout. Your bag is kept exactly as it is.</p>}
      {customer === undefined ? <p role="status">Loading profile…</p> : signedInProfile ? (
        <>
          <div className="store-profile-links">
            <Link href="/store/account/orders">My orders</Link>
            <Link href="/store/orders?track=1">Track an order</Link>
            <Link href="/store/account/orders?filter=returned">Returns &amp; refunds</Link>
            <Link href="/store/account/warranty">Warranty &amp; service requests</Link>
          </div>
          <div className="store-profile-balances">
            <p>Loyalty points <strong>{customer.loyalty_points}</strong></p>
            <p>Store credit <strong>{cash(customer.store_credit)}</strong></p>
          </div>
          <p className="store-note">Ask staff to redeem loyalty points or store credit after they confirm who you are.</p>
          <PurchaseHistory />
          <details className="store-balance-history store-profile-security">
            <summary>Manage recovery phone</summary>
            <form onSubmit={event => { event.preventDefault(); updateSession('recovery-phone', { phone: form.phone, password: form.password }); }}>
              <p>The store uses this number to find your profile when you need a password reset.</p>
              <label>Recovery phone<input required type="tel" autoComplete="tel" maxLength="24" {...field('phone')} /></label>
              <label>Current password<input required type="password" autoComplete="current-password" maxLength="128" {...field('password')} /></label>
              <button type="submit" disabled={busy}>Save recovery phone</button>
            </form>
          </details>
        </>
      ) : (
        <>
          {recoveryKind ? (
            <div>
              <h2>{recoveryKind === 'password' ? 'Forgot your password?' : 'Forgot your username?'}</h2>
              <p>{recoveryKind === 'password'
                ? 'Have your username and profile phone number ready. Staff will verify your identity and give you a reset link.'
                : 'Have your name and profile phone number ready. Staff will verify your identity before sharing your username.'}</p>
              <ul className="store-account-actions">
                {recoveryLinks[recoveryKind].map(link => (
                  <li key={link.href}><a className="store-account-warranty" href={link.href}>{link.label}</a></li>
                ))}
              </ul>
            </div>
          ) : (
            <form onSubmit={event => {
              event.preventDefault();
              updateSession(accountAction, mode === 'reset-confirm'
                ? { reset_token: resetToken, password: form.password }
                : { ...form, action: 'login' });
            }}>
              {mode === 'register' && <label>Full name<input required autoComplete="name" maxLength="100" {...field('name')} /></label>}
              {mode !== 'reset-confirm' && <label>Username<input required autoComplete="username" maxLength="100" autoCapitalize="none" {...field('username')} /></label>}
              {mode === 'register' && <label>Phone number<input required type="tel" autoComplete="tel" maxLength="24" {...field('phone')} /></label>}
              <label>
                {mode === 'reset-confirm' ? 'New password' : 'Password'}
                <input required type="password" minLength="12" maxLength={mode === 'login' ? 128 : 72}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'} {...field('password')} />
              </label>
              <button className="store-primary" disabled={busy}>{busy ? 'Please wait…' : submitLabel}</button>
            </form>
          )}
          <div className="store-account-actions">
            {mode === 'login' ? (
              <>
                {recoveryLinks.password.length > 0 && <button type="button" disabled={busy} onClick={() => changeMode('forgot-password')}>Forgot password?</button>}
                {recoveryLinks.username.length > 0 && <button type="button" disabled={busy} onClick={() => changeMode('forgot-username')}>Forgot username?</button>}
                <button type="button" disabled={busy} onClick={() => changeMode('register')}>Create a profile</button>
              </>
            ) : <button type="button" disabled={busy} onClick={() => changeMode('login')}>{customer ? 'Back to profile' : 'Back to sign in'}</button>}
            <Link className="store-account-warranty" href="/store/account/warranty">Warranty &amp; service requests</Link>
          </div>
        </>
      )}
    </section>
  );
}
