'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Monitor, RefreshCw, Smartphone, Tablet } from 'lucide-react';

const DEVICES = [
  { id: 'desktop', label: 'Desktop', width: 1280, icon: Monitor },
  { id: 'tablet', label: 'Tablet', width: 820, icon: Tablet },
  { id: 'phone', label: 'Phone', width: 390, icon: Smartphone },
];
const HEIGHT = 820;

/** The storefront at a real device width, scaled to fit the editor column. */
export default function PreviewPane({ src, reloadKey, note, title = 'Preview', controls }) {
  const containerRef = useRef(null);
  const [available, setAvailable] = useState(0);
  const [device, setDevice] = useState('desktop');
  const [manualKey, setManualKey] = useState(0);
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const update = () => setAvailable(element.clientWidth - 32);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const width = DEVICES.find((item) => item.id === device).width;
  const scale = available ? Math.min(1, available / width) : 1;

  return (
    <section aria-label="Storefront preview" className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm lg:sticky lg:top-20">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          {note && <p className="text-xs text-gray-500">{note}</p>}
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Preview size">
          {DEVICES.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" aria-pressed={device === id} aria-label={`${label} preview`} title={label} onClick={() => setDevice(id)}
              className={`grid h-8 w-8 place-items-center rounded-md border text-gray-600 ${device === id ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 hover:bg-gray-50'}`}>
              <Icon className="h-4 w-4" aria-hidden />
            </button>
          ))}
          <button type="button" aria-label="Reload preview" title="Reload" onClick={() => setManualKey((key) => key + 1)} className="grid h-8 w-8 place-items-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50"><RefreshCw className="h-4 w-4" aria-hidden /></button>
          <a href={src} target="_blank" rel="noreferrer" aria-label="Open preview in a new tab" title="Open in new tab" className="grid h-8 w-8 place-items-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50"><ExternalLink className="h-4 w-4" aria-hidden /></a>
        </div>
      </div>
      {controls && <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-2">{controls}</div>}
      <div ref={containerRef} className="bg-gray-100 p-4">
        <div className="mx-auto" style={{ width: width * scale, height: HEIGHT * scale }}>
          <iframe key={`${src}-${reloadKey}-${manualKey}`} title={`${device} storefront preview`} src={src}
            className="origin-top-left rounded-lg border border-gray-200 bg-white shadow-sm"
            style={{ width, height: HEIGHT, transform: `scale(${scale})` }} />
        </div>
      </div>
    </section>
  );
}
