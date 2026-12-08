'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, CloudUpload, ExternalLink, Globe, Loader2, Undo2 } from 'lucide-react';
import AdminLayout from '@/components/admin/admin-layout';
import { apiJson } from '@/lib/authed-fetch';
import { useConfirm } from '@/components/ui/confirm';
import { LOGO_IMAGE } from '@/lib/storefront-links.js';
import { FONT_OPTIONS, defaultTheme, validateThemeInput } from '@/lib/storefront-templates.js';
import { Notice, PageHeader, primaryButton, secondaryButton } from '@/components/commerce/catalog-ui';
import PreviewPane from '@/components/website-editor/preview-pane.jsx';
import TemplatePicker from '@/components/website-editor/template-picker.jsx';
import BrandPanel from '@/components/website-editor/brand-panel.jsx';
import SectionsPanel from '@/components/website-editor/sections-panel.jsx';
import BannersPanel from '@/components/website-editor/banners-panel.jsx';
import ContentPanel from '@/components/website-editor/content-panel.jsx';

const TABS = [
  { id: 'templates', label: 'Templates' },
  { id: 'brand', label: 'Brand' },
  { id: 'homepage', label: 'Homepage' },
  { id: 'banners', label: 'Banners' },
  { id: 'content', label: 'Wording' },
];
const AUTOSAVE_MS = 800;
// Every editor font, so the samples in the Brand tab render in their own face.
const FONT_SAMPLES_URL = `https://fonts.googleapis.com/css2?${Object.values(FONT_OPTIONS).map((font) => `family=${font.family}`).join('&')}&display=swap`;

/**
 * Storefront template manager.
 *
 * The owner edits a draft theme: every change autosaves to the draft and the
 * preview (which renders the saved draft) reloads. Shoppers keep seeing the
 * published theme until Publish. Products, orders and customer data are not
 * part of the theme, so switching templates never touches them.
 */
export default function WebsiteEditorPage() {
  const { confirm } = useConfirm();
  const [catalog, setCatalog] = useState(null);
  const [draft, setDraft] = useState(null);
  const [serverState, setServerState] = useState(null);
  const [tab, setTab] = useState('templates');
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [previewPage, setPreviewPage] = useState('home');
  const [reloadKey, setReloadKey] = useState(0);
  const [saveState, setSaveState] = useState('saved'); // saved | pending | saving | invalid | failed
  const [busy, setBusy] = useState(false);
  const [contentDirty, setContentDirty] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const savedRef = useRef('');

  const adopt = useCallback((state) => {
    setServerState(state);
    setDraft(state.draft);
    savedRef.current = JSON.stringify(state.draft);
    setSaveState('saved');
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    apiJson('/api/admin/storefront-theme')
      .then((data) => { setCatalog(data.catalog); adopt(data); })
      .catch((e) => setError(e.error || 'Could not load the storefront theme.'));
  }, [adopt]);

  const serialized = useMemo(() => (draft ? JSON.stringify(draft) : ''), [draft]);
  const validation = useMemo(() => (draft ? validateThemeInput(draft) : []), [draft]);

  // Autosave the draft shortly after the last edit.
  useEffect(() => {
    if (!draft || serialized === savedRef.current) return undefined;
    if (validation.length) { setSaveState('invalid'); return undefined; }
    setSaveState('pending');
    const timer = setTimeout(async () => {
      setSaveState('saving');
      try {
        const state = await apiJson('/api/admin/storefront-theme', { method: 'PUT', body: JSON.stringify({ theme: draft }) });
        savedRef.current = serialized;
        setServerState(state);
        setSaveState('saved');
        setReloadKey((key) => key + 1);
      } catch (e) {
        setSaveState('failed');
        setError(e.error || 'Could not save the draft.');
      }
    }, AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [draft, serialized, validation]);

  const unsaved = saveState !== 'saved' || contentDirty;
  useEffect(() => {
    if (!unsaved) return undefined;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  const run = async (body, success) => {
    setBusy(true); setError(''); setMessage('');
    try {
      const state = await apiJson('/api/admin/storefront-theme', { method: 'POST', body: JSON.stringify(body) });
      adopt(state);
      setPreviewTemplate(null);
      setMessage(success);
    } catch (e) {
      setError(e.error || 'Could not update the storefront theme.');
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    if (validation.length) { setError(validation.join(' ')); return; }
    if (!(await confirm({ title: 'Publish this theme?', message: 'Shoppers will see the draft template, colours and homepage straight away.', tone: 'default', confirmLabel: 'Publish' }))) return;
    run({ action: 'publish', theme: draft }, 'Published. Shoppers now see this theme.');
  };
  const discard = async () => {
    if (!(await confirm({ title: 'Discard unpublished changes?', message: 'The draft returns to the theme shoppers see now. Wording saved in the Wording tab is not affected.', tone: 'warning', confirmLabel: 'Discard draft' }))) return;
    run({ action: 'discard' }, 'Draft discarded.');
  };
  const restore = async () => {
    const label = catalog.templates.find((item) => item.id === draft.template)?.label;
    if (!(await confirm({ title: `Restore ${label} defaults?`, message: 'Colours, fonts, homepage sections, banners and logo in the draft go back to the template defaults. The live site is unchanged until you publish.', tone: 'warning', confirmLabel: 'Restore defaults' }))) return;
    run({ action: 'restore', template: draft.template }, 'Template defaults restored in the draft. Publish when ready.');
  };
  // Switching keeps the shop's own logo, banners, announcement and promotion.
  const applyTemplate = (id) => {
    setDraft((current) => ({ ...defaultTheme(id), logo: current.logo, hero: current.hero, announcement: current.announcement, promo: current.promo }));
    setPreviewTemplate(null);
    setMessage('Template applied to the draft. Your banners, logo and wording were kept.');
  };

  if (!draft || !catalog) {
    return <AdminLayout>{error ? <div className="p-6"><Notice onClose={() => setError('')}>{error}</Notice></div> : <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-gray-400" aria-label="Loading" /></div>}</AdminLayout>;
  }

  const template = catalog.templates.find((item) => item.id === draft.template);
  const hasUnpublished = serverState?.hasDraft || serialized !== JSON.stringify(serverState?.published);
  const previewSrc = `/website-preview?${new URLSearchParams({ source: 'draft', page: previewPage, ...(previewTemplate ? { template: previewTemplate } : {}) })}`;
  const statusText = {
    saved: hasUnpublished ? 'Draft saved' : 'Up to date',
    pending: 'Saving draft…',
    saving: 'Saving draft…',
    invalid: 'Fix the highlighted issues to save',
    failed: 'Draft not saved',
  }[saveState];

  return (
    <AdminLayout>
      <link rel="stylesheet" href={FONT_SAMPLES_URL} />
      <PageHeader icon={Globe} title="Website" description="Choose a storefront template, style it and publish when it is ready."
        actions={<>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${saveState === 'invalid' || saveState === 'failed' ? 'bg-red-50 text-red-700' : hasUnpublished ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'}`} role="status">
            {saveState === 'saving' || saveState === 'pending' ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}{statusText}
          </span>
          <a href="/" target="_blank" rel="noreferrer" className={secondaryButton}><ExternalLink className="h-4 w-4" aria-hidden />View live site</a>
          {hasUnpublished && <button type="button" onClick={discard} disabled={busy} className={secondaryButton}><Undo2 className="h-4 w-4" aria-hidden />Discard draft</button>}
          <button type="button" onClick={publish} disabled={busy || !hasUnpublished || validation.length > 0 || saveState === 'saving'} className={primaryButton}><CloudUpload className="h-4 w-4" aria-hidden />{busy ? 'Working…' : 'Publish'}</button>
        </>} />

      <div className="space-y-4 p-4 sm:p-6 lg:p-8">
        {serverState?.migratedFromLegacy && !serverState.hasDraft && (
          <Notice tone="info">Your previous layout and colours were carried over to the {template.label} template. Review it here and publish to make it permanent.</Notice>
        )}
        <Notice onClose={() => setError('')}>{error}</Notice>
        <Notice tone="success" onClose={() => setMessage('')}>{message}</Notice>
        {validation.length > 0 && <Notice tone="warning">{validation.join(' ')}</Notice>}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] xl:items-start">
          <section className="min-w-0 rounded-xl border border-gray-200 bg-white shadow-sm">
            <div role="tablist" aria-label="Website settings" className="flex gap-1 overflow-x-auto border-b border-gray-200 px-3 pt-2">
              {TABS.map((item) => (
                <button key={item.id} type="button" role="tab" id={`tab-${item.id}`} aria-selected={tab === item.id} aria-controls={`panel-${item.id}`} onClick={() => setTab(item.id)}
                  className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold ${tab === item.id ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
                  {item.label}{item.id === 'content' && contentDirty && <span className="ml-1 text-amber-500" aria-label="unsaved">●</span>}
                </button>
              ))}
            </div>
            <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="p-4 sm:p-5">
              {tab === 'templates' && <TemplatePicker templates={catalog.templates} fonts={catalog.fonts} current={draft.template} previewing={previewTemplate} busy={busy}
                onUse={applyTemplate} onPreview={setPreviewTemplate} onRestore={restore} />}
              {tab === 'brand' && <BrandPanel theme={draft} defaults={template.defaults} fonts={catalog.fonts} colorFields={catalog.colors} shopLogo={LOGO_IMAGE} onChange={setDraft} />}
              {tab === 'homepage' && <SectionsPanel theme={draft} sectionTypes={catalog.sections} onChange={setDraft} />}
              {tab === 'banners' && <BannersPanel theme={draft} max={catalog.maxSlides} onChange={setDraft} />}
              {/* Kept mounted so unsaved wording survives a tab switch. */}
              <div hidden={tab !== 'content'}><ContentPanel onSaved={() => setReloadKey((key) => key + 1)} onDirtyChange={setContentDirty} /></div>
            </div>
          </section>

          <PreviewPane src={previewSrc} reloadKey={reloadKey}
            title={previewTemplate ? `Trying ${catalog.templates.find((item) => item.id === previewTemplate)?.label}` : `Draft: ${template.label}`}
            note={previewTemplate ? 'A look at this template with your banners and logo. Nothing changes until you use it.' : 'Shows the saved draft. Shoppers see the published theme.'}
            controls={<>
              <span className="text-xs font-medium text-gray-500">Page</span>
              {[['home', 'Home'], ['category', 'Category']].map(([id, label]) => (
                <button key={id} type="button" aria-pressed={previewPage === id} onClick={() => setPreviewPage(id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${previewPage === id ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-200'}`}>{label}</button>
              ))}
              {previewTemplate && <button type="button" onClick={() => setPreviewTemplate(null)} className="ml-auto text-xs font-semibold text-gray-700 underline">Back to draft</button>}
            </>} />
        </div>
      </div>
    </AdminLayout>
  );
}
