/**
 * The synchronisation event envelope: the one format every server and device
 * uses to exchange business facts. Pure module (no database).
 *
 * An event says "this happened at origin X as its Nth event". The receiver
 * applies an origin's events strictly in sequence order, so a missing number is
 * a detectable gap, and timestamps are informational only.
 */
import { createHash } from 'node:crypto';
import { isUuid } from './ids.js';

/** Envelope format version. Receivers defer (never drop) events from a newer format. */
export const ENVELOPE_VERSION = 1;
export const SUPPORTED_ENVELOPE_VERSIONS = [1];

/**
 * Every event type, the entity it describes and its payload schema version.
 * `kind` separates immutable ledger facts (applied once, never changed) from
 * document snapshots (the latest state of a record owned by a single server).
 */
export const EVENT_TYPES = {
  'journal.posted': { entity: 'journal_entry', version: 1, kind: 'ledger', domain: 'accounting_journals' },
  'journal.source_cleared': { entity: 'journal_source', version: 1, kind: 'ledger', domain: 'accounting_journals' },
  'inventory.movement': { entity: 'inventory_movement', version: 1, kind: 'ledger', domain: 'inventory_movements' },
  'retail_sale.completed': { entity: 'retail_sale', version: 1, kind: 'document', domain: 'pos_sales' },
  'retail_sale.voided': { entity: 'retail_sale', version: 1, kind: 'document', domain: 'pos_sales' },
  'retail_return.posted': { entity: 'retail_return', version: 1, kind: 'document', domain: 'pos_returns' },
  'retail_exchange.completed': { entity: 'retail_exchange', version: 1, kind: 'document', domain: 'pos_returns' },
  'credit_collection.posted': { entity: 'credit_collection', version: 1, kind: 'document', domain: 'customer_collections' },
  'expense.recorded': { entity: 'expense', version: 1, kind: 'document', domain: 'expenses' },
  'store_credit.adjusted': { entity: 'store_credit_transaction', version: 1, kind: 'document', domain: 'store_credit' },
  'online_order.created': { entity: 'online_order', version: 1, kind: 'document', domain: 'online_orders' },
  'online_order.delivery_updated': { entity: 'online_order', version: 1, kind: 'document', domain: 'online_orders' },
  'online_payment.changed': { entity: 'online_payment_request', version: 1, kind: 'document', domain: 'online_payment_verification' },
  'sync.test': { entity: 'test', version: 1, kind: 'document', domain: 'diagnostics' },
};

/** Deterministic JSON: object keys sorted at every level, no whitespace. */
export function canonicalJson(value) {
  if (value === undefined) return 'null';
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) throw new TypeError('Event payloads cannot contain NaN or Infinity.');
    if (typeof value === 'bigint') return JSON.stringify(value.toString());
    return JSON.stringify(value);
  }
  if (value instanceof Date) return JSON.stringify(value.toISOString());
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  return `{${Object.keys(value).filter((key) => value[key] !== undefined).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
}

/** Fields covered by the integrity hash: everything that gives the event its meaning. */
const HASHED = ['event_id', 'transaction_id', 'origin_node', 'origin_seq', 'event_type', 'entity_type', 'entity_gid', 'schema_version', 'envelope_version', 'depends_on', 'payload'];

export function eventHash(envelope) {
  const subset = Object.fromEntries(HASHED.map((key) => [key, envelope[key] ?? null]));
  return createHash('sha256').update(canonicalJson(subset)).digest('hex');
}

/** Problems with an envelope, or [] when it is well formed and its hash matches. */
export function validateEnvelope(envelope) {
  const errors = [];
  if (!envelope || typeof envelope !== 'object') return ['Event is not an object.'];
  for (const key of ['event_id', 'transaction_id', 'origin_node']) if (!isUuid(envelope[key])) errors.push(`${key} must be a UUID.`);
  if (!Number.isSafeInteger(envelope.origin_seq) || envelope.origin_seq < 1) errors.push('origin_seq must be a positive integer.');
  if (typeof envelope.event_type !== 'string' || !envelope.event_type) errors.push('event_type is required.');
  if (!Number.isInteger(envelope.schema_version) || envelope.schema_version < 1) errors.push('schema_version must be a positive integer.');
  if (!Number.isInteger(envelope.envelope_version) || envelope.envelope_version < 1) errors.push('envelope_version must be a positive integer.');
  if (!Array.isArray(envelope.depends_on) || envelope.depends_on.some((id) => !isUuid(id))) errors.push('depends_on must be a list of event ids.');
  if (envelope.payload == null || typeof envelope.payload !== 'object') errors.push('payload must be an object.');
  if (typeof envelope.payload_hash !== 'string' || !/^[0-9a-f]{64}$/.test(envelope.payload_hash)) errors.push('payload_hash is missing.');
  else if (!errors.length && eventHash(envelope) !== envelope.payload_hash) errors.push('Integrity check failed: the event was changed after it was recorded.');
  return errors;
}

/** Whether this build understands the event, or why it must wait for an upgrade. */
export function compatibility(envelope) {
  if (!SUPPORTED_ENVELOPE_VERSIONS.includes(envelope.envelope_version)) return { ok: false, reason: `Envelope version ${envelope.envelope_version} needs a newer application version.` };
  const type = EVENT_TYPES[envelope.event_type];
  if (!type) return { ok: false, reason: `Event type ${envelope.event_type} is not known to this application version.` };
  if (envelope.schema_version > type.version) return { ok: false, reason: `${envelope.event_type} version ${envelope.schema_version} needs a newer application version.` };
  return { ok: true };
}
