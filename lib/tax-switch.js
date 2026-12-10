/**
 * Settings › System Switch: the controlled PAN → VAT / IRD billing request.
 *
 * This module is a control plane only. It records the customer's request,
 * legal acknowledgement, application and documents, and imports decisions
 * signed by Aayatra. It never changes how invoices are issued:
 *
 * - billing_mode stays 'pan' until activate() succeeds, and activate() refuses
 *   while the fiscal engine (IRD numbering, invoice formats, fiscal QR, CBMS)
 *   is not built. Those rules could not be verified from official IRD text
 *   (docs/IRD_COMPLIANCE.md), so they are not invented here.
 * - Tax registration, IRD authorization, CBMS and technical activation are
 *   separate states. Only signed Aayatra decisions change them; a customer
 *   admin cannot approve their own request, and no decision claims live IRD
 *   verification (basis is 'manual_document').
 * - Legal safeguard: once Aayatra has verified VAT registration and its
 *   effective date has passed, checkout refuses non-VAT invoices until VAT
 *   billing is activated (assertBillingAllowed, called by checkoutSale).
 * - Events, acknowledgements, documents and decisions are append-only
 *   (database triggers), and events form a SHA-256 hash chain per legal entity.
 */
import { createHash, createPublicKey, verify as verifySignature } from 'node:crypto';
import { serialPkSql } from '@/lib/db/schema-helpers.js';
import { canonicalJson } from '@/lib/sync/envelope.js';
import { uuidv7 } from '@/lib/sync/ids.js';
import { getNepaliDateString } from '@/lib/time-utils.js';
import { nextDocumentNumber } from '@/lib/document-numbers.js';
import { encryptSecret, decryptSecret, vaultStatus } from '@/lib/integrations/vault.js';

const fail = (message, status = 400, code) => Object.assign(new Error(message), { status, expose: true, ...(code ? { code } : {}) });
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const now = () => new Date().toISOString();

/* --------------------------------------------------------------- policy -- */

/** Fiscal invoicing is not built: activation can never complete in this version. */
export const FISCAL_ENGINE = Object.freeze({
  ready: false,
  reason: 'VAT / IRD invoicing (fiscal numbering, prescribed invoice formats, fiscal QR, CBMS reporting and statutory registers) is not built yet. The official IRD procedure text and CBMS specification could not be verified, so these rules are not implemented.',
});

export const WARNING_VERSION = 'vat-switch-warning-2026-12-10';
export const CONFIRM_PHRASE = 'CONFIRM VAT SWITCH';
export const ACK_STATEMENTS = Object.freeze([
  ['read_requirements', 'I have read and understood the applicable legal and billing requirements.'],
  ['post_activation_restrictions', 'I understand the restrictions that will apply after activation.'],
  ['no_unlawful_edit', 'I understand that issued fiscal invoices cannot be unlawfully edited or deleted.'],
  ['aayatra_not_authority', 'I understand that Aayatra does not grant official IRD authorization.'],
  ['irreversible', 'I understand that the system switch cannot be reversed through ordinary administrative controls.'],
  ['accurate_information', 'I confirm that the information provided is accurate.'],
  ['authorized_signatory', 'I confirm that I am authorized to submit this request on behalf of the business.'],
]);
/** Only what was checked is cited. The 2082 text could not be read; see docs/IRD_COMPLIANCE.md. */
export const LEGAL_REFERENCES = Object.freeze([
  { title: 'Electronic Billing Procedure, 2074 (with fourth amendment)', issuer: 'Inland Revenue Department, Nepal', listed: '2 Bhadau 2077', status: 'Listed on the IRD website; full text to be confirmed during review' },
  { title: 'Electronic Billing Procedure, 2082', issuer: 'Inland Revenue Department, Nepal', status: 'Reported by secondary sources; official text not yet verified' },
  { title: 'Value Added Tax Act, 2052 and Value Added Tax Rules, 2053', issuer: 'Government of Nepal', status: 'Governs VAT registration; provisions to be confirmed during review' },
]);

export const APPLICATION_STATUS = Object.freeze({
  not_requested: 'Not requested', requested: 'Requested', under_review: 'Under review', info_required: 'Additional information required',
  awaiting_ird: 'Awaiting official authorization', ready_for_activation: 'Ready for activation', approved_for_activation: 'Approved for activation',
  activated: 'Activated', rejected: 'Rejected', compliance_review_required: 'Compliance review required',
});
export const TAX_REGISTRATION = Object.freeze({ non_vat: 'Not VAT registered (PAN)', vat_registered: 'VAT registered (verified by Aayatra from documents)' });
export const IRD_AUTHORIZATION = Object.freeze({
  not_verified: 'Not verified', application_pending: 'Application pending', verified: 'Authorization verified (from official documents)',
  rejected: 'Rejected', suspended: 'Suspended or revoked',
});
export const CBMS_STATUS = Object.freeze({ not_configured: 'Not configured', not_applicable: 'Not applicable', testing: 'Testing', active: 'Active', error: 'Connection error', pending: 'Synchronization pending' });

const DOC_KINDS = Object.freeze({
  business_registration: 'Business registration certificate', pan_certificate: 'PAN registration certificate', vat_certificate: 'VAT registration certificate',
  ebilling_authorization: 'Electronic billing permission', authorization_letter: 'Authorization of the representative', other: 'Other supporting document',
});
export { DOC_KINDS };
const MAX_DOC_BYTES = 5 * 1024 * 1024;

/* --------------------------------------------------------------- schema -- */

const TABLES = ['tax_switch_events', 'tax_switch_acknowledgements', 'tax_switch_documents', 'tax_switch_decisions'];
const ensured = new WeakSet();

/** SQLite creates the tables; PostgreSQL uses migration 022 and fails closed without it. */
export async function ensureTaxSwitchSchema(db) {
  if (ensured.has(db)) return true;
  if (db.driver === 'postgres') {
    const row = await db.get("SELECT to_regclass('public.tax_switch_events') AS t, to_regclass('public.tax_compliance_state') AS s").catch(() => null);
    if (!row?.t || !row?.s) throw fail('The System Switch needs a database update. Ask your technician to run the database migrations.', 503, 'tax_switch_schema_missing');
    ensured.add(db);
    return true;
  }
  const pk = serialPkSql(db);
  const statements = [
    'CREATE TABLE IF NOT EXISTS installation_identity (id INTEGER PRIMARY KEY CHECK (id = 1), installation_id TEXT NOT NULL, created_at TEXT NOT NULL)',
    `CREATE TABLE IF NOT EXISTS tax_compliance_state (legal_entity_id INTEGER PRIMARY KEY, billing_mode TEXT NOT NULL DEFAULT 'pan',
      tax_registration_status TEXT NOT NULL DEFAULT 'non_vat', vat_number TEXT, vat_effective_date TEXT,
      ird_authorization_status TEXT NOT NULL DEFAULT 'not_verified', ird_authorization_ref TEXT, ird_verified_on TEXT, ird_verification_basis TEXT,
      cbms_status TEXT NOT NULL DEFAULT 'not_configured', listed_software_version TEXT, listing_ref TEXT,
      technical_readiness TEXT NOT NULL DEFAULT 'not_reviewed', activation_date TEXT, activated_at TEXT, last_hash TEXT, updated_at TEXT)`,
    `CREATE TABLE IF NOT EXISTS tax_switch_applications (${pk}, reference TEXT NOT NULL UNIQUE, legal_entity_id INTEGER NOT NULL, installation_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'requested', details TEXT, details_submitted_at TEXT, documents_verified_at TEXT, info_request TEXT, rejection_reason TEXT,
      acknowledgement_id INTEGER, created_by INTEGER, created_at TEXT NOT NULL, updated_at TEXT)`,
    `CREATE TABLE IF NOT EXISTS tax_switch_events (${pk}, legal_entity_id INTEGER NOT NULL, application_id INTEGER, event TEXT NOT NULL,
      actor_type TEXT NOT NULL, actor_id INTEGER, actor_name TEXT, detail TEXT, created_at TEXT NOT NULL, prev_hash TEXT, hash TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS tax_switch_acknowledgements (${pk}, application_id INTEGER, legal_entity_id INTEGER NOT NULL, warning_version TEXT NOT NULL,
      statements TEXT NOT NULL, legal_references TEXT NOT NULL, phrase TEXT NOT NULL, user_id INTEGER NOT NULL, user_name TEXT, created_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS tax_switch_documents (${pk}, application_id INTEGER NOT NULL, kind TEXT NOT NULL, filename TEXT NOT NULL, mime TEXT NOT NULL,
      size_bytes INTEGER NOT NULL, sha256 TEXT NOT NULL, sealed TEXT NOT NULL, uploaded_by INTEGER, created_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS tax_switch_decisions (${pk}, nonce TEXT NOT NULL UNIQUE, installation_id TEXT NOT NULL, legal_entity_id INTEGER NOT NULL,
      application_reference TEXT, decision TEXT NOT NULL, payload TEXT NOT NULL, signature TEXT NOT NULL, key_id TEXT NOT NULL, imported_by INTEGER, imported_at TEXT NOT NULL)`,
    'CREATE INDEX IF NOT EXISTS idx_tax_switch_events_entity ON tax_switch_events (legal_entity_id, id)',
  ];
  for (const sql of statements) await db.run(sql);
  for (const table of TABLES) {
    for (const op of ['UPDATE', 'DELETE']) {
      await db.run(`CREATE TRIGGER IF NOT EXISTS trg_${table}_no_${op.toLowerCase()} BEFORE ${op} ON ${table}
        BEGIN SELECT RAISE(ABORT, '${table} is append-only'); END`);
    }
  }
  ensured.add(db);
  return true;
}

export async function installationId(db) {
  await ensureTaxSwitchSchema(db);
  const row = await db.get('SELECT installation_id FROM installation_identity WHERE id = 1');
  if (row) return row.installation_id;
  await db.run('INSERT INTO installation_identity (id, installation_id, created_at) VALUES (1, ?, ?) ON CONFLICT (id) DO NOTHING', [uuidv7(), now()]);
  return (await db.get('SELECT installation_id FROM installation_identity WHERE id = 1')).installation_id;
}

async function stateRow(db, entityId, { lock = false } = {}) {
  await db.run('INSERT INTO tax_compliance_state (legal_entity_id, updated_at) VALUES (?, ?) ON CONFLICT (legal_entity_id) DO NOTHING', [entityId, now()]);
  return db.get(`SELECT * FROM tax_compliance_state WHERE legal_entity_id = ?${lock && db.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [entityId]);
}

/** Append one hash-chained event (inside the caller's transaction). */
async function appendEvent(tx, entityId, { applicationId = null, event, actorType, actor = null, detail = {} }) {
  const state = await stateRow(tx, entityId, { lock: true });
  const createdAt = now();
  const body = { legal_entity_id: entityId, application_id: applicationId, event, actor_type: actorType, actor_id: actor?.id ?? null, detail, created_at: createdAt };
  const hash = sha256(`${state.last_hash || ''}|${canonicalJson(body)}`);
  await tx.run(`INSERT INTO tax_switch_events (legal_entity_id, application_id, event, actor_type, actor_id, actor_name, detail, created_at, prev_hash, hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [entityId, applicationId, event, actorType, actor?.id ?? null, actor?.full_name || actor?.username || null,
    canonicalJson(detail), createdAt, state.last_hash || null, hash]);
  await tx.run('UPDATE tax_compliance_state SET last_hash = ?, updated_at = ? WHERE legal_entity_id = ?', [hash, createdAt, entityId]);
}

/** Recompute the event chain of a legal entity. */
export async function verifyEventChain(db, entityId) {
  const rows = await db.all('SELECT * FROM tax_switch_events WHERE legal_entity_id = ? ORDER BY id', [entityId]);
  let prev = null;
  for (const r of rows) {
    const body = { legal_entity_id: Number(r.legal_entity_id), application_id: r.application_id == null ? null : Number(r.application_id), event: r.event,
      actor_type: r.actor_type, actor_id: r.actor_id == null ? null : Number(r.actor_id), detail: JSON.parse(r.detail || '{}'), created_at: r.created_at };
    if ((r.prev_hash || null) !== prev || sha256(`${prev || ''}|${canonicalJson(body)}`) !== r.hash) return { ok: false, broken_at: Number(r.id), events: rows.length };
    prev = r.hash;
  }
  return { ok: true, broken_at: null, events: rows.length };
}

/* --------------------------------------------------------------- access -- */

/** Only a headquarters administrator of the company that runs the main store. */
export function assertSwitchAdmin(access, user) {
  if (user?.role !== 'admin' || !access?.orgWide || !access?.isDefaultOrganization) {
    throw fail('Only a headquarters administrator can use the System Switch.', 403, 'switch_forbidden');
  }
}

/** The legal entity whose stores bill: the default entity (branch billing is limited to it). */
const mainEntityId = (access) => access.tree.defaultEntityId;

async function currentApplication(db, entityId) {
  return db.get("SELECT * FROM tax_switch_applications WHERE legal_entity_id = ? AND status <> 'rejected' ORDER BY id DESC LIMIT 1", [entityId]);
}

/* -------------------------------------------------------------- customer -- */

export async function acknowledgeWarning(db, access, user, { statements = {}, phrase = '' } = {}) {
  assertSwitchAdmin(access, user);
  await ensureTaxSwitchSchema(db);
  const missing = ACK_STATEMENTS.filter(([key]) => statements[key] !== true);
  if (missing.length) throw fail('Tick every statement to continue.', 400, 'acknowledgement_incomplete');
  if (String(phrase).trim() !== CONFIRM_PHRASE) throw fail(`Type ${CONFIRM_PHRASE} exactly to continue.`, 400, 'phrase_mismatch');
  const entityId = mainEntityId(access);
  const install = await installationId(db);
  return db.transaction(async (tx) => {
    const state = await stateRow(tx, entityId, { lock: true });
    if (state.billing_mode !== 'pan') throw fail('VAT billing is already active. Request a compliance review instead.', 409, 'already_activated');
    let app = await currentApplication(tx, entityId);
    if (app && !['requested', 'info_required'].includes(app.status)) throw fail('A switch request is already being processed.', 409, 'request_in_progress');
    if (!app) {
      const reference = await nextDocumentNumber(tx, { type: 'tax_switch_application', prefix: 'VSW' });
      await tx.run(`INSERT INTO tax_switch_applications (reference, legal_entity_id, installation_id, status, created_by, created_at, updated_at)
        VALUES (?, ?, ?, 'requested', ?, ?, ?)`, [reference, entityId, install, user.id, now(), now()]);
      app = await tx.get('SELECT * FROM tax_switch_applications WHERE reference = ?', [reference]);
      await appendEvent(tx, entityId, { applicationId: app.id, event: 'switch_requested', actorType: 'user', actor: user, detail: { reference } });
    }
    const accepted = Object.fromEntries(ACK_STATEMENTS.map(([key, text]) => [key, text]));
    await tx.run(`INSERT INTO tax_switch_acknowledgements (application_id, legal_entity_id, warning_version, statements, legal_references, phrase, user_id, user_name, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [app.id, entityId, WARNING_VERSION, canonicalJson(accepted), canonicalJson(LEGAL_REFERENCES), CONFIRM_PHRASE, user.id, user.full_name || user.username, now()]);
    const ack = await tx.get('SELECT id FROM tax_switch_acknowledgements WHERE application_id = ? ORDER BY id DESC LIMIT 1', [app.id]);
    await tx.run('UPDATE tax_switch_applications SET acknowledgement_id = ?, updated_at = ? WHERE id = ?', [ack.id, now(), app.id]);
    await appendEvent(tx, entityId, { applicationId: app.id, event: 'legal_acknowledgement', actorType: 'user', actor: user, detail: { warning_version: WARNING_VERSION, acknowledgement_id: Number(ack.id) } });
    return tx.get('SELECT * FROM tax_switch_applications WHERE id = ?', [app.id]);
  });
}

const DETAIL_FIELDS = ['business_name', 'pan_number', 'vat_number', 'vat_effective_date', 'address', 'ird_office', 'representative_name', 'representative_position', 'contact_phone', 'contact_email', 'notes'];

export async function submitApplication(db, access, user, input = {}) {
  assertSwitchAdmin(access, user);
  await ensureTaxSwitchSchema(db);
  const entityId = mainEntityId(access);
  const details = {};
  for (const f of DETAIL_FIELDS) details[f] = String(input[f] ?? '').trim().slice(0, f === 'notes' || f === 'address' ? 500 : 120) || null;
  for (const f of ['business_name', 'pan_number', 'address', 'ird_office', 'representative_name', 'contact_phone']) {
    if (!details[f]) throw fail('Fill in every required field.', 400, 'details_incomplete');
  }
  if (!/^\d{9}$/.test(details.pan_number)) throw fail('PAN must be 9 digits.', 400, 'pan_invalid');
  if (details.vat_effective_date && !/^\d{4}-\d{2}-\d{2}$/.test(details.vat_effective_date)) throw fail('Enter the VAT effective date as YYYY-MM-DD.', 400);
  if (details.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.contact_email)) throw fail('Enter a valid email address.');
  details.outlets = access.tree.locations.filter((l) => l.status === 'active' && Number(l.legal_entity_id) === Number(entityId)).map((l) => ({ code: l.code, name: l.name }));
  return db.transaction(async (tx) => {
    const app = await currentApplication(tx, entityId);
    if (!app?.acknowledgement_id) throw fail('Read and accept the legal warning first.', 409, 'acknowledgement_required');
    if (!['requested', 'info_required'].includes(app.status)) throw fail('This application can no longer be changed.', 409, 'application_locked');
    await tx.run('UPDATE tax_switch_applications SET details = ?, details_submitted_at = ?, updated_at = ? WHERE id = ?', [canonicalJson(details), now(), now(), app.id]);
    await appendEvent(tx, entityId, { applicationId: app.id, event: 'application_submitted', actorType: 'user', actor: user, detail: { details_sha256: sha256(canonicalJson(details)) } });
    return tx.get('SELECT * FROM tax_switch_applications WHERE id = ?', [app.id]);
  });
}

function sniffDocument(buffer) {
  if (buffer.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  return null;
}

export async function uploadDocument(db, access, user, { kind, filename, buffer }) {
  assertSwitchAdmin(access, user);
  await ensureTaxSwitchSchema(db);
  if (!DOC_KINDS[kind]) throw fail('Choose the document type.');
  if (!buffer?.length || buffer.length > MAX_DOC_BYTES) throw fail('Upload a file under 5 MB.');
  const mime = sniffDocument(buffer);
  if (!mime) throw fail('Upload a PDF, JPEG or PNG file.');
  if (!vaultStatus().ready) throw fail('Documents cannot be stored until the server has INTEGRATION_ENCRYPTION_KEY set (they are kept encrypted).', 409, 'vault_not_configured');
  const entityId = mainEntityId(access);
  const install = await installationId(db);
  const hash = sha256(buffer);
  const sealed = encryptSecret(buffer.toString('base64'), { provider: 'tax_switch', environment: install, field: `doc:${hash}` });
  const safeName = String(filename || 'document').replace(/[^\w.\- ]+/g, '_').slice(0, 120);
  return db.transaction(async (tx) => {
    const app = await currentApplication(tx, entityId);
    if (!app?.acknowledgement_id || !['requested', 'info_required'].includes(app.status)) throw fail('Documents can be added only to an open application.', 409, 'application_locked');
    await tx.run(`INSERT INTO tax_switch_documents (application_id, kind, filename, mime, size_bytes, sha256, sealed, uploaded_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [app.id, kind, safeName, mime, buffer.length, hash, sealed, user.id, now()]);
    const doc = await tx.get('SELECT id, kind, filename, mime, size_bytes, sha256, created_at FROM tax_switch_documents WHERE application_id = ? AND sha256 = ? ORDER BY id DESC LIMIT 1', [app.id, hash]);
    await appendEvent(tx, entityId, { applicationId: app.id, event: 'document_received', actorType: 'user', actor: user, detail: { document_id: Number(doc.id), kind, sha256: hash, size_bytes: buffer.length } });
    return doc;
  });
}

export async function readDocument(db, access, user, documentId) {
  assertSwitchAdmin(access, user);
  await ensureTaxSwitchSchema(db);
  const doc = await db.get(`SELECT d.*, a.installation_id, a.legal_entity_id FROM tax_switch_documents d JOIN tax_switch_applications a ON a.id = d.application_id WHERE d.id = ?`, [documentId]);
  if (!doc || Number(doc.legal_entity_id) !== Number(mainEntityId(access))) throw fail('Document not found.', 404);
  const buffer = Buffer.from(decryptSecret(doc.sealed, { provider: 'tax_switch', environment: doc.installation_id, field: `doc:${doc.sha256}` }), 'base64');
  if (sha256(buffer) !== doc.sha256) throw fail('This document failed its integrity check.', 500, 'document_corrupt');
  return { buffer, mime: doc.mime, filename: doc.filename };
}

/* -------------------------------------------------------------- Aayatra -- */

/** Aayatra's decision-signing public keys (Ed25519, base64 DER SPKI), from the server environment only. */
function decisionKeys() {
  return String(process.env.AAYATRA_DECISION_PUBLIC_KEYS || '').split(',').map((s) => s.trim()).filter(Boolean).map((b64) => {
    try {
      const key = createPublicKey({ key: Buffer.from(b64, 'base64'), format: 'der', type: 'spki' });
      return key.asymmetricKeyType === 'ed25519' ? { key, id: sha256(Buffer.from(b64, 'base64')).slice(0, 16) } : null;
    } catch { return null; }
  }).filter(Boolean);
}
export const decisionKeysConfigured = () => decisionKeys().length > 0;

const DECISIONS = new Set(['under_review', 'info_required', 'documents_verified', 'tax_registration_verified', 'ird_application_submitted',
  'ird_authorization_verified', 'ird_authorization_rejected', 'ird_authorization_suspended', 'software_listing', 'technical_readiness',
  'approve_activation', 'reject', 'compliance_review_required']);

/**
 * Import a decision record signed by Aayatra: { payload: {...}, signature, key_id }.
 * The payload names this installation, the legal entity and the application,
 * carries a single-use nonce and an expiry, and is checked before any effect.
 */
export async function importDecision(db, access, user, record) {
  assertSwitchAdmin(access, user);
  await ensureTaxSwitchSchema(db);
  const keys = decisionKeys();
  if (!keys.length) throw fail('No Aayatra decision key is configured on this server.', 409, 'decision_keys_missing');
  const payload = record?.payload;
  if (!payload || typeof payload !== 'object' || typeof record.signature !== 'string') throw fail('This is not a valid decision record.', 400, 'decision_invalid');
  const key = keys.find((k) => k.id === record.key_id);
  const signed = Buffer.from(canonicalJson(payload), 'utf8');
  if (!key || !verifySignature(null, signed, key.key, Buffer.from(record.signature, 'base64'))) throw fail('The decision signature is not valid.', 400, 'decision_signature_invalid');
  const install = await installationId(db);
  const entityId = mainEntityId(access);
  if (payload.v !== 1 || !DECISIONS.has(payload.type)) throw fail('Unknown decision type.', 400, 'decision_invalid');
  if (payload.installation_id !== install) throw fail('This decision was issued for another installation.', 400, 'decision_wrong_installation');
  if (Number(payload.legal_entity_id) !== Number(entityId)) throw fail('This decision was issued for another legal entity.', 400, 'decision_wrong_entity');
  const issued = Date.parse(payload.issued_at); const expires = Date.parse(payload.expires_at);
  if (!Number.isFinite(issued) || !Number.isFinite(expires) || expires <= issued || Date.now() > expires || issued > Date.now() + 5 * 60_000) {
    throw fail('This decision has expired or its dates are not valid.', 400, 'decision_expired');
  }
  if (typeof payload.nonce !== 'string' || payload.nonce.length < 16) throw fail('This decision has no valid nonce.', 400, 'decision_invalid');
  const data = payload.data && typeof payload.data === 'object' ? payload.data : {};

  return db.transaction(async (tx) => {
    if (await tx.get('SELECT id FROM tax_switch_decisions WHERE nonce = ?', [payload.nonce])) throw fail('This decision has already been used.', 409, 'decision_replayed');
    const app = await tx.get('SELECT * FROM tax_switch_applications WHERE reference = ? AND legal_entity_id = ?', [payload.application_reference, entityId]);
    if (!app) throw fail('The application named in this decision was not found.', 404, 'decision_wrong_application');
    await stateRow(tx, entityId, { lock: true }); // serialize decisions for this entity
    const setApp = (fields) => tx.run(`UPDATE tax_switch_applications SET ${Object.keys(fields).map((k) => `${k} = ?`).join(', ')}, updated_at = ? WHERE id = ?`, [...Object.values(fields), now(), app.id]);
    const setState = (fields) => tx.run(`UPDATE tax_compliance_state SET ${Object.keys(fields).map((k) => `${k} = ?`).join(', ')}, updated_at = ? WHERE legal_entity_id = ?`, [...Object.values(fields), now(), entityId]);
    const date = (v, label) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v || ''))) throw fail(`The decision needs a valid ${label} (YYYY-MM-DD).`, 400, 'decision_invalid'); return String(v); };
    const text = (v, label) => { const s = String(v ?? '').trim().slice(0, 200); if (!s) throw fail(`The decision needs ${label}.`, 400, 'decision_invalid'); return s; };
    if (app.status === 'activated' && !['compliance_review_required'].includes(payload.type)) throw fail('This application is already activated.', 409, 'decision_not_applicable');
    if (app.status === 'rejected') throw fail('This application was rejected.', 409, 'decision_not_applicable');

    switch (payload.type) {
      case 'under_review': await setApp({ status: 'under_review' }); break;
      case 'info_required': await setApp({ status: 'info_required', info_request: text(data.message, 'a message') }); break;
      case 'documents_verified': {
        const docs = await tx.all('SELECT sha256 FROM tax_switch_documents WHERE application_id = ?', [app.id]);
        const have = new Set(docs.map((d) => d.sha256));
        const listed = Array.isArray(data.sha256) ? data.sha256 : [];
        if (!listed.length || listed.some((h) => !have.has(h))) throw fail('The verified documents do not match the documents on this installation.', 409, 'documents_mismatch');
        await setApp({ documents_verified_at: now() });
        break;
      }
      case 'tax_registration_verified':
        await setState({ tax_registration_status: 'vat_registered', vat_number: text(data.vat_number, 'the VAT number'), vat_effective_date: date(data.vat_effective_date, 'VAT effective date') });
        break;
      case 'ird_application_submitted': await setState({ ird_authorization_status: 'application_pending' }); await setApp({ status: 'awaiting_ird' }); break;
      case 'ird_authorization_verified':
        // Verified by Aayatra from official documents; this system has no live IRD verification.
        await setState({ ird_authorization_status: 'verified', ird_authorization_ref: text(data.authorization_ref, 'the authorization reference'), ird_verified_on: date(data.verified_on, 'verification date'), ird_verification_basis: 'manual_document' });
        break;
      case 'ird_authorization_rejected': await setState({ ird_authorization_status: 'rejected' }); break;
      case 'ird_authorization_suspended': await setState({ ird_authorization_status: 'suspended' }); break;
      case 'software_listing': await setState({ listed_software_version: text(data.listed_version, 'the listed version'), listing_ref: text(data.listing_ref, 'the listing reference') }); break;
      case 'technical_readiness': await setState({ technical_readiness: data.passed === true ? 'passed' : 'failed' }); break;
      case 'approve_activation': {
        const fresh = await tx.get('SELECT * FROM tax_switch_applications WHERE id = ?', [app.id]);
        const st = await tx.get('SELECT * FROM tax_compliance_state WHERE legal_entity_id = ?', [entityId]);
        const missing = prerequisiteGaps(fresh, st, { ignoreDate: true, ignoreApproval: true });
        if (missing.length) throw fail(`Activation cannot be approved yet: ${missing.map((m) => m.label).join('; ')}.`, 409, 'prerequisites_missing');
        await setApp({ status: 'approved_for_activation' });
        await setState({ activation_date: date(data.activation_date, 'activation date') });
        break;
      }
      case 'reject': await setApp({ status: 'rejected', rejection_reason: text(data.reason, 'a reason') }); break;
      case 'compliance_review_required': await setApp({ status: 'compliance_review_required' }); break;
      default: throw fail('Unknown decision type.', 400, 'decision_invalid');
    }
    await tx.run(`INSERT INTO tax_switch_decisions (nonce, installation_id, legal_entity_id, application_reference, decision, payload, signature, key_id, imported_by, imported_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [payload.nonce, install, entityId, app.reference, payload.type, canonicalJson(payload), record.signature, key.id, user.id, now()]);
    await appendEvent(tx, entityId, { applicationId: app.id, event: `aayatra_${payload.type}`, actorType: 'aayatra',
      actor: { id: null, full_name: String(payload.issued_by || 'Aayatra') }, detail: { nonce: payload.nonce, key_id: key.id, data, imported_by: user.id } });
    return tx.get('SELECT * FROM tax_switch_applications WHERE id = ?', [app.id]);
  });
}

/* ------------------------------------------------------------ activation -- */

function prerequisiteGaps(app, st, { ignoreDate = false, ignoreApproval = false } = {}) {
  return readinessChecklist(app, st, { ignoreDate, ignoreApproval }).filter((c) => !c.ok);
}

/** Every prerequisite, in order, each true only on recorded evidence. */
export function readinessChecklist(app, st, { ignoreDate = false, ignoreApproval = false } = {}) {
  const today = getNepaliDateString();
  const list = [
    { key: 'application', label: 'Application submitted', ok: !!app?.details_submitted_at },
    { key: 'acknowledgement', label: 'Legal acknowledgement recorded', ok: !!app?.acknowledgement_id },
    { key: 'documents', label: 'Supporting documents verified by Aayatra', ok: !!app?.documents_verified_at },
    { key: 'tax_registration', label: 'VAT registration verified', ok: st?.tax_registration_status === 'vat_registered' },
    { key: 'ird_authorization', label: 'IRD electronic billing authorization verified', ok: st?.ird_authorization_status === 'verified' },
    { key: 'listing', label: 'Software IRD listing recorded', ok: !!st?.listing_ref },
    { key: 'technical', label: 'Technical readiness passed', ok: st?.technical_readiness === 'passed' },
    { key: 'fiscal_engine', label: 'VAT / IRD invoicing built into this software', ok: FISCAL_ENGINE.ready, detail: FISCAL_ENGINE.reason },
  ];
  if (!ignoreApproval) list.push({ key: 'approval', label: 'Activation approved by Aayatra', ok: app?.status === 'approved_for_activation' });
  if (!ignoreDate) list.push({ key: 'date', label: 'Activation date reached', ok: !!st?.activation_date && st.activation_date <= today, detail: st?.activation_date || null });
  return list;
}

/**
 * Switch billing to VAT. Refused unless every prerequisite holds; in this
 * version the fiscal engine prerequisite never does, so billing stays PAN.
 */
export async function activate(db, access, user) {
  assertSwitchAdmin(access, user);
  await ensureTaxSwitchSchema(db);
  const entityId = mainEntityId(access);
  const app = await currentApplication(db, entityId);
  const st = await stateRow(db, entityId);
  const gaps = prerequisiteGaps(app, st);
  if (gaps.length) {
    await db.transaction((tx) => appendEvent(tx, entityId, { applicationId: app?.id ?? null, event: 'activation_refused', actorType: 'user', actor: user, detail: { missing: gaps.map((g) => g.key) } }));
    throw fail(`VAT billing cannot be activated: ${gaps.map((g) => g.label).join('; ')}.`, 409, gaps.some((g) => g.key === 'fiscal_engine') ? 'fiscal_engine_unavailable' : 'prerequisites_missing');
  }
  // Unreachable while FISCAL_ENGINE.ready is false. The fiscal engine must add the
  // boundary checks (open bills, held sales, online orders, registers, sync) here.
  throw fail(FISCAL_ENGINE.reason, 409, 'fiscal_engine_unavailable');
}

/* ------------------------------------------------------- legal safeguard -- */

let safeguardEntity = null;
/**
 * Called by checkoutSale before an invoice is issued. Once Aayatra has
 * verified VAT registration and its effective date has passed, non-VAT
 * invoices are refused until VAT billing is activated. Nothing else changes
 * for PAN businesses; with no verified registration this is one indexed read.
 */
export async function assertBillingAllowed(tx) {
  let row;
  try {
    // Never let a missing table poison the sale's transaction (PostgreSQL aborts on errors).
    const exists = tx.driver === 'postgres'
      ? (await tx.get("SELECT to_regclass('public.tax_compliance_state') AS t"))?.t
      : await tx.get("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'tax_compliance_state'");
    if (!exists) return;
    if (safeguardEntity == null) {
      const e = await tx.get('SELECT le.id FROM legal_entities le JOIN organizations o ON o.id = le.organization_id WHERE le.is_default = 1 ORDER BY o.id, le.id LIMIT 1');
      safeguardEntity = e ? Number(e.id) : 0;
    }
    if (!safeguardEntity) return;
    row = await tx.get('SELECT billing_mode, tax_registration_status, vat_effective_date FROM tax_compliance_state WHERE legal_entity_id = ?', [safeguardEntity]);
  } catch {
    return; // No compliance tables yet: no verified registration can exist.
  }
  if (!row || row.billing_mode === 'vat' || row.tax_registration_status !== 'vat_registered' || !row.vat_effective_date) return;
  if (row.vat_effective_date <= getNepaliDateString()) {
    throw fail(`This business is VAT registered from ${row.vat_effective_date}, but VAT / IRD billing is not active in this software yet. Non-VAT invoices cannot be issued. Use an authorized alternative billing method until activation is complete.`, 409, 'vat_activation_required');
  }
}
export function resetTaxSwitchCaches() { safeguardEntity = null; }

/* --------------------------------------------------------------- reading -- */

export async function switchOverview(db, access, user, { softwareVersion = null } = {}) {
  assertSwitchAdmin(access, user);
  await ensureTaxSwitchSchema(db);
  const entityId = mainEntityId(access);
  const install = await installationId(db);
  const [entity, st, app] = await Promise.all([
    db.get('SELECT id, legal_name, trade_name, pan_vat_number, vat_registered FROM legal_entities WHERE id = ?', [entityId]),
    stateRow(db, entityId),
    db.get('SELECT * FROM tax_switch_applications WHERE legal_entity_id = ? ORDER BY id DESC LIMIT 1', [entityId]),
  ]);
  const [events, docs, ack, chain] = await Promise.all([
    db.all('SELECT id, event, actor_type, actor_name, detail, created_at FROM tax_switch_events WHERE legal_entity_id = ? ORDER BY id', [entityId]),
    app ? db.all('SELECT id, kind, filename, mime, size_bytes, sha256, created_at FROM tax_switch_documents WHERE application_id = ? ORDER BY id', [app.id]) : [],
    app?.acknowledgement_id ? db.get('SELECT id, warning_version, user_name, created_at FROM tax_switch_acknowledgements WHERE id = ?', [app.acknowledgement_id]) : null,
    verifyEventChain(db, entityId),
  ]);
  const has = (name) => events.some((e) => e.event === name);
  const timeline = [
    ['Switch request submitted', has('switch_requested')], ['Legal acknowledgement completed', has('legal_acknowledgement')],
    ['Documents received', has('document_received')], ['Aayatra document review', !!app?.documents_verified_at],
    ['Official IRD application', st.ird_authorization_status !== 'not_verified'], ['Awaiting IRD authorization', ['application_pending', 'verified'].includes(st.ird_authorization_status)],
    ['Official authorization verified', st.ird_authorization_status === 'verified'], ['Technical readiness review', st.technical_readiness === 'passed'],
    ['Aayatra activation approved', ['approved_for_activation', 'activated'].includes(app?.status)], ['VAT system activated', st.billing_mode === 'vat'],
  ].map(([label, done], i) => ({ step: i + 1, label, done }));
  return {
    installation_id: install,
    software_version: softwareVersion,
    legal_entity: entity ? { id: Number(entity.id), name: entity.trade_name || entity.legal_name, legal_name: entity.legal_name, pan_vat_number: entity.pan_vat_number } : null,
    state: { ...st, last_hash: undefined },
    labels: { application: APPLICATION_STATUS, tax: TAX_REGISTRATION, ird: IRD_AUTHORIZATION, cbms: CBMS_STATUS },
    application: app ? { ...app, details: app.details ? JSON.parse(app.details) : null } : null,
    acknowledgement: ack,
    documents: docs,
    events: events.map((e) => ({ ...e, detail: JSON.parse(e.detail || '{}') })),
    timeline,
    readiness: readinessChecklist(app, st),
    chain,
    fiscal_engine: FISCAL_ENGINE,
    warning: { version: WARNING_VERSION, phrase: CONFIRM_PHRASE, statements: ACK_STATEMENTS.map(([key, text]) => ({ key, text })), references: LEGAL_REFERENCES },
    document_kinds: DOC_KINDS,
    vault_ready: vaultStatus().ready,
    decision_keys_configured: decisionKeysConfigured(),
  };
}
