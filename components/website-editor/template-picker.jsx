'use client';

import { Check, Eye, RotateCcw } from 'lucide-react';

/** A miniature storefront drawn from a template's default tokens. */
function TemplateThumb({ template, fonts }) {
  const { colors, fonts: font } = template.defaults;
  const heading = fonts.find((item) => item.id === font.heading)?.stack;
  const body = fonts.find((item) => item.id === font.body)?.stack;
  const layout = {
    modern: { hero: 'banner', header: 'search' },
    premium: { hero: 'split-dark', header: 'center' },
    luxe: { hero: 'full', header: 'center' },
    everyday: { hero: 'split-soft', header: 'left' },
  }[template.id];
  const tile = (index) => <span key={index} style={{ background: colors.surface, borderRadius: template.id === 'modern' ? 3 : template.id === 'everyday' ? 2 : 0 }} className="block aspect-[3/4]" />;
  return (
    <div aria-hidden className="overflow-hidden rounded-lg border border-gray-200" style={{ background: colors.background, color: colors.ink, fontFamily: body }}>
      <div className="h-1.5" style={{ background: template.id === 'modern' ? colors.accent : colors.ink }} />
      <div className={`flex items-center gap-2 px-2.5 py-1.5 ${layout.header === 'center' ? 'justify-center' : 'justify-between'}`} style={{ borderBottom: `1px solid ${colors.surface}` }}>
        <span style={{ fontFamily: heading, fontWeight: 700, fontSize: 10, letterSpacing: layout.header === 'center' ? '0.2em' : 0, textTransform: layout.header === 'center' ? 'uppercase' : 'none' }}>99 Shop</span>
        {layout.header === 'search' && <span className="h-2.5 flex-1 rounded-sm" style={{ background: colors.surface }} />}
        {layout.header === 'left' && <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-1 w-4 rounded-sm" style={{ background: colors.ink, opacity: 0.35 }} />)}</span>}
      </div>
      <div className="relative grid" style={{ height: 70, gridTemplateColumns: layout.hero.startsWith('split') ? '1fr 1fr' : '1fr' }}>
        {layout.hero === 'split-soft' && <div className="flex flex-col justify-center gap-1 px-2" style={{ background: colors.surface }}><span style={{ fontFamily: heading, fontSize: 9, fontWeight: 700 }}>New season</span><span className="h-2.5 w-10 rounded-sm" style={{ background: colors.accent }} /></div>}
        <div style={{ background: `linear-gradient(135deg, ${colors.surface}, color-mix(in srgb, ${colors.ink} 22%, ${colors.surface}))` }} />
        {layout.hero === 'split-dark' && <div className="flex flex-col justify-center gap-1 px-2" style={{ background: colors.ink, color: colors.background }}><span style={{ fontFamily: heading, fontSize: 10, fontWeight: 600, textTransform: 'uppercase' }}>The edit</span><span className="h-1 w-8" style={{ background: colors.accent }} /></div>}
        {(layout.hero === 'banner' || layout.hero === 'full') && <span className={`absolute ${layout.hero === 'full' ? 'inset-x-0 bottom-2 text-center' : 'left-2 top-1/2 -translate-y-1/2'}`} style={{ fontFamily: heading, fontSize: 10, fontWeight: layout.hero === 'full' ? 400 : 700, color: '#fff', textShadow: '0 1px 2px rgb(0 0 0 / .3)' }}>{layout.hero === 'full' ? 'New season' : 'Trending now'}</span>}
      </div>
      <div className="grid grid-cols-4 gap-1 p-2">{[0, 1, 2, 3].map(tile)}</div>
    </div>
  );
}

export default function TemplatePicker({ templates, fonts, current, previewing, onUse, onPreview, onRestore, busy }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {templates.map((template) => {
          const active = template.id === current;
          return (
            <article key={template.id} className={`flex flex-col gap-3 rounded-xl border bg-white p-3 ${active ? 'border-gray-900 ring-1 ring-gray-900' : 'border-gray-200'}`}>
              <TemplateThumb template={template} fonts={fonts} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">{template.label}</h3>
                  {active && <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 px-2 py-0.5 text-[11px] font-semibold text-white"><Check className="h-3 w-3" aria-hidden />In draft</span>}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">{template.tagline}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {!active && <button type="button" disabled={busy} onClick={() => onUse(template.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-40">Use this template</button>}
                <button type="button" onClick={() => onPreview(previewing === template.id ? null : template.id)} aria-pressed={previewing === template.id}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${previewing === template.id ? 'border-gray-900 bg-gray-100 text-gray-900' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                  <Eye className="h-3.5 w-3.5" aria-hidden />{previewing === template.id ? 'Previewing' : 'Preview'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <div>
          <p className="text-sm font-semibold text-gray-900">Restore default template settings</p>
          <p className="text-xs text-gray-600">Resets colours, fonts, sections and banners of the current template in the draft. Products, categories, content and customer data are never touched.</p>
        </div>
        <button type="button" disabled={busy} onClick={onRestore} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40"><RotateCcw className="h-3.5 w-3.5" aria-hidden />Restore defaults</button>
      </div>
    </div>
  );
}
