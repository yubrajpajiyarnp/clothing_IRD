'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { toPublicImageUrl } from '@/lib/public-image-url.js';
import { ImageUploadButton, Notice, inputClass, primaryButton, textareaClass } from '@/components/commerce/catalog-ui';

const norm = (value) => String(value ?? '').trim();

/**
 * Shop wording: name, contact details, page copy. These fields are shared by
 * every template, so they save straight to the live site (no draft) and an
 * empty field falls back to the original wording.
 */
export default function ContentPanel({ onSaved, onDirtyChange }) {
  const [model, setModel] = useState(null);
  const [values, setValues] = useState({});
  const [saved, setSaved] = useState({});
  const [active, setActive] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await apiJson('/api/admin/site-content');
      setModel({ groups: data.groups || [], defaults: data.defaults || {} });
      setValues(data.stored || {});
      setSaved(data.stored || {});
      setActive((current) => current || data.groups?.[0]?.id || null);
    } catch (e) {
      setError(e.error || 'Could not load the website wording.');
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const dirtyKeys = useMemo(() => [...new Set([...Object.keys(values), ...Object.keys(saved)])].filter((key) => norm(values[key]) !== norm(saved[key])), [values, saved]);
  useEffect(() => { onDirtyChange?.(dirtyKeys.length > 0); }, [dirtyKeys.length, onDirtyChange]);
  const setField = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setSaving(true); setError(''); setMessage('');
    try {
      const data = await apiJson('/api/admin/site-content', { method: 'PUT', body: JSON.stringify({ content: Object.fromEntries(dirtyKeys.map((key) => [key, values[key] ?? ''])) }) });
      setValues(data.stored || {});
      setSaved(data.stored || {});
      setMessage('Wording saved. It is live on every template.');
      onSaved?.();
    } catch (e) {
      setError(e.error || 'Could not save the website wording.');
    } finally {
      setSaving(false);
    }
  };

  if (!model) return error ? <Notice onClose={() => setError('')}>{error}</Notice> : <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-gray-400" aria-label="Loading" /></div>;
  const group = model.groups.find((entry) => entry.id === active) || model.groups[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
        <p className="text-xs text-gray-600">Wording is shared by all templates and saves straight to the live site. Clear a field to use the original wording.</p>
        <button type="button" onClick={save} disabled={saving || !dirtyKeys.length} className={primaryButton}>
          <Save className="h-4 w-4" aria-hidden />{saving ? 'Saving…' : dirtyKeys.length ? `Save ${dirtyKeys.length} change${dirtyKeys.length === 1 ? '' : 's'}` : 'Saved'}
        </button>
      </div>
      <Notice onClose={() => setError('')}>{error}</Notice>
      <Notice tone="success" onClose={() => setMessage('')}>{message}</Notice>
      <nav className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Wording groups">
        {model.groups.map((entry) => {
          const unsaved = entry.fields.some((field) => dirtyKeys.includes(field.key));
          return (
            <button key={entry.id} type="button" onClick={() => setActive(entry.id)} aria-current={entry.id === group.id ? 'true' : undefined}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${entry.id === group.id ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
              {entry.title}{unsaved && <span className="ml-1 text-amber-500" title="Unsaved changes">●</span>}
            </button>
          );
        })}
      </nav>
      <section>
        <p className="mb-4 text-xs text-gray-500">{group.blurb}</p>
        <div className="space-y-4">
          {group.fields.map((field) => {
            const value = values[field.key] ?? '';
            const fallback = model.defaults[field.key] || '';
            const customised = norm(value) !== '';
            return (
              <div key={field.key}>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={field.key} className="text-sm font-medium text-gray-900">{field.label}</label>
                  {customised && <button type="button" onClick={() => setField(field.key, '')} className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-900"><RotateCcw className="h-3 w-3" aria-hidden />Use original</button>}
                </div>
                {field.type === 'image' ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={toPublicImageUrl(customised ? value : fallback)} alt={field.label} className="h-full w-full object-cover" />
                    </div>
                    <ImageUploadButton label={customised ? 'Replace' : 'Upload new'} onUploaded={(url) => setField(field.key, url)} />
                    <input id={field.key} className={`${inputClass} min-w-48 flex-1`} value={value} placeholder={fallback} onChange={(event) => setField(field.key, event.target.value)} aria-label={`${field.label} link`} />
                  </div>
                ) : field.type === 'textarea' ? (
                  <textarea id={field.key} rows={field.key === 'about.story_body' ? 7 : 3} value={value} placeholder={fallback} onChange={(event) => setField(field.key, event.target.value)} className={textareaClass} />
                ) : (
                  <input id={field.key} type="text" value={value} placeholder={fallback} onChange={(event) => setField(field.key, event.target.value)} className={inputClass} />
                )}
                {field.hint && <p className="mt-1 text-xs text-gray-500">{field.hint}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
