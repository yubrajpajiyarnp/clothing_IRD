'use client';

/**
 * Locations & Franchises workspace. One component, one view per sidebar entry.
 * The server scopes every list and re-checks every write; this page only
 * shows what /api/admin/locations returned and hides buttons the caller
 * cannot use (hiding is convenience, not authorization).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, History, Loader2, MapPin, Network, Pencil, Plus, ShieldCheck, Store, Users, Warehouse } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Notice, PageHeader, Panel, inputClass, primaryButton, secondaryButton, smallButton, textareaClass } from '@/components/commerce/catalog-ui';

const WAREHOUSE_TYPES = ['warehouse', 'distribution_centre', 'fulfillment_centre'];
const STATUS_TONE = {
  active: 'bg-emerald-50 text-emerald-800 ring-emerald-200', suspended: 'bg-amber-50 text-amber-900 ring-amber-200',
  archived: 'bg-gray-100 text-gray-600 ring-gray-200', prospect: 'bg-sky-50 text-sky-800 ring-sky-200',
  terminated: 'bg-red-50 text-red-800 ring-red-200',
};
// Aayatra brand styles (tokens in app/globals.css). Presentation only.
const brandButton = 'inline-flex items-center justify-center gap-2 rounded-lg bg-brand-mint px-4 py-2.5 text-sm font-semibold text-brand-on-mint hover:bg-brand-mint-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint disabled:cursor-not-allowed disabled:opacity-40';
const openButton = 'inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-charcoal px-3 py-2 text-xs font-semibold text-brand-on-charcoal hover:bg-brand-charcoal-hover disabled:cursor-not-allowed disabled:opacity-40';
const SCOPE_LABEL = { organization: 'Whole organization', legal_entity: 'Legal entity', franchise_operator: 'Franchise operator', region: 'Region', location: 'Location' };
const when = (v) => (v ? new Date(String(v).includes('T') || String(v).endsWith('Z') ? v : `${String(v).replace(' ', 'T')}Z`).toLocaleString() : '');

function Status({ value }) {
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold capitalize ring-1 ${STATUS_TONE[value] || STATUS_TONE.archived}`}>{value}</span>;
}

function Table({ head, children, empty }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100">{children}</tbody>
      </table>
      {empty && <p className="px-4 py-8 text-center text-sm text-gray-500">{empty}</p>}
    </div>
  );
}

function FormDialog({ open, title, onClose, onSubmit, saving, error, children, wide = false }) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent onClose={onClose} className={wide ? 'sm:max-w-3xl' : ''} role="dialog" aria-label={title}>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
          <h2 className="pr-10 text-lg font-semibold text-gray-900">{title}</h2>
          {error && <Notice>{error}</Notice>}
          {children}
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
            <button type="submit" className={primaryButton} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}Save</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const Input = ({ value, onChange, ...rest }) => <input className={inputClass} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />;
function Select({ value, onChange, options, placeholder, ...rest }) {
  return (
    <select className={inputClass} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

/* --------------------------------------------------------------- data -- */

function useStructure() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => apiJson('/api/admin/locations').then((d) => { setData(d); setError(''); }).catch((e) => setError(e.error || 'Could not load locations.')), []);
  useEffect(() => { load(); }, [load]);
  return { data, error, reload: load };
}

async function post(action, body) {
  return apiJson('/api/admin/locations', { method: 'POST', body: JSON.stringify({ action, ...body }) });
}

/** Save helper for every dialog: runs, closes, reloads and tells the header switcher. */
function useSaver(reload) {
  const [state, setState] = useState({ saving: false, error: '' });
  const run = async (fn, done) => {
    setState({ saving: true, error: '' });
    try {
      await fn();
      setState({ saving: false, error: '' });
      done?.();
      await reload();
      window.dispatchEvent(new Event('shop99:locations-changed'));
    } catch (e) {
      setState({ saving: false, error: e.error || 'Could not save.' });
    }
  };
  return [state, run, () => setState({ saving: false, error: '' })];
}

/* ------------------------------------------------------------ dialogs -- */

const EMPTY_LOCATION = { code: '', name: '', location_type: 'retail_store', legal_entity_id: '', brand_id: '', franchise_operator_id: '', region_id: '', address: '', country: 'Nepal', province: '', city: '', phone: '', email: '', manager_user_id: '', opening_date: '', business_hours: '', pan_vat_number: '', timezone: 'Asia/Kathmandu', currency: 'NPR', supplying_warehouse_id: '' };

function LocationDialog({ data, row, preset, onClose, reload }) {
  const [form, setForm] = useState(() => (row ? Object.fromEntries(Object.keys(EMPTY_LOCATION).map((k) => [k, row[k] ?? ''])) : { ...EMPTY_LOCATION, ...preset }));
  const [state, run] = useSaver(reload);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const franchise = form.location_type === 'franchise_store';
  const entities = data.legal_entities.filter((e) => e.ownership === (franchise ? 'franchise' : 'company') && e.status !== 'archived');
  const operators = data.franchise_operators.filter((o) => !['terminated', 'archived'].includes(o.status));
  const warehouses = data.locations.filter((l) => WAREHOUSE_TYPES.includes(l.location_type) && l.status !== 'archived' && l.id !== row?.id);
  const isMain = Number(row?.is_default) === 1;
  const types = Object.entries(data.location_types).filter(([k]) => !isMain || k !== 'franchise_store').map(([value, label]) => ({ value, label }));
  const submit = () => run(() => post('save_location', { data: { ...form, id: row?.id, franchise_operator_id: franchise ? form.franchise_operator_id : '' } }), onClose);
  return (
    <FormDialog open title={row ? `Edit ${row.name}` : 'Add location'} onClose={onClose} onSubmit={submit} saving={state.saving} error={state.error} wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Location code" hint={row ? 'Codes do not change once created.' : '2–24 letters, digits or dashes, e.g. KTM-01.'}><Input value={form.code} onChange={set('code')} disabled={!!row} required={!row} maxLength={24} /></Field>
        <Field label="Location name"><Input value={form.name} onChange={set('name')} required maxLength={120} /></Field>
        <Field label="Location type"><Select value={form.location_type} onChange={set('location_type')} options={types} /></Field>
        {franchise
          ? <Field label="Franchise operator"><Select value={form.franchise_operator_id} onChange={set('franchise_operator_id')} options={operators.map((o) => ({ value: o.id, label: `${o.name} (${o.code})` }))} placeholder="Choose an operator" required /></Field>
          : <Field label="Region"><Select value={form.region_id} onChange={set('region_id')} options={data.regions.map((r) => ({ value: r.id, label: r.name }))} placeholder="No region" /></Field>}
        <Field label="Legal entity" hint={franchise ? 'Leave empty to use the operator’s registered entity.' : 'Leave empty for the main company.'}><Select value={form.legal_entity_id} onChange={set('legal_entity_id')} options={entities.map((e) => ({ value: e.id, label: e.legal_name }))} placeholder="Default" /></Field>
        <Field label="Brand"><Select value={form.brand_id} onChange={set('brand_id')} options={data.brands.map((b) => ({ value: b.id, label: b.name }))} placeholder="No brand" /></Field>
        {franchise && <Field label="Region"><Select value={form.region_id} onChange={set('region_id')} options={data.regions.map((r) => ({ value: r.id, label: r.name }))} placeholder="No region" /></Field>}
        {!WAREHOUSE_TYPES.includes(form.location_type) && <Field label="Supplying warehouse" hint="Recorded for planning. Replenishment between locations is not built yet."><Select value={form.supplying_warehouse_id} onChange={set('supplying_warehouse_id')} options={warehouses.map((w) => ({ value: w.id, label: `${w.name} (${w.code})` }))} placeholder="None" /></Field>}
        <Field label="Store manager"><Select value={form.manager_user_id} onChange={set('manager_user_id')} options={data.users.map((u) => ({ value: u.id, label: `${u.full_name} · ${u.role}` }))} placeholder="Not set" /></Field>
        <Field label="Opening date"><Input type="date" value={form.opening_date} onChange={set('opening_date')} /></Field>
        <Field label="Address" className="sm:col-span-2"><textarea className={textareaClass} rows={2} value={form.address} onChange={(e) => set('address')(e.target.value)} maxLength={300} /></Field>
        <Field label="City"><Input value={form.city} onChange={set('city')} maxLength={80} /></Field>
        <Field label="Province"><Input value={form.province} onChange={set('province')} maxLength={60} /></Field>
        <Field label="Country"><Input value={form.country} onChange={set('country')} maxLength={60} /></Field>
        <Field label="Contact number"><Input value={form.phone} onChange={set('phone')} maxLength={32} inputMode="tel" /></Field>
        <Field label="Email"><Input type="email" value={form.email} onChange={set('email')} maxLength={160} /></Field>
        <Field label="Business hours"><Input value={form.business_hours} onChange={set('business_hours')} placeholder="10:00–20:00, Sun–Fri" maxLength={200} /></Field>
        <Field label="PAN/VAT number" hint="9 digits, when this location registers separately."><Input value={form.pan_vat_number} onChange={set('pan_vat_number')} inputMode="numeric" maxLength={9} /></Field>
        <Field label="Timezone"><Input value={form.timezone} onChange={set('timezone')} maxLength={60} /></Field>
        <Field label="Currency"><Input value={form.currency} onChange={set('currency')} maxLength={3} /></Field>
      </div>
    </FormDialog>
  );
}

function StatusDialog({ row, status, onClose, reload }) {
  const [reason, setReason] = useState('');
  const [state, run] = useSaver(reload);
  const verb = status === 'active' ? 'Reactivate' : status === 'suspended' ? 'Suspend' : 'Archive';
  return (
    <FormDialog open title={`${verb} ${row.name}`} onClose={onClose} saving={state.saving} error={state.error}
      onSubmit={() => run(() => post('location_status', { id: row.id, status, reason }), onClose)}>
      <p className="text-sm text-gray-600">
        {status === 'archived' ? 'Archiving closes the location for new work. Its sales, stock movements, journals and audit history are kept and stay reportable.'
          : status === 'suspended' ? 'Suspending pauses the location. Nothing is deleted, and you can reactivate it later.'
            : 'The location becomes active again.'}
      </p>
      {status !== 'active' && <Field label="Reason"><textarea className={textareaClass} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} required maxLength={300} /></Field>}
    </FormDialog>
  );
}

function RegisterDialog({ data, row, onClose, reload }) {
  const [registerId, setRegisterId] = useState('');
  const [state, run] = useSaver(reload);
  const elsewhere = data.locations.filter((l) => l.id !== row.id).flatMap((l) => l.registers.map((r) => ({ value: r.id, label: `${r.name} (at ${l.name})` })));
  return (
    <FormDialog open title={`Registers & stock at ${row.name}`} onClose={onClose} saving={state.saving} error={state.error}
      onSubmit={() => (registerId ? run(() => post('assign_register', { register_id: registerId, location_id: row.id }), onClose) : onClose())}>
      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">Here now</p>
        {row.registers.length ? <ul className="flex flex-wrap gap-2">{row.registers.map((r) => <li key={r.id} className="rounded-lg bg-gray-100 px-2.5 py-1 text-sm">{r.name}</li>)}</ul> : <p className="text-sm text-gray-500">No registers yet.</p>}
      </div>
      <Field label="Move a register here" hint="A register with an open session cannot move. Its past sessions stay where they were recorded. To add a new register here, select this branch in the sidebar and add it in Registers & cash.">
        <Select value={registerId} onChange={setRegisterId} options={elsewhere} placeholder={elsewhere.length ? 'Choose a register' : 'No other registers'} />
      </Field>
      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">Stock places</p>
        {row.stock_places.length ? <ul className="flex flex-wrap gap-2">{row.stock_places.map((p) => <li key={p.id} className="rounded-lg bg-gray-100 px-2.5 py-1 text-sm">{p.name}</li>)}</ul> : <p className="text-sm text-gray-500">None yet. A store needs a sales floor before it can bill; then transfer stock to it.</p>}
        {row.ownership === 'company' && (() => {
          const store = ['retail_store', 'temporary_outlet'].includes(row.location_type);
          const label = store ? 'sales floor' : 'store room';
          const has = row.stock_places.some((p) => p.name === `${row.name} ${label}`);
          return !has && <button type="button" className={`${smallButton} mt-2`} disabled={state.saving}
            onClick={() => run(() => post('add_stock_place', { location_id: row.id }), onClose)}>Add {label}</button>;
        })()}
      </div>
    </FormDialog>
  );
}

const EMPTY_OPERATOR = { code: '', name: '', legal_entity_id: '', owner_name: '', phone: '', email: '', territory: '', agreement_reference: '', agreement_start: '', agreement_end: '', renewal_date: '', support_contact: '' };
function OperatorDialog({ data, row, onClose, reload }) {
  const [form, setForm] = useState(() => (row ? Object.fromEntries(Object.keys(EMPTY_OPERATOR).map((k) => [k, row[k] ?? ''])) : EMPTY_OPERATOR));
  const [state, run] = useSaver(reload);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const entities = data.legal_entities.filter((e) => e.ownership === 'franchise');
  return (
    <FormDialog open wide title={row ? `Edit ${row.name}` : 'Add franchise operator'} onClose={onClose} saving={state.saving} error={state.error}
      onSubmit={() => run(() => post('save_operator', { data: { ...form, id: row?.id } }), onClose)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Operator code"><Input value={form.code} onChange={set('code')} disabled={!!row} required={!row} maxLength={24} /></Field>
        <Field label="Operator name"><Input value={form.name} onChange={set('name')} required maxLength={160} /></Field>
        <Field label="Registered legal entity" hint={entities.length ? 'The franchisee’s own company.' : 'Add the franchisee’s company first under Companies & brands.'}>
          <Select value={form.legal_entity_id} onChange={set('legal_entity_id')} options={entities.map((e) => ({ value: e.id, label: e.legal_name }))} placeholder="Not set" />
        </Field>
        <Field label="Owner name"><Input value={form.owner_name} onChange={set('owner_name')} maxLength={120} /></Field>
        <Field label="Phone"><Input value={form.phone} onChange={set('phone')} maxLength={32} inputMode="tel" /></Field>
        <Field label="Email"><Input type="email" value={form.email} onChange={set('email')} maxLength={160} /></Field>
        <Field label="Territory" className="sm:col-span-2"><Input value={form.territory} onChange={set('territory')} maxLength={300} /></Field>
        <Field label="Agreement reference"><Input value={form.agreement_reference} onChange={set('agreement_reference')} maxLength={80} /></Field>
        <Field label="Support contact"><Input value={form.support_contact} onChange={set('support_contact')} maxLength={200} /></Field>
        <Field label="Agreement start"><Input type="date" value={form.agreement_start} onChange={set('agreement_start')} /></Field>
        <Field label="Agreement end"><Input type="date" value={form.agreement_end} onChange={set('agreement_end')} /></Field>
        <Field label="Renewal date"><Input type="date" value={form.renewal_date} onChange={set('renewal_date')} /></Field>
      </div>
    </FormDialog>
  );
}

function SimpleDialog({ kind, data, row, onClose, reload }) {
  const fields = {
    region: { action: 'save_region', title: 'region', init: { code: '', name: '', parent_id: '' } },
    entity: { action: 'save_entity', title: 'legal entity', init: { code: '', legal_name: '', trade_name: '', pan_vat_number: '', vat_registered: false, ownership: 'company' } },
    brand: { action: 'save_brand', title: 'brand', init: { code: '', name: '' } },
  }[kind];
  const [form, setForm] = useState(() => (row ? Object.fromEntries(Object.keys(fields.init).map((k) => [k, row[k] ?? fields.init[k]])) : fields.init));
  const [state, run] = useSaver(reload);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <FormDialog open title={row ? `Edit ${fields.title}` : `Add ${fields.title}`} onClose={onClose} saving={state.saving} error={state.error}
      onSubmit={() => run(() => post(fields.action, { data: { ...form, id: row?.id } }), onClose)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Code"><Input value={form.code} onChange={set('code')} disabled={!!row} required={!row} maxLength={24} /></Field>
        {kind === 'entity'
          ? <Field label="Legal name"><Input value={form.legal_name} onChange={set('legal_name')} required maxLength={160} /></Field>
          : <Field label="Name"><Input value={form.name} onChange={set('name')} required maxLength={120} /></Field>}
        {kind === 'region' && <Field label="Inside region"><Select value={form.parent_id} onChange={set('parent_id')} options={data.regions.filter((r) => r.id !== row?.id).map((r) => ({ value: r.id, label: r.name }))} placeholder="Top level" /></Field>}
        {kind === 'entity' && <>
          <Field label="Trade name"><Input value={form.trade_name} onChange={set('trade_name')} maxLength={160} /></Field>
          <Field label="Ownership" hint="Franchise entities are the franchisees’ own companies."><Select value={form.ownership} onChange={set('ownership')} options={[{ value: 'company', label: 'Company owned' }, { value: 'franchise', label: 'Franchise' }]} disabled={Number(row?.is_default) === 1} /></Field>
          <Field label="PAN/VAT number"><Input value={form.pan_vat_number} onChange={set('pan_vat_number')} inputMode="numeric" maxLength={9} /></Field>
          <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={!!Number(form.vat_registered) || form.vat_registered === true} onChange={(e) => set('vat_registered')(e.target.checked)} /> VAT registered</label>
        </>}
      </div>
    </FormDialog>
  );
}

function GrantDialog({ data, onClose, reload }) {
  const [form, setForm] = useState({ user_id: '', scope_type: 'location', scope_id: '', access_role: 'store_manager', register_id: '', is_primary: true });
  const [state, run] = useSaver(reload);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v, ...(k === 'scope_type' ? { scope_id: '', register_id: '' } : {}), ...(k === 'scope_id' ? { register_id: '' } : {}) }));
  const scopeOptions = {
    organization: data.organization ? [{ value: data.organization.id, label: data.organization.name }] : [],
    legal_entity: data.legal_entities.map((e) => ({ value: e.id, label: e.legal_name })),
    franchise_operator: data.franchise_operators.map((o) => ({ value: o.id, label: `${o.name} (${o.code})` })),
    region: data.regions.map((r) => ({ value: r.id, label: r.name })),
    location: data.locations.filter((l) => l.status !== 'archived').map((l) => ({ value: l.id, label: `${l.name} (${l.code})` })),
  }[form.scope_type];
  const registers = form.scope_type === 'location' ? data.locations.find((l) => String(l.id) === String(form.scope_id))?.registers || [] : [];
  const roles = Object.entries(data.access_roles).map(([value, label]) => ({ value, label }));
  return (
    <FormDialog open title="Give location access" onClose={onClose} saving={state.saving} error={state.error}
      onSubmit={() => run(() => apiJson('/api/admin/locations/access', { method: 'POST', body: JSON.stringify(form) }), onClose)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Staff member" className="sm:col-span-2"><Select value={form.user_id} onChange={set('user_id')} options={data.users.map((u) => ({ value: u.id, label: `${u.full_name} · ${u.role}` }))} placeholder="Choose staff" required /></Field>
        <Field label="Access role" hint="Their login role still decides which modules and actions they have."><Select value={form.access_role} onChange={set('access_role')} options={roles} /></Field>
        <Field label="Covers"><Select value={form.scope_type} onChange={set('scope_type')} options={Object.entries(SCOPE_LABEL).map(([value, label]) => ({ value, label }))} /></Field>
        <Field label={SCOPE_LABEL[form.scope_type]} className="sm:col-span-2"><Select value={form.scope_id} onChange={set('scope_id')} options={scopeOptions} placeholder="Choose" required /></Field>
        {form.scope_type === 'location' && <Field label="Assigned register" hint="Optional."><Select value={form.register_id} onChange={set('register_id')} options={registers.map((r) => ({ value: r.id, label: r.name }))} placeholder="None" /></Field>}
        <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={form.is_primary} onChange={(e) => set('is_primary')(e.target.checked)} /> Primary location</label>
      </div>
      <p className="text-xs text-gray-500">The first grant replaces the default access (admins: whole organization; others: the main store). Cashiers are given one location.</p>
    </FormDialog>
  );
}

/* -------------------------------------------------------------- views -- */

function locationTypeLabel(data, l) { return data.location_types[l.location_type] || l.location_type; }
const lookup = (rows, id, key = 'name') => rows.find((r) => Number(r.id) === Number(id))?.[key] || '';

function LocationsTable({ data, rows, canManage, onEdit, onStatus, onRegisters, empty = 'No locations match.' }) {
  return (
    <Table head={['Location', 'Type', 'Owner', 'Region', 'Registers', 'Stock places', 'Status', '']} empty={rows.length ? null : empty}>
      {rows.map((l) => (
        <tr key={l.id} className="align-top">
          <td className="px-4 py-3"><p className="font-semibold text-gray-900">{l.name}{Number(l.is_default) === 1 && <span className="ml-2 rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700">Main</span>}</p><p className="text-xs text-gray-500">{l.code}{l.city ? ` · ${l.city}` : ''}</p></td>
          <td className="px-4 py-3 text-gray-700">{locationTypeLabel(data, l)}</td>
          <td className="px-4 py-3 text-gray-700">{l.ownership === 'franchise' ? lookup(data.franchise_operators, l.franchise_operator_id) || 'Franchise' : 'Company'}</td>
          <td className="px-4 py-3 text-gray-700">{lookup(data.regions, l.region_id) || '—'}</td>
          <td className="px-4 py-3 text-gray-700">{l.registers.length}</td>
          <td className="px-4 py-3 text-gray-700">{l.stock_places.length}</td>
          <td className="px-4 py-3"><Status value={l.status} /></td>
          <td className="px-4 py-3">
            {canManage && <div className="flex flex-wrap justify-end gap-1.5">
              <button type="button" className={smallButton} onClick={() => onEdit(l)}><Pencil className="h-3.5 w-3.5" aria-hidden />Edit</button>
              {l.status !== 'archived' && <button type="button" className={smallButton} onClick={() => onRegisters(l)}>Registers &amp; stock</button>}
              {Number(l.is_default) !== 1 && (l.status === 'active'
                ? <button type="button" className={smallButton} onClick={() => onStatus(l, 'suspended')}>Suspend</button>
                : <button type="button" className={smallButton} onClick={() => onStatus(l, 'active')}>Reactivate</button>)}
              {Number(l.is_default) !== 1 && l.status !== 'archived' && <button type="button" className={smallButton} onClick={() => onStatus(l, 'archived')}>Archive</button>}
            </div>}
          </td>
        </tr>
      ))}
    </Table>
  );
}

/** Dark summary band: counts on charcoal, white type, mint Create Branch. */
function BranchesSummary({ data, onCreate }) {
  const live = data.locations.filter((l) => l.status !== 'archived');
  const stats = [
    ['Company stores', live.filter((l) => l.ownership === 'company' && !WAREHOUSE_TYPES.includes(l.location_type)).length],
    ['Franchise stores', live.filter((l) => l.ownership === 'franchise').length],
    ['Warehouses & centres', live.filter((l) => WAREHOUSE_TYPES.includes(l.location_type)).length],
    ['Franchise operators', data.franchise_operators.filter((o) => o.status !== 'archived').length],
    ['Suspended', data.locations.filter((l) => l.status === 'suspended').length, `${data.locations.filter((l) => l.status === 'archived').length} archived`],
  ];
  return (
    <section aria-labelledby="branches-summary" className="rounded-2xl border border-white/5 bg-brand-charcoal p-5 text-brand-on-charcoal sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="branches-summary" className="text-xl font-semibold tracking-tight">Branches</h2>
          <p className="mt-1 text-sm text-white/70">{live.length} location{live.length === 1 ? '' : 's'} in {data.organization?.name || 'your organization'}</p>
        </div>
        {onCreate && <button type="button" className={brandButton} onClick={onCreate}><Plus className="h-4 w-4" aria-hidden />Create Branch</button>}
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(([label, value, hint]) => (
          <div key={label} className="rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10">
            <dt className="text-xs font-medium text-white/70">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{value}</dd>
            {hint && <dd className="text-xs text-white/60">{hint}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}

/** One branch: light-mint tile with a teal icon, details, and Open Branch. */
function BranchCard({ data, l, onOpen, opening }) {
  const Icon = WAREHOUSE_TYPES.includes(l.location_type) ? Warehouse : Store;
  return (
    <article className="flex flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-mint-light text-brand-teal"><Icon className="h-5 w-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <h3 className="flex flex-wrap items-center gap-2 font-semibold text-gray-900">
            <span className="truncate">{l.name}</span>
            {Number(l.is_default) === 1 && <span className="rounded bg-brand-gold px-1.5 py-0.5 text-[11px] font-semibold text-brand-on-gold">Main</span>}
          </h3>
          <p className="text-xs text-gray-500">{l.code}{l.city ? ` · ${l.city}` : ''}</p>
        </div>
        <Status value={l.status} />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        <div><dt className="text-gray-500">Type</dt><dd className="font-medium text-gray-800">{locationTypeLabel(data, l)}</dd></div>
        <div><dt className="text-gray-500">Owner</dt><dd className="font-medium text-gray-800">{l.ownership === 'franchise' ? lookup(data.franchise_operators, l.franchise_operator_id) || 'Franchise' : 'Company'}</dd></div>
        <div><dt className="text-gray-500">Registers</dt><dd className="font-medium text-gray-800">{l.registers.length}</dd></div>
        <div><dt className="text-gray-500">Stock places</dt><dd className="font-medium text-gray-800">{l.stock_places.length}</dd></div>
      </dl>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
        <span className="truncate text-xs text-gray-500">{lookup(data.regions, l.region_id) || 'No region'}</span>
        {l.status === 'active' && <button type="button" className={openButton} disabled={opening} onClick={() => onOpen(l)} aria-label={`Open ${l.name}`}>
          {opening ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}Open Branch<ArrowRight className="h-3.5 w-3.5" aria-hidden /></button>}
      </div>
    </article>
  );
}

const VIEWS = {
  overview: { title: 'Locations overview', icon: Network, description: 'Stores, franchise stores and warehouses in your organization, limited to what your access covers.' },
  manage: { title: 'Manage locations', icon: Store, description: 'Add, edit, suspend or archive locations. Archiving never deletes history.' },
  franchises: { title: 'Franchise operators', icon: Building2, description: 'Franchisees, their agreements and the stores they operate.' },
  regions: { title: 'Regions', icon: MapPin, description: 'Group locations for regional managers and reporting.' },
  warehouses: { title: 'Warehouses', icon: Warehouse, description: 'Warehouses and distribution centres, and the stores they supply.' },
  access: { title: 'Staff location access', icon: ShieldCheck, description: 'Which locations each staff member may work in.' },
  companies: { title: 'Companies & brands', icon: Building2, description: 'Legal entities (your company and franchisees’ companies) and brands.' },
  history: { title: 'Location change history', icon: History, description: 'Every change to locations, franchises and access.' },
};

export default function LocationsWorkspace({ view = 'overview' }) {
  const { data, error, reload } = useStructure();
  const [dialog, setDialog] = useState(null);
  const [filter, setFilter] = useState({ q: '', type: '', status: '' });
  const [grants, setGrants] = useState(null);
  const [grantHistory, setGrantHistory] = useState(false);
  const [audit, setAudit] = useState(null);
  const [message, setMessage] = useState('');
  const [opening, setOpening] = useState(null);
  const meta = VIEWS[view] || VIEWS.overview;
  const canManage = !!data?.can_manage;

  const loadGrants = useCallback(() => apiJson(`/api/admin/locations/access${grantHistory ? '?history=1' : ''}`).then((d) => setGrants(d.access)).catch((e) => setMessage(e.error || 'Could not load staff access.')), [grantHistory]);
  useEffect(() => { if (view === 'access') loadGrants(); }, [view, loadGrants]);
  useEffect(() => { if (view === 'history') apiJson('/api/admin/locations?view=audit').then((d) => setAudit(d.audit)).catch((e) => setMessage(e.error || 'Could not load history.')); }, [view]);
  const reloadAll = useCallback(async () => { await reload(); if (view === 'access') await loadGrants(); }, [reload, loadGrants, view]);

  const rows = useMemo(() => {
    if (!data) return [];
    const q = filter.q.trim().toLowerCase();
    return data.locations.filter((l) => (view !== 'warehouses' || WAREHOUSE_TYPES.includes(l.location_type))
      && (!filter.type || l.location_type === filter.type) && (!filter.status || l.status === filter.status)
      && (!q || `${l.name} ${l.code} ${l.city || ''}`.toLowerCase().includes(q)));
  }, [data, filter, view]);

  const revoke = async (g) => {
    if (!window.confirm(`Remove ${g.full_name}'s ${data.access_roles[g.access_role] || g.access_role} access? The record is kept in history.`)) return;
    try { await apiJson(`/api/admin/locations/access?id=${g.id}`, { method: 'DELETE' }); setMessage(''); await reloadAll(); window.dispatchEvent(new Event('shop99:locations-changed')); } catch (e) { setMessage(e.error || 'Could not remove access.'); }
  };
  const scopeName = (g) => {
    if (!data) return '';
    const name = g.scope_type === 'organization' ? data.organization?.name
      : g.scope_type === 'legal_entity' ? lookup(data.legal_entities, g.scope_id, 'legal_name')
        : g.scope_type === 'franchise_operator' ? lookup(data.franchise_operators, g.scope_id)
          : g.scope_type === 'region' ? lookup(data.regions, g.scope_id) : lookup(data.locations, g.scope_id);
    return `${SCOPE_LABEL[g.scope_type]}: ${name || `#${g.scope_id}`}`;
  };

  // Open Branch = select it in the sidebar switcher (the server checks access) and go to its dashboard.
  const openBranch = async (l) => {
    setOpening(l.id);
    try {
      await apiJson('/api/admin/locations/scope', { method: 'PUT', body: JSON.stringify({ scope: `location:${l.id}` }) });
      window.location.assign('/admin/dashboard');
    } catch (e) { setMessage(e.error || `You cannot open ${l.name}.`); setOpening(null); }
  };

  const add = canManage && {
    manage: () => setDialog({ kind: 'location' }), warehouses: () => setDialog({ kind: 'location', preset: 'warehouse' }),
    franchises: () => setDialog({ kind: 'operator' }), regions: () => setDialog({ kind: 'region' }), access: () => setDialog({ kind: 'grant' }),
  }[view];

  return (
    <div className="min-h-full bg-brand-cloud">
      <PageHeader icon={meta.icon} title={meta.title} description={meta.description}
        actions={add && <button type="button" className={brandButton} onClick={add}><Plus className="h-4 w-4" aria-hidden />{view === 'access' ? 'Give access' : view === 'franchises' ? 'Add operator' : view === 'regions' ? 'Add region' : view === 'warehouses' ? 'Add warehouse' : 'Add location'}</button>} />
      <div className="space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {error && <Notice>{error}</Notice>}
        {message && <Notice onClose={() => setMessage('')}>{message}</Notice>}
        {!data && !error && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Loading…</p>}
        {data && !canManage && view !== 'history' && <Notice tone="info">You can view the locations your access covers. Changes are made by a headquarters administrator.</Notice>}

        {data && view === 'overview' && <>
          <BranchesSummary data={data} onCreate={canManage ? () => setDialog({ kind: 'location' }) : null} />
          <Notice tone="warning">Sales, stock, purchasing and finance are still recorded at the main store. Locations, franchises and staff access can be set up now. Per-location billing, stock and reports are not available yet.</Notice>
          <section aria-label="Branch cards" className="space-y-3">
            <div className="flex items-center justify-between"><h2 className="text-sm font-semibold text-gray-900">All branches</h2><Link href="/admin/locations/manage" className={smallButton}>Manage</Link></div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.locations.filter((l) => l.status !== 'archived').map((l) => <BranchCard key={l.id} data={data} l={l} onOpen={openBranch} opening={opening === l.id} />)}
            </div>
          </section>
        </>}

        {data && (view === 'manage' || view === 'warehouses') && <Panel>
          <div className="flex flex-wrap gap-3 border-b border-gray-100 p-4">
            <input className={`${inputClass} max-w-xs`} placeholder="Search name, code or city" value={filter.q} onChange={(e) => setFilter((f) => ({ ...f, q: e.target.value }))} aria-label="Search locations" />
            {view === 'manage' && <select className={`${inputClass} max-w-[14rem]`} value={filter.type} onChange={(e) => setFilter((f) => ({ ...f, type: e.target.value }))} aria-label="Location type"><option value="">All types</option>{Object.entries(data.location_types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}
            <select className={`${inputClass} max-w-[10rem]`} value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))} aria-label="Status"><option value="">Any status</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="archived">Archived</option></select>
          </div>
          <LocationsTable data={data} rows={rows} canManage={canManage} empty={view === 'warehouses' ? 'No warehouses yet.' : 'No locations match.'}
            onEdit={(row) => setDialog({ kind: 'location', row })} onStatus={(row, status) => setDialog({ kind: 'status', row, status })} onRegisters={(row) => setDialog({ kind: 'registers', row })} />
          {view === 'warehouses' && rows.length > 0 && <div className="border-t border-gray-100 p-4 text-sm text-gray-600">
            {rows.map((w) => { const supplied = data.locations.filter((l) => Number(l.supplying_warehouse_id) === Number(w.id)); return <p key={w.id}><strong>{w.name}</strong> supplies: {supplied.length ? supplied.map((s) => s.name).join(', ') : 'no stores yet'}</p>; })}
          </div>}
        </Panel>}

        {data && view === 'franchises' && <Panel>
          <Table head={['Operator', 'Legal entity', 'Agreement', 'Stores', 'Status', '']} empty={data.franchise_operators.length ? null : 'No franchise operators yet.'}>
            {data.franchise_operators.map((o) => {
              const stores = data.locations.filter((l) => Number(l.franchise_operator_id) === Number(o.id));
              return (
                <tr key={o.id} className="align-top">
                  <td className="px-4 py-3"><p className="font-semibold text-gray-900">{o.name}</p><p className="text-xs text-gray-500">{o.code}{o.owner_name ? ` · ${o.owner_name}` : ''}</p></td>
                  <td className="px-4 py-3 text-gray-700">{lookup(data.legal_entities, o.legal_entity_id, 'legal_name') || '—'}</td>
                  <td className="px-4 py-3 text-gray-700">{o.agreement_start || o.agreement_end ? `${o.agreement_start || '…'} → ${o.agreement_end || '…'}` : '—'}{o.renewal_date && <p className="text-xs text-gray-500">Renewal {o.renewal_date}</p>}</td>
                  <td className="px-4 py-3 text-gray-700">{stores.length ? stores.map((s) => s.name).join(', ') : '—'}</td>
                  <td className="px-4 py-3">
                    {canManage
                      ? <select className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs" value={o.status} aria-label={`Status of ${o.name}`} onChange={async (e) => { try { await post('operator_status', { id: o.id, status: e.target.value }); await reload(); } catch (err) { setMessage(err.error || 'Could not change status.'); } }}>
                        {['prospect', 'active', 'suspended', 'terminated', 'archived'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      : <Status value={o.status} />}
                  </td>
                  <td className="px-4 py-3 text-right">{canManage && <button type="button" className={smallButton} onClick={() => setDialog({ kind: 'operator', row: o })}><Pencil className="h-3.5 w-3.5" aria-hidden />Edit</button>}</td>
                </tr>
              );
            })}
          </Table>
          <p className="border-t border-gray-100 px-4 py-3 text-xs text-gray-500">Royalties, franchise fees and franchise accounting are not set up. They need an agreed commercial and accounting policy first.</p>
        </Panel>}

        {data && view === 'regions' && <Panel>
          <Table head={['Region', 'Inside', 'Locations', '']} empty={data.regions.length ? null : 'No regions yet.'}>
            {data.regions.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3"><p className="font-semibold text-gray-900">{r.name}</p><p className="text-xs text-gray-500">{r.code}</p></td>
                <td className="px-4 py-3 text-gray-700">{lookup(data.regions, r.parent_id) || '—'}</td>
                <td className="px-4 py-3 text-gray-700">{data.locations.filter((l) => Number(l.region_id) === Number(r.id)).map((l) => l.name).join(', ') || '—'}</td>
                <td className="px-4 py-3 text-right">{canManage && <button type="button" className={smallButton} onClick={() => setDialog({ kind: 'region', row: r })}><Pencil className="h-3.5 w-3.5" aria-hidden />Edit</button>}</td>
              </tr>
            ))}
          </Table>
        </Panel>}

        {data && view === 'companies' && <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Legal entities" actions={canManage && <button type="button" className={smallButton} onClick={() => setDialog({ kind: 'entity' })}><Plus className="h-3.5 w-3.5" aria-hidden />Add</button>}>
            <Table head={['Entity', 'Ownership', 'PAN/VAT', '']}>
              {data.legal_entities.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3"><p className="font-semibold text-gray-900">{e.legal_name}</p><p className="text-xs text-gray-500">{e.code}</p></td>
                  <td className="px-4 py-3 capitalize text-gray-700">{e.ownership}</td>
                  <td className="px-4 py-3 text-gray-700">{e.pan_vat_number || '—'}</td>
                  <td className="px-4 py-3 text-right">{canManage && <button type="button" className={smallButton} onClick={() => setDialog({ kind: 'entity', row: e })}>Edit</button>}</td>
                </tr>
              ))}
            </Table>
          </Panel>
          <Panel title="Brands" actions={canManage && <button type="button" className={smallButton} onClick={() => setDialog({ kind: 'brand' })}><Plus className="h-3.5 w-3.5" aria-hidden />Add</button>}>
            <Table head={['Brand', 'Code', '']}>
              {data.brands.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-semibold text-gray-900">{b.name}</td>
                  <td className="px-4 py-3 text-gray-700">{b.code}</td>
                  <td className="px-4 py-3 text-right">{canManage && <button type="button" className={smallButton} onClick={() => setDialog({ kind: 'brand', row: b })}>Edit</button>}</td>
                </tr>
              ))}
            </Table>
          </Panel>
        </div>}

        {data && view === 'access' && <Panel actions={<label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={grantHistory} onChange={(e) => setGrantHistory(e.target.checked)} />Show removed access</label>}
          title="Granted access" description="Staff without a grant keep today’s access: administrators the whole organization, everyone else the main store.">
          <Table head={['Staff member', 'Access role', 'Covers', 'Granted', 'Status', '']} empty={grants && !grants.length ? 'No location access granted yet. Everyone works at the main store.' : null}>
            {(grants || []).map((g) => (
              <tr key={g.id} className="align-top">
                <td className="px-4 py-3"><p className="font-semibold text-gray-900">{g.full_name}</p><p className="text-xs text-gray-500">{g.username} · {g.job_role}</p></td>
                <td className="px-4 py-3 text-gray-700">{data.access_roles[g.access_role] || g.access_role}{Number(g.is_primary) === 1 && <p className="text-xs text-gray-500">Primary</p>}</td>
                <td className="px-4 py-3 text-gray-700">{scopeName(g)}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{when(g.granted_at)}{g.granted_by_name ? ` by ${g.granted_by_name}` : ''}</td>
                <td className="px-4 py-3 text-xs">{g.revoked_at ? <span className="text-gray-500">Removed {when(g.revoked_at)}{g.revoked_by_name ? ` by ${g.revoked_by_name}` : ''}</span> : <Status value="active" />}</td>
                <td className="px-4 py-3 text-right">{canManage && !g.revoked_at && <button type="button" className={smallButton} onClick={() => revoke(g)}>Remove</button>}</td>
              </tr>
            ))}
          </Table>
          {!grants && <p className="px-4 py-6 text-sm text-gray-500"><Users className="mr-1 inline h-4 w-4" aria-hidden />Loading access…</p>}
        </Panel>}

        {view === 'history' && <Panel>
          <Table head={['When', 'Who', 'Change']} empty={audit && !audit.length ? 'No changes recorded yet.' : null}>
            {(audit || []).map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-600">{when(a.created_at)}</td>
                <td className="px-4 py-3 text-gray-700">{a.actor_name || '—'}</td>
                <td className="px-4 py-3 text-gray-700"><span className="mr-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs font-semibold">{a.action.replace(/_/g, ' ')}</span>{a.summary}</td>
              </tr>
            ))}
          </Table>
        </Panel>}
      </div>

      {data && dialog?.kind === 'location' && <LocationDialog data={data} row={dialog.row || null} preset={dialog.preset ? { location_type: dialog.preset } : null} onClose={() => setDialog(null)} reload={reloadAll} />}
      {data && dialog?.kind === 'status' && <StatusDialog row={dialog.row} status={dialog.status} onClose={() => setDialog(null)} reload={reloadAll} />}
      {data && dialog?.kind === 'registers' && <RegisterDialog data={data} row={dialog.row} onClose={() => setDialog(null)} reload={reloadAll} />}
      {data && dialog?.kind === 'operator' && <OperatorDialog data={data} row={dialog.row} onClose={() => setDialog(null)} reload={reloadAll} />}
      {data && ['region', 'entity', 'brand'].includes(dialog?.kind) && <SimpleDialog kind={dialog.kind} data={data} row={dialog.row} onClose={() => setDialog(null)} reload={reloadAll} />}
      {data && dialog?.kind === 'grant' && <GrantDialog data={data} onClose={() => setDialog(null)} reload={reloadAll} />}
    </div>
  );
}
