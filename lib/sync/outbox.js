/**
 * Transactional outbox. Every synchronisable fact is written here inside the
 * same database transaction as the business operation that produced it, so it
 * exists if and only if that operation committed.
 *
 * Ledger facts (journals, stock movements) are captured at their single
 * writers, so no module can forget to synchronise money or stock. Documents
 * (sales, returns, collections, ...) are captured as snapshots by the service
 * that owns them. Events refer to records by global id, never by local id.
 */
import { currentTransactionContext } from '@/lib/db/tx-context.js';
import { uuidv7 } from './ids.js';
import { ENVELOPE_VERSION, EVENT_TYPES, canonicalJson, eventHash } from './envelope.js';
import { getNodeIdentity, globalIdFor, nextOriginSeq, nowIso } from './store.js';

/** Column name -> entity type, for turning local foreign keys into global references. */
const COLUMN_ENTITY = {
  location_id: 'inventory_location', customer_id: 'customer', variant_id: 'product_variant', product_id: 'product',
  batch_id: 'inventory_batch', business_day_id: 'business_day', supplier_id: 'supplier', account_id: 'account',
  bank_account_id: 'bank_account', drawer_id: 'cash_drawer', category_id: 'product_category',
  retail_sale_id: 'retail_sale', original_sale_id: 'retail_sale', new_sale_id: 'retail_sale',
  original_sale_line_id: 'retail_sale_line', retail_return_id: 'retail_return', return_id: 'retail_return',
  collection_id: 'credit_collection', journal_id: 'journal_entry', retail_online_order_id: 'online_order',
  cashier_id: 'user', created_by: 'user', logged_by: 'user', voided_by: 'user', posted_by: 'user', approved_by: 'user',
  approver_id: 'user', actor_id: 'user', verified_by: 'user', decided_by: 'user',
  order_id: 'online_order', // retail_online_payment_requests; no other synced table has order_id
};
/** Polymorphic pairs: the type column names the entity of the id column. */
const POLYMORPHIC = { source_id: 'source_type', reference_id: 'reference_type' };
/** source_type / reference_type values that name the same entity as a document type. */
const TYPE_ALIASES = {
  retail_credit_collection: 'credit_collection', retail_online_order: 'online_order',
  store_credit_adjustment: 'store_credit_transaction', exchange: 'retail_exchange',
};
export const entityForType = (type) => TYPE_ALIASES[type] || type;

/**
 * Root documents and the child tables captured with them.
 * Each child is listed with the column that points at its parent.
 */
export const DOCUMENTS = {
  retail_sale: { table: 'retail_sales', children: [['retail_sale_lines', 'retail_sale_id', 'retail_sale_line'], ['retail_sale_payments', 'retail_sale_id', 'retail_sale_payment']] },
  retail_return: { table: 'retail_returns', children: [['retail_return_lines', 'retail_return_id', 'retail_return_line']] },
  retail_exchange: { table: 'retail_exchanges', children: [] },
  credit_collection: { table: 'retail_credit_collections', children: [['retail_credit_collection_allocations', 'collection_id', 'credit_collection_allocation']] },
  expense: { table: 'expenses', children: [] },
  store_credit_transaction: { table: 'store_credit_transactions', children: [] },
  online_order: { table: 'retail_online_orders', children: [['retail_online_order_lines', 'retail_online_order_id', 'online_order_line']] },
  online_payment_request: { table: 'retail_online_payment_requests', children: [] },
};

/** This server's identity when sync is on, else null (and nothing is recorded). */
async function activeNode(tx) {
  const node = await getNodeIdentity(tx);
  if (!node) return null;
  if (!currentTransactionContext()) {
    throw new Error('Synchronisation events must be recorded inside the business transaction that produced them.');
  }
  return node;
}

/**
 * Record one event. Idempotent on `idempotencyKey`: recording the same fact
 * twice returns the first envelope and uses no new sequence number.
 * Throws on failure, which rolls the business transaction back.
 */
export async function recordSyncEvent(tx, { eventType, entityGid = null, payload, idempotencyKey, dependsOn = [], deviceId = null }) {
  const node = await activeNode(tx);
  if (!node) return null;
  const type = EVENT_TYPES[eventType];
  if (!type) throw new Error(`Unknown synchronisation event type: ${eventType}`);
  if (!idempotencyKey) throw new Error('A synchronisation event needs an idempotency key.');

  const existing = await tx.get('SELECT * FROM sync_outbox WHERE idempotency_key = ?', [idempotencyKey]);
  if (existing) return rowToEnvelope(existing);

  const context = currentTransactionContext();
  const envelope = {
    event_id: uuidv7(),
    transaction_id: context.id,
    origin_node: node.nodeId,
    origin_seq: await nextOriginSeq(tx, node.nodeId),
    event_type: eventType,
    entity_type: type.entity,
    entity_gid: entityGid,
    schema_version: type.version,
    envelope_version: ENVELOPE_VERSION,
    depends_on: [...new Set(dependsOn.filter(Boolean))].sort(),
    device_id: deviceId,
    occurred_at: nowIso(),
    payload: JSON.parse(canonicalJson(payload)),
  };
  envelope.payload_hash = eventHash(envelope);
  await tx.run(`INSERT INTO sync_outbox (event_id, transaction_id, origin_node, origin_seq, event_type, entity_type, entity_gid,
      schema_version, envelope_version, depends_on, device_id, occurred_at, payload, payload_hash, idempotency_key, status, attempts)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 0)`,
  [envelope.event_id, envelope.transaction_id, envelope.origin_node, envelope.origin_seq, eventType, envelope.entity_type, entityGid,
    envelope.schema_version, envelope.envelope_version, JSON.stringify(envelope.depends_on), deviceId, envelope.occurred_at,
    canonicalJson(envelope.payload), envelope.payload_hash, idempotencyKey]);
  return envelope;
}

export function rowToEnvelope(row) {
  return {
    event_id: row.event_id, transaction_id: row.transaction_id, origin_node: row.origin_node, origin_seq: Number(row.origin_seq),
    event_type: row.event_type, entity_type: row.entity_type, entity_gid: row.entity_gid || null,
    schema_version: Number(row.schema_version), envelope_version: Number(row.envelope_version),
    depends_on: JSON.parse(row.depends_on || '[]'), device_id: row.device_id || null, occurred_at: row.occurred_at,
    payload: typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload, payload_hash: row.payload_hash,
  };
}

/**
 * Global references for a row's foreign keys, plus the events this one must
 * follow: a reference to a record another server introduced depends on the
 * event that brought it here.
 */
async function referencesFor(tx, node, row) {
  const refs = {};
  const dependsOn = [];
  for (const [column, value] of Object.entries(row)) {
    if (value == null) continue;
    let entity = COLUMN_ENTITY[column];
    if (!entity && POLYMORPHIC[column]) entity = row[POLYMORPHIC[column]] ? entityForType(String(row[POLYMORPHIC[column]])) : null;
    if (!entity) continue;
    const ref = await globalIdFor(tx, node, entity, value);
    if (!ref) continue;
    refs[column] = ref.gid;
    if (ref.origin !== node.nodeId && ref.introducedBy) dependsOn.push(ref.introducedBy);
  }
  return { refs, dependsOn };
}

/** Plain JSON copy of a database row (Dates to ISO strings, bigint to string). */
const plain = (row) => JSON.parse(canonicalJson(row));

/** A posted journal and its lines. Called by postJournal. */
export async function captureJournal(tx, journalId) {
  const node = await activeNode(tx);
  if (!node) return null;
  const entry = await tx.get('SELECT * FROM journal_entries WHERE id = ?', [journalId]);
  if (!entry) return null;
  const lines = await tx.all(`SELECT jl.*, a.code AS account_code FROM journal_lines jl JOIN accounts a ON a.id = jl.account_id
    WHERE jl.journal_id = ? ORDER BY jl.id`, [journalId]);
  const self = await globalIdFor(tx, node, 'journal_entry', journalId);
  const head = await referencesFor(tx, node, entry);
  const lineRefs = [];
  for (const line of lines) lineRefs.push(await referencesFor(tx, node, line));
  return recordSyncEvent(tx, {
    eventType: 'journal.posted', entityGid: self.gid, idempotencyKey: `journal:${self.gid}`,
    dependsOn: [...head.dependsOn, ...lineRefs.flatMap((r) => r.dependsOn)],
    payload: { entry: plain(entry), refs: head.refs, lines: lines.map((line, i) => ({ ...plain(line), refs: lineRefs[i].refs })) },
  });
}

/**
 * postJournal replaces an existing journal for the same source. The receiver
 * must remove exactly the journals named here before applying the new one.
 */
export async function captureJournalSourceCleared(tx, sourceType, sourceId, journalIds) {
  if (!journalIds.length) return null;
  const node = await activeNode(tx);
  if (!node) return null;
  const gids = [];
  for (const id of journalIds) gids.push((await globalIdFor(tx, node, 'journal_entry', id)).gid);
  const source = await globalIdFor(tx, node, entityForType(String(sourceType)), sourceId);
  return recordSyncEvent(tx, {
    eventType: 'journal.source_cleared', entityGid: source?.gid || null, idempotencyKey: `journal_clear:${gids.sort().join(',')}`,
    payload: { source_type: sourceType, source_gid: source?.gid || null, journals: gids },
  });
}

/** One immutable stock movement, with its exact quantity and carrying-value delta. Called by the inventory service. */
export async function captureMovement(tx, movement) {
  const node = await activeNode(tx);
  if (!node || !movement) return null;
  const self = await globalIdFor(tx, node, 'inventory_movement', movement.id);
  const { refs, dependsOn } = await referencesFor(tx, node, movement);
  return recordSyncEvent(tx, {
    eventType: 'inventory.movement', entityGid: self.gid, idempotencyKey: `movement:${self.gid}`, dependsOn,
    payload: { movement: plain(movement), refs },
  });
}

/**
 * Snapshot of a document owned by this server, at the moment of `eventType`.
 * `stage` distinguishes later events for the same document (e.g. a void).
 */
export async function captureDocument(tx, eventType, entityType, localId, { stage = null, deviceId = null } = {}) {
  const node = await activeNode(tx);
  if (!node) return null;
  const spec = DOCUMENTS[entityType];
  if (!spec) throw new Error(`No document snapshot is defined for ${entityType}.`);
  const root = await tx.get(`SELECT * FROM ${spec.table} WHERE id = ?`, [localId]);
  if (!root) throw new Error(`${entityType} ${localId} was not found while recording its synchronisation event.`);
  const self = await globalIdFor(tx, node, entityType, localId);
  const head = await referencesFor(tx, node, root);
  const dependsOn = [...head.dependsOn];
  const children = {};
  for (const [table, parentColumn, childEntity] of spec.children) {
    const rows = await tx.all(`SELECT * FROM ${table} WHERE ${parentColumn} = ? ORDER BY id`, [localId]);
    children[table] = [];
    for (const row of rows) {
      const childSelf = await globalIdFor(tx, node, childEntity, row.id);
      const { refs, dependsOn: childDeps } = await referencesFor(tx, node, row);
      dependsOn.push(...childDeps);
      children[table].push({ ...plain(row), gid: childSelf.gid, refs });
    }
  }
  return recordSyncEvent(tx, {
    eventType, entityGid: self.gid, deviceId, dependsOn,
    idempotencyKey: `${eventType}:${self.gid}${stage ? `:${stage}` : ''}`,
    payload: { document: entityType, row: plain(root), refs: head.refs, children },
  });
}

/* ------------------------------------------------------------ send queue */

const BACKOFF_BASE_MS = 5_000;
const BACKOFF_MAX_MS = 15 * 60_000;
export const MAX_SEND_ATTEMPTS = 50;

/** Exponential backoff with a cap: 5 s, 10 s, 20 s ... 15 min. */
export function backoffMs(attempts) {
  return Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * 2 ** Math.max(0, attempts - 1));
}

/**
 * The next batch to send, in origin sequence order. Events apply strictly in
 * order at the receiver, so the batch stops at the first event still waiting
 * out its retry backoff, and it never splits an origin transaction.
 */
export async function pendingOutbox(db, { limit = 100, now = nowIso() } = {}) {
  const max = Math.max(1, Math.min(500, Number(limit) || 100));
  const rows = await db.all(`SELECT * FROM sync_outbox WHERE status = 'PENDING' ORDER BY origin_seq LIMIT ?`, [max]);
  const due = [];
  for (const row of rows) {
    if (row.next_attempt_at && row.next_attempt_at > now) break;
    due.push(row);
  }
  if (due.length === rows.length && due.length) {
    const lastTx = due[due.length - 1].transaction_id;
    const rest = await db.all(`SELECT * FROM sync_outbox WHERE status = 'PENDING' AND transaction_id = ? AND origin_seq > ? ORDER BY origin_seq`,
      [lastTx, due[due.length - 1].origin_seq]);
    due.push(...rest);
  } else if (due.length) {
    // Cut at a transaction boundary.
    const lastTx = due[due.length - 1].transaction_id;
    const next = rows[due.length];
    if (next && next.transaction_id === lastTx) while (due.length && due[due.length - 1].transaction_id === lastTx) due.pop();
  }
  return due.map(rowToEnvelope);
}

/** Record the receiver's durable acknowledgements. Only for results the receiver reported as applied or duplicate. */
export async function markAcked(db, eventIds) {
  const at = nowIso();
  for (const id of eventIds) await db.run(`UPDATE sync_outbox SET status = 'ACKED', acked_at = ?, last_error = NULL WHERE event_id = ? AND status = 'PENDING'`, [at, id]);
}

/** A failed send of these events: schedule a retry with backoff, or quarantine after too many attempts. */
export async function markSendFailed(db, eventIds, error, { now = Date.now() } = {}) {
  const outcome = [];
  for (const eventId of eventIds) {
    const row = await db.get('SELECT attempts FROM sync_outbox WHERE event_id = ? AND status = \'PENDING\'', [eventId]);
    if (!row) continue;
    const attempts = Number(row.attempts) + 1;
    const status = attempts >= MAX_SEND_ATTEMPTS ? 'QUARANTINED' : 'PENDING';
    await db.run('UPDATE sync_outbox SET attempts = ?, status = ?, last_error = ?, next_attempt_at = ? WHERE event_id = ?',
      [attempts, status, String(error?.message || error).slice(0, 500), new Date(now + backoffMs(attempts)).toISOString(), eventId]);
    outcome.push({ eventId, attempts, status });
  }
  return outcome;
}

export async function outboxStats(db) {
  const rows = await db.all('SELECT status, COUNT(*) AS n, MIN(occurred_at) AS oldest FROM sync_outbox GROUP BY status');
  const by = Object.fromEntries(rows.map((r) => [r.status, { count: Number(r.n), oldest: r.oldest }]));
  const last = await db.get(`SELECT MAX(acked_at) AS at FROM sync_outbox WHERE status = 'ACKED'`);
  return {
    pending: by.PENDING?.count || 0, oldestPending: by.PENDING?.oldest || null,
    acked: by.ACKED?.count || 0, quarantined: by.QUARANTINED?.count || 0, lastAckedAt: last?.at || null,
  };
}
