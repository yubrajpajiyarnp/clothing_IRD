/**
 * Thin browser wrapper around QZ Tray (https://qz.io), the desktop app that
 * lets a web page reach local printers over a localhost websocket. The page
 * cannot install QZ Tray or printer drivers; the shop installs them.
 *
 * Signing: QZ Tray hashes each privileged call and asks the page to sign the
 * hash. We remember which message each hash came from and send the MESSAGE
 * to /api/admin/hardware/qz, which validates and hashes it itself, so the
 * server never signs an arbitrary value. When the server has no certificate,
 * nothing is signed and QZ Tray shows its usual "Allow" prompt.
 */
import { authedRequest } from '@/lib/authed-fetch';

let injected = null;
let modulePromise = null;
let securityReady = false;
let certificateLoaded = false;
let autoReconnect = false;
let reconnectTimer = null;
const pendingMessages = new Map(); // hash -> original message
const listeners = new Set();
let state = { status: 'disconnected', version: null, error: null, signed: false };

/** Tests only: replace the qz-tray module with a mock. */
export function setQzModuleForTests(mock) {
  injected = mock; modulePromise = null; securityReady = false; certificateLoaded = false;
  pendingMessages.clear(); state = { status: 'disconnected', version: null, error: null, signed: false };
}

async function loadQz() {
  if (injected) return injected;
  if (!modulePromise) modulePromise = import('qz-tray').then((m) => m.default || m);
  return modulePromise;
}

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => { try { fn(state); } catch { /* a listener must not break others */ } });
}
export const qzState = () => state;
export function onQzState(fn) { listeners.add(fn); return () => listeners.delete(fn); }

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** The original message for a hash QZ Tray asked us to sign (exported for tests). */
export const messageForHash = (hash) => pendingMessages.get(hash);

function setupSecurity(qz) {
  if (securityReady) return;
  securityReady = true;
  qz.api.setSha256Type((data) => sha256Hex(data).then((hash) => {
    pendingMessages.set(hash, data);
    if (pendingMessages.size > 100) pendingMessages.delete(pendingMessages.keys().next().value);
    return hash;
  }));
  qz.security.setSignatureAlgorithm('SHA512');
  qz.security.setCertificatePromise((resolve) => {
    authedRequest('/api/admin/hardware/qz', { method: 'GET' })
      .then(async (res) => {
        if (res.status === 200) { certificateLoaded = true; setState({ signed: true }); resolve(await res.text()); }
        else { certificateLoaded = false; setState({ signed: false }); resolve(); } // unsigned: QZ Tray asks the user
      })
      .catch(() => { certificateLoaded = false; setState({ signed: false }); resolve(); });
  });
  qz.security.setSignaturePromise((hash) => (resolve) => {
    const message = pendingMessages.get(hash);
    pendingMessages.delete(hash);
    if (!certificateLoaded || !message) { resolve(); return; }
    authedRequest('/api/admin/hardware/qz', { method: 'POST', body: JSON.stringify({ message }) })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => resolve(data?.signature || undefined))
      .catch(() => resolve());
  });
  qz.websocket.setClosedCallbacks(() => {
    setState({ status: 'disconnected' });
    if (autoReconnect && !reconnectTimer) {
      reconnectTimer = setTimeout(() => { reconnectTimer = null; connectQz({ autoReconnect: true }).catch(() => {}); }, 5000);
    }
  });
}

export async function isQzConnected() {
  if (state.status !== 'connected') return false;
  const qz = await loadQz();
  return Boolean(qz.websocket.isActive());
}

/**
 * Connect to QZ Tray on this computer (localhost only). Resolves with the
 * real version QZ Tray reports; rejects with a readable message.
 */
export async function connectQz({ autoReconnect: retry = false, retries = 1 } = {}) {
  autoReconnect = retry;
  const qz = await loadQz();
  setupSecurity(qz);
  if (qz.websocket.isActive()) {
    if (!state.version) setState({ status: 'connected', version: await qz.api.getVersion(), error: null });
    return state;
  }
  setState({ status: 'connecting', error: null });
  try {
    await qz.websocket.connect({ retries, delay: 1 });
    const version = await qz.api.getVersion();
    setState({ status: 'connected', version, error: null });
    return state;
  } catch (error) {
    const message = qzErrorMessage(error);
    setState({ status: 'failed', version: null, error: message });
    throw new Error(message);
  }
}

export async function disconnectQz() {
  autoReconnect = false;
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  const qz = await loadQz();
  if (qz.websocket.isActive()) await qz.websocket.disconnect();
  setState({ status: 'disconnected', version: null });
}

export function qzErrorMessage(error) {
  const text = String(error?.message || error || '');
  if (/unable to establish|connection refused|websocket|failed to connect|not running/i.test(text)) {
    return 'QZ Tray is not running on this computer, or it blocked this site. Start QZ Tray and try again.';
  }
  if (/denied|blocked|untrusted|rejected/i.test(text)) return 'QZ Tray refused the request. Click Allow in the QZ Tray prompt, or set up trusted signing.';
  return text.slice(0, 200) || 'QZ Tray did not respond.';
}

/** Printer names this computer can print to (real list from QZ Tray). */
export async function listPrinters() {
  const qz = await loadQz();
  const found = await qz.printers.find();
  return (Array.isArray(found) ? found : [found]).filter(Boolean).map(String);
}

export async function defaultPrinter() {
  const qz = await loadQz();
  return qz.printers.getDefault();
}

/**
 * Print HTML through the printer's driver. `widthMm`/`heightMm` set the
 * page; height is left open for receipt rolls. Resolves when QZ Tray has
 * handed the job to the operating system's print queue (not when paper is out).
 */
export async function printHtml(printer, html, { widthMm, heightMm = null, orientation = 'portrait', copies = 1, marginMm = 0, dpi = null } = {}) {
  const qz = await loadQz();
  const config = qz.configs.create(printer, {
    units: 'mm',
    size: widthMm ? { width: widthMm, height: heightMm } : undefined,
    margins: Number(marginMm) || 0,
    orientation,
    copies: Math.min(3, Math.max(1, Number(copies) || 1)),
    scaleContent: true,
    ...(dpi ? { density: Number(dpi) } : {}),
  });
  await qz.print(config, [{ type: 'pixel', format: 'html', flavor: 'plain', data: html }]);
}

/** Raw bytes (ESC/POS cut or drawer pulse). Callers check the printer language first. */
export async function printRaw(printer, data) {
  const qz = await loadQz();
  const config = qz.configs.create(printer);
  await qz.print(config, [{ type: 'raw', format: 'command', flavor: 'plain', data }]);
}
