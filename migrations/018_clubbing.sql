-- 018: Clubbing (multi-branch online fulfilment, stage 1; policy approved 2026-12-09).
-- Groups of business locations that may fulfil one online order together, per-branch
-- online eligibility, and the branch facts frozen on each online order and line.
-- No stock, money or journal table changes. Additive and idempotent.

CREATE TABLE IF NOT EXISTS clubbing_groups (
  id SERIAL PRIMARY KEY,
  organization_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
  consolidation_location_id INTEGER,
  shipment_mode TEXT NOT NULL DEFAULT 'COMBINED' CHECK (shipment_mode IN ('COMBINED', 'SEPARATE')),
  max_branches INTEGER,
  delivery_coverage TEXT,
  revision INTEGER NOT NULL DEFAULT 1,
  created_by INTEGER,
  updated_by INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, name)
);

CREATE TABLE IF NOT EXISTS clubbing_group_members (
  group_id INTEGER NOT NULL REFERENCES clubbing_groups (id),
  location_id INTEGER NOT NULL,
  added_by INTEGER,
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (group_id, location_id)
);
CREATE INDEX IF NOT EXISTS idx_clubbing_members_location ON clubbing_group_members (location_id);

-- No row = default: the main store sells online, every other branch does not.
CREATE TABLE IF NOT EXISTS branch_online_settings (
  location_id INTEGER PRIMARY KEY,
  online_enabled INTEGER NOT NULL DEFAULT 0,
  updated_by INTEGER,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS fulfillment_snapshot TEXT;
ALTER TABLE retail_online_order_lines ADD COLUMN IF NOT EXISTS location_id INTEGER;
