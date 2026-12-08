'use client';

/**
 * Hardware cards on Integration › Hardware Integrations. Printer (QZ Tray),
 * barcode scanner and cash drawer are real. Customer display and payment
 * terminal show as not available: no simulated connection, no dead buttons.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Banknote, CheckCircle2, CreditCard, Loader2, Monitor, Printer, Save, ScanBarcode, X, XCircle } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { Notice, Toggle, inputClass, primaryButton, secondaryButton } from '@/components/commerce/catalog-ui';
import { isOn, resolveHardwareSettings } from '@/lib/hardware/config';
import { cacheSharedHardware, loadWorkstation } from '@/lib/hardware/workstation';
import { onQzState, qzState } from '@/lib/hardware/qz-client';
import { sendDrawerPulse } from '@/lib/hardware/print-router';
import PrinterPanel from './printer-panel';
import { SCANNER_STEPS } from './setup-guides';
import { classifyScan } from '@/lib/hardware/scanner';

const TONE = { ok: 'bg-emerald-50 text-emerald-800 ring-emerald-200', warn: 'bg-amber-50 text-amber-900 ring-amber-200', off: 'bg-gray-100 text-gray-600 ring-gray-200' };

function Card({ icon: Icon, name, description, config, connection, tone, onGuide, onConfigure, onTest, unsupported }) {
  return (
    <article className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-900 text-white"><Icon className="h-5 w-5" /></span>
          <h3 className="text-base font-semibold text-gray-900">{name}</h3>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${TONE[tone]}`}>{connection}</span>
      </div>
      <p className="mt-3 flex-1 text-sm leading-6 text-gray-600">{description}</p>
      <dl className="mt-3 border-t border-gray-100 pt-2 text-xs">
        <div className="flex justify-between gap-3 py-1"><dt className="text-gray-500">Configuration</dt><dd className="text-right font-medium text-gray-900">{config}</dd></div>
        <div className="flex justify-between gap-3 py-1"><dt className="text-gray-500">Connection</dt><dd className="text-right font-medium text-gray-900">{connection}</dd></div>
      </dl>
      {unsupported
        ? <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">{unsupported}</p>
        : (
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button type="button" className={secondaryButton} onClick={onGuide}>Setup guide</button>
            <button type="button" className={primaryButton} onClick={onConfigure}>Configure</button>
            {onTest ? <button type="button" className={secondaryButton} onClick={onTest}>Test</button> : <span />}
          </div>
        )}
    </article>
  );
}

function Shell({ title, onClose, children }) {
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-gray-950/50" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[min(44rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <Dialog.Title className="text-lg font-bold text-gray-900">{title}</Dialog.Title>
            <Dialog.Close aria-label="Close" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></Dialog.Close>
          </header>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* --------------------------------------------------------------- scanner */

function ScannerPanel({ onClose }) {
  const keys = useRef([]);
  const [result, setResult] = useState(null);
  const [lookup, setLookup] = useState(null);
  const [value, setValue] = useState('');

  const find = async (code) => {
    setLookup({ busy: true });
    try {
      const data = await apiJson(`/api/admin/commerce/search?group=products&limit=10&q=${encodeURIComponent(code)}`);
      const hits = (data.groups?.[0]?.results || []).filter((r) => r.exact_match);
      setLookup({ hits });
    } catch (error) { setLookup({ error: error.error || 'Could not look the code up.' }); }
  };
  const onKeyDown = (event) => {
    keys.current.push({ key: event.key, t: performance.now() });
    if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault();
      const scan = classifyScan(keys.current);
      keys.current = [];
      setValue('');
      setResult(scan);
      if (scan.code) find(scan.code);
    }
  };

  return (
    <Shell title="Barcode scanner" onClose={onClose}>
      <ol className="space-y-2">
        {SCANNER_STEPS.map(([title, detail], i) => (
          <li key={title} className="rounded-xl border border-gray-200 px-4 py-2.5"><p className="text-sm font-semibold text-gray-900">{i + 1}. {title}</p><p className="text-sm text-gray-600">{detail}</p></li>
        ))}
      </ol>
      <section className="rounded-xl border border-gray-200 bg-gray-50 p-4">
        <label htmlFor="scan-test" className="text-sm font-semibold text-gray-900">Scan test</label>
        <input id="scan-test" autoComplete="off" className={`${inputClass} mt-1 font-mono`} placeholder="Click here, then scan a barcode" value={value}
          onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} />
        {result && (
          <div className="mt-3 space-y-1 text-sm">
            <p>Code: <span className="font-mono font-semibold">{result.code || '(empty)'}</span></p>
            <p>Ending key: <span className="font-semibold">{result.suffix}</span>{result.suffix === 'Tab' && <span className="text-amber-800"> · the POS expects Enter. Scan the “Enter suffix” code in the scanner manual.</span>}</p>
            <p>Typing speed: {result.avgGapMs} ms per character · {result.looksScanned ? <span className="font-semibold text-emerald-700">looks like a scanner</span> : <span className="text-amber-800">too slow for a scan (typed by hand?)</span>}</p>
          </div>
        )}
        {lookup?.busy && <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500"><Loader2 className="h-3.5 w-3.5 animate-spin" />Looking up…</p>}
        {lookup?.error && <p className="mt-2 text-xs text-red-700">{lookup.error}</p>}
        {lookup?.hits && (lookup.hits.length
          ? <ul className="mt-2 space-y-1">{lookup.hits.map((h) => <li key={h.id} className="flex items-center gap-1.5 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4" />{h.title}{h.variant_name ? ` · ${h.variant_name}` : ''} <span className="font-mono text-xs text-gray-500">{h.sku}</span></li>)}</ul>
          : <p className="mt-2 flex items-center gap-1.5 text-sm text-amber-800"><XCircle className="h-4 w-4" />No product has this exact barcode or SKU.</p>)}
        <p className="mt-3 text-xs text-gray-500">At the POS a scan adds that exact size/colour straight to the bill, skipping the category and size screens. Nothing is added from this test.</p>
      </section>
    </Shell>
  );
}

/* ------------------------------------------------------------ cash drawer */

const DRAWER_KEYS = ['hardware_drawer_enabled', 'hardware_drawer_auto_open', 'hardware_drawer_pin', 'hardware_drawer_on_ms', 'hardware_drawer_off_ms'];

function DrawerPanel({ hardware, onSaved, onClose, startWithTest }) {
  const saved = resolveHardwareSettings(hardware?.settings);
  const [draft, setDraft] = useState(saved);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const ws = loadWorkstation();
  const dirty = DRAWER_KEYS.some((k) => draft[k] !== saved[k]);
  const set = (patch) => { setDraft((d) => ({ ...d, ...patch })); setMessage(null); };

  const save = async () => {
    setBusy(true);
    try {
      const out = await apiJson('/api/admin/hardware', { method: 'PUT', body: JSON.stringify({ settings: Object.fromEntries(DRAWER_KEYS.map((k) => [k, draft[k]])) }) });
      cacheSharedHardware(out.settings);
      onSaved?.(out);
      setMessage({ tone: 'success', text: 'Saved.' });
    } catch (error) { setMessage({ tone: 'error', text: error.error || 'Could not save.' }); }
    finally { setBusy(false); }
  };
  const test = async () => {
    setBusy(true);
    try {
      if (dirty) throw new Error('Save first: the test uses the saved settings.');
      const { pulse } = await apiJson('/api/admin/hardware/drawer', { method: 'POST', body: JSON.stringify({ kind: 'test', reason: 'Hardware test from Integration' }) });
      await sendDrawerPulse(pulse);
      setMessage({ tone: 'success', text: 'Drawer pulse sent to the receipt printer. The drawer should open. This was recorded.' });
    } catch (error) { setMessage({ tone: 'error', text: error.error || error.message || 'The drawer did not open.' }); }
    finally { setBusy(false); }
  };

  return (
    <Shell title="Cash drawer" onClose={onClose}>
      <Notice tone="info">The drawer plugs into the receipt printer’s DK (drawer kick) port. It opens through QZ Tray, so this computer needs QZ Tray and a receipt printer marked ESC/POS. {ws.receipt_printer ? `This computer’s receipt printer: ${ws.receipt_printer} (${ws.receipt_language === 'escpos' ? 'ESC/POS' : 'driver only: cannot open a drawer'}).` : 'No receipt printer is assigned on this computer yet.'}</Notice>
      {message && <Notice tone={message.tone} onClose={() => setMessage(null)}>{message.text}</Notice>}
      <Toggle checked={isOn(draft.hardware_drawer_enabled)} onChange={(v) => set({ hardware_drawer_enabled: String(v) })} label="Cash drawer connected" description="Shows the Open drawer button at the POS for staff allowed to operate the drawer." />
      <Toggle checked={isOn(draft.hardware_drawer_auto_open)} onChange={(v) => set({ hardware_drawer_auto_open: String(v) })} label="Open automatically after a cash sale" description="Only when the sale took cash; never for online, QR or credit-only sales. The server checks the sale and allows it once." />
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-medium text-gray-800">Drawer connector
          <select className={`${inputClass} mt-1`} value={draft.hardware_drawer_pin} onChange={(e) => set({ hardware_drawer_pin: e.target.value })}>
            <option value="0">Pin 2 (most drawers)</option><option value="1">Pin 5</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-gray-800">Pulse on (ms)
          <input type="number" min={10} max={500} className={`${inputClass} mt-1`} value={draft.hardware_drawer_on_ms} onChange={(e) => set({ hardware_drawer_on_ms: e.target.value })} />
        </label>
        <label className="block text-sm font-medium text-gray-800">Pulse off (ms)
          <input type="number" min={10} max={500} className={`${inputClass} mt-1`} value={draft.hardware_drawer_off_ms} onChange={(e) => set({ hardware_drawer_off_ms: e.target.value })} />
        </label>
      </div>
      <p className="text-xs text-gray-500">Command sent: ESC p (pin, on, off). Keep the defaults unless the drawer manual says otherwise.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryButton} onClick={save} disabled={busy || !dirty}><Save className="h-4 w-4" />Save</button>
        <button type="button" className={startWithTest ? primaryButton : secondaryButton} onClick={test} disabled={busy || !isOn(saved.hardware_drawer_enabled)}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Banknote className="h-4 w-4" />}Test drawer</button>
      </div>
    </Shell>
  );
}

/* --------------------------------------------------------------- section */

export default function HardwareSection({ initialOpen = null }) {
  const [hardware, setHardware] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(initialOpen); // printer-<tab> | scanner | drawer | drawer-test
  const [qz, setQz] = useState(qzState);
  const [ws, setWs] = useState(null);

  const load = useCallback(() => apiJson('/api/admin/hardware')
    .then((out) => { cacheSharedHardware(out.settings); setHardware(out); setError(''); })
    .catch((e) => setError(e.error || 'Could not load hardware settings.')), []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => onQzState(setQz), []);
  useEffect(() => { Promise.resolve().then(() => setWs(loadWorkstation())); }, [open]);

  const s = resolveHardwareSettings(hardware?.settings);
  const qzOn = isOn(s.hardware_qz_enabled);
  const assigned = ws ? [ws.receipt_printer, ws.label_printer, ws.a4_printer].filter(Boolean).length : 0;
  const saved = (out) => setHardware((h) => ({ ...h, ...out }));

  return (
    <div className="space-y-3">
      {error && <Notice>{error}</Notice>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card icon={Printer} name="Printer (QZ Tray)"
          description="Print receipts, labels and A4 pages straight to the counter printers, without the print dialog. Uses the free QZ Tray app on each computer."
          config={qzOn ? `On · ${assigned} printer(s) on this computer` : 'Off (print dialog)'}
          connection={qz.status === 'connected' ? `Connected${qz.version ? ` · v${qz.version}` : ''}` : qz.status === 'failed' ? 'Not reachable' : 'Not connected'}
          tone={qz.status === 'connected' ? 'ok' : qz.status === 'failed' ? 'warn' : 'off'}
          onGuide={() => setOpen('printer-guide')} onConfigure={() => setOpen('printer-configure')} onTest={() => setOpen('printer-testing')} />
        <Card icon={ScanBarcode} name="Barcode scanner"
          description="USB scanners in keyboard (HID) mode work at the POS with no setup. A scan adds the exact size/colour to the bill."
          config="Keyboard mode, Enter suffix" connection="No connection needed" tone="ok"
          onGuide={() => setOpen('scanner')} onConfigure={() => setOpen('scanner')} onTest={() => setOpen('scanner')} />
        <Card icon={Banknote} name="Cash drawer"
          description="Opens through the receipt printer after a cash sale, or by hand with a reason. Every opening is recorded."
          config={isOn(s.hardware_drawer_enabled) ? `On${isOn(s.hardware_drawer_auto_open) ? ' · opens for cash sales' : ''}` : 'Off'}
          connection={ws?.receipt_language === 'escpos' && ws?.receipt_printer ? `Via ${ws.receipt_printer}` : 'Needs an ESC/POS receipt printer'}
          tone={isOn(s.hardware_drawer_enabled) && ws?.receipt_language === 'escpos' ? 'ok' : 'off'}
          onGuide={() => setOpen('drawer')} onConfigure={() => setOpen('drawer')} onTest={() => setOpen('drawer-test')} />
        <Card icon={Monitor} name="Customer display" description="A second screen or pole display facing the customer."
          config="Not available" connection="Not supported" tone="off"
          unsupported="Not built yet. A second-screen display needs a customer-facing page that follows the live bill (for example over the notification stream). Pole displays need a serial connection through QZ Tray. Neither is implemented." />
        <Card icon={CreditCard} name="Payment terminal" description="Card or wallet terminals at the counter."
          config="Not available" connection="Not supported" tone="off"
          unsupported="No terminal is supported. Each terminal brand has its own protocol and certification; one can be added as a payment provider once its official specification is available. Counter QR payments are under Payment Integrations." />
      </div>
      {!hardware && !error && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" />Loading…</p>}
      {hardware && open?.startsWith('printer') && <PrinterPanel hardware={hardware} initialTab={open.split('-')[1] || 'configure'} onSaved={saved} onClose={() => { setOpen(null); load(); }} />}
      {open === 'scanner' && <ScannerPanel onClose={() => setOpen(null)} />}
      {hardware && (open === 'drawer' || open === 'drawer-test') && <DrawerPanel hardware={hardware} onSaved={saved} startWithTest={open === 'drawer-test'} onClose={() => { setOpen(null); load(); }} />}
    </div>
  );
}
