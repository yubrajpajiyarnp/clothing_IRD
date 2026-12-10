-- 019: Clubbing store pickup (Click & Collect; policy approved 2026-12-09).
-- The customer picks a collection branch; supplying branches transfer items to it
-- through the existing Transfers module; the pickup branch records the one sale at
-- collection. No stock, money or journal table changes. Additive and idempotent.

CREATE TABLE IF NOT EXISTS clubbing_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  pickup_enabled INTEGER NOT NULL DEFAULT 1,
  pickup_verification TEXT NOT NULL DEFAULT 'code' CHECK (pickup_verification IN ('code', 'none')),
  updated_by INTEGER,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Collection points of a group (pickup_mode LISTED: only these; ANY: members plus these).
CREATE TABLE IF NOT EXISTS clubbing_group_pickup (
  group_id INTEGER NOT NULL REFERENCES clubbing_groups (id),
  location_id INTEGER NOT NULL,
  PRIMARY KEY (group_id, location_id)
);

-- Transfers created to bring an online order's items to its pickup branch.
CREATE TABLE IF NOT EXISTS online_order_transfers (
  order_id INTEGER NOT NULL,
  transfer_id INTEGER NOT NULL,
  source_location_id INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (order_id, transfer_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_online_order_transfers_transfer ON online_order_transfers (transfer_id);

ALTER TABLE clubbing_groups ADD COLUMN IF NOT EXISTS pickup_mode TEXT NOT NULL DEFAULT 'ANY';
ALTER TABLE clubbing_groups ADD COLUMN IF NOT EXISTS prep_hours INTEGER;
-- NULL = default: a branch that sells online also accepts pickups.
ALTER TABLE branch_online_settings ADD COLUMN IF NOT EXISTS pickup_enabled INTEGER;
ALTER TABLE branch_online_settings ADD COLUMN IF NOT EXISTS pickup_hours TEXT;
ALTER TABLE branch_online_settings ADD COLUMN IF NOT EXISTS pickup_instructions TEXT;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS pickup_location_id INTEGER;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS pickup_code TEXT;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS collected_by INTEGER;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS collected_at TIMESTAMPTZ;
