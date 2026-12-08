'use client';

/**
 * Sidebar branch switcher, the tab's location context, and the notice for
 * pages that are not split by branch yet.
 *
 * The choice is only a request: the server checks it against the user's grants
 * on PUT and again on every call (the X-Location-Scope header this tab sends).
 * Options come from the server, so a user is never offered a branch outside
 * their access, and "All locations" cannot record sales or cash (409 branch_required).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Building2, Check, ChevronsUpDown, Layers, Search, Store, Warehouse } from 'lucide-react';
import { apiJson, setLocationScopeHeader } from '@/lib/authed-fetch';

/* ------------------------------------------------------------- guards -- */
// Screens with work that a branch switch would lose (an open bill, a held
// sale being edited) register a guard that returns a reason to refuse.
const guards = new Set();
export function registerBranchGuard(fn) { guards.add(fn); return () => guards.delete(fn); }
function blockingReason() {
  for (const fn of guards) { try { const reason = fn(); if (reason) return reason; } catch { /* ignore a broken guard */ } }
  return null;
}

export function useLocationScope(enabled) {
  const [state, setState] = useState(null);
  // Bumped after a switch so the page remounts and reloads its data for the new branch.
  const [version, setVersion] = useState(0);
  const apply = useCallback((next) => { setLocationScopeHeader(next?.current?.value || null); setState(next); }, []);
  const load = useCallback(() => {
    if (!enabled) return;
    apiJson('/api/admin/locations/scope').then(apply).catch(() => setState(null));
  }, [apply, enabled]);
  useEffect(() => {
    load();
    window.addEventListener('shop99:locations-changed', load);
    return () => window.removeEventListener('shop99:locations-changed', load);
  }, [load]);
  const change = useCallback(async (scope) => {
    const next = await apiJson('/api/admin/locations/scope', { method: 'PUT', body: JSON.stringify({ scope }) });
    apply(next);
    setVersion((v) => v + 1);
    window.dispatchEvent(new Event('shop99:location-scope'));
    return next;
  }, [apply]);
  return { state, change, version };
}

const TYPE_LABEL = {
  retail_store: 'Store', franchise_store: 'Franchise store', warehouse: 'Warehouse', distribution_centre: 'Distribution centre',
  fulfillment_centre: 'Fulfilment centre', temporary_outlet: 'Temporary outlet',
};
function describeOption(o) {
  if (o.kind === 'all') return 'Consolidated view · no billing';
  if (o.kind !== 'location') return o.group;
  const owner = o.ownership === 'franchise' ? 'Franchise' : 'Company';
  return [o.is_main ? 'Main store' : TYPE_LABEL[o.location_type] || 'Location', owner, o.status === 'suspended' ? 'Suspended' : null].filter(Boolean).join(' · ');
}
function OptionIcon({ option }) {
  if (option.kind === 'all') return <Layers aria-hidden />;
  if (option.kind !== 'location') return <Building2 aria-hidden />;
  return ['warehouse', 'distribution_centre', 'fulfillment_centre'].includes(option.location_type) ? <Warehouse aria-hidden /> : <Store aria-hidden />;
}

/**
 * Directly under the sidebar branding. `rail` = collapsed sidebar (icon only,
 * menu opens to the side). Hidden for single-location businesses.
 */
export function BranchSwitcher({ state, change, rail = false, isDirty }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  // Branches, plus "All" and region/franchise groups. The organization and legal-entity
  // scopes repeat "All locations" in a one-company business, so the sidebar leaves them out.
  const options = useMemo(() => (state?.options || []).filter((o) => !/^(organization|legal_entity):/.test(o.value)), [state]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => `${o.label} ${o.code || ''} ${describeOption(o)}`.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    setTimeout(() => searchRef.current?.focus(), 0);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  useEffect(() => { setActive(0); }, [query, open]);

  if (!state || state.location_count <= 1) return null;
  const current = state.current;
  const name = current.branch?.name || current.label;
  const searchable = options.length > 6;

  if (!state.can_switch) {
    return (
      <div className={`erp-branch${rail ? ' erp-branch--rail' : ''}`}>
        <div className="erp-branch__button is-fixed" title={`Current branch: ${name}`}>
          <Store aria-hidden />
          {!rail && <span className="erp-branch__text"><small>Current branch</small><strong>{name}</strong></span>}
        </div>
      </div>
    );
  }

  const choose = async (option) => {
    if (!option || option.value === current.value) { setOpen(false); return; }
    const reason = blockingReason();
    if (reason) { setError(reason); return; }
    if (isDirty?.() && !window.confirm('Switching branch reloads this page. Unsaved changes on it will be lost. Switch anyway?')) return;
    setBusy(true); setError('');
    try { await change(option.value); setOpen(false); setQuery(''); }
    catch (err) { setError(err.error || 'Could not change branch.'); }
    finally { setBusy(false); }
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(filtered.length - 1, i + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    if (e.key === 'Enter') { e.preventDefault(); choose(filtered[active]); }
  };

  return (
    <div ref={rootRef} className={`erp-branch${rail ? ' erp-branch--rail' : ''}`} onKeyDown={onKey}>
      <button type="button" className="erp-branch__button" aria-haspopup="listbox" aria-expanded={open}
        title={rail ? `Current branch: ${name}` : undefined} onClick={() => { setError(''); setOpen((v) => !v); }}>
        {current.branch ? <Store aria-hidden /> : <Layers aria-hidden />}
        {!rail && <span className="erp-branch__text"><small>Current branch</small><strong>{name}</strong></span>}
        {!rail && <ChevronsUpDown aria-hidden className="erp-branch__chevron" />}
        {rail && <span className="sr-only">Current branch: {name}. Change branch</span>}
      </button>
      {error && !open && <p role="alert" className="erp-branch__error">{error}</p>}
      {open && (
        <div className="erp-branch__menu">
          {searchable && (
            <label className="erp-branch__search">
              <Search aria-hidden />
              <span className="sr-only">Search branches</span>
              <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search branches" />
            </label>
          )}
          {!searchable && <input ref={searchRef} className="sr-only" aria-hidden tabIndex={-1} readOnly />}
          <ul role="listbox" aria-label="Branches">
            {filtered.map((o, i) => {
              const selected = o.value === current.value;
              return (
                <li key={o.value} role="option" aria-selected={selected}>
                  <button type="button" disabled={busy} className={`${i === active ? 'is-active ' : ''}${selected ? 'is-selected' : ''}`}
                    onMouseEnter={() => setActive(i)} onClick={() => choose(o)}>
                    <OptionIcon option={o} />
                    <span className="erp-branch__text"><strong>{o.kind === 'location' ? o.name : o.label}</strong><small>{describeOption(o)}</small></span>
                    {selected && <Check aria-hidden className="erp-branch__check" />}
                  </button>
                </li>
              );
            })}
            {!filtered.length && <li className="erp-branch__empty">No branch matches.</li>}
          </ul>
          {error && <p role="alert" className="erp-branch__error">{error}</p>}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- notice -- */
// Pages whose data follows the selected branch. Everything else still shows the whole company.
const BRANCH_AWARE = /^\/(admin|cashier)\/(billing|pos|retail-sales-history|cash-drawer|retail-registers|locations)(\/|$)/;
const NEEDS_BRANCH = /^\/(admin|cashier)\/(billing|pos|cash-drawer)(\/|$)/;

export function LocationNotice({ state, pathname }) {
  if (!state || state.location_count <= 1 || !pathname) return null;
  if (BRANCH_AWARE.test(pathname)) {
    if (NEEDS_BRANCH.test(pathname) && !state.current.branch) {
      return <div role="status" className="erp-location-notice">Choose a branch in the sidebar to bill or use a register. “{state.current.label}” is for viewing only.</div>;
    }
    return null;
  }
  if (!state.legacy_modules) {
    return <div role="status" className="erp-location-notice is-blocked">This page is not split by branch yet, so it is available only to staff who cover every branch. Billing, sales history and Registers &amp; cash work for your branch.</div>;
  }
  const main = state.legacy_location?.name || 'the main store';
  if (Number(state.operational_count || 1) > 1) {
    if (state.current.value === 'all' && state.org_wide) return null;
    return <div role="status" className="erp-location-notice">This page is not split by branch yet. It shows every branch’s records, not only {state.current.label}.</div>;
  }
  // Only the main store holds records so far, so a selection that includes it is accurate.
  if (state.current.location_ids?.includes(Number(state.legacy_location?.id))) return null;
  return <div role="status" className="erp-location-notice">This page is not split by branch yet. It shows {main}’s records, not the branch you selected.</div>;
}
