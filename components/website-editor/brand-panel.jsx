'use client';

import { AlertTriangle, RotateCcw } from 'lucide-react';
import { ImageUploadButton, inputClass } from '@/components/commerce/catalog-ui';
import { toPublicImageUrl } from '@/lib/public-image-url.js';
import { contrastRatio, isHexColor } from '@/lib/storefront-templates.js';

function ColorField({ field, value, fallback, onChange }) {
  const valid = isHexColor(value);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={`color-${field.name}`} className="text-sm font-medium text-gray-900">{field.label}</label>
        {value !== fallback && <button type="button" onClick={() => onChange(fallback)} className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-900"><RotateCcw className="h-3 w-3" aria-hidden />Template default</button>}
      </div>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`Pick ${field.label.toLowerCase()}`} value={valid ? value : fallback} onChange={(event) => onChange(event.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-gray-300 bg-white p-1" />
        <input id={`color-${field.name}`} value={value} maxLength={7} spellCheck={false} autoComplete="off" onChange={(event) => onChange(event.target.value.trim())}
          aria-invalid={!valid} className={`${inputClass} font-mono uppercase`} />
      </div>
      {field.hint && <p className="mt-1 text-xs text-gray-500">{field.hint}</p>}
      {!valid && <p className="mt-1 text-xs text-red-700">Use a six-digit hex colour, for example #1F2129.</p>}
    </div>
  );
}

/** Colours, fonts, logo and announcement for the draft theme. */
export default function BrandPanel({ theme, defaults, fonts, colorFields, shopLogo, onChange }) {
  const setColor = (name, value) => onChange({ ...theme, colors: { ...theme.colors, [name]: value } });
  const textContrast = isHexColor(theme.colors.ink) && isHexColor(theme.colors.background) ? contrastRatio(theme.colors.ink, theme.colors.background) : null;
  const fontFor = (id) => fonts.find((font) => font.id === id);

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Brand colours</h3>
          <p className="text-xs text-gray-500">Button text switches between light and dark automatically so it stays readable.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {colorFields.map((field) => <ColorField key={field.name} field={field} value={theme.colors[field.name]} fallback={defaults.colors[field.name]} onChange={(value) => setColor(field.name, value)} />)}
        </div>
        {textContrast !== null && textContrast < 4.5 && (
          <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Text on the page background has a contrast of {textContrast.toFixed(1)}:1. Aim for at least 4.5:1 so everyone can read it.</p>
        )}
      </section>

      <section className="space-y-4 border-t border-gray-200 pt-6">
        <h3 className="text-sm font-semibold text-gray-900">Typography</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {[['heading', 'Headings'], ['body', 'Body text']].map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`font-${key}`} className="mb-1.5 block text-sm font-medium text-gray-900">{label}</label>
              <select id={`font-${key}`} className={inputClass} value={theme.fonts[key]} onChange={(event) => onChange({ ...theme, fonts: { ...theme.fonts, [key]: event.target.value } })}>
                {fonts.map((font) => <option key={font.id} value={font.id}>{font.label}{font.id === defaults.fonts[key] ? ' (template default)' : ''}</option>)}
              </select>
              <p className="mt-2 truncate text-lg text-gray-900" style={{ fontFamily: fontFor(theme.fonts[key])?.stack }}>{key === 'heading' ? 'New season arrivals' : 'Handpicked pieces, delivered with care.'}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-gray-200 pt-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Logo</h3>
          <p className="text-xs text-gray-500">Leave empty to use the shop logo from Content. Minimal templates show the shop name as a wordmark instead.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={toPublicImageUrl(theme.logo) || toPublicImageUrl(shopLogo)} alt="Current logo" className="h-full w-full object-cover" />
          </div>
          <ImageUploadButton label={theme.logo ? 'Replace logo' : 'Upload logo'} onUploaded={(url) => onChange({ ...theme, logo: url })} />
          {theme.logo && <button type="button" onClick={() => onChange({ ...theme, logo: '' })} className="text-xs font-semibold text-gray-600 underline">Use shop logo</button>}
        </div>
      </section>

      <section className="space-y-3 border-t border-gray-200 pt-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Announcement bar</h3>
          <p className="text-xs text-gray-500">The strip above the header on every page. Leave the text empty to hide it.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">Text</span>
            <input className={inputClass} maxLength={140} value={theme.announcement.text} onChange={(event) => onChange({ ...theme, announcement: { ...theme.announcement, text: event.target.value } })} /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-900">Link (optional)</span>
            <input className={inputClass} placeholder="/categories" value={theme.announcement.href} onChange={(event) => onChange({ ...theme, announcement: { ...theme.announcement, href: event.target.value.trim() } })} /></label>
        </div>
      </section>
    </div>
  );
}
