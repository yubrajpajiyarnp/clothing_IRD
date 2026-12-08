/**
 * Decides where a printout goes, and keeps a small per-computer job log.
 *
 *  - QZ Tray on, connected, and a printer assigned on this computer for this
 *    kind (receipt / label / a4): the same HTML the browser would print is
 *    sent through QZ Tray to that printer.
 *  - Otherwise, or when QZ Tray fails and browser fallback is on: the normal
 *    browser print dialog (lib/print-receipt.js).
 *
 * Printing always happens after a sale is saved and never changes it. A job
 * that QZ Tray accepted is "submitted" (handed to the OS queue); QZ Tray
 * cannot confirm paper came out, so nothing is ever re-sent automatically.
 * Only failed jobs can be retried, and only by a person.
 */
import { ESCPOS_CUT, acceptsEscPos, escposDrawerPulse, isOn, receiptWidthMm } from './config.js';
import { assignedPrinter, loadWorkstation, sharedHardware } from './workstation.js';
import { connectQz, isQzConnected, printHtml, printRaw, qzErrorMessage, qzState } from './qz-client.js';

const JOBS_KEY = 'shop99.hardware.jobs.v1';
const MAX_JOBS = 40;
const MAX_RETRY_HTML = 200_000; // failed jobs keep their page for a retry, if small enough
const storage = () => (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);

export function printJobs() {
  try { return JSON.parse(storage()?.getItem(JOBS_KEY) || '[]'); } catch { return []; }
}
function writeJobs(jobs) {
  try { storage()?.setItem(JOBS_KEY, JSON.stringify(jobs.slice(0, MAX_JOBS))); }
  catch { storage()?.setItem(JOBS_KEY, JSON.stringify(jobs.slice(0, 10).map(({ html, ...rest }) => rest))); }
}
function recordJob(job) {
  const entry = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: new Date().toISOString(), ...job };
  if (entry.status !== 'failed' || (entry.html && entry.html.length > MAX_RETRY_HTML)) delete entry.html;
  writeJobs([entry, ...printJobs()]);
  return entry;
}
export function clearPrintJobs() { storage()?.removeItem(JOBS_KEY); }

/** Last job QZ Tray accepted, for diagnostics. */
export const lastSubmittedJob = () => printJobs().find((j) => j.status === 'submitted') || null;

/** Where this kind of document would print right now (sync, no network). */
export function hardwareRoute(kind) {
  const shared = sharedHardware();
  if (!isOn(shared.hardware_qz_enabled)) return null;
  const assigned = assignedPrinter(kind, loadWorkstation());
  return assigned ? { ...assigned, kind } : null;
}

async function ensureConnected() {
  if (await isQzConnected()) return;
  await connectQz({ autoReconnect: loadWorkstation().auto_reconnect, retries: 0 });
}

/**
 * Send a document through QZ Tray. Resolves with the job record; never throws.
 * `widthMm`/`heightMm` describe the page the HTML was built for.
 */
export async function printThroughQz({ kind, html, title = '', widthMm, heightMm = null, saleId = null, retryOf = null }) {
  const route = hardwareRoute(kind);
  if (!route) return recordJob({ kind, title, status: 'failed', error: 'No printer is assigned on this computer.', via: 'qz', html, sale_id: saleId });
  const shared = sharedHardware();
  try {
    await ensureConnected();
    const isReceipt = kind === 'receipt';
    await printHtml(route.printer, html, {
      widthMm: isReceipt ? receiptWidthMm(shared) : widthMm,
      heightMm: isReceipt ? null : heightMm,
      orientation: kind === 'a4' ? shared.hardware_a4_orientation : 'portrait',
      copies: isReceipt ? Number(shared.hardware_receipt_copies) : 1,
      marginMm: isReceipt ? Number(shared.hardware_margin_mm) : 0,
      dpi: kind === 'label' ? null : Number(shared.hardware_print_dpi),
    });
    if (isReceipt && isOn(shared.hardware_auto_cut) && acceptsEscPos(route.language)) {
      await printRaw(route.printer, ESCPOS_CUT).catch(() => {}); // a cut failing is not a print failure
    }
    return recordJob({ kind, title, printer: route.printer, status: 'submitted', via: 'qz', sale_id: saleId, retry_of: retryOf });
  } catch (error) {
    return recordJob({ kind, title, printer: route.printer, status: 'failed', via: 'qz', error: qzErrorMessage(error), html, width_mm: widthMm, height_mm: heightMm, sale_id: saleId, retry_of: retryOf });
  }
}

/**
 * Called by printDocument (lib/print-receipt.js). Returns true when QZ Tray
 * takes the job; `browserPrint` runs instead when QZ is not set up, or after a
 * QZ failure if browser fallback is on.
 */
export function routePrint({ kind, html, title, widthMm, heightMm, saleId }, browserPrint) {
  if (!kind || !hardwareRoute(kind)) return false;
  printThroughQz({ kind, html, title, widthMm, heightMm, saleId }).then((job) => {
    if (job.status === 'failed' && isOn(sharedHardware().hardware_browser_fallback)) {
      recordJob({ kind, title, status: 'browser', via: 'browser', note: 'Sent to the browser print dialog after the QZ Tray failure.', sale_id: saleId });
      browserPrint();
    }
  });
  return true;
}

/** Retry one failed job (by a person). Submitted jobs are never re-sent. */
export async function retryPrintJob(id) {
  const job = printJobs().find((j) => j.id === id);
  if (!job) throw new Error('That print job is no longer in the log.');
  if (job.status !== 'failed') throw new Error('Only failed jobs can be retried. Use Reprint for a receipt that may already have printed.');
  if (!job.html) throw new Error('This job is too large to keep. Print it again from where it was made.');
  writeJobs(printJobs().map((j) => (j.id === id ? { ...j, status: 'retried', html: undefined } : j)));
  return printThroughQz({ kind: job.kind, html: job.html, title: job.title, widthMm: job.width_mm, heightMm: job.height_mm, saleId: job.sale_id, retryOf: id });
}

/** Send the drawer pulse to this computer's receipt printer (ESC/POS only). */
export async function sendDrawerPulse(pulse) {
  const route = assignedPrinter('receipt', loadWorkstation());
  if (!route) throw new Error('Assign a receipt printer on this computer first. The drawer is wired to it.');
  if (!acceptsEscPos(route.language)) throw new Error('The receipt printer is not marked as ESC/POS, so no drawer command was sent.');
  await ensureConnected();
  await printRaw(route.printer, escposDrawerPulse({
    hardware_drawer_pin: pulse?.pin, hardware_drawer_on_ms: pulse?.on_ms, hardware_drawer_off_ms: pulse?.off_ms,
  }));
  recordJob({ kind: 'drawer', title: 'Cash drawer pulse', printer: route.printer, status: 'submitted', via: 'qz' });
}

export const qzStatus = () => qzState();
