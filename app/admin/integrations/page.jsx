'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, ChevronDown, KeyRound, Loader2, Plug, Receipt, RefreshCw, Save } from 'lucide-react';
import AdminLayout from '@/components/admin/admin-layout';
import { apiJson } from '@/lib/authed-fetch';
import { Notice, PageHeader, Panel, Toggle, primaryButton, secondaryButton, smallButton } from '@/components/commerce/catalog-ui';
import { useAuth } from '@/lib/auth-context';
import SupportIntegration from '@/components/support/support-integration';
import IntegrationDialog from '@/components/integrations/integration-dialog';
import HardwareSection from '@/components/hardware/hardware-section';

const STATUS_TONE = {
  default: 'bg-indigo-50 text-indigo-800 ring-indigo-200', active: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  inactive: 'bg-gray-100 text-gray-700 ring-gray-200', not_configured: 'bg-gray-100 text-gray-600 ring-gray-200',
  configuration_required: 'bg-amber-50 text-amber-900 ring-amber-200', connection_failed: 'bg-red-50 text-red-800 ring-red-200',
};
const LOGO_TONE = { dynamic_qr: 'bg-gray-900 text-white', fonepay: 'bg-red-600 text-white', nepalpay: 'bg-blue-700 text-white' };
const when = (value) => (value ? new Date(value).toLocaleString() : 'Never');

function Fact({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 text-xs">
      <dt className="text-gray-500">{label}</dt>
      <dd className="text-right font-medium text-gray-900">{children}</dd>
    </div>
  );
}

function IntegrationCard({ item, onOpen }) {
  const health = item.health || {};
  const healthText = health.last_test_ok == null ? 'Not tested' : health.last_test_ok ? 'Passed' : 'Failed';
  return (
    <article className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold ${LOGO_TONE[item.id] || 'bg-gray-200 text-gray-800'}`}>{item.short}</span>
          <div>
            <h3 className="text-base font-semibold text-gray-900">{item.name}</h3>
            {item.built_in && <p className="text-xs font-medium text-gray-500">Built in · no subscription</p>}
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${STATUS_TONE[item.status] || STATUS_TONE.inactive}`}>{item.status_label}</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-gray-600">{item.description}</p>
      {item.status_detail && <p className="mt-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">{item.status_detail}</p>}
      <dl className="mt-3 divide-y divide-gray-100 border-t border-gray-100">
        <Fact label="Configuration">{item.configured ? 'Saved' : 'Not saved'}</Fact>
        <Fact label="Activation">{item.enabled ? 'On' : 'Off'}</Fact>
        <Fact label="Verification">{item.verification_label}</Fact>
        <Fact label="Environment">{item.environment === 'sandbox' ? 'Sandbox' : 'Production'}</Fact>
        <Fact label="POS">{item.pos_enabled ? 'Available' : 'Off'}</Fact>
        <Fact label="Online checkout">{item.online_enabled ? 'Available' : 'Off'}</Fact>
        <Fact label="Connection health">{healthText}</Fact>
        <Fact label="Last successful connection">{when(health.last_success_at)}</Fact>
        <Fact label="Last configuration update">{when(item.updated_at)}</Fact>
      </dl>
      <button type="button" onClick={() => onOpen(item.id)} className={`${item.configured ? secondaryButton : primaryButton} mt-4 w-full`}>
        {item.configured ? 'Manage' : 'Configure'}
      </button>
    </article>
  );
}

function RoutingPanel({ routing, cards, onSaved }) {
  const [draft, setDraft] = useState(routing);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  useEffect(() => { setDraft(routing); }, [routing]);
  const name = (id) => cards.find((c) => c.id === id)?.name || id;
  const move = (channel, index, delta) => setDraft((d) => {
    const list = [...d[channel]];
    const to = index + delta;
    if (to < 0 || to >= list.length) return d;
    [list[index], list[to]] = [list[to], list[index]];
    return { ...d, [channel]: list };
  });
  const save = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const out = await apiJson('/api/admin/integrations/routing', { method: 'PUT', body: JSON.stringify(draft) });
      setMessage({ tone: 'success', text: 'Payment routing saved.' });
      onSaved(out.routing);
    } catch (e) {
      setMessage({ tone: 'error', text: e.error || 'Could not save payment routing.' });
    } finally { setBusy(false); }
  };
  if (!draft) return null;
  return (
    <Panel title="Payment routing" description="Which provider issues the QR first, per channel. A provider is used only when it is on and connected; otherwise the next one is tried.">
      <div className="space-y-4 p-5">
        <div className="grid gap-4 md:grid-cols-2">
          {[['pos', 'POS (counter)'], ['online', 'Online checkout']].map(([channel, label]) => (
            <div key={channel}>
              <p className="mb-2 text-sm font-semibold text-gray-900">{label}</p>
              <ol className="space-y-1.5">
                {draft[channel].map((id, index) => (
                  <li key={id} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm">
                    <span><span className="mr-2 text-gray-400">{index + 1}.</span>{name(id)}</span>
                    <span className="flex gap-1">
                      <button type="button" className={smallButton} aria-label={`Move ${name(id)} up`} onClick={() => move(channel, index, -1)} disabled={index === 0}><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" className={smallButton} aria-label={`Move ${name(id)} down`} onClick={() => move(channel, index, 1)} disabled={index === draft[channel].length - 1}><ArrowDown className="h-3.5 w-3.5" /></button>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <Toggle checked={draft.fallback_to_dynamic_qr} onChange={(v) => setDraft((d) => ({ ...d, fallback_to_dynamic_qr: v }))}
          label="Fall back to Dynamic QR when an automatic provider is unavailable"
          description="New payments use your merchant QR with manual verification. A QR already issued is never moved to another provider." />
        {message && <Notice tone={message.tone} onClose={() => setMessage(null)}>{message.text}</Notice>}
        <button type="button" className={primaryButton} onClick={save} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save routing</button>
      </div>
    </Panel>
  );
}

export default function IntegrationsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [notice, setNotice] = useState(null);
  // /admin/integrations?hardware=printer (from Printer & documents) opens that panel.
  const [hardwareLink] = useState(() => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('hardware')));

  const load = useCallback(() => apiJson('/api/admin/integrations')
    .then((out) => { setData(out); setError(''); })
    .catch((e) => setError(e.error || 'Could not load integrations.')), []);
  useEffect(() => { load(); }, [load]);

  const reencrypt = async () => {
    try {
      const out = await apiJson('/api/admin/integrations/reencrypt', { method: 'POST', body: '{}' });
      setNotice({ tone: 'success', text: `${out.reencrypted} credential(s) re-encrypted with the current key.` });
    } catch (e) {
      setNotice({ tone: 'error', text: e.error || 'Could not re-encrypt credentials.' });
    }
  };

  const payment = data?.categories?.find((c) => c.id === 'payment');
  return (
    <AdminLayout>
      <PageHeader icon={Plug} title="Integration" description="Connect payment providers and other services. Credentials are encrypted on the server and never shown again."
        actions={<>
          <Link href="/admin/integrations/transactions" className={secondaryButton}><Receipt className="h-4 w-4" /> Payment transactions</Link>
          <button type="button" className={secondaryButton} onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</button>
        </>} />
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {error && <Notice>{error}</Notice>}
        {notice && <Notice tone={notice.tone} onClose={() => setNotice(null)}>{notice.text}</Notice>}
        {data?.vault && !data.vault.ready && (
          <Notice tone="warning">
            Provider credentials cannot be saved yet: the server has no encryption key. Set <code>INTEGRATION_ENCRYPTION_KEY</code> (32 random bytes, hex or base64) in the server environment and restart. Dynamic QR works without it.
          </Notice>
        )}
        {data?.vault?.ready && data.vault.previousKey && (
          <Notice tone="info">
            A previous encryption key is configured. <button type="button" className="font-semibold underline" onClick={reencrypt}><KeyRound className="mr-1 inline h-3.5 w-3.5" />Re-encrypt all credentials</button> with the current key, then remove <code>INTEGRATION_ENCRYPTION_KEY_PREVIOUS</code>.
          </Notice>
        )}
        {!data && !error && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
        {data?.categories?.map((category) => (
          <details key={category.id} open={category.id === 'payment' || (category.id === 'hardware' && Boolean(hardwareLink))} className="group rounded-2xl border border-gray-200 bg-gray-50/60">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4">
              <span>
                <span className="block text-base font-semibold text-gray-900">{category.name}</span>
                <span className="block text-sm text-gray-500">{category.description}</span>
              </span>
              <span className="flex items-center gap-2 text-xs text-gray-500">
                {category.id === 'hardware' ? 'Printer, scanner, cash drawer' : category.integrations.length ? `${category.integrations.length} available` : 'None yet'}
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </span>
            </summary>
            <div className="space-y-5 px-5 pb-5">
              {category.id === 'hardware' ? (
                <HardwareSection initialOpen={hardwareLink === 'printer' ? 'printer-configure' : ['scanner', 'drawer'].includes(hardwareLink) ? hardwareLink : null} />
              ) : category.integrations.length ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {category.integrations.map((item) => <IntegrationCard key={item.id} item={item} onOpen={setOpen} />)}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-500">No {category.name.toLowerCase()} are available yet. They will appear here when they are added.</p>
              )}
            </div>
          </details>
        ))}
        {user?.role === 'admin' && <SupportIntegration />}
        {payment && <RoutingPanel routing={data.routing} cards={payment.integrations} onSaved={(routing) => setData((d) => ({ ...d, routing }))} />}
      </div>
      {open && <IntegrationDialog id={open} bankAccounts={data?.bank_accounts || []} onClose={() => setOpen(null)} onChanged={load} />}
    </AdminLayout>
  );
}
