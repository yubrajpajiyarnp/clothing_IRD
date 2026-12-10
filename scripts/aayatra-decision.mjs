#!/usr/bin/env node
/**
 * Aayatra decision signer for the System Switch. Run by authorized Aayatra
 * staff on a company-controlled machine, never on a customer server.
 *
 *   node scripts/aayatra-decision.mjs keygen <private-key-file>
 *       Writes a new Ed25519 private key (PEM, mode 600) and prints the public
 *       key to set on customer servers as AAYATRA_DECISION_PUBLIC_KEYS.
 *
 *   node scripts/aayatra-decision.mjs sign <private-key-file> <decision.json>
 *       decision.json: { "type", "installation_id", "legal_entity_id",
 *       "application_reference", "issued_by", "data": {...}, "valid_hours"? }
 *       Prints the signed record that the customer imports on Settings › System Switch.
 *
 * Each record is bound to one installation, legal entity and application,
 * has a single-use nonce and expires (default 72 hours). The private key never
 * leaves this machine; customer servers only hold the public key.
 */
import fs from 'node:fs';
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import { canonicalJson } from '../lib/sync/envelope.js';

const [command, keyFile, decisionFile] = process.argv.slice(2);
const die = (message) => { console.error(message); process.exit(1); };

if (command === 'keygen') {
  if (!keyFile) die('Usage: keygen <private-key-file>');
  if (fs.existsSync(keyFile)) die('That file already exists; refusing to overwrite a key.');
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  fs.writeFileSync(keyFile, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  console.log(publicKey.export({ type: 'spki', format: 'der' }).toString('base64'));
} else if (command === 'sign') {
  if (!keyFile || !decisionFile) die('Usage: sign <private-key-file> <decision.json>');
  const privateKey = createPrivateKey(fs.readFileSync(keyFile));
  const input = JSON.parse(fs.readFileSync(decisionFile, 'utf8'));
  const issued = new Date();
  const payload = {
    v: 1, type: input.type, installation_id: input.installation_id, legal_entity_id: Number(input.legal_entity_id),
    application_reference: input.application_reference, issued_by: input.issued_by || 'Aayatra', data: input.data || {},
    nonce: randomBytes(16).toString('hex'), issued_at: issued.toISOString(),
    expires_at: new Date(issued.getTime() + (Number(input.valid_hours) || 72) * 3600_000).toISOString(),
  };
  const der = createPublicKey(privateKey).export({ type: 'spki', format: 'der' });
  const record = { payload, signature: sign(null, Buffer.from(canonicalJson(payload), 'utf8'), privateKey).toString('base64'),
    key_id: createHash('sha256').update(der).digest('hex').slice(0, 16) };
  console.log(JSON.stringify(record, null, 2));
} else {
  die('Usage: keygen <private-key-file> | sign <private-key-file> <decision.json>');
}
