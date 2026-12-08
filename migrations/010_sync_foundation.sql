-- Hybrid offline-first foundation (Phase 1): server identity, per-origin
-- sequences, the transactional outbox and inbox, synchronisation checkpoints,
-- the global-id map and the incident log behind the Conflict Resolution Center.
-- Nothing here changes an existing table. A standalone server (SYNC_NODE_ROLE
-- unset) never writes to these tables.

CREATE TABLE IF NOT EXISTS sync_node_identity (
  id integer PRIMARY KEY CHECK (id = 1),
  node_id text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('local', 'cloud')),
  display_name text NOT NULL DEFAULT '',
  authority_epoch bigint NOT NULL DEFAULT 0,
  created_at text NOT NULL
);

-- One gap-free counter per origin server. Incremented inside the business
-- transaction, so a rolled-back sale gives its number back.
CREATE TABLE IF NOT EXISTS sync_origin_sequences (
  origin_node text PRIMARY KEY,
  last_seq bigint NOT NULL DEFAULT 0 CHECK (last_seq >= 0)
);

CREATE TABLE IF NOT EXISTS sync_outbox (
  id bigserial PRIMARY KEY,
  event_id text NOT NULL UNIQUE,
  transaction_id text NOT NULL,
  origin_node text NOT NULL,
  origin_seq bigint NOT NULL CHECK (origin_seq > 0),
  event_type text NOT NULL,
  entity_type text NOT NULL,
  entity_gid text,
  schema_version integer NOT NULL,
  envelope_version integer NOT NULL,
  depends_on text NOT NULL DEFAULT '[]',
  device_id text,
  occurred_at text NOT NULL,
  payload text NOT NULL,
  payload_hash text NOT NULL,
  idempotency_key text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACKED', 'QUARANTINED')),
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at text,
  last_error text,
  acked_at text,
  UNIQUE (origin_node, origin_seq)
);
CREATE INDEX IF NOT EXISTS idx_sync_outbox_pending ON sync_outbox (status, origin_seq);
CREATE INDEX IF NOT EXISTS idx_sync_outbox_transaction ON sync_outbox (transaction_id);

CREATE TABLE IF NOT EXISTS sync_inbox (
  event_id text PRIMARY KEY,
  origin_node text NOT NULL,
  origin_seq bigint NOT NULL CHECK (origin_seq > 0),
  transaction_id text NOT NULL,
  event_type text NOT NULL,
  entity_type text NOT NULL,
  entity_gid text,
  schema_version integer NOT NULL,
  envelope_version integer NOT NULL,
  payload_hash text NOT NULL,
  envelope text NOT NULL,
  status text NOT NULL CHECK (status IN ('APPLIED', 'DEFERRED', 'FAILED', 'QUARANTINED')),
  reason text,
  attempts integer NOT NULL DEFAULT 0,
  received_at text NOT NULL,
  applied_at text,
  UNIQUE (origin_node, origin_seq)
);
CREATE INDEX IF NOT EXISTS idx_sync_inbox_waiting ON sync_inbox (origin_node, status, origin_seq);

CREATE TABLE IF NOT EXISTS sync_checkpoints (
  origin_node text PRIMARY KEY,
  applied_through_seq bigint NOT NULL DEFAULT 0,
  last_event_id text,
  updated_at text NOT NULL
);

-- Global identity of every synchronised record. Integer ids differ between
-- servers; events refer to records by global id only.
CREATE TABLE IF NOT EXISTS sync_entity_map (
  entity_type text NOT NULL,
  local_id bigint NOT NULL,
  global_id text NOT NULL UNIQUE,
  origin_node text NOT NULL,
  introduced_by_event text,
  created_at text NOT NULL,
  PRIMARY KEY (entity_type, local_id)
);

CREATE TABLE IF NOT EXISTS sync_incidents (
  id serial PRIMARY KEY,
  kind text NOT NULL,
  severity text NOT NULL DEFAULT 'warning' CHECK (severity IN ('info', 'warning', 'critical')),
  origin_node text,
  event_id text,
  entity_type text,
  entity_gid text,
  detail text NOT NULL,
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'RESOLVED')),
  created_at text NOT NULL,
  resolved_at text,
  resolved_by integer,
  resolution_note text
);
CREATE INDEX IF NOT EXISTS idx_sync_incidents_open ON sync_incidents (status, created_at);
