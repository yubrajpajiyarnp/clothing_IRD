-- Transaction notifications (soundbox). Rows are written by domain services
-- inside their own transaction (outbox), so a notification exists only for a
-- committed event. event_key makes every event idempotent.
CREATE TABLE IF NOT EXISTS transaction_notifications (
  id serial PRIMARY KEY,
  event_key text NOT NULL UNIQUE,
  kind text NOT NULL,
  phrase text NOT NULL,
  direction text NOT NULL DEFAULT 'neutral' CHECK (direction IN ('in', 'out', 'neutral')),
  amount_cents bigint NOT NULL DEFAULT 0 CHECK (amount_cents >= 0),
  total_cents bigint NOT NULL DEFAULT 0 CHECK (total_cents >= 0),
  credit_cents bigint NOT NULL DEFAULT 0 CHECK (credit_cents >= 0),
  store_credit_cents bigint NOT NULL DEFAULT 0 CHECK (store_credit_cents >= 0),
  payment_method text,
  channel text,
  reference text,
  status text NOT NULL DEFAULT 'COMPLETED',
  source_type text,
  source_id integer,
  link text,
  actor_id integer,
  actor_name text,
  occurred_at text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tx_notifications_kind ON transaction_notifications(kind, id);
CREATE INDEX IF NOT EXISTS idx_tx_notifications_reference ON transaction_notifications(reference);

-- Per-user read state: individual reads plus a "read everything up to" mark.
CREATE TABLE IF NOT EXISTS notification_reads (
  notification_id integer NOT NULL REFERENCES transaction_notifications(id) ON DELETE CASCADE,
  user_id integer NOT NULL,
  read_at text NOT NULL,
  PRIMARY KEY (notification_id, user_id)
);

CREATE TABLE IF NOT EXISTS notification_read_marks (
  user_id integer PRIMARY KEY,
  read_through_id integer NOT NULL DEFAULT 0,
  updated_at text NOT NULL
);
