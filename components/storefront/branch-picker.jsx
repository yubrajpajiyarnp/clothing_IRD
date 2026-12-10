'use client';

import { useEffect, useRef, useState } from 'react';
import { readBag } from '@/lib/store-bag.js';

/**
 * "Available branches" for one exact SKU (shared by every storefront theme).
 * Disabled until the shopper has chosen every specification (variantId set).
 * Asks the server which branches can supply that SKU and quantity and which
 * combine with the bag (Clubbing). Never selects a branch on its own; any
 * change of SKU or quantity clears the choice, and an older answer never
 * overrides a newer one.
 */
export default function BranchPicker({ variantId, quantity, value, onChange, disabled = false, bagVersion = 0 }) {
  const [state, setState] = useState({ key: null, loading: false, data: null, error: '' });
  const request = useRef(0);
  const key = variantId ? `${variantId}:${quantity}:${bagVersion}` : null;

  useEffect(() => {
    onChange(null);
    if (!variantId) return undefined;
    const id = ++request.current;
    setState({ key, loading: true, data: null, error: '' });
    fetch('/api/storefront/branches', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
      body: JSON.stringify({ variant_id: variantId, quantity, lines: readBag() }),
    }).then(async (response) => {
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || 'Could not check branches. Please try again.');
      if (id === request.current) setState({ key, loading: false, data: body, error: '' });
    }).catch((error) => { if (id === request.current) setState({ key, loading: false, data: null, error: error.message }); });
    return undefined;
    // onChange is a state setter from the parent; key carries every input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const branches = state.key === key ? state.data?.branches || [] : [];
  const blocked = branches.filter((b) => !b.selectable);
  const selectable = branches.filter((b) => b.selectable);
  let note = '';
  if (!variantId) note = 'Select size, colour and other specifications to check branch availability.';
  else if (state.loading || state.key !== key) note = 'Checking branches…';
  else if (state.error) note = state.error;
  else if (!branches.length) note = 'Out of stock at every branch for this quantity.';
  else if (!selectable.length) note = blocked.find((b) => b.message)?.message || 'Not available for your bag right now.';

  return <div className="branch-picker">
    <label>
      <span>Available branches</span>
      <select value={value ?? ''} disabled={disabled || !variantId || !selectable.length} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
        <option value="">{selectable.length ? 'Choose a branch' : '—'}</option>
        {branches.map((b) => <option key={b.id} value={b.id} disabled={!b.selectable}>{b.name}{b.status === 'incompatible' ? ' · cannot combine with your bag' : b.status === 'pending' ? ' · being confirmed' : ''}</option>)}
      </select>
    </label>
    {note && <p className="branch-picker-note" role="status">{note}</p>}
    {selectable.length > 0 && blocked.some((b) => b.status === 'incompatible') && <p className="branch-picker-note">{blocked.find((b) => b.status === 'incompatible').message}</p>}
  </div>;
}
