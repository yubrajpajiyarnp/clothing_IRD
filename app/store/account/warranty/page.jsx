'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const api = '/api/storefront/warranty';
async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Please try again.');
  return data.data;
}

export default function CustomerWarranty() {
  const [purchases, setPurchases] = useState([]);
  const [claims, setClaims] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const retry = useRef(null);
  const load = async () => {
    try {
      const [p, c] = await Promise.all([request(api + '?view=purchases'), request(api)]);
      setPurchases(p);
      setClaims(c);
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const input = { ...Object.fromEntries(new FormData(event.currentTarget)), sale_line_id: selected.sale_line_id, snapshot_id: selected.snapshot_id, serial_number: selected.serial_number || '' };
    const signature = JSON.stringify(input);
    // The same request retried keeps its key, so a double submit files one claim.
    if (retry.current?.signature !== signature) retry.current = { signature, key: crypto.randomUUID() };
    try {
      await request(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...input, idempotency_key: retry.current.key }) });
      setSelected(null);
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="sf-wrap sf-warranty">
      <Link className="sf-link" href="/store/account">Back to my profile</Link>
      <header>
        <p className="store-eyebrow">After-sales</p>
        <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.6rem)', marginTop: '.4rem' }}>Warranty &amp; service</h1>
        <p className="sf-muted" style={{ marginTop: '.6rem' }}>Choose a purchase and tell us what happened. Our team will review the request.</p>
      </header>
      {error && <p role="alert" className="store-alert">{error}</p>}
      <section>
        <h2>My purchases</h2>
        <div className="sf-warranty-list">
          {purchases.map((p, i) => (
            <button key={i} type="button" className="sf-warranty-pick" aria-pressed={selected === p} onClick={() => { setSelected(p); retry.current = null; }}>
              <strong>{p.product_name}</strong>
              <small>{p.sale_number} {p.serial_number ? '· ' + p.serial_number : ''}</small>
              <small>{p.expires_at ? 'Coverage ends ' + String(p.expires_at).slice(0, 10) : 'Contact the store to check coverage'}</small>
            </button>
          ))}
        </div>
        {!purchases.length && <p className="sf-muted">Sign in to see purchases linked to your account.</p>}
      </section>
      {selected && (
        <form onSubmit={submit}>
          <h2>Request service · {selected.product_name}</h2>
          <label>Problem type<select name="issue"><option>Does not work</option><option>Intermittent problem</option><option>Damaged component</option><option>Other</option></select></label>
          <label>What happened?<textarea required maxLength={2000} name="description" /></label>
          {selected.batches?.length > 1 && <label>Batch on the item<select name="batch_id">{selected.batches.map((b) => <option key={b.batch_id} value={b.batch_id}>{b.batch_number}</option>)}</select></label>}
          <button disabled={busy} className="sf-btn sf-btn-primary">{busy ? 'Sending…' : 'Submit request'}</button>
        </form>
      )}
      <section>
        <h2>My service requests</h2>
        <div className="sf-warranty-list">
          {claims.map((c) => (
            <article className="sf-warranty-claim" key={c.id}>
              <header><h3>{c.product_name}</h3><span className="store-pill store-pill-status">{c.status}</span></header>
              <p>{c.claim_number}</p>
              <p>{c.description}</p>
              <ol>{c.timeline.map((e, i) => <li key={i}><p>{e.message}</p><time>{String(e.created_at).slice(0, 10)}</time></li>)}</ol>
            </article>
          ))}
        </div>
        {!claims.length && <p className="sf-muted">You have no service requests yet.</p>}
      </section>
    </div>
  );
}
