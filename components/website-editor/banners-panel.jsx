'use client';

import { ArrowDown, ArrowUp, ImageIcon, Plus, Trash2 } from 'lucide-react';
import { ImageUploadButton, inputClass } from '@/components/commerce/catalog-ui';
import { toPublicImageUrl } from '@/lib/public-image-url.js';

const EMPTY = { image: '', eyebrow: '', title: '', subtitle: '', cta_label: '', cta_href: '' };

/** Hero banners: up to `max` slides, each with a photo, copy and a button. */
export default function BannersPanel({ theme, max, onChange }) {
  const slides = theme.hero.slides;
  const update = (next) => onChange({ ...theme, hero: { slides: next } });
  const patch = (index, change) => update(slides.map((slide, position) => (position === index ? { ...slide, ...change } : slide)));
  const move = (index, delta) => {
    const next = [...slides];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    update(next);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs leading-relaxed text-gray-600">
        With no banners, the hero is built from your categories that have photos, so it always shows your own stock. Use wide photos (about 1600 × 900) for best results. A banner needs a photo or a title.
      </div>
      {slides.map((slide, index) => (
        <article key={index} className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-gray-900">Banner {index + 1}</h3>
            <div className="flex items-center gap-1">
              <button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move banner ${index + 1} earlier`} className="grid h-7 w-7 place-items-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" aria-hidden /></button>
              <button type="button" disabled={index === slides.length - 1} onClick={() => move(index, 1)} aria-label={`Move banner ${index + 1} later`} className="grid h-7 w-7 place-items-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" aria-hidden /></button>
              <button type="button" onClick={() => update(slides.filter((_, position) => position !== index))} aria-label={`Remove banner ${index + 1}`} className="grid h-7 w-7 place-items-center rounded-md border border-gray-200 text-red-600 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="grid h-20 w-32 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
              {slide.image
                /* eslint-disable-next-line @next/next/no-img-element */
                ? <img src={toPublicImageUrl(slide.image)} alt="" className="h-full w-full object-cover" />
                : <ImageIcon className="h-6 w-6 text-gray-300" aria-hidden />}
            </div>
            <ImageUploadButton label={slide.image ? 'Replace photo' : 'Upload photo'} onUploaded={(url) => patch(index, { image: url })} />
            {slide.image && <button type="button" onClick={() => patch(index, { image: '' })} className="text-xs font-semibold text-gray-600 underline">Remove photo</button>}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className={inputClass} aria-label={`Banner ${index + 1} eyebrow`} placeholder="Eyebrow, e.g. New season" maxLength={60} value={slide.eyebrow} onChange={(event) => patch(index, { eyebrow: event.target.value })} />
            <input className={inputClass} aria-label={`Banner ${index + 1} title`} placeholder="Title" maxLength={90} value={slide.title} onChange={(event) => patch(index, { title: event.target.value })} />
            <input className={`${inputClass} sm:col-span-2`} aria-label={`Banner ${index + 1} text`} placeholder="Supporting text" maxLength={200} value={slide.subtitle} onChange={(event) => patch(index, { subtitle: event.target.value })} />
            <input className={inputClass} aria-label={`Banner ${index + 1} button label`} placeholder="Button label, e.g. Shop now" maxLength={40} value={slide.cta_label} onChange={(event) => patch(index, { cta_label: event.target.value })} />
            <input className={inputClass} aria-label={`Banner ${index + 1} button link`} placeholder="Button link, e.g. /shop/dresses" value={slide.cta_href} onChange={(event) => patch(index, { cta_href: event.target.value.trim() })} />
          </div>
        </article>
      ))}
      {slides.length < max && (
        <button type="button" onClick={() => update([...slides, { ...EMPTY }])} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
          <Plus className="h-4 w-4" aria-hidden />Add banner ({slides.length}/{max})
        </button>
      )}
    </div>
  );
}
