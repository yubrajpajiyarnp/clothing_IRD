'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, RotateCcw, Search, Waypoints } from 'lucide-react';
import AdminLayout from '@/components/admin/admin-layout';
import { apiJson } from '@/lib/authed-fetch';
import { formatCurrency } from '@/lib/currency';
import { formatNepalTime } from '@/lib/time-utils';

/*
 * Clubbing: which branches may fulfil one online order together. Every rule is
 * enforced by the server (lib/clubbing.js); this page only edits and shows it.
 */
const TABS = [
  { key: 'groups', label: 'Clubbing groups' }, { key: 'pickup', label: 'Store pickup orders' }, { key: 'availability', label: 'Branch availability' },
  { key: 'orders', label: 'Clubbed orders' }, { key: 'settings', label: 'Fulfilment & delivery' }, { key: 'activity', label: 'Activity history' },
];
const STATUS_TONE = { ACTIVE: 'bg-emerald-50 text-emerald-700', INACTIVE: 'bg-amber-50 text-amber-700', ARCHIVED: 'bg-gray-100 text-gray-600' };
const EMPTY = { id: null, name: '', description: '', members: [], consolidation_location_id: '', shipment_mode: 'COMBINED', max_branches: '', delivery_coverage: '', pickup_mode: 'ANY', pickup_points: [], prep_hours: '' };
const PICKUP_LABEL = { ANY: 'Any branch in the group', LISTED: 'Chosen collection branches only', OFF: 'No store pickup' };
const PICKUP_STATUS = {
  AWAITING_PREPARATION: 'Awaiting preparation', AWAITING_TRANSFER: 'Awaiting transfer', IN_TRANSIT: 'In transit', PARTIALLY_RECEIVED: 'Partially received',
  READY: 'Ready for pickup', COLLECTED: 'Collected', EXCEPTION: 'Pickup exception', CANCELLED: 'Cancelled',
};
const th = 'px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-gray-500';
const td = 'px-3 py-2.5 align-top text-sm text-gray-800';
const btn = 'inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-50';

export default function ClubbingPage() {
  const [tab, setTab] = useState('groups');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => apiJson('/api/admin/clubbing')
    .then((next) => { setData(next); setError(''); })
    .catch((e) => setError(e.error || e.message || 'Could not load Clubbing.')), []);
  useEffect(() => { load(); }, [load]);

  const post = async (body, done) => {
    setError(''); setNotice('');
    try { await apiJson('/api/admin/clubbing', { method: 'POST', body: JSON.stringify(body) }); setNotice(done); await load(); return true; }
    catch (e) { setError(e.error || e.message || 'Could not save.'); return false; }
  };

  const canEdit = !!data?.can_edit;
  return <AdminLayout>
    <div className="space-y-5 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gray-100 text-gray-700"><Waypoints className="h-5 w-5" aria-hidden /></span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Clubbing</h1>
            <p className="text-sm text-gray-600">Manage branch compatibility, product availability and combined online order fulfillment.</p>
          </div>
        </div>
        {canEdit && <button type="button" onClick={() => { setTab('groups'); setEditing({ ...EMPTY }); }} className="inline-flex h-10 items-center gap-2 rounded-xl bg-gray-900 px-4 text-sm font-bold text-white hover:bg-gray-800"><Plus className="h-4 w-4" aria-hidden />New Group</button>}
      </header>

      {data && <ClubbingSwitch data={data} canEdit={canEdit} post={post} />}
      {data?.settings?.clubbing_enabled && !data.multi_branch_checkout && <p className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
        Clubbed branches combine for store pickup: items are transferred to the customer&apos;s pickup branch, which records the sale at collection. Home delivery stays one branch per order for now.
      </p>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {data && !canEdit && <p className="text-xs text-gray-500">View only. A headquarters administrator manages clubbing.</p>}

      <nav role="tablist" aria-label="Clubbing sections" className="flex gap-1 overflow-x-auto border-b border-gray-200">
        {TABS.map((t) => <button key={t.key} role="tab" type="button" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
          className={`shrink-0 border-b-2 px-3 py-2 text-sm font-semibold ${tab === t.key ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{t.label}</button>)}
      </nav>

      {!data && !error && <p className="text-sm text-gray-500">Loading…</p>}
      {data && tab === 'groups' && <Groups data={data} canEdit={canEdit} editing={editing} setEditing={setEditing} post={post} />}
      {data && tab === 'pickup' && <PickupOrders branches={data.branches} />}
      {data && tab === 'availability' && <Availability />}
      {data && tab === 'orders' && <Orders />}
      {data && tab === 'settings' && <Settings data={data} canEdit={canEdit} post={post} />}
      {data && tab === 'activity' && <Activity />}
    </div>
  </AdminLayout>;
}

function Groups({ data, canEdit, editing, setEditing, post }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const groups = data.groups.filter((g) => (!status || g.status === status)
    && (!query || `${g.name} ${g.members.map((m) => m.name).join(' ')}`.toLowerCase().includes(query.toLowerCase())));
  return <div className="space-y-4">
    {editing && <GroupEditor group={editing} branches={data.branches} onCancel={() => setEditing(null)}
      onSave={async (g) => { if (await post({ action: 'save_group', group: g }, g.id ? 'Group updated.' : 'Group created.')) setEditing(null); }} />}
    <div className="flex flex-wrap items-center gap-2">
      <label className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" aria-hidden />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search groups or branches" className="h-9 w-64 rounded-lg border border-gray-300 bg-white pl-8 pr-3 text-sm" /></label>
      <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm">
        <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="ARCHIVED">Archived</option>
      </select>
    </div>
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[860px]">
        <thead className="border-b border-gray-200 bg-gray-50"><tr>
          <th className={th}>Group</th><th className={th}>Branches</th><th className={th}>Dispatch branch</th><th className={th}>Shipment</th><th className={th}>Status</th><th className={th}>Last changed</th><th className={th}><span className="sr-only">Actions</span></th>
        </tr></thead>
        <tbody className="divide-y divide-gray-100">
          {groups.map((g) => <tr key={g.id}>
            <td className={td}><p className="font-bold text-gray-900">{g.name}</p>{g.description && <p className="text-xs text-gray-500">{g.description}</p>}</td>
            <td className={td}><p className="font-semibold">{g.members.length}{g.max_branches ? ` · up to ${g.max_branches} per order` : ''}</p><p className="text-xs text-gray-500">{g.members.map((m) => m.name).join(', ')}</p></td>
            <td className={td}>{g.consolidation_name || '—'}</td>
            <td className={td}>{g.shipment_mode === 'SEPARATE' ? 'Separate shipments' : 'Combined shipment'}<p className="text-xs text-gray-500">Pickup: {PICKUP_LABEL[g.pickup_mode] || PICKUP_LABEL.ANY}{g.pickup_points?.length ? ` · ${g.pickup_points.map((p) => p.name).join(', ')}` : ''}{g.prep_hours ? ` · ~${g.prep_hours} h` : ''}</p></td>
            <td className={td}><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_TONE[g.status]}`}>{g.status.toLowerCase()}</span></td>
            <td className={td}><p>{g.updated_at ? formatNepalTime(g.updated_at) : ''}</p><p className="text-xs text-gray-500">{g.updated_by_name || ''} · rev {g.revision}</p></td>
            <td className={`${td} whitespace-nowrap text-right`}>{canEdit && g.status !== 'ARCHIVED' && <span className="inline-flex gap-1.5">
              <button type="button" className={btn} onClick={() => setEditing({ ...EMPTY, ...g, members: g.members.map((m) => m.id), consolidation_location_id: g.consolidation_location_id || '', max_branches: g.max_branches ?? '', delivery_coverage: g.delivery_coverage || '', description: g.description || '', pickup_mode: g.pickup_mode || 'ANY', pickup_points: (g.pickup_points || []).map((p) => p.id), prep_hours: g.prep_hours ?? '' })}>Edit</button>
              {g.status === 'ACTIVE'
                ? <button type="button" className={btn} onClick={() => post({ action: 'set_status', id: g.id, status: 'INACTIVE' }, 'Group deactivated.')}>Deactivate</button>
                : <button type="button" className={btn} onClick={() => post({ action: 'set_status', id: g.id, status: 'ACTIVE' }, 'Group activated.')}>Activate</button>}
              <button type="button" className={btn} onClick={() => window.confirm(`Archive ${g.name}? It stops applying to bags, and stays in the history. This cannot be undone.`) && post({ action: 'set_status', id: g.id, status: 'ARCHIVED' }, 'Group archived.')}>Archive</button>
            </span>}</td>
          </tr>)}
          {!groups.length && <tr><td colSpan={7} className="p-8 text-center text-sm text-gray-500">{data.groups.length ? 'No group matches.' : 'No groups yet. Branches are not combined until you create one.'}</td></tr>}
        </tbody>
      </table>
    </div>
  </div>;
}

function GroupEditor({ group, branches, onCancel, onSave }) {
  const [g, setG] = useState(group);
  const [find, setFind] = useState('');
  const set = (k, v) => setG((x) => ({ ...x, [k]: v }));
  const toggle = (id) => setG((x) => {
    const members = x.members.includes(id) ? x.members.filter((m) => m !== id) : [...x.members, id];
    return { ...x, members, consolidation_location_id: members.includes(Number(x.consolidation_location_id)) ? x.consolidation_location_id : '' };
  });
  const shown = branches.filter((b) => !find || `${b.name} ${b.code}`.toLowerCase().includes(find.toLowerCase()));
  const chosen = branches.filter((b) => g.members.includes(b.id));
  const field = 'grid gap-1 text-sm font-semibold text-gray-700';
  const input = 'h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm font-normal';
  return <form onSubmit={(e) => { e.preventDefault(); onSave(g); }} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
    <h2 className="text-base font-bold text-gray-900">{g.id ? `Edit ${group.name}` : 'New group'}</h2>
    <div className="grid gap-4 md:grid-cols-2">
      <label className={field}>Group name<input required maxLength={80} value={g.name} onChange={(e) => set('name', e.target.value)} className={input} /></label>
      <label className={field}>Description<input maxLength={500} value={g.description} onChange={(e) => set('description', e.target.value)} className={input} /></label>
    </div>
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-gray-700">Branches ({g.members.length} chosen) · any branches, anywhere</legend>
      <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a branch" className={`${input} w-64`} />
      <div className="grid max-h-64 gap-1 overflow-y-auto rounded-lg border border-gray-200 p-2 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((b) => <label key={b.id} className="flex items-start gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-gray-50">
          <input type="checkbox" checked={g.members.includes(b.id)} onChange={() => toggle(b.id)} className="mt-0.5" />
          <span><span className="font-semibold text-gray-900">{b.name}</span> <span className="text-xs text-gray-500">{b.code}</span>
            {b.reason && <span className="block text-xs text-amber-700">{b.reason_text}</span>}</span>
        </label>)}
      </div>
    </fieldset>
    <div className="grid gap-4 md:grid-cols-3">
      <label className={field}>Dispatch branch<select value={g.consolidation_location_id} onChange={(e) => set('consolidation_location_id', e.target.value)} className={input}>
        <option value="">Not set</option>{chosen.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <label className={field}>Shipment<select value={g.shipment_mode} onChange={(e) => set('shipment_mode', e.target.value)} className={input}>
        <option value="COMBINED">Combined shipment</option><option value="SEPARATE">Separate shipments</option></select></label>
      <label className={field}>Most branches per order<input type="number" min={2} max={500} placeholder="No limit" value={g.max_branches} onChange={(e) => set('max_branches', e.target.value)} className={input} /></label>
    </div>
    <fieldset className="space-y-2 rounded-lg border border-gray-200 p-3">
      <legend className="px-1 text-sm font-semibold text-gray-700">Store pickup</legend>
      <div className="grid gap-4 md:grid-cols-2">
        <label className={field}>Who can collect<select value={g.pickup_mode} onChange={(e) => set('pickup_mode', e.target.value)} className={input}>
          {Object.entries(PICKUP_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className={field}>Usual preparation and transfer time (hours)<input type="number" min={1} max={720} placeholder="Not shown to customers" value={g.prep_hours} onChange={(e) => set('prep_hours', e.target.value)} className={input} /></label>
      </div>
      {g.pickup_mode !== 'OFF' && <div>
        <p className="mb-1 text-xs text-gray-500">{g.pickup_mode === 'LISTED' ? 'Only these branches collect (one = a fixed collection branch):' : 'Extra collection points (branches that do not supply items):'}</p>
        <div className="grid max-h-40 gap-1 overflow-y-auto rounded-lg border border-gray-200 p-2 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((b) => <label key={b.id} className="flex items-center gap-2 px-2 py-1 text-sm"><input type="checkbox" checked={g.pickup_points.includes(b.id)}
            onChange={() => set('pickup_points', g.pickup_points.includes(b.id) ? g.pickup_points.filter((x) => x !== b.id) : [...g.pickup_points, b.id])} />{b.name}</label>)}
        </div>
      </div>}
    </fieldset>
    <label className={field}>Delivery coverage<textarea maxLength={500} rows={2} value={g.delivery_coverage} onChange={(e) => set('delivery_coverage', e.target.value)} placeholder="Areas this group delivers to, for staff" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal" /></label>
    <p className="text-xs text-gray-500">Delivery charges use the existing online store delivery settings. Changes apply to bags not yet ordered; placed orders keep the branches and group they were placed with.</p>
    <div className="flex gap-2"><button type="submit" className="h-10 rounded-xl bg-gray-900 px-4 text-sm font-bold text-white hover:bg-gray-800">Save group</button><button type="button" onClick={onCancel} className={btn}>Cancel</button></div>
  </form>;
}

function Availability() {
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const run = useCallback((query) => apiJson(`/api/admin/clubbing?view=availability&q=${encodeURIComponent(query)}`)
    .then((next) => { setData(next); setError(''); })
    .catch((e) => setError(e.error || e.message)), []);
  useEffect(() => { run(''); }, [run]);
  return <div className="space-y-3">
    <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="flex gap-2">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Product, SKU or option" className="h-9 w-72 rounded-lg border border-gray-300 bg-white px-3 text-sm" />
      <button type="submit" className={btn}><Search className="h-4 w-4" aria-hidden />Search</button>
    </form>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {data && <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-sm">
        <thead className="border-b border-gray-200 bg-gray-50"><tr><th className={th}>Product · SKU</th>
          {data.branches.map((b) => <th key={b.id} className={`${th} text-right`}>{b.name}<span className={`ml-1 rounded px-1 text-[10px] ${b.online ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{b.online ? 'online' : 'offline'}</span></th>)}</tr></thead>
        <tbody className="divide-y divide-gray-100">
          {data.rows.map((r) => <tr key={r.id}>
            <td className={td}><p className="font-semibold text-gray-900">{r.product}</p><p className="text-xs text-gray-500">{[r.sku, r.specs || r.variant].filter(Boolean).join(' · ')}</p></td>
            {r.stock.map((c) => <td key={c.branch_id} className={`${td} text-right tabular-nums`} title={`On hand ${c.on_hand} · reserved ${c.reserved} · available ${c.available}`}>
              <span className="font-bold">{c.available}</span><span className="block text-xs text-gray-500">{c.on_hand} on hand · {c.reserved} held</span></td>)}
          </tr>)}
          {!data.rows.length && <tr><td colSpan={data.branches.length + 1} className="p-6 text-center text-gray-500">No matching items.</td></tr>}
        </tbody>
      </table>
      <p className="border-t border-gray-100 p-3 text-xs text-gray-500">Available = sellable stock on the branch&apos;s sales floor less live reservations (the same figure checkout uses). Incoming, in-transit and quarantined stock is not counted.</p>
    </div>}
  </div>;
}

function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { apiJson('/api/admin/clubbing?view=orders').then((d) => setOrders(d.orders)).catch((e) => setError(e.error || e.message)); }, []);
  const withBranch = useMemo(() => (orders || []).filter((o) => o.snapshot), [orders]);
  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!orders) return <p className="text-sm text-gray-500">Loading…</p>;
  return <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
    <table className="w-full min-w-[860px]">
      <thead className="border-b border-gray-200 bg-gray-50"><tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Supplying branches</th><th className={th}>Group</th><th className={th}>Items</th><th className={th}>Payment</th><th className={th}>Status</th></tr></thead>
      <tbody className="divide-y divide-gray-100">
        {withBranch.map((o) => <tr key={o.id}>
          <td className={td}><a href={`/admin/retail-online-orders?order=${o.id}`} className="font-bold text-indigo-700 hover:underline">{o.order_number}</a><p className="text-xs text-gray-500">{o.created_at ? formatNepalTime(o.created_at) : ''} · {formatCurrency(o.total)}</p></td>
          <td className={td}>{o.customer_name}<p className="text-xs text-gray-500">{o.customer_phone}</p></td>
          <td className={td}>{o.snapshot.branches.map((b) => b.name).join(', ')}<p className="text-xs text-gray-500">{o.snapshot.mode === 'multi' ? 'Several branches' : 'One branch'}</p></td>
          <td className={td}>{o.snapshot.group ? `${o.snapshot.group.name} (rev ${o.snapshot.group.revision})` : '—'}</td>
          <td className={td}>{o.lines.map((l, i) => <p key={i} className="text-xs">{l.quantity} × {l.product}{l.variant ? ` (${l.variant})` : ''}</p>)}</td>
          <td className={td}>{String(o.payment_status || '').toLowerCase()}</td>
          <td className={td}>{String(o.status || '').toLowerCase()}<p className="text-xs text-gray-500">{o.fulfillment_type === 'DELIVERY' ? 'Delivery' : 'Collection'}{o.retail_sale_id ? ' · sale recorded' : ''}</p></td>
        </tr>)}
        {!withBranch.length && <tr><td colSpan={7} className="p-8 text-center text-sm text-gray-500">No orders placed with a branch choice yet. Older orders came from the main store.</td></tr>}
      </tbody>
    </table>
  </div>;
}

function Settings({ data, canEdit, post }) {
  const st = data.settings || { pickup_enabled: true, pickup_verification: 'code' };
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 text-sm">
      <label className="inline-flex items-center gap-2 font-semibold"><input type="checkbox" disabled={!canEdit} checked={st.pickup_enabled}
        onChange={(e) => post({ action: 'set_pickup_settings', pickup_enabled: e.target.checked, pickup_verification: st.pickup_verification }, `Store pickup ${e.target.checked ? 'on' : 'off'}.`)} />Store pickup for the whole shop</label>
      <label className="inline-flex items-center gap-2"><span className="font-semibold">At collection</span><select disabled={!canEdit} value={st.pickup_verification}
        onChange={(e) => post({ action: 'set_pickup_settings', pickup_enabled: st.pickup_enabled, pickup_verification: e.target.value }, 'Pickup verification saved.')} className="h-9 rounded-lg border border-gray-300 bg-white px-2">
        <option value="code">Ask for the customer&apos;s pickup code</option><option value="none">No code needed</option></select></label>
    </div>
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[720px]">
        <thead className="border-b border-gray-200 bg-gray-50"><tr><th className={th}>Branch</th><th className={th}>Type</th><th className={th}>Online orders</th><th className={th}>Customers can choose it</th><th className={th}>Store pickup</th></tr></thead>
        <tbody className="divide-y divide-gray-100">
          {data.branches.map((b) => <tr key={b.id}>
            <td className={td}><p className="font-bold text-gray-900">{b.name}</p><p className="text-xs text-gray-500">{b.code}{b.is_main ? ' · main store' : ''}</p></td>
            <td className={td}>{b.ownership === 'company' ? 'Company' : 'Franchise'} · {String(b.location_type || '').replaceAll('_', ' ')}</td>
            <td className={td}><label className="inline-flex items-center gap-2"><input type="checkbox" disabled={!canEdit} checked={b.online_enabled}
              onChange={(e) => post({ action: 'set_branch_online', location_id: b.id, enabled: e.target.checked }, `${b.name}: online orders ${e.target.checked ? 'on' : 'off'}.`)} />{b.online_enabled ? 'On' : 'Off'}</label></td>
            <td className={td}>{b.eligible ? <span className="font-semibold text-emerald-700">Yes</span> : <span className="text-gray-600">No · {b.reason_text}</span>}</td>
            <td className={td}><BranchPickup branch={b} canEdit={canEdit} post={post} /></td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <p className="text-xs text-gray-500">Dispatch branch, shipment type, branch limit and delivery coverage are set per group (Clubbing groups &rsaquo; Edit). Delivery charges come from the online store delivery settings. Stock is never set aside for the website: shoppers see what the branch can sell now, and payment is only possible once stock is reserved.</p>
    <button type="button" onClick={() => window.location.reload()} className={btn}><RotateCcw className="h-4 w-4" aria-hidden />Refresh</button>
  </div>;
}

function BranchPickup({ branch, canEdit, post }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ enabled: branch.pickup_enabled, pickup_hours: branch.pickup_hours || '', pickup_instructions: branch.pickup_instructions || '' });
  if (!open) return <div><p className={branch.pickup_ok ? 'font-semibold text-emerald-700' : 'text-gray-600'}>{branch.pickup_ok ? 'Collects orders' : 'No pickup'}</p>
    {branch.pickup_hours && <p className="text-xs text-gray-500">{branch.pickup_hours}</p>}
    {canEdit && <button type="button" className="text-xs font-semibold text-indigo-700 hover:underline" onClick={() => setOpen(true)}>Edit pickup</button>}</div>;
  return <form className="grid gap-1.5" onSubmit={async (e) => { e.preventDefault(); if (await post({ action: 'set_branch_pickup', location_id: branch.id, enabled: form.enabled, pickup_hours: form.pickup_hours, pickup_instructions: form.pickup_instructions }, `${branch.name}: pickup saved.`)) setOpen(false); }}>
    <label className="inline-flex items-center gap-2 text-xs"><input type="checkbox" checked={form.enabled} onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))} />Collection point</label>
    <input value={form.pickup_hours} maxLength={200} onChange={(e) => setForm((f) => ({ ...f, pickup_hours: e.target.value }))} placeholder="Opening hours" className="h-8 rounded border border-gray-300 bg-white px-2 text-xs" />
    <input value={form.pickup_instructions} maxLength={500} onChange={(e) => setForm((f) => ({ ...f, pickup_instructions: e.target.value }))} placeholder="Pickup instructions" className="h-8 rounded border border-gray-300 bg-white px-2 text-xs" />
    <span className="flex gap-1.5"><button type="submit" className={btn}>Save</button><button type="button" className={btn} onClick={() => setOpen(false)}>Cancel</button></span>
  </form>;
}

function PickupOrders({ branches }) {
  const [status, setStatus] = useState('');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [desk, setDesk] = useState(null); // { id, code, payment_method }
  const load = useCallback((s) => apiJson(`/api/admin/clubbing/pickup${s ? `?status=${s}` : ''}`)
    .then((d) => { setRows(d.orders); setError(''); }).catch((e) => setError(e.error || e.message)), []);
  useEffect(() => { load(status); }, [load, status]);
  const act = async (body, done) => {
    setError(''); setNotice('');
    try { await apiJson('/api/admin/clubbing/pickup', { method: 'POST', body: JSON.stringify(body) }); setNotice(done); setDesk(null); await load(status); }
    catch (e) { setError(e.error || e.message); }
  };
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-1">
      {['', ...Object.keys(PICKUP_STATUS)].map((k) => <button key={k || 'all'} type="button" aria-pressed={status === k} onClick={() => setStatus(k)}
        className={`rounded-full border px-3 py-1 text-xs font-semibold ${status === k ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 bg-white text-gray-700'}`}>{k ? PICKUP_STATUS[k] : 'All'}</button>)}
    </div>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
    {!rows ? <p className="text-sm text-gray-500">Loading…</p> : <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[980px]">
        <thead className="border-b border-gray-200 bg-gray-50"><tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Supplied by → pickup</th><th className={th}>Items</th><th className={th}>Transfers</th><th className={th}>Payment</th><th className={th}>Status</th><th className={th}><span className="sr-only">Actions</span></th></tr></thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((o) => <tr key={o.id}>
            <td className={td}><p className="font-bold">{o.order_number}</p><p className="text-xs text-gray-500">{o.created_at ? formatNepalTime(o.created_at) : ''} · {formatCurrency(o.total)}</p></td>
            <td className={td}>{o.customer_name}<p className="text-xs text-gray-500">{o.customer_phone}</p></td>
            <td className={td}>{o.supplying.join(', ') || '—'} → <strong>{o.pickup_name}</strong></td>
            <td className={td}>{o.lines.map((l, i) => <p key={i} className="text-xs">{l.quantity} × {l.product}{l.variant ? ` (${l.variant})` : ''}</p>)}</td>
            <td className={td}>{o.transfers.length ? o.transfers.map((t) => <p key={t.id} className="text-xs"><Link href="/admin/retail-transfers" className="text-indigo-700 hover:underline">{t.number}</Link> · {t.from} · {t.status.toLowerCase()}</p>) : <span className="text-xs text-gray-500">None needed</span>}</td>
            <td className={td}>{String(o.payment_status || '').toLowerCase()}<p className="text-xs text-gray-500">{o.payment_method === 'online' ? 'QR / online' : 'Pay at counter'}</p></td>
            <td className={td}><span className="font-semibold">{PICKUP_STATUS[o.pickup_status]}</span>{o.collected_at && <p className="text-xs text-gray-500">{formatNepalTime(o.collected_at)} · {o.collected_by_name || ''}</p>}{o.has_code && !o.collected_at && <p className="text-xs text-gray-500">Code required</p>}</td>
            <td className={`${td} whitespace-nowrap`}>
              {o.pickup_status === 'READY' && <button type="button" className={btn} onClick={() => setDesk({ id: o.id, code: '', payment_method: o.payment_method === 'online' ? 'online' : 'cash', reference: '', online: o.payment_method === 'online' })}>Hand over</button>}
              {['AWAITING_PREPARATION', 'AWAITING_TRANSFER', 'EXCEPTION'].includes(o.pickup_status) && <ChangePickup order={o} branches={branches} onSave={(b, reason) => act({ action: 'change_pickup', order_id: o.id, pickup_branch_id: b, reason }, 'Pickup branch changed.')} />}
            </td>
          </tr>)}
          {!rows.length && <tr><td colSpan={8} className="p-8 text-center text-sm text-gray-500">No pickup orders here.</td></tr>}
        </tbody>
      </table>
    </div>}
    {desk && <form onSubmit={(e) => { e.preventDefault(); act({ action: 'collect', order_id: desk.id, code: desk.code, payment_method: desk.payment_method, payment_reference: desk.reference }, 'Order collected. The sale is recorded at the pickup branch.'); }}
      className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-4">
      <label className="grid gap-1 text-sm font-semibold">Customer&apos;s pickup code<input value={desk.code} onChange={(e) => setDesk((d) => ({ ...d, code: e.target.value }))} inputMode="numeric" maxLength={6} className="h-10 rounded-lg border border-gray-300 bg-white px-3" /></label>
      <label className="grid gap-1 text-sm font-semibold">Payment taken now<select value={desk.payment_method} onChange={(e) => setDesk((d) => ({ ...d, payment_method: e.target.value }))} className="h-10 rounded-lg border border-gray-300 bg-white px-2">
        <option value="cash">Cash at counter</option><option value="online">QR / bank (verified)</option></select></label>
      {desk.payment_method === 'online' && !desk.online && <label className="grid gap-1 text-sm font-semibold">Bank reference<input required value={desk.reference} onChange={(e) => setDesk((d) => ({ ...d, reference: e.target.value }))} className="h-10 rounded-lg border border-gray-300 bg-white px-3" /></label>}
      <span className="flex items-end gap-2"><button type="submit" className="h-10 rounded-xl bg-gray-900 px-4 text-sm font-bold text-white">Confirm handover</button><button type="button" className={btn} onClick={() => setDesk(null)}>Cancel</button></span>
      <p className="text-xs text-gray-500 sm:col-span-4">Handing over records the sale on this branch&apos;s open register. Only confirm once the customer has paid (or their QR payment is verified).</p>
    </form>}
  </div>;
}

function ChangePickup({ order, branches, onSave }) {
  const [open, setOpen] = useState(false);
  const [branch, setBranch] = useState('');
  const [reason, setReason] = useState('');
  if (!open) return <button type="button" className={btn} onClick={() => setOpen(true)}>Change pickup</button>;
  return <form className="grid gap-1.5" onSubmit={(e) => { e.preventDefault(); onSave(Number(branch), reason); }}>
    <select required value={branch} onChange={(e) => setBranch(e.target.value)} className="h-8 rounded border border-gray-300 bg-white px-2 text-xs">
      <option value="">New pickup branch</option>{branches.filter((b) => b.pickup_ok && b.id !== order.pickup_location_id).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
    <input required minLength={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (customer request…)" className="h-8 rounded border border-gray-300 bg-white px-2 text-xs" />
    <span className="flex gap-1.5"><button type="submit" className={btn}>Save</button><button type="button" className={btn} onClick={() => setOpen(false)}>Cancel</button></span>
  </form>;
}

function Activity() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { apiJson('/api/admin/clubbing?view=activity').then((d) => setRows(d.activity)).catch((e) => setError(e.error || e.message)); }, []);
  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!rows) return <p className="text-sm text-gray-500">Loading…</p>;
  const pretty = (s) => { try { return JSON.stringify(JSON.parse(s), null, 1); } catch { return s; } };
  return <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
    <table className="w-full min-w-[760px]">
      <thead className="border-b border-gray-200 bg-gray-50"><tr><th className={th}>When</th><th className={th}>Who</th><th className={th}>What</th><th className={th}>Before → after</th></tr></thead>
      <tbody className="divide-y divide-gray-100">
        {rows.map((r) => <tr key={r.id}>
          <td className={`${td} whitespace-nowrap`}>{formatNepalTime(r.created_at)}</td>
          <td className={td}>{r.actor_name || r.actor_username || '—'}</td>
          <td className={td}>{r.action.replaceAll('_', ' ')}<p className="text-xs text-gray-500">{(JSON.parse(r.changed_fields || '[]') || []).join(', ')}</p></td>
          <td className={td}><details><summary className="cursor-pointer text-xs text-indigo-700">Show</summary><pre className="mt-1 max-w-xl overflow-x-auto whitespace-pre-wrap text-[11px] text-gray-700">{pretty(r.summary)}</pre></details></td>
        </tr>)}
        {!rows.length && <tr><td colSpan={4} className="p-8 text-center text-sm text-gray-500">No changes yet.</td></tr>}
      </tbody>
    </table>
  </div>;
}

/** The global switch. Turning it off asks first; nothing configured is deleted and placed orders finish as placed. */
function ClubbingSwitch({ data, canEdit, post }) {
  const on = !!data.settings?.clubbing_enabled;
  const open = Number(data.open_clubbed_orders || 0);
  const change = (next) => {
    if (!next && !window.confirm([
      'Turn off Clubbing?',
      '',
      'New orders can then only come from one branch, and customers can only collect at the branch that has their items. Carts with items from several branches are asked to keep one branch or order separately; nothing is removed from them.',
      open ? `${open} placed order${open === 1 ? ' is' : 's are'} still being brought to a pickup branch. ${open === 1 ? 'It finishes' : 'They finish'} as placed: holds, transfers, pickup branch and messages are kept.` : 'No placed orders are waiting on transfers.',
      'Groups, members and pickup settings are kept and come back when you turn Clubbing on again.',
    ].join('\n'))) return;
    post({ action: 'set_clubbing_enabled', enabled: next }, `Clubbing turned ${next ? 'on' : 'off'}.`);
  };
  return <section className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${on ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
    <div>
      <p className="text-sm font-semibold text-gray-900">Clubbing is {on ? 'on' : 'off'}</p>
      <p className="text-sm text-gray-700">{on
        ? 'Customers can order from clubbed branches together and collect at an allowed pickup branch.'
        : 'Each online order comes from one branch, collected there or delivered. Groups and settings below are kept for when you turn it on.'}
        {!on && open > 0 && ` ${open} placed order${open === 1 ? '' : 's'} still finishing as placed.`}</p>
    </div>
    <label className={`inline-flex shrink-0 items-center gap-2 text-sm font-semibold ${canEdit ? 'cursor-pointer' : 'opacity-60'}`}>
      <input type="checkbox" role="switch" className="h-5 w-5" checked={on} disabled={!canEdit} onChange={(e) => change(e.target.checked)} aria-describedby="clubbing-switch-help" />
      Enable Clubbing
    </label>
    <span id="clubbing-switch-help" className="sr-only">Only a headquarters administrator can change this.</span>
  </section>;
}
