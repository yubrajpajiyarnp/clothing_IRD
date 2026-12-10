'use client';

/**
 * Settings › System Switch. Request VAT / IRD billing; Aayatra decides.
 * Every state shown here comes from the server (lib/tax-switch.js). Nothing on
 * this page switches billing: activation is gated on the server.
 */
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Circle, Download, FileUp, Lock, ShieldCheck } from 'lucide-react';
import { apiJson, authedRequest } from '@/lib/authed-fetch';
import { Badge, Field, Notice, PageHeader, Panel, inputClass, primaryButton, secondaryButton, smallButton, textareaClass } from '@/components/commerce/catalog-ui';

const STATUTORY = [
  ['VAT registration', 'VAT registration is granted by the Inland Revenue Department under the VAT Act and Rules. Registration decides when VAT must be charged; this software cannot grant it.'],
  ['Electronic billing authorization', 'Issuing electronic invoices needs the permission your tax office grants under the IRD Electronic Billing Procedure, and software listed by the IRD.'],
  ['Invoice immutability and corrections', 'Issued tax invoices may not be edited or deleted. Mistakes are corrected through credit or debit notes and recorded cancellations that refer to the original invoice.'],
  ['Numbering, contents and reprints', 'The procedure prescribes invoice numbering, the information an invoice must show, how copies are marked and counted, and the fiscal QR code. Aayatra confirms the exact rules from the official text during review.'],
  ['Reporting, registers and retention', 'Some taxpayers must report invoices to the IRD Central Billing Monitoring System (CBMS), keep prescribed sales and purchase registers and keep records for the prescribed period, with hosting rules for cloud systems.'],
  ['Your responsibilities', 'You remain responsible for registering on time, charging VAT from your effective date and using an authorized billing method until activation is complete.'],
];
const SAFEGUARDS = [
  ['Aayatra responsibilities', 'Aayatra reviews your documents, prepares the software and activates it only after official authorization is verified. Aayatra is not a government authority.'],
  ['Software safeguards', 'After activation the software adds locked invoices, separate document series, a print and reprint log, an append-only activity log and restricted access. These protect you; they are not themselves the law.'],
  ['Backup and recovery', 'Backups and recovery must keep issued invoices, numbering, reprint history and audit records intact.'],
  ['No switching back', 'Once activated there is no ordinary way back to PAN billing. Any later change needs official evidence, a formal compliance review and authorized action by Aayatra.'],
];
const DETAIL_FIELDS = [
  ['business_name', 'Registered business name', true], ['pan_number', 'PAN number (9 digits)', true], ['vat_number', 'VAT registration number (if registered)'],
  ['vat_effective_date', 'VAT registration effective date (YYYY-MM-DD)'], ['address', 'Registered business address', true], ['ird_office', 'Responsible IRD office', true],
  ['representative_name', 'Authorized representative', true], ['representative_position', 'Representative position'], ['contact_phone', 'Contact phone', true],
  ['contact_email', 'Contact email'], ['notes', 'Notes for Aayatra'],
];

function StatusCard({ label, value, tone = 'gray', hint }) {
  const tones = { gray: 'border-gray-200', green: 'border-emerald-300', amber: 'border-amber-300', red: 'border-red-300' };
  return <div className={`rounded-xl border-l-4 ${tones[tone]} border-y border-r border-y-gray-200 border-r-gray-200 bg-white p-4`}>
    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
    <dd className="mt-1 font-semibold text-gray-900">{value ?? '—'}</dd>
    {hint && <dd className="mt-0.5 text-xs text-gray-500">{hint}</dd>}
  </div>;
}

function Warning({ data, onDone, onCancel }) {
  const [ticks, setTicks] = useState({});
  const [phrase, setPhrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ready = data.warning.statements.every((s) => ticks[s.key]) && phrase.trim() === data.warning.phrase;
  const submit = async () => {
    setBusy(true); setError('');
    try { await apiJson('/api/admin/system-switch', { method: 'POST', body: JSON.stringify({ action: 'acknowledge', statements: ticks, phrase }) }); onDone(); }
    catch (e) { setError(e.error || 'Could not record the acknowledgement.'); } finally { setBusy(false); }
  };
  const list = (rows) => <dl className="space-y-3">{rows.map(([t, d]) => <div key={t}><dt className="font-semibold text-gray-900">{t}</dt><dd className="text-sm text-gray-700">{d}</dd></div>)}</dl>;
  return <div className="space-y-5">
    <h2 className="text-2xl font-bold text-gray-900">Important: VAT / IRD System Switch</h2>
    <div role="alert" className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 text-amber-950">
      <p className="flex items-start gap-2 text-lg font-extrabold"><AlertTriangle className="mt-1 h-5 w-5 shrink-0" aria-hidden />WARNING: ONCE SWITCHED, THIS CHANGE CANNOT BE REVERSED THROUGH NORMAL SYSTEM CONTROLS.</p>
      <p className="mt-2 text-sm">Once the VAT / IRD billing system has been officially verified, approved and activated, branch staff and business administrators cannot switch back to PAN billing. Any future change requires formal compliance review, legal verification and authorized technical action by Aayatra, subject to applicable IRD requirements.</p>
      <p className="mt-2 text-sm font-semibold">Submitting this request does not grant VAT registration or official IRD authorization. Only the appropriate government authority can grant such authorization.</p>
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="What the law requires" description="Summarized in plain language. The official text prevails."><div className="p-5">{list(STATUTORY)}</div></Panel>
      <Panel title="What the software and Aayatra add" description="Safeguards and services, not legal requirements."><div className="p-5">{list(SAFEGUARDS)}</div></Panel>
    </div>
    <Panel title="References">
      <ul className="space-y-2 p-5 text-sm text-gray-700">{data.warning.references.map((r) => <li key={r.title}><span className="font-semibold">{r.title}</span>, {r.issuer}{r.listed ? ` (listed ${r.listed})` : ''}. <span className="text-gray-500">{r.status}.</span></li>)}</ul>
    </Panel>
    <Panel title="Acknowledgement" description={`Warning version ${data.warning.version}. Your name, the time and the legal entity are kept permanently with your answers.`}>
      <fieldset className="space-y-3 p-5">
        <legend className="sr-only">Statements to acknowledge</legend>
        {data.warning.statements.map((s) => <label key={s.key} className="flex items-start gap-3 text-sm text-gray-800">
          <input type="checkbox" className="mt-0.5 h-4 w-4" checked={!!ticks[s.key]} onChange={(e) => setTicks((t) => ({ ...t, [s.key]: e.target.checked }))} />{s.text}</label>)}
        <Field label={`Type ${data.warning.phrase} to continue`}><input className={inputClass} value={phrase} onChange={(e) => setPhrase(e.target.value)} autoComplete="off" spellCheck={false} /></Field>
        {error && <Notice>{error}</Notice>}
        <div className="flex gap-3"><button type="button" className={primaryButton} disabled={!ready || busy} onClick={submit}>Continue</button>
          <button type="button" className={secondaryButton} onClick={onCancel}>Cancel</button></div>
      </fieldset>
    </Panel>
  </div>;
}

function Application({ data, reload }) {
  const app = data.application;
  const [form, setForm] = useState(() => ({ business_name: data.legal_entity?.legal_name || '', ...(app?.details || {}) }));
  const [kind, setKind] = useState('vat_certificate');
  const [msg, setMsg] = useState(null);
  const open = ['requested', 'info_required'].includes(app.status);
  const save = async () => {
    setMsg(null);
    try { await apiJson('/api/admin/system-switch', { method: 'POST', body: JSON.stringify({ action: 'submit_application', details: form }) }); setMsg({ tone: 'success', text: 'Application saved and sent for review.' }); reload(); }
    catch (e) { setMsg({ tone: 'error', text: e.error || 'Could not save the application.' }); }
  };
  const upload = async (file) => {
    if (!file) return;
    setMsg(null);
    const body = new FormData(); body.append('kind', kind); body.append('file', file);
    const res = await authedRequest('/api/admin/system-switch/documents', { method: 'POST', body });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setMsg({ tone: 'error', text: json.error || 'Upload failed.' }); else { setMsg({ tone: 'success', text: 'Document stored (encrypted).' }); reload(); }
  };
  const download = async (doc) => {
    const res = await authedRequest(`/api/admin/system-switch/documents/${doc.id}`);
    if (!res.ok) return setMsg({ tone: 'error', text: 'Could not open the document.' });
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a'); a.href = url; a.download = doc.filename; a.click(); URL.revokeObjectURL(url);
  };
  return <Panel title="Activation application" description={open ? 'Do not enter CBMS passwords or other credentials here.' : 'Locked while Aayatra reviews it.'}>
    <div className="space-y-4 p-5">
      {app.info_request && app.status === 'info_required' && <Notice tone="warning">Aayatra needs more information: {app.info_request}</Notice>}
      <div className="grid gap-4 sm:grid-cols-2">{DETAIL_FIELDS.map(([key, label, required]) => <Field key={key} label={`${label}${required ? ' *' : ''}`}>
        <input className={inputClass} value={form[key] || ''} disabled={!open} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} /></Field>)}</div>
      <p className="text-xs text-gray-500">Legal entity: {data.legal_entity?.legal_name}. Outlets are taken from Locations: {(app.details?.outlets || []).map((o) => o.code).join(', ') || 'added on submit'}.</p>
      {open && <button type="button" className={primaryButton} onClick={save}>Save and send for review</button>}
      <div className="border-t border-gray-100 pt-4">
        <h3 className="text-sm font-semibold text-gray-900">Supporting documents</h3>
        <p className="text-xs text-gray-500">PDF, JPEG or PNG under 5 MB. Kept encrypted in the database and never published.</p>
        {!data.vault_ready && <Notice tone="warning">Uploads are off until the server has INTEGRATION_ENCRYPTION_KEY set.</Notice>}
        {open && data.vault_ready && <div className="mt-2 flex flex-wrap items-center gap-2">
          <select aria-label="Document type" className={`${inputClass} w-64`} value={kind} onChange={(e) => setKind(e.target.value)}>{Object.entries(data.document_kinds).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          <label className={`${secondaryButton} cursor-pointer`}><FileUp className="h-4 w-4" aria-hidden />Upload<input type="file" accept="application/pdf,image/jpeg,image/png" className="sr-only" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} /></label>
        </div>}
        <ul className="mt-3 divide-y divide-gray-100 text-sm">{data.documents.map((d) => <li key={d.id} className="flex items-center justify-between gap-2 py-2">
          <span><span className="font-medium">{data.document_kinds[d.kind]}</span> · {d.filename} · {(d.size_bytes / 1024).toFixed(0)} KB</span>
          <button type="button" className={smallButton} onClick={() => download(d)}><Download className="h-3.5 w-3.5" aria-hidden />Download</button></li>)}
          {!data.documents.length && <li className="py-2 text-gray-500">No documents yet.</li>}</ul>
      </div>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </div>
  </Panel>;
}

function DecisionImport({ data, reload }) {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState(null);
  const submit = async () => {
    setMsg(null);
    let record; try { record = JSON.parse(text); } catch { return setMsg({ tone: 'error', text: 'Paste the whole decision record Aayatra sent you.' }); }
    try { await apiJson('/api/admin/system-switch', { method: 'POST', body: JSON.stringify({ action: 'import_decision', record }) }); setText(''); setMsg({ tone: 'success', text: 'Decision verified and recorded.' }); reload(); }
    catch (e) { setMsg({ tone: 'error', text: e.error || 'The decision was refused.' }); }
  };
  return <Panel title="Aayatra decisions" description="Aayatra sends signed decision records. This server checks the signature, this installation, the legal entity, the expiry and that the record was never used before.">
    <div className="space-y-3 p-5">
      <p className="text-sm text-gray-700">Installation ID for Aayatra: <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">{data.installation_id}</code> · Legal entity #{data.legal_entity?.id}{data.application ? ` · Application ${data.application.reference}` : ''}</p>
      {!data.decision_keys_configured && <Notice tone="warning">No Aayatra decision key is set on this server (AAYATRA_DECISION_PUBLIC_KEYS), so decisions cannot be imported yet.</Notice>}
      <textarea className={`${textareaClass} font-mono text-xs`} rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder='{"payload": {...}, "signature": "...", "key_id": "..."}' aria-label="Signed decision record" disabled={!data.decision_keys_configured} />
      <button type="button" className={secondaryButton} disabled={!text.trim() || !data.decision_keys_configured} onClick={submit}>Verify and import</button>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </div>
  </Panel>;
}

export default function SystemSwitchPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showWarning, setShowWarning] = useState(false);
  const load = useCallback(() => apiJson('/api/admin/system-switch').then(setData).catch((e) => setError(e.error || 'Could not load the System Switch.')), []);
  useEffect(() => { load(); }, [load]);

  if (error) return <div className="p-6"><Notice>{error}</Notice></div>;
  if (!data) return <div className="p-6 text-sm text-gray-500">Loading…</div>;
  const { state, labels, application: app } = data;
  const vat = state.billing_mode === 'vat';
  const canRequest = !vat && (!app || app.status === 'rejected' || (['requested', 'info_required'].includes(app.status) && !app.acknowledgement_id));
  const fmtTime = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Kathmandu', dateStyle: 'medium', timeStyle: 'short' }) : '—');

  if (showWarning) return <div className="min-h-full bg-brand-cloud px-4 py-6 sm:px-6 lg:px-8"><Warning data={data} onCancel={() => setShowWarning(false)} onDone={() => { setShowWarning(false); load(); }} /></div>;

  return <div className="min-h-full bg-brand-cloud">
    <PageHeader icon={ShieldCheck} title="System Switch" description="Billing configuration and the controlled request to move from PAN billing to VAT / IRD electronic billing." />
    <div className="space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <section aria-label="Current system" className="rounded-2xl bg-brand-charcoal p-5 text-brand-on-charcoal sm:p-6">
        <p className="text-sm text-white/70">Current billing mode</p>
        <p className="mt-1 flex items-center gap-2 text-2xl font-bold">{vat ? <><Lock className="h-5 w-5" aria-hidden />VAT / IRD billing</> : 'PAN billing (non-VAT)'}</p>
        <p className="mt-1 text-sm text-white/70">{data.legal_entity?.legal_name} · PAN/VAT {data.legal_entity?.pan_vat_number || 'not recorded'} · Software version {data.software_version || '—'}</p>
      </section>

      <Notice tone="warning">{data.fiscal_engine.reason} You can prepare and submit a request, but VAT billing cannot be activated in this version, and no invoice changes.</Notice>
      {state.tax_registration_status === 'vat_registered' && !vat && <Notice>Aayatra has verified VAT registration from {state.vat_effective_date}. From that date this software stops issuing non-VAT invoices; use an authorized alternative billing method until VAT billing is activated.</Notice>}

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatusCard label="Registered business" value={data.legal_entity?.name} />
        <StatusCard label="Tax registration" value={labels.tax[state.tax_registration_status] || state.tax_registration_status} tone={state.tax_registration_status === 'vat_registered' ? 'green' : 'gray'} hint={state.vat_number ? `VAT ${state.vat_number} from ${state.vat_effective_date}` : null} />
        <StatusCard label="IRD e-billing authorization" value={labels.ird[state.ird_authorization_status]} tone={state.ird_authorization_status === 'verified' ? 'green' : ['rejected', 'suspended'].includes(state.ird_authorization_status) ? 'red' : 'gray'}
          hint={state.ird_authorization_ref ? `Ref ${state.ird_authorization_ref}, checked by Aayatra from official documents (not a live IRD check)` : 'Only the IRD grants this'} />
        <StatusCard label="CBMS connection" value={labels.cbms[state.cbms_status]} hint="CBMS integration is not built" />
        <StatusCard label="Aayatra activation" value={labels.application[app?.status || 'not_requested']} tone={app?.status === 'rejected' ? 'red' : app ? 'amber' : 'gray'} />
        <StatusCard label="Activation date" value={state.activation_date} />
        <StatusCard label="IRD-listed software version" value={state.listed_software_version || 'Not listed'} hint={state.listing_ref ? `Listing ${state.listing_ref}` : 'This software is not IRD-listed'} />
        <StatusCard label="Activity log integrity" value={data.chain.ok ? `Intact (${data.chain.events} events)` : `Broken at event ${data.chain.broken_at}`} tone={data.chain.ok ? 'green' : 'red'} />
      </dl>

      {canRequest && <Panel><div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="max-w-2xl text-sm text-gray-700">Request Aayatra to facilitate the verification and technical activation of VAT-compliant electronic billing.</p>
        <button type="button" className="inline-flex items-center gap-2 rounded-lg bg-brand-mint px-5 py-3 text-sm font-semibold text-brand-on-mint hover:bg-brand-mint-hover" onClick={() => setShowWarning(true)}><ShieldCheck className="h-4 w-4" aria-hidden />Request Switch to VAT / IRD Billing</button>
      </div></Panel>}
      {app?.status === 'rejected' && <Notice>Application {app.reference} was rejected: {app.rejection_reason}</Notice>}

      {app && app.acknowledgement_id && app.status !== 'rejected' && <Application data={data} reload={load} key={app.updated_at} />}

      {app && <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={`Application ${app.reference}`} description={`Submitted ${fmtTime(app.created_at)} · ${labels.application[app.status]}`}>
          <ol className="space-y-2 p-5">{data.timeline.map((t) => <li key={t.step} className="flex items-center gap-2 text-sm">
            {t.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden /> : <Circle className="h-4 w-4 text-gray-300" aria-hidden />}
            <span className={t.done ? 'text-gray-900' : 'text-gray-500'}>{t.step}. {t.label}</span>{t.done && <span className="sr-only">(done)</span>}</li>)}</ol>
        </Panel>
        <Panel title="Activation prerequisites" description="Every item must be met on the server. VAT billing cannot be switched on from this page.">
          <ul className="space-y-2 p-5">{data.readiness.map((r) => <li key={r.key} className="flex items-start gap-2 text-sm">
            {r.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-gray-300" aria-hidden />}
            <span>{r.label}{!r.ok && <Badge tone="gray">pending</Badge>}</span></li>)}</ul>
        </Panel>
      </div>}

      <DecisionImport data={data} reload={load} />

      {data.events.length > 0 && <Panel title="Status history" description="Append-only and hash-chained. Nobody can edit or delete these entries in the application.">
        <ul className="divide-y divide-gray-100 text-sm">{[...data.events].reverse().map((e) => <li key={e.id} className="flex flex-wrap justify-between gap-2 px-5 py-2.5">
          <span><span className="font-medium text-gray-900">{e.event.replace(/^aayatra_/, 'Aayatra: ').replace(/_/g, ' ')}</span>{e.actor_name ? ` · ${e.actor_name}` : ''}</span>
          <span className="text-gray-500">{fmtTime(e.created_at)}</span></li>)}</ul>
      </Panel>}

      <p className="text-xs text-gray-500">This software is not IRD-certified or IRD-listed. See <Link className="underline" href="/admin/release-notes">Release notes</Link> for version history.</p>
    </div>
  </div>;
}
