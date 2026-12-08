'use client';

/**
 * Printer control panel (QZ Tray): Setup Guide, Configure, Testing, Advanced.
 * Shared preferences are saved on the server (admin only, audited); printer
 * assignments are saved on THIS computer, because printer names differ
 * between computers. Status shown here is what QZ Tray actually reports.
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import * as Dialog from '@radix-ui/react-dialog';
import { CheckCircle2, ExternalLink, Loader2, Plug, PlugZap, Printer, RefreshCw, RotateCcw, Save, X, XCircle } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { Notice, Toggle, inputClass, primaryButton, secondaryButton, smallButton } from '@/components/commerce/catalog-ui';
import { HARDWARE_DEFAULTS, ESCPOS_CUT, PRINTER_LANGUAGES, acceptsEscPos, isOn, resolveHardwareSettings } from '@/lib/hardware/config';
import { WORKSTATION_DEFAULTS, cacheSharedHardware, loadWorkstation, saveWorkstation } from '@/lib/hardware/workstation';
import { connectQz, disconnectQz, listPrinters, onQzState, printRaw, qzState } from '@/lib/hardware/qz-client';
import { clearPrintJobs, hardwareRoute, printJobs, printThroughQz, retryPrintJob, sendDrawerPulse } from '@/lib/hardware/print-router';
import { resolvePrinterSettings } from '@/lib/printer-settings';
import { receiptDocument } from '@/lib/print-receipt';
import { creditStatementPage, printRetailReceipt, retailReceiptPage } from '@/lib/pos-print';
import { SAMPLE_LABEL, labelDocument, resolveLabelSettings } from '@/lib/print-labels';
import { OPERATING_SYSTEMS, QZ_LINKS, QZ_STEPS, QZ_TROUBLESHOOTING, detectOs } from './setup-guides';

const TABS = [['guide', 'Setup guide'], ['configure', 'Configure'], ['testing', 'Testing'], ['advanced', 'Advanced']];
const PRINT_KEYS = ['hardware_qz_enabled', 'hardware_auto_print_receipt', 'hardware_receipt_copies', 'hardware_receipt_paper', 'hardware_receipt_custom_width_mm', 'hardware_a4_orientation', 'hardware_margin_mm', 'hardware_print_dpi', 'hardware_auto_cut', 'hardware_browser_fallback'];
const STATUS_TEXT = { connected: 'Connected', connecting: 'Connecting…', failed: 'Not reachable', disconnected: 'Not connected' };
const when = (v) => (v ? new Date(v).toLocaleString() : 'Never');

const SAMPLE_SALE = {
  id: 0, sale_number: 'TEST-PRINT', completed_at: new Date().toISOString(), cashier_name: 'Test', customer_name: '',
  lines: [{ product_name_snapshot: 'Test item', sku_snapshot: 'TEST', quantity: 1, unit_price: 100, net_amount: 100, discount_amount: 0 }],
  subtotal: 100, discount_amount: 0, tax_amount: 0, grand_total: 100, amount_paid: 100, amount_due: 0,
  payments: [{ method: 'cash', amount: 100, cash_tendered: 100, change_given: 0 }],
};
const SAMPLE_STATEMENT = { kind: 'customer', name: 'Test customer', phone: '', outstanding: 0, lines: [{ date: new Date().toISOString().slice(0, 10), memo: 'Test page: nothing was recorded', debit: 0, credit: 0, balance: 0 }] };

export function OsPicker({ os, onChange }) {
  return (
    <div className="flex gap-1 rounded-lg bg-gray-100 p-0.5" role="group" aria-label="Operating system">
      {OPERATING_SYSTEMS.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={os === id} onClick={() => onChange(id)}
          className={`h-8 rounded-md px-3 text-xs font-semibold ${os === id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}>{label}</button>
      ))}
    </div>
  );
}

function SetupGuide() {
  const [os, setOs] = useState(detectOs);
  const storeKey = `shop99.hardware.guide.qz.${os}`;
  const [done, setDone] = useState(() => new Set());
  useEffect(() => {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(storeKey) || '[]'); } catch { saved = []; }
    Promise.resolve().then(() => setDone(new Set(saved)));
  }, [storeKey]);
  const toggle = (id) => setDone((old) => {
    const next = new Set(old);
    if (next.has(id)) next.delete(id); else next.add(id);
    localStorage.setItem(storeKey, JSON.stringify([...next]));
    return next;
  });
  const pct = Math.round((done.size / QZ_STEPS.length) * 100);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600">QZ Tray is a free desktop app that lets this website print straight to your printers. Install it on every computer that prints. This website cannot install it or any driver for you.</p>
        <OsPicker os={os} onChange={setOs} />
      </div>
      <div>
        <div className="flex justify-between text-xs font-semibold text-gray-600"><span>{done.size} of {QZ_STEPS.length} steps done</span><span>{pct}%</span></div>
        <div className="mt-1 h-2 rounded-full bg-gray-100"><div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} /></div>
      </div>
      <ol className="space-y-2">
        {QZ_STEPS.map((step, index) => {
          const detail = typeof step.detail === 'string' ? step.detail : step.detail[os];
          const checked = done.has(step.id);
          return (
            <li key={step.id} className={`rounded-xl border px-4 py-3 ${checked ? 'border-emerald-200 bg-emerald-50/50' : 'border-gray-200 bg-white'}`}>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-emerald-600" checked={checked} onChange={() => toggle(step.id)} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-gray-900">{index + 1}. {step.title}</span>
                  <span className="mt-0.5 block text-sm text-gray-600">{detail}</span>
                </span>
              </label>
              {step.link && <a href={QZ_LINKS[step.link]} target="_blank" rel="noopener noreferrer" className="ml-7 mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline">{QZ_LINKS[step.link].replace('https://', '')}<ExternalLink className="h-3 w-3" aria-hidden /></a>}
            </li>
          );
        })}
      </ol>
      <section>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Troubleshooting</h3>
        <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
          {QZ_TROUBLESHOOTING.map(([q, a]) => (
            <details key={q} className="px-4 py-2.5"><summary className="cursor-pointer text-sm font-medium text-gray-800">{q}</summary><p className="mt-1 text-sm text-gray-600">{a}</p></details>
          ))}
        </div>
      </section>
    </div>
  );
}

function PrinterSelect({ id, label, value, printers, onChange }) {
  const options = value && !printers.includes(value) ? [value, ...printers] : printers;
  return (
    <label htmlFor={id} className="block text-sm font-medium text-gray-800">{label}
      <select id={id} className={`${inputClass} mt-1`} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Not assigned (use the print dialog)</option>
        {options.map((p) => <option key={p} value={p}>{p}{printers.includes(p) ? '' : ' (not found now)'}</option>)}
      </select>
    </label>
  );
}

function Result({ result }) {
  if (!result) return null;
  if (result.busy) return <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500"><Loader2 className="h-3.5 w-3.5 animate-spin" />Working…</p>;
  return (
    <p className={`mt-2 flex items-start gap-1.5 text-xs ${result.ok ? 'text-emerald-800' : 'text-red-700'}`}>
      {result.ok ? <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0" /> : <XCircle className="mt-px h-3.5 w-3.5 shrink-0" />}{result.text}
    </p>
  );
}

export default function PrinterPanel({ hardware, onSaved, onClose, initialTab = 'guide' }) {
  const [tab, setTab] = useState(TABS.some(([id]) => id === initialTab) ? initialTab : 'guide');
  const savedShared = useMemo(() => resolveHardwareSettings(hardware?.settings), [hardware]);
  const [shared, setShared] = useState(savedShared);
  const [ws, setWs] = useState(loadWorkstation);
  const [savedWs, setSavedWs] = useState(() => JSON.stringify(loadWorkstation()));
  const [qz, setQz] = useState(qzState);
  const [printers, setPrinters] = useState([]);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [results, setResults] = useState({});
  const [jobs, setJobs] = useState(printJobs);
  const [printSettings, setPrintSettings] = useState(null);

  useEffect(() => onQzState(setQz), []);
  useEffect(() => {
    apiJson('/api/admin/settings').then((d) => setPrintSettings(resolvePrinterSettings(d.settings || {}))).catch(() => setPrintSettings(resolvePrinterSettings({})));
  }, []);

  const dirty = PRINT_KEYS.some((k) => shared[k] !== savedShared[k]) || JSON.stringify(ws) !== savedWs;
  const setS = (patch) => { setShared((s) => ({ ...s, ...patch })); setMessage(null); };
  const setW = (patch) => { setWs((s) => ({ ...s, ...patch })); setMessage(null); };
  const run = async (id, work) => {
    setResults((r) => ({ ...r, [id]: { busy: true } }));
    try { const text = await work(); setResults((r) => ({ ...r, [id]: { ok: true, text } })); }
    catch (error) { setResults((r) => ({ ...r, [id]: { ok: false, text: error?.error || error?.message || 'Failed.' } })); }
    finally { setJobs(printJobs()); }
  };

  const connect = () => run('connect', async () => {
    const st = await connectQz({ autoReconnect: ws.auto_reconnect });
    return `Connected to QZ Tray ${st.version || ''}`.trim();
  });
  const findPrinters = () => run('discover', async () => {
    const list = await listPrinters();
    setPrinters(list);
    return list.length ? `${list.length} printer(s) found on this computer.` : 'QZ Tray found no printers. Install the printer in the operating system first.';
  });

  const save = async () => {
    setSaving(true);
    try {
      const body = Object.fromEntries(PRINT_KEYS.map((k) => [k, shared[k]]));
      const out = await apiJson('/api/admin/hardware', { method: 'PUT', body: JSON.stringify({ settings: body }) });
      cacheSharedHardware(out.settings);
      const clean = saveWorkstation(ws);
      setWs(clean); setSavedWs(JSON.stringify(clean));
      onSaved?.(out);
      setMessage({ tone: 'success', text: 'Saved. Shared preferences apply to every counter; printer choices apply to this computer only.' });
    } catch (error) {
      setMessage({ tone: 'error', text: error.error || error.message || 'Could not save.' });
    } finally { setSaving(false); }
  };
  const reset = () => {
    setShared((s) => ({ ...s, ...Object.fromEntries(PRINT_KEYS.map((k) => [k, HARDWARE_DEFAULTS[k]])) }));
    setWs({ ...WORKSTATION_DEFAULTS, name: ws.name });
    setMessage({ tone: 'info', text: 'Defaults restored on screen. Press Save to keep them.' });
  };

  const needRoute = (kind) => {
    if (dirty) throw new Error('Save your changes first: tests use the saved settings.');
    if (!hardwareRoute(kind)) throw new Error(`Turn on QZ Tray printing and assign a ${kind === 'a4' ? 'A4' : kind} printer on this computer first.`);
  };
  const submitted = (job) => {
    if (job.status !== 'submitted') throw new Error(job.error || 'The job failed.');
    return `Sent to “${job.printer}”. QZ Tray handed it to the print queue; check that paper came out.`;
  };
  const tests = [
    { id: 'connect', label: 'Connection', hint: 'Reaches QZ Tray on this computer.', action: connect },
    { id: 'discover', label: 'Printer discovery', hint: 'Lists the printers QZ Tray can see.', action: findPrinters },
    { id: 'receipt', label: 'Test receipt', hint: 'A sample receipt marked TEST-PRINT.', action: () => run('receipt', async () => {
      needRoute('receipt');
      const page = retailReceiptPage(SAMPLE_SALE, { size: printSettings?.receipt_paper_size || '80', settings: printSettings || {} });
      return submitted(await printThroughQz({ kind: 'receipt', html: receiptDocument(page), title: 'Test receipt' }));
    }) },
    { id: 'label', label: 'Test label', hint: 'One sample barcode sticker.', action: () => run('label', async () => {
      needRoute('label');
      const { pageW, pageH } = resolveLabelSettings(printSettings || {});
      return submitted(await printThroughQz({ kind: 'label', html: labelDocument({ rows: [SAMPLE_LABEL], settings: printSettings || {}, shopName: printSettings?.shop_name }), title: 'Test label', widthMm: pageW, heightMm: pageH }));
    }) },
    { id: 'a4', label: 'Test A4 page', hint: 'A sample statement page.', action: () => run('a4', async () => {
      needRoute('a4');
      const page = creditStatementPage(SAMPLE_STATEMENT, { settings: { ...(printSettings || {}), statement_paper_size: 'a4' } });
      return submitted(await printThroughQz({ kind: 'a4', html: receiptDocument(page), title: 'Test A4 page', widthMm: 210, heightMm: 297 }));
    }) },
    { id: 'cut', label: 'Paper cut', hint: 'ESC/POS printers with a cutter only.', action: () => run('cut', async () => {
      needRoute('receipt');
      const route = hardwareRoute('receipt');
      if (!acceptsEscPos(route.language)) throw new Error('The receipt printer is not marked as ESC/POS, so no cut command was sent.');
      await printRaw(route.printer, ESCPOS_CUT);
      return 'Cut command sent. The paper should feed and cut.';
    }) },
    { id: 'drawer', label: 'Cash drawer', hint: 'Recorded in the audit history.', action: () => run('drawer', async () => {
      needRoute('receipt');
      const { pulse } = await apiJson('/api/admin/hardware/drawer', { method: 'POST', body: JSON.stringify({ kind: 'test', reason: 'Hardware test from Integration' }) });
      await sendDrawerPulse(pulse);
      return 'Drawer pulse sent. The drawer should open.';
    }) },
  ];

  const reprint = async (job) => {
    try {
      await apiJson(`/api/admin/retail-sales/${job.sale_id}/reprint`, { method: 'POST' });
      const { retail_sale: sale } = await apiJson(`/api/admin/retail-sales/${job.sale_id}`);
      printRetailReceipt(sale, { reprint: true, size: printSettings?.receipt_paper_size || '80', settings: printSettings || {} });
      setMessage({ tone: 'success', text: `Reprint of ${sale.sale_number} sent (marked REPRINT). The sale itself is unchanged.` });
    } catch (error) { setMessage({ tone: 'error', text: error.error || error.message || 'Could not reprint.' }); }
    finally { setTimeout(() => setJobs(printJobs()), 1500); }
  };
  const retry = (job) => run(`retry-${job.id}`, async () => submitted(await retryPrintJob(job.id)));

  const signing = hardware?.signing || {};
  const lastOk = jobs.find((j) => j.status === 'submitted');
  const lastErr = jobs.find((j) => j.status === 'failed');

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-gray-950/50" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-2 z-50 flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:inset-6 lg:inset-x-[10%]">
          <header className="flex items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
            <Dialog.Title className="flex items-center gap-2 text-lg font-bold text-gray-900"><Printer className="h-5 w-5 text-gray-700" />Printer · QZ Tray</Dialog.Title>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${qz.status === 'connected' ? 'bg-emerald-50 text-emerald-800' : qz.status === 'failed' ? 'bg-red-50 text-red-800' : 'bg-gray-100 text-gray-700'}`}>
              {STATUS_TEXT[qz.status] || qz.status}{qz.version ? ` · v${qz.version}` : ''}
            </span>
            <Dialog.Close aria-label="Close" className="ml-auto rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></Dialog.Close>
          </header>
          <nav className="flex gap-1 overflow-x-auto border-b border-gray-200 px-5" aria-label="Printer panel">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
                className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-semibold ${tab === id ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{label}</button>
            ))}
          </nav>
          <div className="min-h-0 flex-1 overflow-y-auto bg-gray-50 px-5 py-5">
            <div className="mx-auto max-w-4xl space-y-5">
              {message && <Notice tone={message.tone} onClose={() => setMessage(null)}>{message.text}</Notice>}

              {tab === 'guide' && <SetupGuide />}

              {tab === 'configure' && (<>
                <section className="rounded-xl border border-gray-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-gray-900">QZ Tray connection (this computer)</h3>
                  <p className="mt-0.5 text-xs text-gray-500">QZ Tray runs on this computer and is reached only through localhost. It is never exposed to the internet.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {qz.status === 'connected'
                      ? <button type="button" className={secondaryButton} onClick={() => disconnectQz()}><Plug className="h-4 w-4" />Disconnect</button>
                      : <button type="button" className={primaryButton} onClick={connect} disabled={qz.status === 'connecting'}><PlugZap className="h-4 w-4" />Connect</button>}
                    <button type="button" className={secondaryButton} onClick={findPrinters} disabled={qz.status !== 'connected'}><RefreshCw className="h-4 w-4" />Find printers</button>
                  </div>
                  <Result result={results.connect} /><Result result={results.discover} />
                  {qz.error && !results.connect && <p className="mt-2 text-xs text-red-700">{qz.error}</p>}
                  <div className="mt-3"><Toggle checked={ws.auto_reconnect} onChange={(v) => setW({ auto_reconnect: v })} label="Reconnect automatically" description="If QZ Tray restarts, try again every few seconds." /></div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-gray-900">Printers for this computer</h3>
                  <p className="mt-0.5 text-xs text-gray-500">Saved on this computer only. Assign printers on each counter computer separately.</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-gray-800">Computer / register name
                      <input className={`${inputClass} mt-1`} value={ws.name} maxLength={60} placeholder="e.g. Counter 1" onChange={(e) => setW({ name: e.target.value })} />
                    </label>
                    <span />
                    <PrinterSelect id="hw-receipt" label="Receipt printer" value={ws.receipt_printer} printers={printers} onChange={(v) => setW({ receipt_printer: v })} />
                    <label className="block text-sm font-medium text-gray-800">Receipt printer type
                      <select className={`${inputClass} mt-1`} value={ws.receipt_language} onChange={(e) => setW({ receipt_language: e.target.value })}>
                        {PRINTER_LANGUAGES.filter(([id]) => id !== 'zpl').map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                      </select>
                    </label>
                    <PrinterSelect id="hw-label" label="Label printer" value={ws.label_printer} printers={printers} onChange={(v) => setW({ label_printer: v })} />
                    <label className="block text-sm font-medium text-gray-800">Label printer type
                      <select className={`${inputClass} mt-1`} value={ws.label_language} onChange={(e) => setW({ label_language: e.target.value })}>
                        {PRINTER_LANGUAGES.filter(([id]) => id !== 'escpos').map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                      </select>
                    </label>
                    <PrinterSelect id="hw-a4" label="A4 invoice / statement printer" value={ws.a4_printer} printers={printers} onChange={(v) => setW({ a4_printer: v })} />
                  </div>
                  {!printers.length && <p className="mt-2 text-xs text-gray-500">Connect and press Find printers to list the printers on this computer.</p>}
                  <p className="mt-2 text-xs text-gray-500">Labels always print through the driver, including on ZPL printers: this system does not generate ZPL. Raw commands go only to a printer marked ESC/POS.</p>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-gray-900">Paper and output (all counters)</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <label className="block text-sm font-medium text-gray-800">Receipt roll
                      <select className={`${inputClass} mt-1`} value={shared.hardware_receipt_paper} onChange={(e) => setS({ hardware_receipt_paper: e.target.value })}>
                        <option value="80">80 mm</option><option value="58">58 mm</option><option value="custom">Custom width</option>
                      </select>
                    </label>
                    {shared.hardware_receipt_paper === 'custom' && (
                      <label className="block text-sm font-medium text-gray-800">Custom width (mm)
                        <input type="number" min={40} max={120} className={`${inputClass} mt-1`} value={shared.hardware_receipt_custom_width_mm} onChange={(e) => setS({ hardware_receipt_custom_width_mm: e.target.value })} />
                      </label>
                    )}
                    <label className="block text-sm font-medium text-gray-800">A4 orientation
                      <select className={`${inputClass} mt-1`} value={shared.hardware_a4_orientation} onChange={(e) => setS({ hardware_a4_orientation: e.target.value })}>
                        <option value="portrait">Portrait</option><option value="landscape">Landscape</option>
                      </select>
                    </label>
                    <label className="block text-sm font-medium text-gray-800">Receipt copies
                      <select className={`${inputClass} mt-1`} value={shared.hardware_receipt_copies} onChange={(e) => setS({ hardware_receipt_copies: e.target.value })}>
                        {['1', '2', '3'].map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </label>
                    <label className="block text-sm font-medium text-gray-800">Receipt margin (mm)
                      <input type="number" min={0} max={20} className={`${inputClass} mt-1`} value={shared.hardware_margin_mm} onChange={(e) => setS({ hardware_margin_mm: e.target.value })} />
                    </label>
                    <label className="block text-sm font-medium text-gray-800">Printer resolution
                      <select className={`${inputClass} mt-1`} value={shared.hardware_print_dpi} onChange={(e) => setS({ hardware_print_dpi: e.target.value })}>
                        {['203', '300', '600'].map((n) => <option key={n} value={n}>{n} dpi</option>)}
                      </select>
                    </label>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">What the receipt says is set in <Link className="font-semibold text-indigo-700 hover:underline" href="/admin/printer">Printer &amp; documents</Link> (with a live preview). Both screens use the same templates.</p>
                </section>

                <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-gray-900">Receipt behaviour (all counters)</h3>
                  <Toggle checked={isOn(shared.hardware_qz_enabled)} onChange={(v) => setS({ hardware_qz_enabled: String(v) })} label="Print through QZ Tray" description="Computers with QZ Tray and an assigned printer print without the print dialog. Others keep the dialog." />
                  <Toggle checked={isOn(shared.hardware_auto_print_receipt)} onChange={(v) => setS({ hardware_auto_print_receipt: String(v) })} label="Print the receipt automatically after a sale" description="Only through QZ Tray, after the sale is saved. A printer problem never undoes the sale." />
                  <Toggle checked={isOn(shared.hardware_auto_cut)} onChange={(v) => setS({ hardware_auto_cut: String(v) })} label="Cut the paper after each receipt" description="ESC/POS printers with a cutter only. Many drivers already cut; turn this on only if yours does not." />
                  <Toggle checked={isOn(shared.hardware_browser_fallback)} onChange={(v) => setS({ hardware_browser_fallback: String(v) })} label="Use the browser print dialog if QZ Tray fails" description="Otherwise the job is logged as failed and can be retried from Advanced." />
                  <p className="text-xs text-gray-500">Cash drawer settings are on the Cash Drawer card.</p>
                </section>

                <div className="flex flex-wrap gap-2">
                  <button type="button" className={primaryButton} onClick={save} disabled={saving || !dirty}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save</button>
                  <button type="button" className={secondaryButton} onClick={reset}><RotateCcw className="h-4 w-4" />Reset to defaults</button>
                  {dirty && <span className="self-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">Unsaved changes</span>}
                </div>
              </>)}

              {tab === 'testing' && (<>
                <Notice tone="info">These tests use the real printer on this computer. They print samples only: no sale, stock or accounting entry is made. “Sent” means QZ Tray handed the job to the print queue; check that paper actually came out.</Notice>
                <div className="grid gap-3 sm:grid-cols-2">
                  {tests.map((t) => (
                    <div key={t.id} className="rounded-xl border border-gray-200 bg-white p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div><p className="text-sm font-semibold text-gray-900">{t.label}</p><p className="text-xs text-gray-500">{t.hint}</p></div>
                        <button type="button" className={smallButton} onClick={t.action} disabled={results[t.id]?.busy}>Run</button>
                      </div>
                      <Result result={results[t.id]} />
                    </div>
                  ))}
                </div>
              </>)}

              {tab === 'advanced' && (<>
                <section className="rounded-xl border border-gray-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-gray-900">Trusted signing (silent printing)</h3>
                  <p className="mt-0.5 text-xs text-gray-500">Without signing, QZ Tray asks the cashier to Allow printing. With a QZ certificate and its private key on the server, requests are signed by the server and QZ Tray trusts this site. The private key never reaches a browser.</p>
                  <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">Status</dt><dd className={`font-semibold ${signing.configured ? 'text-emerald-700' : 'text-gray-900'}`}>{signing.configured ? 'Configured' : 'Not configured'}</dd></div>
                    {signing.subject && <div className="flex justify-between gap-3"><dt className="text-gray-500">Certificate</dt><dd className="truncate font-medium text-gray-900" title={signing.subject}>{signing.subject.split('\n').find((l) => l.startsWith('CN=')) || signing.subject.split('\n')[0]}</dd></div>}
                    {signing.valid_from && <div className="flex justify-between gap-3"><dt className="text-gray-500">Valid from</dt><dd className="font-medium text-gray-900">{when(signing.valid_from)}</dd></div>}
                    {signing.valid_to && <div className="flex justify-between gap-3"><dt className="text-gray-500">Expires</dt><dd className={`font-medium ${signing.days_left < 30 ? 'text-amber-700' : 'text-gray-900'}`}>{when(signing.valid_to)} ({signing.days_left} days)</dd></div>}
                    {signing.fingerprint256 && <div className="sm:col-span-2"><dt className="text-gray-500">SHA-256 fingerprint</dt><dd className="break-all font-mono text-xs text-gray-700">{signing.fingerprint256}</dd></div>}
                  </dl>
                  {signing.reason && <p className="mt-2 text-xs text-amber-800">{signing.reason}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button type="button" className={smallButton} onClick={() => run('signing', async () => {
                      await connectQz({ autoReconnect: ws.auto_reconnect });
                      await listPrinters();
                      return qzState().signed ? 'QZ Tray received the server certificate; requests are signed.' : 'Requests are not signed: QZ Tray will keep asking to Allow.';
                    })}>Test signing</button>
                    <a href={QZ_LINKS.signing} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline">QZ signing guide<ExternalLink className="h-3 w-3" /></a>
                  </div>
                  <Result result={results.signing} />
                  <details className="mt-3 text-sm text-gray-700">
                    <summary className="cursor-pointer font-medium">Install or rotate the certificate</summary>
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-gray-600">
                      <li>Get a signing certificate from QZ (or the demo certificate for testing only).</li>
                      <li>Copy the certificate and private key to the server, outside the website folder, readable only by the app user.</li>
                      <li>Set <code>QZ_CERTIFICATE_FILE</code> and <code>QZ_PRIVATE_KEY_FILE</code> to those paths in the server environment and restart.</li>
                      <li>To rotate before expiry, replace both files with the new pair and restart. Never store the key in this browser or in the database.</li>
                    </ol>
                  </details>
                  <p className="mt-3 text-xs text-gray-500">Several computers can share one printer through a QZ print server (<a className="font-semibold text-indigo-700 hover:underline" href={QZ_LINKS.printServer} target="_blank" rel="noopener noreferrer">qz.io/docs/print-server</a>). Keep it on the shop network only; this system does not connect to remote print servers.</p>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">Diagnostics (this computer)</h3>
                    <span className="flex gap-2">
                      <button type="button" className={smallButton} onClick={() => setJobs(printJobs())}><RefreshCw className="h-3.5 w-3.5" />Refresh</button>
                      <button type="button" className={smallButton} onClick={() => { clearPrintJobs(); setJobs([]); }}>Clear log</button>
                    </span>
                  </div>
                  <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">QZ Tray</dt><dd className="font-medium">{STATUS_TEXT[qz.status]}{qz.version ? ` · v${qz.version}` : ''}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">Printers found</dt><dd className="font-medium">{printers.length || '—'}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">Receipt</dt><dd className="truncate font-medium">{ws.receipt_printer || 'Print dialog'}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">Label</dt><dd className="truncate font-medium">{ws.label_printer || 'Print dialog'}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">A4</dt><dd className="truncate font-medium">{ws.a4_printer || 'Print dialog'}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">Last sent</dt><dd className="font-medium">{when(lastOk?.at)}</dd></div>
                    {lastErr && <div className="sm:col-span-2 text-xs text-red-700">Last error ({when(lastErr.at)}): {lastErr.error}</div>}
                  </dl>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-gray-500"><tr><th className="py-1.5 pr-3">When</th><th className="pr-3">Document</th><th className="pr-3">Printer</th><th className="pr-3">Status</th><th /></tr></thead>
                      <tbody className="divide-y divide-gray-100">
                        {jobs.length === 0 && <tr><td colSpan={5} className="py-3 text-gray-500">No print jobs on this computer yet.</td></tr>}
                        {jobs.map((job) => (
                          <tr key={job.id}>
                            <td className="py-1.5 pr-3 whitespace-nowrap text-gray-600">{when(job.at)}</td>
                            <td className="pr-3">{job.title || job.kind}</td>
                            <td className="pr-3 text-gray-600">{job.printer || (job.via === 'browser' ? 'Print dialog' : '—')}</td>
                            <td className="pr-3">
                              <span className={`rounded-full px-2 py-0.5 font-semibold ${job.status === 'submitted' ? 'bg-emerald-50 text-emerald-800' : job.status === 'failed' ? 'bg-red-50 text-red-800' : 'bg-gray-100 text-gray-700'}`}>
                                {{ submitted: 'Sent to queue', failed: 'Failed', retried: 'Retried', browser: 'Print dialog' }[job.status] || job.status}
                              </span>
                              {job.error && <span className="ml-1 text-red-700">{job.error}</span>}
                              <Result result={results[`retry-${job.id}`]} />
                            </td>
                            <td className="whitespace-nowrap text-right">
                              {job.status === 'failed' && job.html && <button type="button" className={smallButton} onClick={() => retry(job)}>Retry</button>}
                              {job.kind === 'receipt' && job.sale_id > 0 && <button type="button" className={`${smallButton} ml-1`} onClick={() => reprint(job)}>Reprint</button>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">“Sent to queue” is all QZ Tray can confirm; it cannot tell whether paper came out. Jobs are never re-sent automatically. Reprint records a reprint of the same sale and never creates a new one.</p>
                </section>

                {hardware?.history?.length > 0 && (
                  <section className="rounded-xl border border-gray-200 bg-white p-4">
                    <h3 className="text-sm font-semibold text-gray-900">Change and drawer history</h3>
                    <ul className="mt-2 divide-y divide-gray-100 text-xs">
                      {hardware.history.map((h) => (
                        <li key={h.id} className="flex flex-wrap justify-between gap-2 py-1.5">
                          <span><span className="font-semibold text-gray-900">{{ updated: 'Settings changed', opened_for_sale: 'Drawer opened for sale', manual_open: 'Drawer opened by hand', test_open: 'Drawer test' }[h.action] || h.action}</span> · {h.summary}</span>
                          <span className="text-gray-500">{h.actor_name || 'System'} · {when(h.created_at)}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>)}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
