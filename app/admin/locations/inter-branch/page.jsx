'use client';

/**
 * Inter-Branch Transactions workspace (Locations & franchises).
 * The server scopes and re-checks everything (/api/admin/inter-branch);
 * hiding a button here is convenience, not authorization.
 * Memo ledger only: no journals. Stock moves through Inventory › Transfers.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRightLeft, Download, Loader2, Plus, Printer, Search, X } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Notice, PageHeader, Panel, inputClass, secondaryButton, smallButton, textareaClass } from '@/components/commerce/catalog-ui';

const TABS = [['overview', 'Overview'], ['transactions', 'Transactions'], ['stock', 'Stock Requests'], ['ledger', 'Branch Ledger'], ['settlements', 'Settlements'], ['settings', 'Settings']];
const STOCK = ['STOCK_REQUEST', 'STOCK_TRANSFER', 'STOCK_RETURN'];
const MONEY = ['FUND_TRANSFER', 'EXPENSE_REIMBURSEMENT', 'CREDIT'];
const SIDES = {
  STOCK_REQUEST: ['Supplying branch', 'Requesting branch'], STOCK_TRANSFER: ['From branch', 'To branch'], STOCK_RETURN: ['Returning branch', 'Back to branch'],
  FUND_TRANSFER: ['Branch giving funds', 'Branch receiving funds'], EXPENSE_REIMBURSEMENT: ['Branch that paid', 'Branch that owes'],
  CREDIT: ['Branch giving credit', 'Branch receiving credit'], SETTLEMENT: ['Paying branch (owes)', 'Receiving branch (is owed)'],
};
const TONE = {
  PENDING: 'bg-amber-50 text-amber-900 ring-amber-200', APPROVED: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  REJECTED: 'bg-red-50 text-red-800 ring-red-200', CANCELLED: 'bg-gray-100 text-gray-600 ring-gray-200',
};
const brandButton = 'inline-flex items-center justify-center gap-2 rounded-lg bg-brand-mint px-4 py-2.5 text-sm font-semibold text-brand-on-mint hover:bg-brand-mint-hover disabled:cursor-not-allowed disabled:opacity-40';
const darkButton = 'inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-charcoal px-3 py-2 text-xs font-semibold text-brand-on-charcoal hover:bg-brand-charcoal-hover disabled:opacity-40';
const rs = (c) => (c == null ? '—' : `Rs ${(Number(c) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
const day = (v) => (v ? String(v).slice(0, 10) : '');
const newKey = () => `ibt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

function Chip({ status }) {
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${TONE[status] || TONE.CANCELLED}`}>{status.charAt(0) + status.slice(1).toLowerCase()}</span>;
}

function Table({ head, children, empty }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm">
    <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr>{head.map((h, i) => <th key={i} scope="col" className="px-4 py-2.5 font-semibold">{h}</th>)}</tr></thead>
    <tbody className="divide-y divide-gray-100">{children}</tbody></table>
    {empty && <p className="px-4 py-8 text-center text-sm text-gray-500">{empty}</p>}</div>;
}

function Summary({ data }) {
  const tiles = [['Pending approval', data.pending], ['Open stock requests', data.open_requests], ['Transfers in progress', data.in_transit]];
  return <section aria-label="Inter-branch summary" className="rounded-2xl border border-white/5 bg-brand-charcoal p-5 text-brand-on-charcoal sm:p-6">
    <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
      <div><h2 className="text-xl font-semibold tracking-tight">Between branches</h2><p className="text-sm text-white/70">Memo ledger: it posts no journals and does not change company accounts.</p></div>
    </div>
    <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(([l, v]) => <div key={l} className="rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10"><dt className="text-xs font-medium text-white/70">{l}</dt><dd className="mt-1 text-2xl font-semibold">{v}</dd></div>)}
      <div className="rounded-xl bg-white/[0.06] p-3 ring-1 ring-brand-gold/60"><dt className="text-xs font-medium text-white/70">Outstanding between branches</dt><dd className="mt-1 text-2xl font-semibold text-brand-gold">{rs(data.outstanding_cents)}</dd></div>
    </dl>
  </section>;
}

function TxnRows({ rows, hq, me, onOpen, onDecide }) {
  return rows.map((t) => <tr key={t.id} className="align-top">
    <td className="px-4 py-3"><button type="button" className="font-semibold text-gray-900 underline-offset-2 hover:underline" onClick={() => onOpen(t.id)}>{t.txn_number}</button><p className="text-xs text-gray-500">{day(t.created_at)}</p></td>
    <td className="px-4 py-3 text-gray-700">{t.kind_label}</td>
    <td className="px-4 py-3 text-gray-700">{t.from_name} <span aria-hidden>→</span><span className="sr-only">to</span> {t.to_name}</td>
    <td className="px-4 py-3 text-gray-700">{STOCK.includes(t.kind) ? (t.transfer_number ? <Link className="text-brand-teal underline" href={`/admin/retail-transfers/${t.transfer_id}`}>{t.transfer_number}</Link> : 'Items') : rs(t.amount_cents)}
      {t.transfer_status && <p className="text-xs text-gray-500">Transfer: {t.transfer_status.toLowerCase()}</p>}
      {t.outstanding_cents != null && <p className="text-xs text-gray-500">Outstanding {rs(t.outstanding_cents)}</p>}</td>
    <td className="px-4 py-3"><Chip status={t.status} /></td>
    <td className="px-4 py-3"><div className="flex flex-wrap justify-end gap-1.5">
      {t.status === 'PENDING' && hq && <><button type="button" className={darkButton} onClick={() => onDecide(t, 'approve')}>Approve</button><button type="button" className={smallButton} onClick={() => onDecide(t, 'reject')}>Reject</button></>}
      {t.status === 'PENDING' && (hq || Number(t.created_by) === Number(me)) && <button type="button" className={smallButton} onClick={() => onDecide(t, 'cancel')}>Cancel</button>}
    </div></td>
  </tr>);
}

function NewTransaction({ data, preset, onClose, onSaved }) {
  const [form, setForm] = useState({ kind: 'STOCK_REQUEST', from_location_id: '', to_location_id: '', amount: '', description: '', reference: '', journal_id: '', return_of_id: '', ...preset });
  const [lines, setLines] = useState([]);
  const [q, setQ] = useState('');
  const [found, setFound] = useState([]);
  const [returnable, setReturnable] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const key = useRef(newKey());
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const eligible = data.all_branches.filter((b) => b.eligible);
  const sides = SIDES[form.kind];
  const stock = STOCK.includes(form.kind);

  useEffect(() => {
    if (!stock || q.trim().length < 2) { setFound([]); return undefined; }
    const timer = setTimeout(() => apiJson(`/api/admin/inter-branch?view=variants&q=${encodeURIComponent(q.trim())}`).then((d) => setFound(d.variants || [])).catch(() => setFound([])), 200);
    return () => clearTimeout(timer);
  }, [q, stock]);
  useEffect(() => {
    if (form.kind !== 'STOCK_RETURN') return;
    apiJson('/api/admin/inter-branch?view=transactions&kind=STOCK_REQUEST,STOCK_TRANSFER&status=APPROVED')
      .then((d) => setReturnable((d.transactions || []).filter((t) => t.transfer_status === 'RECEIVED'))).catch(() => setReturnable([]));
  }, [form.kind]);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setSaving(true);
    try {
      await apiJson('/api/admin/inter-branch', { method: 'POST', body: JSON.stringify({ action: 'create', idempotency_key: key.current, ...form,
        journal_id: form.journal_id || null, lines: lines.map((l) => ({ variant_id: l.variant_id, quantity: Number(l.quantity) })) }) });
      onSaved('Transaction recorded.');
    } catch (err) { setError(err.error || err.message || 'Could not record it.'); } finally { setSaving(false); }
  };
  const branchSelect = (k, label) => <Field label={label}><select required className={inputClass} value={form[k]} onChange={(e) => set(k, e.target.value)}>
    <option value="">Choose a branch</option>{eligible.map((b) => <option key={b.id} value={b.id}>{b.name}{b.code ? ` (${b.code})` : ''}</option>)}</select></Field>;

  return <Dialog open onOpenChange={(v) => !v && onClose()}>
    <DialogContent onClose={onClose} className="sm:max-w-3xl" aria-label="New inter-branch transaction">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="pr-10 text-lg font-semibold text-gray-900">New inter-branch transaction</h2>
        {error && <Notice>{error}</Notice>}
        <Field label="Type"><select className={inputClass} value={form.kind} onChange={(e) => { set('kind', e.target.value); setLines([]); }}>
          {Object.entries(data.kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        {form.kind === 'STOCK_RETURN'
          ? <Field label="Return items from" hint="Approved stock requests or transfers whose items were received."><select required className={inputClass} value={form.return_of_id} onChange={(e) => set('return_of_id', e.target.value)}>
            <option value="">Choose a received transfer</option>{returnable.map((t) => <option key={t.id} value={t.id}>{t.txn_number} · {t.from_name} → {t.to_name} ({t.transfer_number})</option>)}</select></Field>
          : <div className="grid gap-4 sm:grid-cols-2">{branchSelect('from_location_id', sides[0])}{branchSelect('to_location_id', sides[1])}</div>}
        {stock ? <div className="space-y-2">
          <Field label="Items (SKU, size and colour)"><div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
            <input className={`${inputClass} pl-9`} placeholder="Search product, SKU, barcode, size or colour" value={q} onChange={(e) => setQ(e.target.value)} /></div></Field>
          {found.length > 0 && <ul className="max-h-48 overflow-y-auto rounded-lg border border-gray-200">{found.map((v) => <li key={v.variant_id}>
            <button type="button" disabled={v.tracking_mode === 'batch' || v.tracking_mode === 'serial'} className="flex w-full justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-gray-50 disabled:opacity-50"
              onClick={() => { setLines((ls) => ls.some((l) => l.variant_id === v.variant_id) ? ls : [...ls, { ...v, quantity: 1 }]); setQ(''); }}>
              <span>{v.product_name} · {v.variant_name}</span><span className="text-xs text-gray-500">{v.tracking_mode === 'batch' || v.tracking_mode === 'serial' ? 'Use Transfers' : v.sku}</span></button></li>)}</ul>}
          {lines.map((l) => <div key={l.variant_id} className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm">
            <span className="min-w-0 flex-1 truncate">{l.product_name} · {l.variant_name} <span className="text-xs text-gray-500">{l.sku}</span></span>
            <input type="number" min="1" aria-label={`Quantity of ${l.product_name} ${l.variant_name}`} className={`${inputClass} w-24`} value={l.quantity}
              onChange={(e) => setLines((ls) => ls.map((x) => x.variant_id === l.variant_id ? { ...x, quantity: e.target.value } : x))} />
            <button type="button" className={smallButton} aria-label="Remove item" onClick={() => setLines((ls) => ls.filter((x) => x.variant_id !== l.variant_id))}><X className="h-3.5 w-3.5" /></button></div>)}
          <p className="text-xs text-gray-500">On approval this creates a draft transfer in Inventory › Transfers. Stock moves only when the transfer is dispatched and received. No sale, profit or debt is recorded.</p>
        </div> : <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Amount (Rs)"><input required inputMode="decimal" className={inputClass} value={form.amount} onChange={(e) => set('amount', e.target.value)} placeholder="0.00" /></Field>
          <Field label="Linked journal no. (optional)" hint="The cash or bank journal that moved the money, if any."><input inputMode="numeric" className={inputClass} value={form.journal_id} onChange={(e) => set('journal_id', e.target.value)} /></Field>
        </div>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Description"><textarea className={textareaClass} rows={2} maxLength={500} value={form.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <Field label="Reference (optional)"><input className={inputClass} maxLength={120} value={form.reference} onChange={(e) => set('reference', e.target.value)} placeholder="Voucher, bill or bank reference" /></Field>
        </div>
        {!stock && <p className="text-xs text-gray-500">Recorded in the memo ledger only. Move the actual cash with the existing cash and bank tools.</p>}
        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button type="submit" className={brandButton} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}Record</button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}

function Detail({ id, onClose }) {
  const [t, setT] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { apiJson(`/api/admin/inter-branch?view=transaction&id=${id}`).then((d) => setT(d.transaction)).catch((e) => setError(e.error || 'Could not load it.')); }, [id]);
  return <Dialog open onOpenChange={(v) => !v && onClose()}>
    <DialogContent onClose={onClose} className="sm:max-w-2xl" aria-label="Transaction details">
      {error && <Notice>{error}</Notice>}
      {!t && !error && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Loading…</p>}
      {t && <div className="space-y-4 text-sm">
        <div className="flex items-start justify-between gap-3 pr-8"><div><h2 className="text-lg font-semibold text-gray-900">{t.txn_number} · {t.kind_label}</h2><p className="text-gray-600">{t.from_name} → {t.to_name}</p></div><Chip status={t.status} /></div>
        <dl className="grid grid-cols-2 gap-3">
          {!STOCK.includes(t.kind) && <><div><dt className="text-xs text-gray-500">Amount</dt><dd className="font-medium">{rs(t.amount_cents)}</dd></div>
            {t.outstanding_cents != null && <div><dt className="text-xs text-gray-500">Outstanding</dt><dd className="font-medium">{rs(t.outstanding_cents)}</dd></div>}</>}
          {t.transfer_number && <div><dt className="text-xs text-gray-500">Stock transfer</dt><dd><Link className="text-brand-teal underline" href={`/admin/retail-transfers/${t.transfer_id}`}>{t.transfer_number}</Link> ({String(t.transfer_status).toLowerCase()})</dd></div>}
          {t.journal_ref && <div><dt className="text-xs text-gray-500">Linked journal</dt><dd>#{t.journal_ref}</dd></div>}
          {t.reference && <div><dt className="text-xs text-gray-500">Reference</dt><dd>{t.reference}</dd></div>}
          <div><dt className="text-xs text-gray-500">Recorded by</dt><dd>{t.created_by_name || '—'} · {day(t.created_at)}</dd></div>
          {t.decided_by_name && <div><dt className="text-xs text-gray-500">Decided by</dt><dd>{t.decided_by_name} · {day(t.decided_at)}{t.decision_note ? ` · ${t.decision_note}` : ''}</dd></div>}
        </dl>
        {t.description && <p className="text-gray-700">{t.description}</p>}
        {t.lines.length > 0 && <Table head={['Item', 'SKU', 'Quantity']}>{t.lines.map((l) => <tr key={l.variant_id}><td className="px-4 py-2">{l.product_name} · {l.variant_name}</td><td className="px-4 py-2 text-gray-500">{l.sku}</td><td className="px-4 py-2">{l.quantity}</td></tr>)}</Table>}
        {t.allocations.length > 0 && <Table head={['Settlement', 'Against', 'Amount']}>{t.allocations.map((a) => <tr key={`${a.settlement_id}-${a.obligation_id}`}><td className="px-4 py-2">{a.settlement_number}</td><td className="px-4 py-2">{a.obligation_number}</td><td className="px-4 py-2">{rs(a.amount_cents)}</td></tr>)}</Table>}
        <div><h3 className="mb-1 font-semibold text-gray-900">History</h3><ol className="space-y-1 text-xs text-gray-600">{t.history.map((h, i) => <li key={i}>{day(h.created_at)} · {h.action.replace('interbranch_', '').replace(/_/g, ' ')} · {h.actor || 'System'}</li>)}</ol></div>
      </div>}
    </DialogContent>
  </Dialog>;
}

function Ledger({ branches }) {
  const [f, setF] = useState({ branch: branches[0]?.id || '', counterparty: '', from: '', to: '' });
  const [st, setSt] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    if (!f.branch) return;
    const p = new URLSearchParams({ view: 'statement', branch: f.branch, ...(f.counterparty ? { counterparty: f.counterparty } : {}), ...(f.from ? { from: f.from } : {}), ...(f.to ? { to: f.to } : {}) });
    apiJson(`/api/admin/inter-branch?${p}`).then((d) => { setSt(d); setError(''); }).catch((e) => setError(e.error || 'Could not load the statement.'));
  }, [f]);
  useEffect(() => { load(); }, [load]);
  const csv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['Date', 'Number', 'Type', 'Counterparty', 'Description', 'Reference', 'Owed to branch', 'Owed by branch', 'Balance'],
      ...st.lines.map((l) => [l.date, l.number, l.kind, l.counterparty, l.description, l.reference, (l.owed_to_branch_cents / 100).toFixed(2), (l.owed_by_branch_cents / 100).toFixed(2), (l.balance_cents / 100).toFixed(2)])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = `branch-statement-${st.branch.code || st.branch.id}.csv`; a.click(); URL.revokeObjectURL(url);
  };
  return <Panel>
    <div className="flex flex-wrap items-end gap-3 border-b border-gray-100 p-4 print:hidden">
      <Field label="Branch"><select className={inputClass} value={f.branch} onChange={(e) => setF((x) => ({ ...x, branch: e.target.value }))}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
      <Field label="With"><select className={inputClass} value={f.counterparty} onChange={(e) => setF((x) => ({ ...x, counterparty: e.target.value }))}><option value="">All branches</option>{branches.filter((b) => String(b.id) !== String(f.branch)).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
      <Field label="From"><input type="date" className={inputClass} value={f.from} onChange={(e) => setF((x) => ({ ...x, from: e.target.value }))} /></Field>
      <Field label="To"><input type="date" className={inputClass} value={f.to} onChange={(e) => setF((x) => ({ ...x, to: e.target.value }))} /></Field>
      <div className="ml-auto flex gap-2"><button type="button" className={smallButton} onClick={() => window.print()} disabled={!st}><Printer className="h-3.5 w-3.5" aria-hidden />Print</button>
        <button type="button" className={smallButton} onClick={csv} disabled={!st}><Download className="h-3.5 w-3.5" aria-hidden />Download CSV</button></div>
    </div>
    {error && <div className="p-4"><Notice>{error}</Notice></div>}
    {st && <div className="space-y-2 p-4">
      <div className="flex flex-wrap justify-between gap-2"><div><h2 className="text-base font-semibold text-gray-900">Branch statement · {st.branch.name}</h2><p className="text-xs text-gray-500">{st.from || 'Beginning'} to {st.to || 'today'} · {st.note}</p></div>
        <div className="text-right text-sm"><p className="text-gray-500">Opening {rs(st.opening_cents)}</p><p className="font-semibold text-gray-900">Closing {rs(st.closing_cents)} {st.closing_cents > 0 ? '(owed to this branch)' : st.closing_cents < 0 ? '(owed by this branch)' : ''}</p></div></div>
      <Table head={['Date', 'Number', 'Type', 'With', 'Owed to branch', 'Owed by branch', 'Balance']} empty={st.lines.length ? null : 'No approved entries in this period.'}>
        {st.lines.map((l) => <tr key={l.id}><td className="px-4 py-2">{l.date}</td><td className="px-4 py-2">{l.number}</td><td className="px-4 py-2">{l.kind}{l.reference ? <p className="text-xs text-gray-500">{l.reference}</p> : null}</td><td className="px-4 py-2">{l.counterparty}</td>
          <td className="px-4 py-2">{l.owed_to_branch_cents ? rs(l.owed_to_branch_cents) : ''}</td><td className="px-4 py-2">{l.owed_by_branch_cents ? rs(l.owed_by_branch_cents) : ''}</td><td className="px-4 py-2 font-medium">{rs(l.balance_cents)}</td></tr>)}
      </Table>
    </div>}
  </Panel>;
}

function Settings({ data, post }) {
  const hq = data.is_hq_admin;
  return <div className="space-y-5">
    <Panel title="Approvals"><div className="p-4 text-sm">
      <label className="inline-flex items-center gap-2 font-medium"><input type="checkbox" className="h-4 w-4" disabled={!hq} checked={data.settings.require_approval}
        onChange={(e) => post({ action: 'settings', require_approval: e.target.checked }, 'Approval setting saved.')} />Headquarters approves every transaction</label>
      <p className="mt-1 text-xs text-gray-500">When off, entries by a headquarters administrator take effect at once. Entries by branch staff always wait for approval.</p>
    </div></Panel>
    <Panel title="Participating branches" description="Only active company branches of the main company can take part. Franchise branches are excluded until an accounting policy for inter-company trade is approved.">
      <Table head={['Branch', 'Status', 'Takes part', 'Credit limit (owed by this branch)']}>
        {data.all_branches.map((b) => <BranchRow key={b.id} b={b} hq={hq} post={post} />)}
      </Table>
    </Panel>
  </div>;
}

function BranchRow({ b, hq, post }) {
  const [limit, setLimit] = useState(b.credit_limit_cents == null ? '' : (b.credit_limit_cents / 100).toFixed(2));
  return <tr className="align-top">
    <td className="px-4 py-3"><p className="font-semibold text-gray-900">{b.name}</p><p className="text-xs text-gray-500">{b.code}</p></td>
    <td className="px-4 py-3 text-xs text-gray-600">{b.eligible ? <span className="font-semibold text-emerald-700">Can take part</span> : b.reason}</td>
    <td className="px-4 py-3"><input type="checkbox" className="h-4 w-4" aria-label={`${b.name} takes part`} disabled={!hq || b.ownership !== 'company'} checked={b.participating}
      onChange={(e) => post({ action: 'branch_settings', location_id: b.id, participating: e.target.checked, credit_limit: limit }, 'Branch saved.')} /></td>
    <td className="px-4 py-3"><div className="flex gap-2"><input inputMode="decimal" className={`${inputClass} w-36`} disabled={!hq} placeholder="No limit" value={limit} onChange={(e) => setLimit(e.target.value)} aria-label={`${b.name} credit limit`} />
      {hq && <button type="button" className={smallButton} onClick={() => post({ action: 'branch_settings', location_id: b.id, participating: b.participating, credit_limit: limit }, 'Credit limit saved.')}>Save</button>}</div></td>
  </tr>;
}

export default function InterBranchPage() {
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState(null);
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState({ q: '', kind: '', status: '', branch: '' });
  const [message, setMessage] = useState({ tone: 'error', text: '' });
  const [dialog, setDialog] = useState(null);
  const [detail, setDetail] = useState(null);

  const load = useCallback(() => apiJson('/api/admin/inter-branch').then(setData).catch((e) => setMessage({ tone: 'error', text: e.error || 'Could not load inter-branch transactions.' })), []);
  useEffect(() => { load(); }, [load]);
  const listKind = tab === 'stock' ? STOCK.join(',') : tab === 'settlements' ? 'SETTLEMENT' : filter.kind;
  const loadRows = useCallback(() => {
    if (!['transactions', 'stock', 'settlements'].includes(tab)) return;
    const p = new URLSearchParams({ view: 'transactions', ...(filter.q ? { q: filter.q } : {}), ...(listKind ? { kind: listKind } : {}), ...(filter.status ? { status: filter.status } : {}), ...(filter.branch ? { branch: filter.branch } : {}) });
    apiJson(`/api/admin/inter-branch?${p}`).then((d) => setRows(d.transactions)).catch((e) => setMessage({ tone: 'error', text: e.error || 'Could not load transactions.' }));
  }, [tab, filter, listKind]);
  useEffect(() => { const t = setTimeout(() => { setRows(null); loadRows(); }, 150); return () => clearTimeout(t); }, [loadRows]);

  const refresh = async (text) => { setMessage({ tone: 'success', text }); await load(); loadRows(); };
  const post = async (body, done) => {
    try { await apiJson('/api/admin/inter-branch', { method: 'POST', body: JSON.stringify(body) }); await refresh(done); } catch (e) { setMessage({ tone: 'error', text: e.error || 'Could not save.' }); }
  };
  const decide = (t, action) => {
    let note = '';
    if (action === 'reject') { note = window.prompt(`Why reject ${t.txn_number}?`) || ''; if (note.trim().length < 3) return; }
    if (action === 'approve' && !window.confirm(STOCK.includes(t.kind) ? `Approve ${t.txn_number}? A draft transfer is created in Inventory › Transfers.` : `Approve ${t.txn_number} for ${rs(t.amount_cents)}? It is recorded in the memo ledger only.`)) return;
    if (action === 'cancel' && !window.confirm(`Cancel ${t.txn_number}?`)) return;
    post({ action, id: t.id, note }, `${t.txn_number} ${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'cancelled'}.`);
  };
  const hq = !!data?.is_hq_admin;
  const me = data?.me ?? null;
  const tableHead = ['Number', 'Type', 'Between', 'Amount / transfer', 'Status', ''];
  const list = useMemo(() => rows || [], [rows]);

  return <div className="min-h-full bg-brand-cloud">
    <PageHeader icon={ArrowRightLeft} title="Inter-Branch Transactions" description="Stock requests, transfers and returns between branches, and a memo ledger of what branches owe each other."
      actions={data && <button type="button" className={brandButton} onClick={() => setDialog({ kind: tab === 'settlements' ? 'SETTLEMENT' : tab === 'stock' ? 'STOCK_REQUEST' : 'STOCK_REQUEST' })}><Plus className="h-4 w-4" aria-hidden />New transaction</button>} />
    <div className="space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {message.text && <Notice tone={message.tone} onClose={() => setMessage({ tone: 'error', text: '' })}>{message.text}</Notice>}
      {!data && !message.text && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Loading…</p>}
      {data && <>
        <Summary data={data} />
        {!hq && <Notice tone="info">You see transactions of the branches you work at. Headquarters approves them.</Notice>}
        <nav role="tablist" aria-label="Inter-branch sections" className="flex gap-1 overflow-x-auto border-b border-gray-200 print:hidden">
          {TABS.map(([k, l]) => <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${tab === k ? 'border-brand-teal text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{l}</button>)}
        </nav>

        {tab === 'overview' && <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Outstanding between branches" description="Memo balances: who is owed by whom.">
            <Table head={['Owed to', 'Owed by', 'Outstanding', '']} empty={data.balances.length ? null : 'Nothing outstanding.'}>
              {data.balances.map((b) => <tr key={`${b.creditor_id}-${b.debtor_id}`}><td className="px-4 py-3 font-medium text-gray-900">{b.creditor}</td><td className="px-4 py-3 text-gray-700">{b.debtor}</td><td className="px-4 py-3">{rs(b.outstanding_cents)}</td>
                <td className="px-4 py-3 text-right"><button type="button" className={smallButton} onClick={() => setDialog({ kind: 'SETTLEMENT', from_location_id: String(b.debtor_id), to_location_id: String(b.creditor_id), amount: (b.outstanding_cents / 100).toFixed(2) })}>Settle</button></td></tr>)}
            </Table>
          </Panel>
          <Panel title="Recent transactions"><Table head={tableHead} empty={data.recent.length ? null : 'No inter-branch transactions yet.'}><TxnRows rows={data.recent} hq={hq} me={me} onOpen={setDetail} onDecide={decide} /></Table></Panel>
        </div>}

        {['transactions', 'stock', 'settlements'].includes(tab) && <Panel>
          <div className="flex flex-wrap gap-3 border-b border-gray-100 p-4">
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
              <input className={`${inputClass} max-w-xs pl-9`} placeholder="Search number, description, reference" aria-label="Search transactions" value={filter.q} onChange={(e) => setFilter((f) => ({ ...f, q: e.target.value }))} /></div>
            {tab === 'transactions' && <select className={`${inputClass} max-w-[14rem]`} aria-label="Type" value={filter.kind} onChange={(e) => setFilter((f) => ({ ...f, kind: e.target.value }))}><option value="">All types</option>{Object.entries(data.kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}
            <select className={`${inputClass} max-w-[10rem]`} aria-label="Status" value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}><option value="">Any status</option>{['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}</select>
            <select className={`${inputClass} max-w-[12rem]`} aria-label="Branch" value={filter.branch} onChange={(e) => setFilter((f) => ({ ...f, branch: e.target.value }))}><option value="">All branches</option>{data.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          </div>
          {rows === null ? <p className="flex items-center gap-2 p-4 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Loading…</p>
            : <Table head={tableHead} empty={list.length ? null : 'No transactions match.'}><TxnRows rows={list} hq={hq} me={me} onOpen={setDetail} onDecide={decide} /></Table>}
          {tab === 'settlements' && <p className="border-t border-gray-100 px-4 py-3 text-xs text-gray-500">A settlement is applied to the oldest open amounts between the two branches when approved. Partial settlements leave the rest outstanding. Move the money itself with the cash and bank tools.</p>}
        </Panel>}

        {tab === 'ledger' && (data.branches.length ? <Ledger branches={data.branches} /> : <Notice tone="info">No branches in your access.</Notice>)}
        {tab === 'settings' && <Settings data={data} post={post} />}
      </>}
    </div>
    {dialog && <NewTransaction data={data} preset={dialog} onClose={() => setDialog(null)} onSaved={async (t) => { setDialog(null); await refresh(t); }} />}
    {detail && <Detail id={detail} onClose={() => setDetail(null)} />}
  </div>;
}
