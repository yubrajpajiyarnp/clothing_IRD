/**
 * Integration credential vault.
 *
 * Secrets (merchant passwords, secret keys, private keys, webhook tokens) are
 * encrypted with AES-256-GCM before they reach the database. The key lives
 * only in the server environment (INTEGRATION_ENCRYPTION_KEY), never in the
 * database, so a copied database or backup does not reveal credentials.
 *
 * Each value is bound to its slot (provider, environment, field) through the
 * GCM additional data, so a ciphertext cannot be moved to another field or
 * provider. Rotation: set the new key in INTEGRATION_ENCRYPTION_KEY and the old
 * one in INTEGRATION_ENCRYPTION_KEY_PREVIOUS, then run "Re-encrypt" from the
 * Integration page; afterwards remove the previous key.
 *
 * Nothing here logs or returns plaintext except decryptSecret, which only
 * provider adapters call on the server.
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const FORMAT = 'v1';

function parseKey(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  let key = null;
  if (/^[0-9a-f]{64}$/i.test(text)) key = Buffer.from(text, 'hex');
  else {
    try { key = Buffer.from(text, 'base64'); } catch { key = null; }
  }
  if (!key || key.length !== 32) {
    throw Object.assign(new Error('INTEGRATION_ENCRYPTION_KEY must be 32 bytes, written as 64 hex characters or base64.'), { status: 500, code: 'vault_key_invalid' });
  }
  return { key, id: createHash('sha256').update(key).digest('hex').slice(0, 12) };
}

/** The current key and any previous key kept for rotation. Read on every call: no restart needed. */
function keyRing() {
  const current = parseKey(process.env.INTEGRATION_ENCRYPTION_KEY);
  const previous = parseKey(process.env.INTEGRATION_ENCRYPTION_KEY_PREVIOUS);
  return { current, all: [current, previous].filter(Boolean) };
}

/** Is a usable encryption key configured? Never throws. */
export function vaultStatus() {
  try {
    const { current, all } = keyRing();
    return { ready: Boolean(current), keyId: current?.id || null, previousKey: all.length > 1 };
  } catch (error) {
    return { ready: false, keyId: null, previousKey: false, error: error.message };
  }
}

const slot = (provider, environment, field) => Buffer.from(`${provider}:${environment}:${field}`, 'utf8');

export function encryptSecret(plaintext, { provider, environment, field }) {
  const { current } = keyRing();
  if (!current) {
    throw Object.assign(new Error('Credentials cannot be saved until the server has INTEGRATION_ENCRYPTION_KEY set. See docs/INTEGRATIONS.md.'), { status: 409, code: 'vault_not_configured' });
  }
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', current.key, iv);
  cipher.setAAD(slot(provider, environment, field));
  const body = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  return [FORMAT, current.id, iv.toString('base64'), cipher.getAuthTag().toString('base64'), body.toString('base64')].join(':');
}

export function decryptSecret(sealed, { provider, environment, field }) {
  const [format, keyId, iv, tag, body] = String(sealed || '').split(':');
  if (format !== FORMAT || !keyId || !iv || !tag || body == null) throw Object.assign(new Error('Stored credential is unreadable.'), { status: 500, code: 'vault_corrupt' });
  const entry = keyRing().all.find((k) => k.id === keyId);
  if (!entry) throw Object.assign(new Error('The key that encrypted this credential is no longer configured. Enter the credential again.'), { status: 409, code: 'vault_key_missing' });
  const decipher = createDecipheriv('aes-256-gcm', entry.key, Buffer.from(iv, 'base64'));
  decipher.setAAD(slot(provider, environment, field));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(body, 'base64')), decipher.final()]).toString('utf8');
}

/** Which key sealed a value ('' when unreadable). */
export function sealedKeyId(sealed) {
  const parts = String(sealed || '').split(':');
  return parts[0] === FORMAT ? parts[1] : '';
}

/** What the browser may see about a secret: whether it is set, never its value. */
export function maskSecret(sealed) {
  return sealed ? { set: true, keyId: sealedKeyId(sealed) } : { set: false, keyId: null };
}
