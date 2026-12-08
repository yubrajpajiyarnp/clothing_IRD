'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Headset, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { apiJson } from '@/lib/authed-fetch';
import { defaultSupportSettings, supportIcons, supportMethods, supportWidgetView, supportSettingsSchema } from '@/lib/support-widget';
import { SupportPreview, supportSettingsChanged } from './support-widget';

const endpoint = '/api/admin/integrations/customer-support';
const fields = [
  ['name', 'Support team name', 'text', 80],
  ['image', 'Support profile image URL', 'text', 500],
  ['whatsapp', 'WhatsApp number with country code', 'tel', 32],
  ['phone', 'Customer care phone with country code', 'tel', 32],
  ['email', 'Support email', 'email', 160],
  ['faq', 'Help and FAQs URL', 'url', 500],
  ['hours', 'Business hours', 'text', 160],
  ['welcome', 'Welcome message', 'textarea', 400],
  ['offline', 'Offline support message', 'textarea', 400],
  ['categories', 'Enquiry categories, one per line', 'textarea', 600],
  ['message', 'WhatsApp message', 'textarea', 600],
  ['reportMessage', 'Issue report message', 'textarea', 600],
];
const fieldClass = 'mt-1 block w-full rounded-md border border-gray-300 bg-white p-2 text-sm text-gray-900';

export default function SupportIntegration() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [saved, setSaved] = useState(false);
  const profile = draft?.profile;

  async function load() {
    setOpen(true);
    setDraft(null);
    setPreview(null);
    setError('');
    setBusy(true);
    try {
      setDraft(await apiJson(endpoint, { cache: 'no-store' }));
    } catch (error) {
      setError(error.error || 'Could not load support settings.');
    } finally {
      setBusy(false);
    }
  }

  function change(values) {
    setPreview(null);
    setDraft(current => ({ ...current, profile: { ...current.profile, ...values } }));
  }

  function validatedDraft() {
    const validation = supportSettingsSchema.safeParse(draft);
    if (validation.success) {
      setError('');
      return validation.data;
    }
    const issue = validation.error.issues[0];
    const field = issue.path[1];
    setError([fields.find(([key]) => key === field)?.[1], issue.message].filter(Boolean).join(' — '));
    return null;
  }

  function showPreview() {
    const settings = validatedDraft();
    if (settings) setPreview(supportWidgetView({ ...settings, enabled: true }));
  }

  async function save(event) {
    event.preventDefault();
    const settings = validatedDraft();
    if (!settings) return;
    setBusy(true);
    try {
      await apiJson(endpoint, { method: 'PUT', body: JSON.stringify(settings) });
      window.dispatchEvent(new Event(supportSettingsChanged));
      setSaved(true);
      setOpen(false);
    } catch (error) {
      setError(error.error || 'Could not save support settings.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="max-w-xl rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <Headset className="h-6 w-6 text-green-700" aria-hidden />
    <h2 className="mt-3 text-lg font-semibold text-gray-900">POS Provider Support</h2>
    <p className="mt-1 text-sm text-gray-600">Manage how administrators contact your POS provider for technical, billing and integration support.</p>
    <Dialog.Root open={open} onOpenChange={next => {
      if (next) load();
      else if (!busy) setOpen(false);
    }}>
      <Dialog.Trigger asChild><Button className="mt-4">Configure</Button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/50" />
        <Dialog.Content className="fixed inset-x-2 top-1/2 z-[81] mx-auto max-h-[94dvh] max-w-2xl -translate-y-1/2 overflow-y-auto overscroll-contain rounded-xl border border-gray-200 bg-white p-4 text-gray-900 shadow-lg sm:p-6">
          <Dialog.Title className="pr-10 text-xl font-semibold">POS Provider Support</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-gray-600">Set your POS provider’s contact details and the widget appearance in the admin portal.</Dialog.Description>
          <Dialog.Close asChild><Button variant="ghost" size="icon" disabled={busy} className="absolute right-2 top-2" aria-label="Close configuration"><X size={18} aria-hidden /></Button></Dialog.Close>
          {error && <p role="alert" className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          {!draft && busy && <p role="status" className="mt-4">Loading support settings…</p>}
          {!draft && !busy && <Button className="mt-4" onClick={load}>Retry</Button>}
          {profile && <form className="mt-4" onSubmit={save} noValidate>
            <fieldset disabled={busy} className="space-y-4">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={draft.enabled} onChange={event => setDraft({ ...draft, enabled: event.target.checked })} />
                Show POS provider support in Admin
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map(([key, label, type, maxLength]) => {
                  const props = { className: fieldClass, value: profile[key], maxLength, onChange: event => change({ [key]: event.target.value }) };
                  return <label key={key} className="block text-sm">{label}
                    {type === 'textarea' ? <textarea {...props} rows={2} /> : <input {...props} type={type} />}
                  </label>;
                })}
                <label className="block text-sm">Widget colour
                  <input className={fieldClass} type="color" value={profile.color} onChange={event => change({ color: event.target.value })} />
                </label>
                <label className="block text-sm">Widget icon
                  <select className={fieldClass} value={profile.icon} onChange={event => change({ icon: event.target.value })}>
                    <option value={supportIcons[0]}>Headset</option>
                    <option value={supportIcons[1]}>Chat bubble</option>
                    <option value={supportIcons[2]}>Question mark</option>
                  </select>
                </label>
                <label className="block text-sm">Vertical position from top ({profile.position}%)
                  <input className="block w-full" type="range" min="50" max="80" value={profile.position} onChange={event => change({ position: Number(event.target.value) })} />
                </label>
              </div>
              <fieldset className="grid gap-2 text-sm sm:grid-cols-2">
                <legend className="mb-2 font-semibold">Contact methods</legend>
                {Object.entries(supportMethods).map(([method, label]) => <label key={method} className="flex items-center gap-2">
                  <input type="checkbox" checked={profile.visible[method]} onChange={event => change({ visible: { ...profile.visible, [method]: event.target.checked } })} />
                  {label}
                </label>)}
                <p className="text-gray-600 sm:col-span-2">Issue reports use email or WhatsApp when that method is enabled and configured.</p>
              </fieldset>
              {preview && <SupportPreview config={preview} />}
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => { setDraft(defaultSupportSettings()); setPreview(null); setError(''); }}>Reset</Button>
                <Button variant="outline" onClick={showPreview}>Preview</Button>
                <Dialog.Close asChild><Button variant="outline" className="sm:ml-auto">Cancel</Button></Dialog.Close>
                <Button type="submit" loading={busy}>Save</Button>
              </div>
            </fieldset>
          </form>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
    {saved && <p role="status" className="mt-2 text-sm text-gray-700">Support settings saved.</p>}
  </section>;
}
