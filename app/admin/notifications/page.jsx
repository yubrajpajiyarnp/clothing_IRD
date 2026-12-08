'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BellDot, CheckCheck, Loader2, RotateCcw, Search } from 'lucide-react';
import AdminLayout from '@/components/admin/admin-layout';
import { apiJson } from '@/lib/authed-fetch';
import { NOTIFICATION_KINDS, directionTone, displayCents, eventTitle, formatNpr, methodLabel } from '@/lib/notification-speech.js';
import { Notice, PageHeader, inputClass, secondaryButton } from '@/components/commerce/catalog-ui';
import { TONE_CLASSES, ToneIcon, useNotifications } from '@/components/notifications/notification-provider.jsx';

const PAGE = 40;
const EMPTY_FILTERS = { kind: '', direction: '', from: '', to: '', q: '', unread: false };

function query(filters, before) {
  const params = new URLSearchParams({ limit: String(PAGE) });
  for (const [key, value] of Object.entries(filters)) {
    if (key === 'unread') { if (value) params.set('unread', '1'); } else if (value) params.set(key, value);
  }
  if (before) params.set('before', String(before));
  return `/api/notifications?${params}`;
}

const when = (iso) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kathmandu', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Full notification history for the signed-in staff member. */
export default function NotificationHistoryPage() {
  const live = useNotifications();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState([]);
  const [kinds, setKinds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (append = false, before = null) => {
    setLoading(true); setError('');
    try {
      const data = await apiJson(query(filters, before));
      setKinds(data.kinds || []);
      setRows((current) => (append ? [...current, ...data.items] : data.items));
      setMore(data.items.length === PAGE);
    } catch (e) {
      setError(e.error || 'Could not load notifications.');
    } finally {
      setLoading(false);
    }
  }, [filters]);
  useEffect(() => { load(); }, [load]);

  // New live events join the top of an unfiltered list.
  const unfiltered = useMemo(() => JSON.stringify(filters) === JSON.stringify(EMPTY_FILTERS), [filters]);
  const liveItems = live?.items;
  useEffect(() => {
    if (!unfiltered || !liveItems?.length) return;
    setRows((current) => {
      const top = current[0]?.id || 0;
      const fresh = liveItems.filter((item) => item.id > top);
      return fresh.length ? [...fresh, ...current] : current;
    });
  }, [liveItems, unfiltered]);

  useEffect(() => {
    const timer = setTimeout(() => setFilters((current) => (current.q === search.trim() ? current : { ...current, q: search.trim() })), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const set = (key) => (event) => setFilters((current) => ({ ...current, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));
  const open = (row) => {
    if (!row.read) {
      setRows((current) => current.map((item) => (item.id === row.id ? { ...item, read: true } : item)));
      live?.markRead([row.id]);
      apiJson('/api/notifications', { method: 'POST', body: JSON.stringify({ ids: [row.id] }) }).catch(() => {});
    }
  };
  const markAll = async () => {
    await live?.markAllRead();
    setRows((current) => current.map((item) => ({ ...item, read: true })));
  };
  const href = (link) => live?.href(link) ?? link;

  return (
    <AdminLayout>
      <PageHeader icon={BellDot} title="Notifications" description="Every sale, refund and payment you are allowed to see, as it happened."
        actions={<>
          <button type="button" className={secondaryButton} onClick={() => load()} disabled={loading}><RotateCcw className="h-4 w-4" aria-hidden />Refresh</button>
          <button type="button" className={secondaryButton} onClick={markAll} disabled={!live?.unread}><CheckCheck className="h-4 w-4" aria-hidden />Mark all read</button>
        </>} />
      <div className="space-y-4 p-4 sm:p-6 lg:p-8">
        <Notice onClose={() => setError('')}>{error}</Notice>
        <section aria-label="Filters" className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.9fr_0.8fr_0.8fr_auto] lg:items-end">
          <label className="block"><span className="mb-1 block text-xs font-medium text-gray-600">Reference</span>
            <span className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="INV-0042, COL-…" className={`${inputClass} pl-9`} /></span></label>
          <label className="block"><span className="mb-1 block text-xs font-medium text-gray-600">Type</span>
            <select className={inputClass} value={filters.kind} onChange={set('kind')}>
              <option value="">All types</option>
              {kinds.map((kind) => <option key={kind} value={kind}>{NOTIFICATION_KINDS[kind]?.label || kind}</option>)}
            </select></label>
          <label className="block"><span className="mb-1 block text-xs font-medium text-gray-600">Money</span>
            <select className={inputClass} value={filters.direction} onChange={set('direction')}>
              <option value="">In and out</option><option value="in">Money in</option><option value="out">Money out</option><option value="neutral">No money moved</option>
            </select></label>
          <label className="block"><span className="mb-1 block text-xs font-medium text-gray-600">From</span>
            <input type="date" className={inputClass} value={filters.from} max={filters.to || undefined} onChange={set('from')} /></label>
          <label className="block"><span className="mb-1 block text-xs font-medium text-gray-600">To</span>
            <input type="date" className={inputClass} value={filters.to} min={filters.from || undefined} onChange={set('to')} /></label>
          <label className="flex h-10 items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={filters.unread} onChange={set('unread')} className="h-4 w-4 accent-indigo-600" />Unread only</label>
        </section>

        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr><th className="px-4 py-3 font-semibold">Transaction</th><th className="px-4 py-3 font-semibold">Reference</th><th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">By</th><th className="px-4 py-3 font-semibold">Date and time</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 text-right font-semibold">Amount</th></tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const tone = TONE_CLASSES[directionTone(row.direction)];
                  const link = href(row.link);
                  const sign = row.direction === 'in' ? '+' : row.direction === 'out' ? '−' : '';
                  return <tr key={row.id} className={`border-t border-gray-100 ${row.read ? '' : 'bg-indigo-50/40'}`}>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-3">
                        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${tone.chip}`}><ToneIcon direction={row.direction} className="h-3.5 w-3.5" /></span>
                        <span className="min-w-0">
                          {link ? <a href={link} onClick={() => open(row)} className={`block truncate hover:underline ${row.read ? 'font-medium text-gray-800' : 'font-semibold text-gray-900'}`}>{eventTitle(row)}</a>
                            : <button type="button" onClick={() => open(row)} className={`block truncate text-left ${row.read ? 'font-medium text-gray-800' : 'font-semibold text-gray-900'}`}>{eventTitle(row)}</button>}
                          <span className="block text-xs text-gray-500">{NOTIFICATION_KINDS[row.kind]?.label}{!row.read && <span className="ml-2 font-semibold text-indigo-600">Unread</span>}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{row.reference || '—'}</td>
                    <td className="px-4 py-3 text-gray-700">{methodLabel(row.payment_method)}</td>
                    <td className="px-4 py-3 text-gray-700">{row.actor_name || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">{when(row.occurred_at)}</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">{String(row.status).replaceAll('_', ' ').toLowerCase()}</span></td>
                    <td className={`px-4 py-3 text-right font-semibold tabular-nums ${tone.amount}`}>{sign}{formatNpr(displayCents(row))}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          {loading && <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-gray-400" aria-label="Loading" /></div>}
          {!loading && !rows.length && <p className="px-4 py-12 text-center text-sm text-gray-500">{unfiltered ? 'No notifications yet. Completed sales, refunds and payments appear here.' : 'No notifications match these filters.'}</p>}
          {!loading && more && <div className="border-t border-gray-100 p-3 text-center"><button type="button" className={secondaryButton} onClick={() => load(true, rows[rows.length - 1]?.id)}>Load older</button></div>}
        </section>
      </div>
    </AdminLayout>
  );
}
