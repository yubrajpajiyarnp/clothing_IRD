/**
 * Synchronisation store: schema, this server's identity, global ids and the
 * per-origin sequence. PostgreSQL gets the tables from migration 010; SQLite
 * creates them here.
 *
 * Sync is off unless SYNC_NODE_ROLE is `local` or `cloud`. A standalone server
 * (today's single-server deployment) never touches these tables, so nothing
 * changes for it, and it needs no migration to keep billing.
 *
 * With sync on, recording is part of the business transaction and fails
 * closed: if the event cannot be stored, the sale or payment rolls back,
 * because a committed fact the other server never hears about is data loss.
 */
import { uuidv7 } from './ids.js';
import { NODE_ROLES } from './policy.js';

const SQLITE_DDL = [
  `CREATE TABLE IF NOT EXISTS sync_node_identity (id INTEGER PRIMARY KEY CHECK (id = 1), node_id TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('local','cloud')), display_name TEXT NOT NULL DEFAULT '',
    authority_epoch INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sync_origin_sequences (origin_node TEXT PRIMARY KEY, last_seq INTEGER NOT NULL DEFAULT 0 CHECK (last_seq >= 0))`,
  `CREATE TABLE IF NOT EXISTS sync_outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id TEXT NOT NULL UNIQUE, transaction_id TEXT NOT NULL,
    origin_node TEXT NOT NULL, origin_seq INTEGER NOT NULL CHECK (origin_seq > 0), event_type TEXT NOT NULL, entity_type TEXT NOT NULL,
    entity_gid TEXT, schema_version INTEGER NOT NULL, envelope_version INTEGER NOT NULL, depends_on TEXT NOT NULL DEFAULT '[]',
    device_id TEXT, occurred_at TEXT NOT NULL, payload TEXT NOT NULL, payload_hash TEXT NOT NULL, idempotency_key TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACKED','QUARANTINED')), attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TEXT, last_error TEXT, acked_at TEXT, UNIQUE (origin_node, origin_seq))`,
  'CREATE INDEX IF NOT EXISTS idx_sync_outbox_pending ON sync_outbox (status, origin_seq)',
  'CREATE INDEX IF NOT EXISTS idx_sync_outbox_transaction ON sync_outbox (transaction_id)',
  `CREATE TABLE IF NOT EXISTS sync_inbox (event_id TEXT PRIMARY KEY, origin_node TEXT NOT NULL, origin_seq INTEGER NOT NULL CHECK (origin_seq > 0),
    transaction_id TEXT NOT NULL, event_type TEXT NOT NULL, entity_type TEXT NOT NULL, entity_gid TEXT, schema_version INTEGER NOT NULL,
    envelope_version INTEGER NOT NULL, payload_hash TEXT NOT NULL, envelope TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('APPLIED','DEFERRED','FAILED','QUARANTINED')), reason TEXT, attempts INTEGER NOT NULL DEFAULT 0,
    received_at TEXT NOT NULL, applied_at TEXT, UNIQUE (origin_node, origin_seq))`,
  'CREATE INDEX IF NOT EXISTS idx_sync_inbox_waiting ON sync_inbox (origin_node, status, origin_seq)',
  `CREATE TABLE IF NOT EXISTS sync_checkpoints (origin_node TEXT PRIMARY KEY, applied_through_seq INTEGER NOT NULL DEFAULT 0,
    last_event_id TEXT, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sync_entity_map (entity_type TEXT NOT NULL, local_id INTEGER NOT NULL, global_id TEXT NOT NULL UNIQUE,
    origin_node TEXT NOT NULL, introduced_by_event TEXT, created_at TEXT NOT NULL, PRIMARY KEY (entity_type, local_id))`,
  `CREATE TABLE IF NOT EXISTS sync_incidents (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'warning' CHECK (severity IN ('info','warning','critical')), origin_node TEXT, event_id TEXT,
    entity_type TEXT, entity_gid TEXT, detail TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','RESOLVED')),
    created_at TEXT NOT NULL, resolved_at TEXT, resolved_by INTEGER, resolution_note TEXT)`,
  'CREATE INDEX IF NOT EXISTS idx_sync_incidents_open ON sync_incidents (status, created_at)',
];

const schemaReady = new WeakSet();
const identityCache = new Map();

/** Underlying connection, so transactionScope() wrappers share the caches. */
const connectionKey = (db) => (db?.driver === 'postgres' ? 'postgres' : (db?.db || db));

export async function ensureSyncSchema(db) {
  if (!db || db.driver === 'postgres') return;
  const key = connectionKey(db);
  if (schemaReady.has(key)) return;
  for (const sql of SQLITE_DDL) await db.run(sql);
  schemaReady.add(key);
}

/** The role this process was configured with. */
export function configuredRole() {
  const role = String(process.env.SYNC_NODE_ROLE || 'standalone').trim().toLowerCase();
  if (!NODE_ROLES.includes(role)) throw new Error(`SYNC_NODE_ROLE must be one of ${NODE_ROLES.join(', ')}.`);
  return role;
}

export const syncEnabled = () => configuredRole() !== 'standalone';
export const nowIso = () => new Date().toISOString();

/**
 * This server's identity, or null when sync is off. Created on first use. The
 * stored role must match the configured role: a cloud deployment pointed at a
 * shop database (or the reverse) stops instead of writing under the wrong identity.
 */
export async function getNodeIdentity(db) {
  const role = configuredRole();
  if (role === 'standalone') return null;
  const key = connectionKey(db);
  const cached = identityCache.get(key);
  if (cached) return cached;
  await ensureSyncSchema(db);
  let row = await db.get('SELECT node_id, role, display_name, authority_epoch FROM sync_node_identity WHERE id = 1');
  if (!row) {
    const nodeId = uuidv7();
    const name = String(process.env.SYNC_NODE_NAME || (role === 'local' ? 'Shop server' : 'Cloud server')).slice(0, 80);
    await db.run(`INSERT INTO sync_node_identity (id, node_id, role, display_name, authority_epoch, created_at) VALUES (1, ?, ?, ?, 0, ?)
      ON CONFLICT (id) DO NOTHING`, [nodeId, role, name, nowIso()]);
    row = await db.get('SELECT node_id, role, display_name, authority_epoch FROM sync_node_identity WHERE id = 1');
  }
  if (row.role !== role) {
    throw Object.assign(new Error(`This database belongs to the ${row.role} server, but this process is configured as ${role}. Writes are blocked until the configuration is corrected.`), { status: 503, code: 'sync_role_mismatch' });
  }
  const identity = { nodeId: row.node_id, role: row.role, name: row.display_name, authorityEpoch: Number(row.authority_epoch) };
  identityCache.set(key, identity);
  return identity;
}

/** Tests and role changes. */
export function resetSyncCaches() {
  identityCache.clear();
}

/** Next gap-free sequence number for an origin. Must run inside the business transaction. */
export async function nextOriginSeq(tx, originNode) {
  await tx.run('INSERT INTO sync_origin_sequences (origin_node, last_seq) VALUES (?, 0) ON CONFLICT (origin_node) DO NOTHING', [originNode]);
  // The UPDATE takes the row lock on PostgreSQL, serialising this origin's events.
  await tx.run('UPDATE sync_origin_sequences SET last_seq = last_seq + 1 WHERE origin_node = ?', [originNode]);
  const row = await tx.get('SELECT last_seq FROM sync_origin_sequences WHERE origin_node = ?', [originNode]);
  return Number(row.last_seq);
}

/**
 * The global id of a local record, assigning one (owned by this server) the
 * first time the record takes part in synchronisation.
 */
export async function globalIdFor(tx, node, entityType, localId) {
  if (localId == null || localId === '') return null;
  const id = Number(localId);
  if (!Number.isSafeInteger(id)) return null;
  const existing = await tx.get('SELECT global_id, origin_node, introduced_by_event FROM sync_entity_map WHERE entity_type = ? AND local_id = ?', [entityType, id]);
  if (existing) return { gid: existing.global_id, origin: existing.origin_node, introducedBy: existing.introduced_by_event || null };
  const gid = uuidv7();
  await tx.run('INSERT INTO sync_entity_map (entity_type, local_id, global_id, origin_node, introduced_by_event, created_at) VALUES (?, ?, ?, ?, NULL, ?)',
    [entityType, id, gid, node.nodeId, nowIso()]);
  return { gid, origin: node.nodeId, introducedBy: null };
}

/** Receiving side: the local id of a record known by its global id. */
export async function localIdFor(db, entityType, globalId) {
  const row = await db.get('SELECT local_id FROM sync_entity_map WHERE entity_type = ? AND global_id = ?', [entityType, globalId]);
  return row ? Number(row.local_id) : null;
}

/** Receiving side: remember which local row an incoming global id became. */
export async function bindGlobalId(tx, { entityType, localId, globalId, originNode, eventId }) {
  await tx.run(`INSERT INTO sync_entity_map (entity_type, local_id, global_id, origin_node, introduced_by_event, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [entityType, Number(localId), globalId, originNode, eventId || null, nowIso()]);
}

export async function recordIncident(db, { kind, severity = 'warning', originNode = null, eventId = null, entityType = null, entityGid = null, detail }) {
  await ensureSyncSchema(db);
  await db.run(`INSERT INTO sync_incidents (kind, severity, origin_node, event_id, entity_type, entity_gid, detail, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?)`, [kind, severity, originNode, eventId, entityType, entityGid, String(detail).slice(0, 2000), nowIso()]);
}
