'use client';

/**
 * Staff delivery management for one online order: courier details, estimated
 * delivery, remarks, customer-visible updates and the two event-only
 * milestones (out for delivery, delayed). Saves through
 * PATCH /api/admin/retail-online-orders/<id>/delivery, which has no stock,
 * payment or journal effect. Workflow status buttons and fulfilment stay
 * where they were on the order page.
 */
import { useState } from 'react';
import { Truck } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { formatNepalTime } from '@/lib/time-utils';

const FIELDS = [
  ['delivery_partner', 'Delivery partner', 'text', 'e.g. Surkhet Express'],
  ['tracking_number', 'Courier tracking number', 'text', ''],
  ['tracking_url', 'Courier tracking link', 'url', 'https://'],
  ['estimated_delivery_date', 'Estimated delivery date (AD)', 'date', ''],
];

const input = 'mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm';

export default function OrderDeliveryPanel({ order, canManage, onSaved, notify }) {
  const initial = () => Object.fromEntries([...FIELDS.map(([k]) => k), 'delivery_remarks'].map((k) => [k, order[k] || '']));
  const [form, setForm] = useState(initial);
  const [note, setNote] = useState('');
  const [delayReason, setDelayReason] = useState('');
  const [busy, setBusy] = useState(false);
  const closed = order.status === 'CANCELLED';
  const delivered = order.status === 'DELIVERED';
  const outRecorded = (order.events || []).some((e) => e.event === 'OUT_FOR_DELIVERY');

  const save = async (extra = {}) => {
    setBusy(true);
    try {
      const d = await apiJson(`/api/admin/retail-online-orders/${order.id}/delivery`, { method: 'PATCH', body: JSON.stringify({ ...form, ...(note.trim() ? { customer_note: note.trim() } : {}), ...extra }) });
      notify(d.recorded?.length ? 'Delivery update saved. The customer can see it now.' : 'Nothing changed.');
      setNote('');
      setDelayReason('');
      onSaved();
    } catch (e) {
      notify(e?.message || 'Could not save the delivery update.', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="delivery-panel-heading">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-700"><Truck className="h-4 w-4" /></div>
        <div>
          <h2 id="delivery-panel-heading" className="font-semibold text-gray-900">Delivery tracking</h2>
          <p className="mt-0.5 text-sm text-gray-500">What the customer sees on Track order and My orders. Saving here never changes stock, payment or accounts.</p>
        </div>
      </div>
      <fieldset disabled={!canManage || closed || busy} className="space-y-4">
        {order.fulfillment_type === 'DELIVERY' && (
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(([key, label, type, placeholder]) => (
              <label key={key} className="block text-sm font-medium text-gray-700">{label}
                <input type={type} className={input} value={form[key]} placeholder={placeholder} maxLength={key === 'tracking_url' ? 300 : 80}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </label>
            ))}
          </div>
        )}
        <label className="block text-sm font-medium text-gray-700">Delivery remarks (shown to the customer)
          <textarea className={input} rows={2} maxLength={500} value={form.delivery_remarks} onChange={(e) => setForm({ ...form, delivery_remarks: e.target.value })} />
        </label>
        <label className="block text-sm font-medium text-gray-700">Message to the customer (optional, added to their timeline)
          <input className={input} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Your parcel left Birendranagar this morning" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => save()} className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Save delivery details</button>
          {order.fulfillment_type === 'DELIVERY' && order.status === 'SHIPPED' && !outRecorded && (
            <button type="button" onClick={() => save({ milestone: 'OUT_FOR_DELIVERY' })} className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 disabled:opacity-40">Mark out for delivery</button>
          )}
        </div>
        {!delivered && order.status !== 'PENDING' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
            <label className="block text-sm font-medium text-amber-900">Report a delay (reason shown to the customer)
              <input className={input} maxLength={300} value={delayReason} onChange={(e) => setDelayReason(e.target.value)} placeholder="e.g. Heavy rain on the highway; new date Friday" />
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" disabled={!delayReason.trim()} onClick={() => save({ milestone: 'DELIVERY_DELAYED', customer_note: delayReason.trim() })} className="rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 disabled:opacity-40">Report delay</button>
              <button type="button" onClick={() => save({ milestone: 'DELIVERY_ON_TRACK' })} className="rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">Clear delay (back on track)</button>
            </div>
          </div>
        )}
      </fieldset>
      {!canManage && <p className="mt-3 text-xs text-gray-500">You can view delivery details. Updating them needs the manage online orders permission.</p>}
      <p className="mt-3 text-xs text-gray-500">Status steps (processing, packed, shipped) use the buttons below. Delivered is recorded by Fulfill, which posts the sale once.
        {order.delivery_updated_at && <> Details last changed {formatNepalTime(order.delivery_updated_at)}.</>}</p>
    </section>
  );
}
