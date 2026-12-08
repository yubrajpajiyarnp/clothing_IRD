/**
 * Transactional inbox: the receiving half of synchronisation.
 *
 * The unit of application is an origin *transaction*: every event one business
 * transaction produced (a sale's stock movements, its journal and the sale
 * itself) shares a transaction_id and consecutive sequence numbers, and is
 * applied here in one local transaction, all or nothing.
 *
 * - Integrity: an event whose hash does not match is rejected and logged.
 * - Exactly one effect: the event id is the inbox primary key and the
 *   per-origin checkpoint only moves forward, so a repeat changes nothing.
 * - Order: each origin's transactions apply strictly in sequence. A group that
 *   arrives early (a refund before its sale) waits as DEFERRED until the gap
 *   fills. It is never skipped, because skipping would lose money or stock.
 * - Durability: business effects, inbox rows and the checkpoint commit together.
 *   Only `applied` and `duplicate` results may be acknowledged to the sender,
 *   and only after this module returns.
 */
import { EVENT_TYPES, compatibility, validateEnvelope } from './envelope.js';
import { bindGlobalId, ensureSyncSchema, getNodeIdentity, localIdFor, nowIso, recordIncident } from './store.js';

export const MAX_APPLY_ATTEMPTS = 5;
/** Results the sender may treat as a durable acknowledgement. */
export const ACK_STATUSES = ['applied', 'duplicate'];

const handlers = new Map();

/** Register how this server applies an event type: async (tx, envelope, context) => void. */
export function registerInboundHandler(eventType, handler) {
  if (!EVENT_TYPES[eventType]) throw new Error(`Unknown event type ${eventType}.`);
  handlers.set(eventType, handler);
  return () => handlers.delete(eventType);
}

async function checkpointOf(db, origin) {
  const row = await db.get('SELECT applied_through_seq FROM sync_checkpoints WHERE origin_node = ?', [origin]);
  return Number(row?.applied_through_seq || 0);
}

async function storeInbox(db, envelope, { status, reason = null, attempts = 0, appliedAt = null }) {
  await db.run(`INSERT INTO sync_inbox (event_id, origin_node, origin_seq, transaction_id, event_type, entity_type, entity_gid, schema_version,
      envelope_version, payload_hash, envelope, status, reason, attempts, received_at, applied_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (event_id) DO UPDATE SET status = excluded.status, reason = excluded.reason, attempts = excluded.attempts, applied_at = excluded.applied_at`,
  [envelope.event_id, envelope.origin_node, envelope.origin_seq, envelope.transaction_id, envelope.event_type, envelope.entity_type,
    envelope.entity_gid || null, envelope.schema_version, envelope.envelope_version, envelope.payload_hash, JSON.stringify(envelope),
    status, reason, attempts, nowIso(), appliedAt]);
}

/** A dependency outside the group that has not been applied here yet, or null. */
async function missingDependency(db, group) {
  const inGroup = new Set(group.map((e) => e.event_id));
  for (const id of new Set(group.flatMap((e) => e.depends_on))) {
    if (inGroup.has(id)) continue;
    if (await db.get(`SELECT 1 AS ok FROM sync_inbox WHERE event_id = ? AND status = 'APPLIED'`, [id])) continue;
    if (await db.get('SELECT 1 AS ok FROM sync_outbox WHERE event_id = ?', [id])) continue;
    return id;
  }
  return null;
}

const result = (group, status, reason = null) => ({ transaction_id: group[0]?.transaction_id || null, event_ids: group.map((e) => e?.event_id), status, ...(reason ? { reason } : {}) });

/**
 * Apply one origin transaction (its events, all sharing origin_node and
 * transaction_id with consecutive sequence numbers). Returns
 * { status: applied | duplicate | deferred | failed | quarantined | rejected, reason?, event_ids }.
 */
export async function applyInboundTransaction(db, events) {
  await ensureSyncSchema(db);
  const node = await getNodeIdentity(db);
  const group = [...(events || [])].sort((a, b) => (a?.origin_seq || 0) - (b?.origin_seq || 0));
  if (!node) return result(group, 'rejected', 'Synchronisation is not enabled on this server.');
  if (!group.length) return result(group, 'rejected', 'Empty transaction.');

  for (const envelope of group) {
    const errors = validateEnvelope(envelope);
    if (errors.length) {
      await recordIncident(db, { kind: 'integrity', severity: 'critical', originNode: envelope?.origin_node || null, eventId: envelope?.event_id || null, detail: errors.join(' ') });
      return result(group, 'rejected', errors.join(' '));
    }
  }
  const [first] = group;
  const last = group[group.length - 1];
  const shape = group.every((e, i) => e.origin_node === first.origin_node && e.transaction_id === first.transaction_id && e.origin_seq === first.origin_seq + i);
  if (!shape) return result(group, 'rejected', 'A transaction must be one origin\'s consecutive events with one transaction id.');
  if (first.origin_node === node.nodeId) return result(group, 'duplicate', 'This server created these events.');

  const known = [];
  for (const envelope of group) {
    const row = await db.get('SELECT status, payload_hash, attempts FROM sync_inbox WHERE event_id = ?', [envelope.event_id]);
    if (row && row.payload_hash !== envelope.payload_hash) {
      await recordIncident(db, { kind: 'equivocation', severity: 'critical', originNode: envelope.origin_node, eventId: envelope.event_id, detail: 'The same event id arrived with different content.' });
      return result(group, 'rejected', 'Event id reused with different content.');
    }
    const slot = await db.get('SELECT event_id FROM sync_inbox WHERE origin_node = ? AND origin_seq = ?', [envelope.origin_node, envelope.origin_seq]);
    if (slot && slot.event_id !== envelope.event_id) {
      await recordIncident(db, { kind: 'equivocation', severity: 'critical', originNode: envelope.origin_node, eventId: envelope.event_id, detail: `Sequence ${envelope.origin_seq} from this origin already belongs to event ${slot.event_id}.` });
      return result(group, 'rejected', 'Sequence number already used by a different event.');
    }
    known.push(row || null);
  }
  if (known.every((row) => row?.status === 'APPLIED')) return result(group, 'duplicate');
  if (known.some((row) => row?.status === 'QUARANTINED')) return result(group, 'quarantined', 'Held for review in the Conflict Resolution Center.');
  const attemptsSoFar = Math.max(0, ...known.map((row) => Number(row?.attempts || 0)));

  const checkpoint = await checkpointOf(db, first.origin_node);
  if (last.origin_seq <= checkpoint) return result(group, 'duplicate', 'Already applied (checkpoint).');
  if (first.origin_seq <= checkpoint) {
    await recordIncident(db, { kind: 'partial_transaction', severity: 'critical', originNode: first.origin_node, eventId: first.event_id, detail: `Transaction ${first.transaction_id} straddles the applied checkpoint ${checkpoint}.` });
    return result(group, 'rejected', 'Transaction overlaps events that were already applied.');
  }

  const defer = async (reason) => {
    for (const envelope of group) await storeInbox(db, envelope, { status: 'DEFERRED', reason, attempts: attemptsSoFar });
    return result(group, 'deferred', reason);
  };
  for (const envelope of group) {
    const compatible = compatibility(envelope);
    if (!compatible.ok) return defer(compatible.reason);
  }
  if (first.origin_seq > checkpoint + 1) return defer(`Waiting for event ${checkpoint + 1} from this origin.`);
  const missing = await missingDependency(db, group);
  if (missing) return defer(`Waiting for event ${missing}.`);
  const unhandled = group.find((e) => !handlers.has(e.event_type));
  if (unhandled) return defer(`This server cannot apply ${unhandled.event_type} yet.`);

  try {
    await db.transaction(async (tx) => {
      for (const envelope of group) {
        await handlers.get(envelope.event_type)(tx, envelope, {
          node,
          localIdFor: (entityType, gid) => localIdFor(tx, entityType, gid),
          bindGlobalId: (entityType, localId, gid) => bindGlobalId(tx, { entityType, localId, globalId: gid, originNode: envelope.origin_node, eventId: envelope.event_id }),
        });
      }
      const at = nowIso();
      for (const envelope of group) await storeInbox(tx, envelope, { status: 'APPLIED', attempts: attemptsSoFar + 1, appliedAt: at });
      // Compare-and-set: if another applier moved this origin's checkpoint, roll back.
      const moved = await tx.run(`UPDATE sync_checkpoints SET applied_through_seq = ?, last_event_id = ?, updated_at = ? WHERE origin_node = ? AND applied_through_seq = ?`,
        [last.origin_seq, last.event_id, at, last.origin_node, checkpoint]);
      if (!Number(moved?.changes ?? 0)) {
        if (checkpoint !== 0) throw new Error('Checkpoint moved during apply.');
        await tx.run('INSERT INTO sync_checkpoints (origin_node, applied_through_seq, last_event_id, updated_at) VALUES (?, ?, ?, ?)',
          [last.origin_node, last.origin_seq, last.event_id, at]);
      }
    });
  } catch (error) {
    const attempts = attemptsSoFar + 1;
    const reason = String(error?.message || error).slice(0, 500);
    const status = attempts >= MAX_APPLY_ATTEMPTS ? 'QUARANTINED' : 'FAILED';
    for (const envelope of group) await storeInbox(db, envelope, { status, reason, attempts });
    if (status === 'QUARANTINED') {
      await recordIncident(db, { kind: 'apply_failed', severity: 'critical', originNode: first.origin_node, eventId: first.event_id, entityType: first.entity_type, entityGid: first.entity_gid, detail: `Transaction ${first.transaction_id} (${group.map((e) => e.event_type).join(', ')}) could not be applied after ${attempts} attempts: ${reason}` });
    }
    return result(group, status.toLowerCase(), reason);
  }
  return result(group, 'applied');
}

/** Split envelopes into origin transactions, in origin then sequence order. */
export function groupTransactions(envelopes) {
  const groups = new Map();
  for (const envelope of envelopes) {
    const key = `${envelope?.origin_node}|${envelope?.transaction_id}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(envelope);
  }
  const firstSeq = (g) => Math.min(...g.map((e) => Number(e?.origin_seq) || 0));
  return [...groups.values()].sort((a, b) => String(a[0]?.origin_node).localeCompare(String(b[0]?.origin_node)) || firstSeq(a) - firstSeq(b));
}

/** Retry transactions waiting for a gap, a dependency, an upgrade or a transient failure. */
export async function drainWaiting(db, { maxRounds = 20 } = {}) {
  let applied = 0;
  for (let round = 0; round < maxRounds; round += 1) {
    const rows = await db.all(`SELECT envelope FROM sync_inbox WHERE status IN ('DEFERRED', 'FAILED') ORDER BY origin_node, origin_seq LIMIT 1000`);
    let progress = 0;
    for (const group of groupTransactions(rows.map((row) => JSON.parse(row.envelope)))) {
      if ((await applyInboundTransaction(db, group)).status === 'applied') progress += 1;
    }
    applied += progress;
    if (!progress) break;
  }
  return applied;
}

/**
 * Apply a received batch. Senders send whole transactions (pendingOutbox never
 * splits one). Returns one result per transaction; acknowledge only the event
 * ids of results whose status is in ACK_STATUSES.
 */
export async function applyInboundBatch(db, envelopes) {
  const results = [];
  for (const group of groupTransactions(envelopes || [])) results.push(await applyInboundTransaction(db, group));
  if (results.some((r) => r.status === 'applied')) await drainWaiting(db);
  // A deferred group may have been applied by the drain; report its final state.
  for (const entry of results) {
    if (entry.status !== 'deferred' && entry.status !== 'failed') continue;
    const rows = await db.all(`SELECT status FROM sync_inbox WHERE transaction_id = ?`, [entry.transaction_id]);
    if (rows.length && rows.every((row) => row.status === 'APPLIED')) { entry.status = 'applied'; delete entry.reason; }
  }
  return results;
}

export async function inboxStats(db) {
  await ensureSyncSchema(db);
  const rows = await db.all('SELECT status, COUNT(*) AS n FROM sync_inbox GROUP BY status');
  const by = Object.fromEntries(rows.map((r) => [r.status, Number(r.n)]));
  const checkpoints = await db.all('SELECT origin_node, applied_through_seq, updated_at FROM sync_checkpoints ORDER BY origin_node');
  const incidents = await db.get(`SELECT COUNT(*) AS n FROM sync_incidents WHERE status = 'OPEN'`);
  return {
    applied: by.APPLIED || 0, waiting: (by.DEFERRED || 0) + (by.FAILED || 0), quarantined: by.QUARANTINED || 0,
    openIncidents: Number(incidents?.n || 0),
    checkpoints: checkpoints.map((c) => ({ origin: c.origin_node, appliedThrough: Number(c.applied_through_seq), at: c.updated_at })),
  };
}
