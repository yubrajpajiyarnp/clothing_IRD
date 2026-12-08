'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import { inputClass } from '@/components/commerce/catalog-ui';

/** Homepage sections: order, visibility, titles and the promotion copy. */
export default function SectionsPanel({ theme, sectionTypes, onChange }) {
  const meta = Object.fromEntries(sectionTypes.map((section) => [section.id, section]));
  const sections = theme.sections;
  const update = (next) => onChange({ ...theme, sections: next });
  const move = (index, delta) => {
    const next = [...sections];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    update(next);
  };
  const patch = (index, change) => update(sections.map((section, position) => (position === index ? { ...section, ...change } : section)));
  const setPromo = (key, value) => onChange({ ...theme, promo: { ...theme.promo, [key]: value } });
  const titled = new Set(['categories', 'trending', 'new_arrivals', 'collections', 'editorial', 'contact_cta']);

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">Sections render top to bottom in this order. Hidden sections keep their settings for later.</p>
      <ol className="space-y-2">
        {sections.map((section, index) => {
          const info = meta[section.id];
          return (
            <li key={section.id} className={`rounded-xl border p-3 ${section.visible ? 'border-gray-200 bg-white' : 'border-dashed border-gray-300 bg-gray-50'}`}>
              <div className="flex items-start gap-3">
                <div className="flex shrink-0 flex-col gap-1">
                  <button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${info.label} up`} className="grid h-7 w-7 place-items-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" aria-hidden /></button>
                  <button type="button" disabled={index === sections.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${info.label} down`} className="grid h-7 w-7 place-items-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" aria-hidden /></button>
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold ${section.visible ? 'text-gray-900' : 'text-gray-500'}`}><span className="mr-1.5 tabular-nums text-gray-400">{index + 1}.</span>{info.label}</p>
                      <p className="text-xs text-gray-500">{info.description}</p>
                    </div>
                    <button type="button" role="switch" aria-checked={section.visible} onClick={() => patch(index, { visible: !section.visible })}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${section.visible ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-600'}`}>
                      {section.visible ? <Eye className="h-3.5 w-3.5" aria-hidden /> : <EyeOff className="h-3.5 w-3.5" aria-hidden />}{section.visible ? 'Shown' : 'Hidden'}
                    </button>
                  </div>
                  {section.visible && titled.has(section.id) && (
                    <label className="block"><span className="sr-only">{info.label} heading</span>
                      <input className={inputClass} maxLength={80} value={section.title} placeholder={`Heading (default: ${info.label})`} onChange={(event) => patch(index, { title: event.target.value })} /></label>
                  )}
                  {section.visible && section.id === 'promo' && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input className={inputClass} aria-label="Promotion title" placeholder="Title" maxLength={80} value={theme.promo.title} onChange={(event) => setPromo('title', event.target.value)} />
                      <input className={inputClass} aria-label="Promotion text" placeholder="Text" maxLength={200} value={theme.promo.text} onChange={(event) => setPromo('text', event.target.value)} />
                      <input className={inputClass} aria-label="Promotion button label" placeholder="Button label" maxLength={40} value={theme.promo.cta_label} onChange={(event) => setPromo('cta_label', event.target.value)} />
                      <input className={inputClass} aria-label="Promotion button link" placeholder="Button link, e.g. /categories" value={theme.promo.cta_href} onChange={(event) => setPromo('cta_href', event.target.value.trim())} />
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
