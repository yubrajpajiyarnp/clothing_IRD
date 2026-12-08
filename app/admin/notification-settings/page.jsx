'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Megaphone, RotateCcw, Save, Send, Volume2 } from 'lucide-react';
import AdminLayout from '@/components/admin/admin-layout';
import { apiJson } from '@/lib/authed-fetch';
import { PLACEHOLDERS, renderAnnouncement } from '@/lib/notification-speech.js';
import { Notice, PageHeader, Panel, Toggle, inputClass, primaryButton, secondaryButton, smallButton, textareaClass } from '@/components/commerce/catalog-ui';
import { useNotifications } from '@/components/notifications/notification-provider.jsx';
import { chooseVoice, loadVoices, speechSupported } from '@/components/notifications/speech-engine.js';

// Examples for "Test voice", one per phrase, in paisa.
const SAMPLE = {
  sale_paid: { amount_cents: 150000 }, online_paid: { amount_cents: 200000 }, sale_partial_credit: { amount_cents: 100000, credit_cents: 50000 },
  sale_credit: { credit_cents: 200000 }, sale_store_credit: { store_credit_cents: 50000 }, refund: { amount_cents: 50000 },
  refund_store_credit: { total_cents: 50000 }, refund_ar: { total_cents: 50000 }, void_refund: { amount_cents: 120050 },
  collection: { amount_cents: 250000 }, supplier_payment: { amount_cents: 300000 }, expense: { amount_cents: 75000 },
  store_credit_issued: { total_cents: 50000 }, online_order: { total_cents: 180000 }, test: { amount_cents: 150050 },
};
const sampleEvent = (phrase) => ({ phrase, reference: 'INV-0042', payment_method: 'cash', amount_cents: 0, total_cents: 0, credit_cents: 0, store_credit_cents: 0, direction: 'in', ...SAMPLE[phrase] });
const ROLE_LABEL = { admin: 'Owner', manager: 'Manager', accountant: 'Accountant', cashier: 'Cashier', inventory_staff: 'Inventory', purchasing_staff: 'Purchasing' };

export default function NotificationSettingsPage() {
  const live = useNotifications();
  const [catalog, setCatalog] = useState(null);
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState('');
  const [voices, setVoices] = useState([]);
  const [language, setLanguage] = useState('en');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiJson('/api/admin/notification-settings')
      .then((data) => { setCatalog(data.catalog); setSettings(data.settings); setSaved(JSON.stringify(data.settings)); setLanguage(data.settings.language); })
      .catch((e) => setError(e.error || 'Could not load notification settings.'));
    loadVoices().then(setVoices);
  }, []);

  const dirty = settings && JSON.stringify(settings) !== saved;
  const patch = useCallback((change) => setSettings((current) => ({ ...current, ...change })), []);
  const choice = useMemo(() => (settings ? chooseVoice(voices, settings.language, settings.voiceName) : null), [voices, settings]);
  const languageVoices = useMemo(() => voices.filter((voice) => /^(en|ne|hi)/i.test(voice.lang)), [voices]);

  const save = async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const data = await apiJson('/api/admin/notification-settings', { method: 'PUT', body: JSON.stringify({ settings }) });
      setSettings(data.settings); setSaved(JSON.stringify(data.settings));
      await live?.reload();
      setMessage('Saved. Every connected device uses these settings from its next update.');
    } catch (e) {
      setError(e.error || 'Could not save notification settings.');
    } finally {
      setBusy(false);
    }
  };
  const sendTest = async () => {
    setError(''); setMessage('');
    try {
      await apiJson('/api/admin/notification-settings/test', { method: 'POST', body: JSON.stringify({ amount: 1500.5 }) });
      setMessage('Test notification sent. Every device signed in as an owner should show and announce it within a few seconds.');
    } catch (e) {
      setError(e.error || 'Could not send a test notification.');
    }
  };
  const testVoice = (phrase = 'sale_paid') => live?.testAnnouncement(sampleEvent(phrase), {
    voice: true, sound: settings.sound, volume: settings.volume, rate: settings.rate, language: settings.language, voiceName: settings.voiceName, formats: settings.formats,
  });

  if (!settings || !catalog) {
    return <AdminLayout>{error ? <div className="p-6"><Notice onClose={() => setError('')}>{error}</Notice></div> : <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-gray-400" aria-label="Loading" /></div>}</AdminLayout>;
  }

  const setKind = (kind, change) => patch({ kinds: { ...settings.kinds, [kind]: { ...settings.kinds[kind], ...change } } });
  const toggleRole = (kind, role) => {
    const roles = settings.kinds[kind].roles;
    setKind(kind, { roles: roles.includes(role) ? roles.filter((item) => item !== role) : [...roles, role] });
  };
  const setFormat = (phrase, text) => patch({ formats: { ...settings.formats, [language]: { ...settings.formats[language], [phrase]: text } } });
  const device = live?.device;

  return (
    <AdminLayout>
      <PageHeader icon={Megaphone} title="Notification settings" description="How sales, refunds and payments are announced across the shop's devices."
        actions={<>
          {dirty && <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Unsaved changes</span>}
          <button type="button" className={secondaryButton} onClick={sendTest}><Send className="h-4 w-4" aria-hidden />Send test notification</button>
          <button type="button" className={primaryButton} onClick={save} disabled={busy || !dirty}><Save className="h-4 w-4" aria-hidden />{busy ? 'Saving…' : 'Save'}</button>
        </>} />
      <div className="space-y-5 p-4 sm:p-6 lg:p-8">
        <Notice onClose={() => setError('')}>{error}</Notice>
        <Notice tone="success" onClose={() => setMessage('')}>{message}</Notice>
        {!speechSupported() && <Notice tone="warning">This browser cannot speak. Announcements still show on screen and play a chime; other devices are unaffected.</Notice>}

        <Panel title="Announcements" description="Shop-wide defaults. Each device can override them below.">
          <div className="grid gap-3 md:grid-cols-3">
            <Toggle checked={settings.voice} onChange={(voice) => patch({ voice })} label="Voice announcements" description="Speak each completed transaction aloud." />
            <Toggle checked={settings.sound} onChange={(sound) => patch({ sound })} label="Notification sound" description="A rising chime for money in, falling for money out." />
            <Toggle checked={settings.visual} onChange={(visual) => patch({ visual })} label="On-screen notifications" description="A card in the corner of the screen." />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">Language</span>
              <select className={inputClass} value={settings.language} onChange={(event) => { patch({ language: event.target.value, voiceName: '' }); setLanguage(event.target.value); }}>
                {catalog.languages.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select></label>
            <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">Voice</span>
              <select className={inputClass} value={settings.voiceName} onChange={(event) => patch({ voiceName: event.target.value })}>
                <option value="">Best available for the language</option>
                {languageVoices.map((voice) => <option key={voice.name} value={voice.name}>{voice.name} ({voice.lang})</option>)}
              </select></label>
            <label className="block"><span className="mb-1.5 flex justify-between text-sm font-medium text-gray-900">Volume <span className="tabular-nums text-gray-500">{Math.round(settings.volume * 100)}%</span></span>
              <input type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(event) => patch({ volume: Number(event.target.value) })} className="h-10 w-full accent-indigo-600" /></label>
            <label className="block"><span className="mb-1.5 flex justify-between text-sm font-medium text-gray-900">Speech speed <span className="tabular-nums text-gray-500">{settings.rate.toFixed(2)}×</span></span>
              <input type="range" min="0.5" max="2" step="0.05" value={settings.rate} onChange={(event) => patch({ rate: Number(event.target.value) })} className="h-10 w-full accent-indigo-600" /></label>
          </div>
          {choice?.fallback && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">This browser has no {catalog.languages.find((item) => item.id === settings.language)?.label} voice. It will use {choice.voice ? `${choice.voice.name} (${choice.voice.lang})` : 'its default voice'}{choice.language !== settings.language ? ' and speak in English' : ''}. Each device uses the voices installed on it.</p>}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" className={secondaryButton} onClick={() => testVoice('sale_paid')}><Volume2 className="h-4 w-4" aria-hidden />Test voice</button>
            <span className="text-xs text-gray-500">Speaks “{renderAnnouncement(sampleEvent('sale_paid'), { language: choice?.language || 'en', custom: settings.formats })}” with the settings above, before you save.</span>
          </div>
        </Panel>

        <Panel title="Transaction types and recipients" description="Who is notified of each type. A person also needs the permission that covers the record, so confidential figures stay with the right roles. The owner always receives enabled types.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500"><tr><th className="py-2 pr-3 font-semibold">Type</th><th className="px-3 py-2 font-semibold">Notify</th><th className="px-3 py-2 font-semibold">Announce</th><th className="px-3 py-2 font-semibold">Recipients</th></tr></thead>
              <tbody>
                {catalog.kinds.map((kind) => {
                  const rule = settings.kinds[kind.id];
                  return <tr key={kind.id} className="border-t border-gray-100 align-top">
                    <td className="py-3 pr-3"><p className="font-medium text-gray-900">{kind.label}</p>{kind.permission && <p className="text-xs text-gray-500">Needs {kind.permission}</p>}</td>
                    <td className="px-3 py-3"><input type="checkbox" checked={rule.enabled} onChange={(event) => setKind(kind.id, { enabled: event.target.checked })} aria-label={`Notify ${kind.label}`} className="h-4 w-4 accent-indigo-600" /></td>
                    <td className="px-3 py-3"><input type="checkbox" checked={rule.speak} disabled={!rule.enabled} onChange={(event) => setKind(kind.id, { speak: event.target.checked })} aria-label={`Announce ${kind.label}`} className="h-4 w-4 accent-indigo-600" /></td>
                    <td className="px-3 py-3"><div className="flex flex-wrap gap-1.5">
                      {catalog.roles.map((role) => {
                        const on = rule.roles.includes(role);
                        return <button key={role} type="button" disabled={role === 'admin' || !rule.enabled} aria-pressed={on} onClick={() => toggleRole(kind.id, role)}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold disabled:cursor-not-allowed ${on ? 'border-indigo-200 bg-indigo-50 text-indigo-800' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>{ROLE_LABEL[role] || role}</button>;
                      })}
                    </div></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Payment methods" description="Announce and chime for these methods. On-screen notifications always show.">
            <div className="grid gap-2">
              {catalog.methods.map((method) => <Toggle key={method.id} checked={settings.methods[method.id]} onChange={(on) => patch({ methods: { ...settings.methods, [method.id]: on } })} label={method.label} />)}
            </div>
          </Panel>
          <Panel title="Quiet hours" description="No voice or chime in this window (Nepal time). Notifications still appear on screen.">
            <Toggle checked={settings.quiet.enabled} onChange={(enabled) => patch({ quiet: { ...settings.quiet, enabled } })} label="Use quiet hours" />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">From</span>
                <input type="time" className={inputClass} value={settings.quiet.start} disabled={!settings.quiet.enabled} onChange={(event) => patch({ quiet: { ...settings.quiet, start: event.target.value } })} /></label>
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">Until</span>
                <input type="time" className={inputClass} value={settings.quiet.end} disabled={!settings.quiet.enabled} onChange={(event) => patch({ quiet: { ...settings.quiet, end: event.target.value } })} /></label>
            </div>
          </Panel>
        </div>

        <Panel title="Announcement wording" description={`Placeholders: ${PLACEHOLDERS.join(' ')}. Amounts are spoken from the recorded figure, including paisa. Leave a field empty for the default.`}
          actions={<div className="flex gap-1" role="group" aria-label="Wording language">
            {catalog.languages.map((item) => <button key={item.id} type="button" aria-pressed={language === item.id} onClick={() => setLanguage(item.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${language === item.id ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'}`}>{item.label}</button>)}
          </div>}>
          <div className="grid gap-3 md:grid-cols-2">
            {catalog.phrases.map((phrase) => {
              const own = settings.formats[language]?.[phrase.id] || '';
              const fallback = catalog.defaultPhrases[language][phrase.id];
              return <div key={phrase.id}>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label htmlFor={`phrase-${phrase.id}`} className="text-sm font-medium text-gray-900">{phrase.label}</label>
                  <span className="flex gap-1">
                    {SAMPLE[phrase.id] && <button type="button" className={smallButton} onClick={() => testVoice(phrase.id)} aria-label={`Hear ${phrase.label}`}><Volume2 className="h-3 w-3" aria-hidden /></button>}
                    {own && <button type="button" className={smallButton} onClick={() => setFormat(phrase.id, '')}><RotateCcw className="h-3 w-3" aria-hidden />Default</button>}
                  </span>
                </div>
                <textarea id={`phrase-${phrase.id}`} rows={2} maxLength={240} className={textareaClass} value={own} placeholder={fallback} onChange={(event) => setFormat(phrase.id, event.target.value)} />
              </div>;
            })}
          </div>
        </Panel>

        {device && <Panel title="This device" description="Stored only in this browser. Use it to silence a back-office PC or give the counter its own volume.">
          <div className="grid gap-4 md:grid-cols-3">
            {[['voice', 'Voice'], ['sound', 'Sound'], ['visual', 'On-screen']].map(([key, label]) => (
              <label key={key} className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">{label}</span>
                <select className={inputClass} value={device[key]} onChange={(event) => live.setDevice({ [key]: event.target.value })}>
                  <option value="inherit">Shop setting ({settings[key] ? 'on' : 'off'})</option><option value="on">Always on here</option><option value="off">Off on this device</option>
                </select></label>
            ))}
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <label className="block"><span className="mb-1.5 flex justify-between text-sm font-medium text-gray-900">Volume here <span className="tabular-nums text-gray-500">{device.volume == null ? 'shop' : `${Math.round(device.volume * 100)}%`}</span></span>
              <input type="range" min="0" max="1" step="0.05" value={device.volume ?? settings.volume} onChange={(event) => live.setDevice({ volume: Number(event.target.value) })} className="h-10 w-full accent-indigo-600" /></label>
            <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">Language here</span>
              <select className={inputClass} value={device.language || ''} onChange={(event) => live.setDevice({ language: event.target.value || null, voiceName: null })}>
                <option value="">Shop setting</option>{catalog.languages.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select></label>
            <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">Voice here</span>
              <select className={inputClass} value={device.voiceName ?? ''} onChange={(event) => live.setDevice({ voiceName: event.target.value || null })}>
                <option value="">Shop setting</option>{languageVoices.map((voice) => <option key={voice.name} value={voice.name}>{voice.name} ({voice.lang})</option>)}
              </select></label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Toggle checked={device.muted} onChange={(muted) => live.setDevice({ muted })} label="Mute this device" description="Same as the speaker button in the header." />
            <button type="button" className={smallButton} onClick={() => live.setDevice({ voice: 'inherit', sound: 'inherit', visual: 'inherit', volume: null, rate: null, language: null, voiceName: null, muted: false })}><RotateCcw className="h-3 w-3" aria-hidden />Use shop settings here</button>
          </div>
          <p className="mt-3 text-xs text-gray-500">Voice status here: {live.voiceStatus === 'ready' ? 'ready' : live.voiceStatus === 'unsupported' ? 'not supported by this browser' : 'waiting for a click to enable sound (browser rule)'}{live.voiceStatus !== 'ready' && live.voiceSupported && <> · <button type="button" className="font-semibold text-indigo-700 underline" onClick={live.enableVoice}>Enable now</button></>}. Only one tab per device speaks.</p>
        </Panel>}
      </div>
    </AdminLayout>
  );
}
