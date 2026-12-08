'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { CheckCircle2, History, Loader2, Plug, PlugZap, QrCode, RotateCcw, Save, Upload, X } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { inspectMerchantQr, readQrImage } from '@/lib/payment-qr';
import { Notice, Toggle, inputClass, primaryButton, secondaryButton, smallButton, textareaClass } from '@/components/commerce/catalog-ui';

const ACTION_LABEL = {
  saved: 'Saved', updated: 'Updated', credentials_rotated: 'Credentials replaced', reset: 'Reset', enabled: 'Turned on', disabled: 'Turned off',
  switched: 'Switches changed', test_passed: 'Test passed', test_failed: 'Test failed', qr_replaced: 'Merchant QR changed',
};

function Field({ field, value, secret, bankAccounts, onChange, onClearSecret }) {
  const id = `int-${field.key}`;
  const label = <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-800">{field.label}{field.required && <span className="text-red-600"> *</span>}</label>;
  if (field.type === 'boolean') {
    return <Toggle checked={String(value) === 'true'} onChange={(v) => onChange(v ? 'true' : 'false')} label={field.label} description={field.help} />;
  }
  if (field.type === 'bank_account') {
    return (
      <div>{label}
        <select id={id} className={inputClass} value={value || ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Primary bank account (default)</option>
          {bankAccounts.map((b) => <option key={b.id} value={b.id}>{b.name}{b.account_number ? ` · ${b.account_number}` : ''}</option>)}
        </select>
        {field.help && <p className="mt-1 text-xs text-gray-500">{field.help}</p>}
      </div>
    );
  }
  if (field.type === 'select') {
    return (
      <div>{label}
        <select id={id} className={inputClass} value={value || ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose…</option>
          {(field.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    );
  }
  if (field.secret) {
    const placeholder = secret?.set ? 'Saved · type a new value to replace it' : 'Not set';
    return (
      <div>{label}
        {field.type === 'textarea'
          ? <textarea id={id} rows={4} className={`${textareaClass} font-mono text-xs`} placeholder={placeholder} value={value || ''} onChange={(e) => onChange(e.target.value)} autoComplete="off" spellCheck={false} />
          : <input id={id} type="password" className={inputClass} placeholder={placeholder} value={value || ''} onChange={(e) => onChange(e.target.value)} autoComplete="new-password" />}
        <p className="mt-1 flex items-center justify-between gap-2 text-xs text-gray-500">
          <span>{field.help || (secret?.set ? 'Stored encrypted. It is never shown again.' : 'Stored encrypted on the server.')}</span>
          {secret?.set && !field.required && <button type="button" className="font-semibold text-red-600 hover:underline" onClick={onClearSecret}>Remove</button>}
        </p>
      </div>
    );
  }
  return (
    <div>{label}
      {field.type === 'textarea'
        ? <textarea id={id} rows={3} maxLength={field.maxLength} className={textareaClass} value={value || ''} onChange={(e) => onChange(e.target.value)} />
        : <input id={id} className={inputClass} maxLength={field.maxLength} value={value || ''} onChange={(e) => onChange(e.target.value)} autoComplete="off" />}
      {field.help && <p className="mt-1 text-xs text-gray-500">{field.help}</p>}
    </div>
  );
}

function QrInfo({ inspection }) {
  if (!inspection) return null;
  const rows = [
    ['Network', inspection.network], ['Merchant name', inspection.merchantName], ['City', inspection.merchantCity],
    ['Category code', inspection.mcc], ['Currency', inspection.currency === '524' ? 'NPR (524)' : inspection.currency],
    ['Merchant account', inspection.accounts?.filter((a) => Number(a.tag) >= 26).map((a) => [a.guid, a.id].filter(Boolean).join(' · ')).join('; ')],
  ].filter(([, v]) => v);
  return (
    <div className={`rounded-xl border p-3 text-xs ${inspection.canSetAmount ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
      <p className="font-semibold">{inspection.canSetAmount ? 'Merchant QR read. Amounts are written into it automatically.' : inspection.reason}</p>
      {rows.length > 0 && <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">{rows.flatMap(([k, v]) => [<dt key={`${k}-k`} className="opacity-70">{k}</dt>, <dd key={`${k}-v`} className="break-all font-medium">{v}</dd>])}</dl>}
    </div>
  );
}

export default function IntegrationDialog({ id, bankAccounts, onClose, onChanged }) {
  const [data, setData] = useState(null);
  const [environment, setEnvironment] = useState(null);
  const [values, setValues] = useState({});
  const [secrets, setSecrets] = useState({});
  const [clearSecrets, setClearSecrets] = useState([]);
  const [qr, setQr] = useState(null); // { image, payload } when a new QR was uploaded
  const [tab, setTab] = useState('config');
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(null);
  const [testAmount, setTestAmount] = useState('100');
  const [preview, setPreview] = useState(null);

  const load = useCallback((env = null) => apiJson(`/api/admin/integrations/${id}${env ? `?environment=${env}` : ''}`)
    .then((out) => {
      setData(out);
      setEnvironment(out.environment);
      setValues(out.values || {});
      setSecrets({});
      setClearSecrets([]);
      setQr(null);
    })
    .catch((e) => setMessage({ tone: 'error', text: e.error || 'Could not load the integration.' })), [id]);
  useEffect(() => { load(); }, [load]);

  const integration = data?.integration;
  const isDynamic = id === 'dynamic_qr';
  const awaitingSpec = integration && !data.capabilities?.createPayment;
  const dirty = useMemo(() => {
    if (!data) return false;
    return qr != null || clearSecrets.length > 0 || Object.values(secrets).some((v) => String(v || '').trim())
      || Object.keys(values).some((k) => String(values[k] ?? '') !== String(data.values?.[k] ?? ''));
  }, [data, values, secrets, clearSecrets, qr]);

  const act = async (label, work) => {
    setBusy(label);
    setMessage(null);
    try {
      await work();
    } catch (e) {
      setMessage({ tone: 'error', text: e.error || 'Something went wrong.' });
    } finally {
      setBusy('');
    }
  };

  const save = () => act('save', async () => {
    const body = { environment, settings: values, secrets, clear_secrets: clearSecrets, qr };
    const out = await apiJson(`/api/admin/integrations/${id}`, { method: 'PUT', body: JSON.stringify(body) });
    setData(out);
    setValues(out.values || {});
    setSecrets({});
    setClearSecrets([]);
    setQr(null);
    setMessage({ tone: 'success', text: 'Configuration saved.' });
    onChanged();
  });

  const post = (label, payload, after) => act(label, async () => {
    const out = await apiJson(`/api/admin/integrations/${id}`, { method: 'POST', body: JSON.stringify(payload) });
    await after(out);
    onChanged();
  });

  const uploadQr = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) { setMessage({ tone: 'error', text: 'Choose a PNG, JPG or WebP image.' }); return; }
    if (file.size > 1_000_000) { setMessage({ tone: 'error', text: 'The image must be under 1 MB.' }); return; }
    const reader = new FileReader();
    reader.onload = async (e) => {
      const image = e.target.result;
      const text = await readQrImage(image);
      const inspection = text ? inspectMerchantQr(text) : null;
      setQr({ image, payload: inspection?.emv ? text : '' });
      setPreview(null);
      setMessage(inspection?.emv ? null : { tone: 'warning', text: "This image isn't a readable merchant QR. It will be shown as it is and customers will type the amount." });
    };
    reader.readAsDataURL(file);
  };

  const currentImage = qr ? qr.image : data?.qr?.image;
  const currentInspection = qr ? (qr.payload ? inspectMerchantQr(qr.payload) : null) : data?.qr?.inspection;

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="erp-overlay" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[110] flex max-h-[92vh] w-[min(46rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl bg-white shadow-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
            <div>
              <Dialog.Title className="text-lg font-semibold text-gray-900">{integration ? `${integration.name} configuration` : 'Integration'}</Dialog.Title>
              <Dialog.Description className="text-sm text-gray-500">{integration?.verification_label || 'Loading…'}{integration ? ` · version ${integration.config_version}` : ''}</Dialog.Description>
            </div>
            <Dialog.Close className={smallButton} aria-label="Close"><X className="h-4 w-4" /></Dialog.Close>
          </div>
          <div className="flex gap-1 border-b border-gray-100 px-5">
            {[['config', 'Configuration', Plug], ['history', 'History', History]].map(([key, label, Icon]) => (
              <button key={key} type="button" onClick={() => setTab(key)} className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium ${tab === key ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}><Icon className="h-4 w-4" />{label}</button>
            ))}
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {!data && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
            {message && <Notice tone={message.tone} onClose={() => setMessage(null)}>{message.text}</Notice>}
            {data && tab === 'config' && <>
              {awaitingSpec && (
                <Notice tone="warning">
                  Automatic verification for {integration.name} is not connected yet. You can save and test your credentials now. They are encrypted, but no request is sent to {integration.name} until the adapter is built from the official API specification and tested in sandbox. Until then, payments use Dynamic QR with manual verification.
                </Notice>
              )}
              {!isDynamic && !data.vault?.ready && <Notice tone="warning">Credentials cannot be saved until the server has <code>INTEGRATION_ENCRYPTION_KEY</code> set.</Notice>}

              {!isDynamic && (
                <div className="grid gap-3 rounded-xl border border-gray-200 p-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="int-env" className="mb-1 block text-sm font-medium text-gray-800">Editing environment</label>
                    <select id="int-env" className={inputClass} value={environment || 'sandbox'} onChange={(e) => { if (dirty && !window.confirm('Discard unsaved changes?')) return; load(e.target.value); }}>
                      <option value="sandbox">Sandbox (testing)</option>
                      <option value="production">Production (real money)</option>
                    </select>
                    <p className="mt-1 text-xs text-gray-500">Sandbox and production credentials are stored separately.</p>
                  </div>
                  <div>
                    <p className="mb-1 text-sm font-medium text-gray-800">In use</p>
                    <p className="text-sm text-gray-700">{integration.environment === 'production' ? 'Production' : 'Sandbox'}</p>
                    {environment !== integration.environment && (
                      <button type="button" className={`${smallButton} mt-2`} disabled={!!busy} onClick={() => {
                        if (environment === 'production' && !window.confirm('Switch to production? Real payments will use these credentials once it is turned on and tested.')) return;
                        post('env', { action: 'state', environment }, async (out) => { setData((d) => ({ ...d, integration: out.integration })); setMessage({ tone: 'info', text: 'Environment switched. Test the connection again before turning it on.' }); });
                      }}>Use {environment} instead</button>
                    )}
                  </div>
                </div>
              )}

              {isDynamic && (
                <div className="grid gap-4 sm:grid-cols-[11rem_1fr]">
                  <div className="space-y-2">
                    <div className="flex h-44 w-44 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {currentImage ? <img src={currentImage} alt="Merchant QR" className="h-full w-full object-contain" /> : <QrCode className="h-10 w-10 text-gray-300" />}
                    </div>
                    <div className="flex gap-2">
                      <label className={`${smallButton} cursor-pointer`}><Upload className="h-3.5 w-3.5" /> {currentImage ? 'Replace' : 'Upload'}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={uploadQr} /></label>
                      {currentImage && <button type="button" className={`${smallButton} text-red-600`} onClick={() => { setQr({ image: '', payload: '' }); setPreview(null); }}>Remove</button>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-800">Merchant QR</p>
                    <p className="text-xs text-gray-500">Upload the static QR from your Fonepay, NEPALPAY or bank merchant app. Its data is read in your browser and checked on the server; one-time or damaged QRs are never rewritten.</p>
                    {currentInspection ? <QrInfo inspection={currentInspection} /> : currentImage ? <p className="text-xs text-amber-800">This QR can&apos;t carry an amount. Customers will type it.</p> : null}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {data.fields.map((field) => (
                  <div key={field.key} className={field.type === 'textarea' || field.type === 'boolean' ? 'sm:col-span-2' : ''}>
                    <Field field={field} bankAccounts={bankAccounts}
                      value={field.secret ? secrets[field.key] : values[field.key]}
                      secret={clearSecrets.includes(field.key) ? { set: false } : data.secrets?.[field.key]}
                      onChange={(v) => (field.secret ? setSecrets((s) => ({ ...s, [field.key]: v })) : setValues((s) => ({ ...s, [field.key]: v })))}
                      onClearSecret={() => setClearSecrets((c) => [...new Set([...c, field.key])])} />
                  </div>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Toggle checked={integration.pos_enabled} label="Enable for POS" description="Offer this QR at the counter."
                  onChange={(v) => post('pos', { action: 'state', pos_enabled: v }, async (out) => setData((d) => ({ ...d, integration: out.integration })))} />
                <Toggle checked={integration.online_enabled} label="Enable for customer checkout" description={isDynamic ? 'Also needs “Accept bank transfer / QR payment” in Online store settings.' : 'Offer this QR in online checkout.'}
                  onChange={(v) => post('online', { action: 'state', online_enabled: v }, async (out) => setData((d) => ({ ...d, integration: out.integration })))} />
              </div>

              <div className="rounded-xl border border-gray-200 p-3">
                <p className="text-sm font-medium text-gray-800">Test QR generation</p>
                <div className="mt-2 flex flex-wrap items-end gap-2">
                  <label className="text-xs text-gray-500">Amount (Rs)
                    <input type="number" min="1" step="0.01" className={`${inputClass} mt-1 w-32`} value={testAmount} onChange={(e) => setTestAmount(e.target.value)} />
                  </label>
                  <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => post('test_qr', { action: 'test_qr', amount: Number(testAmount), ...(qr ? { payload: qr.payload } : {}) }, async (out) => setPreview(out))}>
                    {busy === 'test_qr' ? <Loader2 className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />} Generate test QR
                  </button>
                </div>
                {preview && (
                  <div className="mt-3 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview.image} alt="Test QR" className="h-36 w-36 rounded-lg border border-gray-200" />
                    <p className="text-xs text-gray-600">Scan with a banking app to check the merchant and Rs {Number(preview.amount).toFixed(2)}. <strong>Do not pay.</strong> A test QR is not linked to any bill.</p>
                  </div>
                )}
              </div>
            </>}

            {data && tab === 'history' && (
              <ol className="space-y-2">
                {data.history.length === 0 && <li className="text-sm text-gray-500">No changes yet.</li>}
                {data.history.map((h) => (
                  <li key={h.id} className="rounded-xl border border-gray-200 px-3 py-2 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-gray-900">{ACTION_LABEL[h.action] || h.action}</span>
                      <span className="text-xs text-gray-500">{new Date(h.at).toLocaleString()} · v{h.version}{h.environment ? ` · ${h.environment}` : ''}</span>
                    </div>
                    {h.summary && <p className="mt-1 text-gray-600">{h.summary}</p>}
                    {h.fields?.length > 0 && <p className="mt-1 text-xs text-gray-500">Fields: {h.fields.join(', ')}</p>}
                    <p className="mt-1 text-xs text-gray-400">{h.actor || 'System'}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {data && tab === 'config' && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-5 py-3">
              <div className="flex flex-wrap gap-2">
                <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => post('test', { action: 'test' }, async (out) => {
                  setData((d) => ({ ...d, integration: out.integration }));
                  setMessage({ tone: out.ok ? 'success' : 'warning', text: out.message });
                })}>{busy === 'test' ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlugZap className="h-4 w-4" />} Test connection</button>
                <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => {
                  if (!window.confirm(isDynamic ? 'Restore the default display name, instructions and requirements? The merchant QR is kept.' : `Remove the ${environment} configuration and its credentials?`)) return;
                  post('reset', { action: 'reset', environment }, async (out) => { setData(out); setValues(out.values || {}); setSecrets({}); setMessage({ tone: 'info', text: 'Configuration reset.' }); });
                }}><RotateCcw className="h-4 w-4" /> Reset</button>
                {!isDynamic && (
                  integration.enabled
                    ? <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => post('disable', { action: 'state', enabled: false }, async (out) => setData((d) => ({ ...d, integration: out.integration })))}>Disable integration</button>
                    : <button type="button" className={secondaryButton} disabled={!!busy || awaitingSpec} title={awaitingSpec ? 'Not available until automatic verification is connected.' : ''} onClick={() => post('enable', { action: 'state', enabled: true }, async (out) => { setData((d) => ({ ...d, integration: out.integration })); setMessage({ tone: 'success', text: `${integration.name} is on.` }); })}><CheckCircle2 className="h-4 w-4" /> Enable integration</button>
                )}
              </div>
              <div className="flex gap-2">
                <Dialog.Close className={secondaryButton}>Cancel</Dialog.Close>
                <button type="button" className={primaryButton} disabled={!!busy || !dirty} onClick={save}>
                  {busy === 'save' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {integration.configured ? 'Update configuration' : 'Save configuration'}
                </button>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
