/**
 * QZ Tray trusted signing, server side only.
 *
 * QZ Tray asks the page to sign SHA-256(JSON {call, params, timestamp}) for
 * every privileged call. To avoid an endpoint that signs whatever it is sent,
 * the browser sends the ORIGINAL message, never a hash. The server parses it,
 * allows only printing calls, checks the timestamp is fresh, hashes it itself
 * and signs that hash. The private key comes from the server environment
 * (QZ_PRIVATE_KEY_FILE or QZ_PRIVATE_KEY) and never leaves this module.
 *
 * Without a certificate and key, QZ Tray keeps its normal "Allow" prompts.
 * Nothing here disables QZ Tray's own protections.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';

/** Calls the app makes. Anything else (file, serial, usb, hid, networking) is refused. */
export const SIGNABLE_CALLS = new Set([
  'websocket.getNetworkInfo',
  'printers.getDefault',
  'printers.find',
  'printers.details',
  'printers.startListening',
  'printers.clearQueue',
  'print',
]);

export const MAX_SKEW_MS = 5 * 60 * 1000;
export const MAX_MESSAGE_BYTES = 4 * 1024 * 1024; // a receipt with an embedded logo

function readPem(fileVar, inlineVar, env) {
  const file = env[fileVar];
  if (file) {
    try { return fs.readFileSync(file, 'utf8'); } catch { return null; }
  }
  const inline = env[inlineVar];
  return inline ? String(inline).replace(/\\n/g, '\n') : null;
}

export function loadSigningMaterial(env = process.env) {
  return {
    certificate: readPem('QZ_CERTIFICATE_FILE', 'QZ_CERTIFICATE', env),
    privateKey: readPem('QZ_PRIVATE_KEY_FILE', 'QZ_PRIVATE_KEY', env),
  };
}

/** Public certificate facts for the Advanced tab. No key material. */
export function signingStatus(env = process.env, now = new Date()) {
  const { certificate, privateKey } = loadSigningMaterial(env);
  if (!certificate && !privateKey) return { configured: false, reason: 'No QZ certificate or private key is set on the server.' };
  if (!certificate) return { configured: false, reason: 'A private key is set but the certificate (QZ_CERTIFICATE_FILE) is missing.' };
  if (!privateKey) return { configured: false, reason: 'A certificate is set but the private key (QZ_PRIVATE_KEY_FILE) is missing.' };
  try {
    const cert = new crypto.X509Certificate(certificate);
    const key = crypto.createPrivateKey(privateKey);
    const matches = cert.checkPrivateKey(key);
    const validTo = new Date(cert.validTo);
    const validFrom = new Date(cert.validFrom);
    const expired = validTo < now;
    const notYet = validFrom > now;
    return {
      configured: matches && !expired && !notYet,
      key_matches: matches,
      subject: cert.subject,
      issuer: cert.issuer,
      valid_from: validFrom.toISOString(),
      valid_to: validTo.toISOString(),
      expired,
      not_yet_valid: notYet,
      days_left: Math.floor((validTo - now) / 86400000),
      fingerprint256: cert.fingerprint256,
      reason: !matches ? 'The private key does not belong to this certificate.' : expired ? 'The certificate has expired.' : notYet ? 'The certificate is not valid yet.' : null,
    };
  } catch {
    return { configured: false, reason: 'The certificate or private key could not be read. Check that both are PEM files.' };
  }
}

/** The public certificate QZ Tray shows to the cashier, or null. */
export function publicCertificate(env = process.env) {
  const status = signingStatus(env);
  return status.configured ? loadSigningMaterial(env).certificate : null;
}

const refuse = (message, code = 'qz_sign_refused') => Object.assign(new Error(message), { status: 400, code });

/** Check a QZ message is a fresh printing call. Returns the parsed message. */
export function validateSignRequest(message, now = Date.now()) {
  if (typeof message !== 'string' || !message) throw refuse('Nothing to sign.');
  if (Buffer.byteLength(message, 'utf8') > MAX_MESSAGE_BYTES) throw refuse('The print job is too large to sign.');
  let parsed;
  try { parsed = JSON.parse(message); } catch { throw refuse('The request is not a QZ Tray message.'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw refuse('The request is not a QZ Tray message.');
  const keys = Object.keys(parsed).sort().join(',');
  if (keys !== 'call,params,timestamp' && keys !== 'call,timestamp') throw refuse('The request is not a QZ Tray message.');
  if (!SIGNABLE_CALLS.has(parsed.call)) throw refuse('This QZ Tray call is not allowed.', 'qz_call_not_allowed');
  const ts = Number(parsed.timestamp);
  if (!Number.isFinite(ts) || Math.abs(now - ts) > MAX_SKEW_MS) throw refuse('The request is stale. Check this computer’s clock.', 'qz_stale_request');
  if (parsed.params != null && (typeof parsed.params !== 'object' || Array.isArray(parsed.params))) throw refuse('The request is not a QZ Tray message.');
  return parsed;
}

/** SHA-256 hex, as QZ Tray hashes the message before asking for a signature. */
export const qzHash = (message) => crypto.createHash('sha256').update(message, 'utf8').digest('hex');

/**
 * Sign a validated QZ message. Throws 503 when signing is not configured,
 * so the client falls back to QZ Tray's normal prompt.
 */
export function signQzMessage(message, { env = process.env, now = Date.now() } = {}) {
  const parsed = validateSignRequest(message, now);
  const status = signingStatus(env, new Date(now));
  if (!status.configured) throw Object.assign(new Error('Trusted signing is not configured.'), { status: 503, code: 'qz_signing_unavailable', expose: true });
  const { privateKey } = loadSigningMaterial(env);
  const hash = qzHash(message);
  const signature = crypto.sign('sha512', Buffer.from(hash, 'utf8'), crypto.createPrivateKey(privateKey)).toString('base64');
  return { signature, hash, call: parsed.call, algorithm: 'SHA512' };
}
