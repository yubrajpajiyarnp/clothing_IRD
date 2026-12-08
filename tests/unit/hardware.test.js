/**
 * Hardware integration, MOCKED HARDWARE ONLY. QZ Tray is replaced by an
 * in-memory mock and the browser by a fake localStorage/fetch, so nothing
 * here proves a real printer, drawer or scanner works: that needs the
 * physical checks listed in docs/HARDWARE.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

// A minimal browser: localStorage and fetch. Set before the client modules load.
const store = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
let fetchHandler = async () => new Response(null, { status: 204 });
globalThis.fetch = (url, init = {}) => fetchHandler(String(url), init);

const config = await import('../../lib/hardware/config.js');
const signing = await import('../../lib/hardware/qz-signing.js');
const workstation = await import('../../lib/hardware/workstation.js');
const client = await import('../../lib/hardware/qz-client.js');
const router = await import('../../lib/hardware/print-router.js');
const { classifyScan } = await import('../../lib/hardware/scanner.js');
const guides = await import('../../components/hardware/setup-guides.js');

function mockQz({ failConnect = false, printers = ['Receipt-80', 'Label-ZD'], failPrint = false } = {}) {
  let active = false;
  const hooks = {};
  const calls = { print: [] };
  return {
    hooks, calls,
    api: { setSha256Type: (h) => { hooks.hash = h; }, getVersion: async () => '2.2.4' },
    security: { setSignatureAlgorithm: (a) => { hooks.algorithm = a; }, setCertificatePromise: (f) => { hooks.cert = f; }, setSignaturePromise: (f) => { hooks.sign = f; } },
    websocket: {
      setClosedCallbacks: (f) => { hooks.closed = f; },
      isActive: () => active,
      connect: async () => { if (failConnect) throw new Error('Unable to establish connection with QZ'); active = true; },
      disconnect: async () => { active = false; },
    },
    printers: { find: async () => printers, getDefault: async () => printers[0] },
    configs: { create: (printer, opts) => ({ printer, opts }) },
    print: async (cfg, data) => { if (failPrint) throw new Error('Printer is offline'); calls.print.push({ cfg, data }); },
  };
}

function testCertificate() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qz-test-'));
  const key = path.join(dir, 'key.pem');
  const cert = path.join(dir, 'cert.pem');
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', cert, '-days', '2', '-subj', '/CN=qz-unit-test'], { stdio: 'ignore' });
  } catch { return null; }
  return { dir, env: { QZ_CERTIFICATE_FILE: cert, QZ_PRIVATE_KEY_FILE: key }, cert: fs.readFileSync(cert, 'utf8') };
}
const material = testCertificate();
test.after(() => { if (material) fs.rmSync(material.dir, { recursive: true, force: true }); });

const qzMessage = (call, extra = {}) => JSON.stringify({ call, params: { printer: { name: 'Receipt-80' } }, timestamp: Date.now(), ...extra });

/* ------------------------------------------------------------ settings */

test('hardware settings: unknown keys and bad values are refused, good ones normalised', () => {
  assert.throws(() => config.validateHardwareSettings({ hardware_nope: 'x' }), /Unknown hardware setting/);
  assert.throws(() => config.validateHardwareSettings({ hardware_receipt_paper: '110' }), /must be one of/);
  assert.throws(() => config.validateHardwareSettings({ hardware_receipt_copies: '9' }), /from 1 to 3/);
  assert.throws(() => config.validateHardwareSettings({ hardware_auto_cut: 'yes' }), /on or off/);
  assert.deepEqual(config.validateHardwareSettings({ hardware_auto_cut: 'TRUE', hardware_receipt_copies: '02', hardware_receipt_paper: '58' }),
    { hardware_auto_cut: 'true', hardware_receipt_copies: '2', hardware_receipt_paper: '58' });
  assert.equal(config.receiptWidthMm({ hardware_receipt_paper: 'custom', hardware_receipt_custom_width_mm: '76' }), 76);
});

test('ESC/POS bytes: cut and drawer pulse are exactly the documented commands', () => {
  assert.deepEqual([...config.ESCPOS_CUT].map((c) => c.charCodeAt(0)), [0x1d, 0x56, 0x41, 0x03]);
  const pulse = config.escposDrawerPulse({ hardware_drawer_pin: '1', hardware_drawer_on_ms: '50', hardware_drawer_off_ms: '250' });
  assert.deepEqual([...pulse].map((c) => c.charCodeAt(0)), [0x1b, 0x70, 1, 25, 125]);
  assert.equal(config.acceptsEscPos('escpos'), true);
  assert.equal(config.acceptsEscPos('zpl'), false);
  assert.equal(config.acceptsEscPos('driver'), false);
});

test('only a sale that took cash may open the drawer', () => {
  assert.equal(config.saleOpensDrawer({ payments: [{ method: 'cash', amount: 100 }] }), true);
  assert.equal(config.saleOpensDrawer({ payments: [{ method: 'online', amount: 100 }] }), false);
  assert.equal(config.saleOpensDrawer({ payments: [{ method: 'credit', amount: 100 }] }), false);
  assert.equal(config.saleOpensDrawer({ payments: [{ method: 'online', amount: 60 }, { method: 'cash', amount: 40 }] }), true);
  assert.equal(config.saleOpensDrawer({}), false);
});

/* ------------------------------------------------------------- signing */

test('signing: refuses anything but a fresh, allow-listed QZ printing call', () => {
  assert.throws(() => signing.validateSignRequest(''), /Nothing to sign/);
  assert.throws(() => signing.validateSignRequest('a1b2c3'), /not a QZ Tray message/); // a bare hash is refused
  assert.throws(() => signing.validateSignRequest(qzMessage('file.read')), (e) => e.code === 'qz_call_not_allowed');
  assert.throws(() => signing.validateSignRequest(qzMessage('serial.sendData')), (e) => e.code === 'qz_call_not_allowed');
  assert.throws(() => signing.validateSignRequest(qzMessage('print', { timestamp: Date.now() - 10 * 60 * 1000 })), (e) => e.code === 'qz_stale_request');
  assert.throws(() => signing.validateSignRequest(qzMessage('print', { extra: 1 })), /not a QZ Tray message/);
  assert.equal(signing.validateSignRequest(qzMessage('print')).call, 'print');
});

test('signing: without a certificate nothing is signed and QZ Tray keeps prompting', () => {
  assert.equal(signing.signingStatus({}).configured, false);
  assert.equal(signing.publicCertificate({}), null);
  assert.throws(() => signing.signQzMessage(qzMessage('print'), { env: {} }), (e) => e.status === 503 && e.code === 'qz_signing_unavailable');
});

test('signing: the server hashes the message itself and signs with SHA-512', { skip: !material && 'openssl not available' }, () => {
  const status = signing.signingStatus(material.env);
  assert.equal(status.configured, true);
  assert.equal(status.key_matches, true);
  assert.match(status.subject, /qz-unit-test/);
  assert.ok(status.days_left >= 0);
  assert.ok(!JSON.stringify(status).includes('PRIVATE KEY'));
  const message = qzMessage('printers.find');
  const out = signing.signQzMessage(message, { env: material.env });
  const expectedHash = crypto.createHash('sha256').update(message).digest('hex');
  assert.equal(out.hash, expectedHash);
  const ok = crypto.verify('sha512', Buffer.from(expectedHash), new crypto.X509Certificate(material.cert).publicKey, Buffer.from(out.signature, 'base64'));
  assert.equal(ok, true);
  // A key that does not match the certificate is reported, not used.
  const other = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' });
  const mismatch = signing.signingStatus({ QZ_CERTIFICATE: material.cert, QZ_PRIVATE_KEY: other });
  assert.equal(mismatch.configured, false);
  assert.equal(mismatch.key_matches, false);
});

/* ------------------------------------------------------ QZ client (mock) */

test('MOCK QZ: connect reports the real version; a missing QZ Tray is a readable failure', async () => {
  client.setQzModuleForTests(mockQz({ failConnect: true }));
  await assert.rejects(client.connectQz(), /QZ Tray is not running/);
  assert.equal(client.qzState().status, 'failed');
  const qz = mockQz();
  client.setQzModuleForTests(qz);
  const st = await client.connectQz();
  assert.equal(st.status, 'connected');
  assert.equal(st.version, '2.2.4');
  assert.equal(qz.hooks.algorithm, 'SHA512');
  assert.deepEqual(await client.listPrinters(), ['Receipt-80', 'Label-ZD']);
  await client.disconnectQz();
  assert.equal(client.qzState().status, 'disconnected');
});

test('MOCK QZ: the browser sends the original message for signing, never the hash', { skip: !material && 'openssl not available' }, async () => {
  const qz = mockQz();
  client.setQzModuleForTests(qz);
  await client.connectQz();
  const posted = [];
  fetchHandler = async (url, init) => {
    if (init.method === 'GET') return new Response(material.cert, { status: 200 });
    const body = JSON.parse(init.body);
    posted.push(body);
    const { signature } = signing.signQzMessage(body.message, { env: material.env });
    return Response.json({ signature });
  };
  // What QZ Tray does: hash the message, fetch the certificate, ask for a signature of the hash.
  const message = qzMessage('print');
  const hash = await qz.hooks.hash(message);
  assert.equal(hash, crypto.createHash('sha256').update(message).digest('hex'));
  const cert = await new Promise((resolve) => qz.hooks.cert(resolve));
  assert.match(cert, /BEGIN CERTIFICATE/);
  const signature = await new Promise((resolve) => qz.hooks.sign(hash)(resolve));
  assert.deepEqual(posted, [{ message }]);
  assert.equal(crypto.verify('sha512', Buffer.from(hash), new crypto.X509Certificate(material.cert).publicKey, Buffer.from(signature, 'base64')), true);
  // Unknown hash (never produced by our hasher): nothing is sent to the server.
  const none = await new Promise((resolve) => qz.hooks.sign('f'.repeat(64))(resolve));
  assert.equal(none, undefined);
  assert.equal(posted.length, 1);
  fetchHandler = async () => new Response(null, { status: 204 });
});

/* ---------------------------------------------------- print router (mock) */

test('MOCK QZ: printing goes to the print dialog until QZ is on and a printer is assigned here', async () => {
  store.clear();
  client.setQzModuleForTests(mockQz());
  assert.equal(router.hardwareRoute('receipt'), null);
  workstation.cacheSharedHardware({ hardware_qz_enabled: 'true' });
  assert.equal(router.hardwareRoute('receipt'), null); // nothing assigned on this computer
  workstation.saveWorkstation({ receipt_printer: 'Receipt-80', receipt_language: 'escpos', label_printer: 'Label-ZD', label_language: 'escpos' });
  assert.deepEqual(router.hardwareRoute('receipt'), { printer: 'Receipt-80', language: 'escpos', kind: 'receipt' });
  assert.equal(workstation.loadWorkstation().label_language, 'driver'); // a label printer is never ESC/POS
  assert.equal(router.routePrint({ kind: null, html: '<p>x</p>' }, () => {}), false); // un-typed documents keep the dialog
});

test('MOCK QZ: a receipt is sent as driver HTML with copies, and cut only on ESC/POS', async () => {
  store.clear();
  const qz = mockQz();
  client.setQzModuleForTests(qz);
  workstation.cacheSharedHardware({ hardware_qz_enabled: 'true', hardware_receipt_copies: '2', hardware_auto_cut: 'true', hardware_receipt_paper: '58' });
  workstation.saveWorkstation({ receipt_printer: 'Receipt-80', receipt_language: 'driver' });
  let job = await router.printThroughQz({ kind: 'receipt', html: '<p>receipt</p>', title: 'Receipt', saleId: 7 });
  assert.equal(job.status, 'submitted');
  assert.equal(qz.calls.print.length, 1); // no raw cut to a driver-only printer
  assert.equal(qz.calls.print[0].data[0].format, 'html');
  assert.equal(qz.calls.print[0].cfg.opts.copies, 2);
  assert.equal(qz.calls.print[0].cfg.opts.size.width, 58);
  workstation.saveWorkstation({ receipt_printer: 'Receipt-80', receipt_language: 'escpos' });
  job = await router.printThroughQz({ kind: 'receipt', html: '<p>receipt</p>', title: 'Receipt' });
  assert.equal(qz.calls.print.length, 3);
  assert.equal(qz.calls.print[2].data[0].type, 'raw');
  assert.equal(qz.calls.print[2].data[0].data, config.ESCPOS_CUT);
});

test('MOCK QZ: a failed job is logged, falls back to the dialog, and only failed jobs can be retried', async () => {
  store.clear();
  const failing = mockQz({ failPrint: true });
  client.setQzModuleForTests(failing);
  workstation.cacheSharedHardware({ hardware_qz_enabled: 'true', hardware_browser_fallback: 'true' });
  workstation.saveWorkstation({ receipt_printer: 'Receipt-80' });
  let dialogs = 0;
  assert.equal(router.routePrint({ kind: 'receipt', html: '<p>r</p>', title: 'Receipt', saleId: 9 }, () => { dialogs += 1; }), true);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(dialogs, 1);
  const failed = router.printJobs().find((j) => j.status === 'failed');
  assert.ok(failed && failed.html && /offline/i.test(failed.error));
  const ok = mockQz();
  client.setQzModuleForTests(ok);
  const retried = await router.retryPrintJob(failed.id);
  assert.equal(retried.status, 'submitted');
  assert.equal(retried.retry_of, failed.id);
  await assert.rejects(router.retryPrintJob(retried.id), /Only failed jobs/); // never re-send a job that may have printed
  await assert.rejects(router.retryPrintJob(failed.id), /Only failed jobs/); // and not twice
  assert.equal(ok.calls.print.length, 1);
  router.clearPrintJobs();
  assert.deepEqual(router.printJobs(), []);
});

test('MOCK QZ: the drawer pulse goes only to an ESC/POS receipt printer', async () => {
  store.clear();
  const qz = mockQz();
  client.setQzModuleForTests(qz);
  await assert.rejects(router.sendDrawerPulse({ pin: '0', on_ms: 50, off_ms: 250 }), /Assign a receipt printer/);
  workstation.saveWorkstation({ receipt_printer: 'Receipt-80', receipt_language: 'driver' });
  await assert.rejects(router.sendDrawerPulse({ pin: '0', on_ms: 50, off_ms: 250 }), /not marked as ESC\/POS/);
  assert.equal(qz.calls.print.length, 0);
  workstation.saveWorkstation({ receipt_printer: 'Receipt-80', receipt_language: 'escpos' });
  await router.sendDrawerPulse({ pin: '0', on_ms: 50, off_ms: 250 });
  assert.deepEqual([...qz.calls.print[0].data[0].data].map((c) => c.charCodeAt(0)), [0x1b, 0x70, 0, 25, 125]);
});

/* ------------------------------------------------------- scanner + guides */

test('scanner test tells a scan from typing and reads the suffix', () => {
  const fast = [...'8901234'].map((key, i) => ({ key, t: i * 8 })).concat({ key: 'Enter', t: 60 });
  assert.deepEqual(classifyScan(fast), { code: '8901234', suffix: 'Enter', avgGapMs: 8, looksScanned: true });
  const slow = [...'SKU1'].map((key, i) => ({ key, t: i * 250 })).concat({ key: 'Tab', t: 1100 });
  const out = classifyScan(slow);
  assert.equal(out.suffix, 'Tab');
  assert.equal(out.looksScanned, false);
});

test('setup guide: 13 steps for every OS, official QZ links only, no driver-install claims', () => {
  assert.equal(guides.QZ_STEPS.length, 13);
  for (const step of guides.QZ_STEPS) {
    if (typeof step.detail === 'object') for (const [osId] of guides.OPERATING_SYSTEMS) assert.ok(step.detail[osId], `${step.id} ${osId}`);
  }
  for (const url of Object.values(guides.QZ_LINKS)) assert.match(url, /^https:\/\/(demo\.)?qz\.io\//);
  const text = JSON.stringify(guides.QZ_STEPS);
  assert.match(text, /cannot install/);
  assert.equal(guides.detectOs({ platform: 'MacIntel', userAgent: '' }), 'macos');
  assert.equal(guides.detectOs({ platform: 'Win32', userAgent: '' }), 'windows');
  assert.equal(guides.detectOs({ platform: 'Linux x86_64', userAgent: '' }), 'linux');
});
