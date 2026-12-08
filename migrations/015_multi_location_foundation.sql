-- Multi-location foundation (Phase 1). Additive and idempotent.
--
-- Hierarchy: organization (tenant) -> legal entity / brand / franchise operator / region
--            -> business location -> stock locations (inventory_locations) and registers (cash_drawers).
-- "business_locations" are stores, warehouses and centres. The existing
-- "inventory_locations" stay what they were: stock places inside one business location.
--
-- Nothing is deleted or rewritten. Existing stock locations and registers are
-- linked to one default location; journals, sales and movements are untouched.

CREATE TABLE IF NOT EXISTS organizations (
  id SERIAL PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','archived')),
  is_default integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS legal_entities (
  id SERIAL PRIMARY KEY,
  organization_id integer NOT NULL REFERENCES organizations(id),
  code text NOT NULL,
  legal_name text NOT NULL,
  trade_name text,
  pan_vat_number text,
  vat_registered integer NOT NULL DEFAULT 0,
  ownership text NOT NULL DEFAULT 'company' CHECK (ownership IN ('company','franchise')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','archived')),
  is_default integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS brands (
  id SERIAL PRIMARY KEY,
  organization_id integer NOT NULL REFERENCES organizations(id),
  code text NOT NULL,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','archived')),
  is_default integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS regions (
  id SERIAL PRIMARY KEY,
  organization_id integer NOT NULL REFERENCES organizations(id),
  parent_id integer REFERENCES regions(id),
  code text NOT NULL,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS franchise_operators (
  id SERIAL PRIMARY KEY,
  organization_id integer NOT NULL REFERENCES organizations(id),
  legal_entity_id integer REFERENCES legal_entities(id),
  code text NOT NULL,
  name text NOT NULL,
  owner_name text,
  phone text,
  email text,
  territory text,
  agreement_reference text,
  agreement_start date,
  agreement_end date,
  renewal_date date,
  support_contact text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('prospect','active','suspended','terminated','archived')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS business_locations (
  id SERIAL PRIMARY KEY,
  organization_id integer NOT NULL REFERENCES organizations(id),
  legal_entity_id integer NOT NULL REFERENCES legal_entities(id),
  brand_id integer REFERENCES brands(id),
  franchise_operator_id integer REFERENCES franchise_operators(id),
  region_id integer REFERENCES regions(id),
  code text NOT NULL,
  name text NOT NULL,
  location_type text NOT NULL DEFAULT 'retail_store' CHECK (location_type IN ('retail_store','franchise_store','warehouse','distribution_centre','fulfillment_centre','temporary_outlet')),
  ownership text NOT NULL DEFAULT 'company' CHECK (ownership IN ('company','franchise')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','archived')),
  address text, country text, province text, city text,
  phone text, email text,
  manager_user_id integer,
  opening_date date,
  business_hours text,
  pan_vat_number text,
  timezone text NOT NULL DEFAULT 'Asia/Kathmandu',
  currency text NOT NULL DEFAULT 'NPR',
  supplying_warehouse_id integer REFERENCES business_locations(id),
  is_default integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (organization_id, code)
);

-- Who may work where. One row per grant; revoking keeps the row (history).
CREATE TABLE IF NOT EXISTS location_access (
  id SERIAL PRIMARY KEY,
  user_id integer NOT NULL,
  organization_id integer NOT NULL REFERENCES organizations(id),
  scope_type text NOT NULL CHECK (scope_type IN ('organization','legal_entity','franchise_operator','region','location')),
  scope_id integer NOT NULL,
  access_role text NOT NULL,
  register_id integer,
  is_primary integer NOT NULL DEFAULT 0,
  granted_by integer,
  granted_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_by integer,
  revoked_at timestamptz
);

-- The header switcher's remembered choice (validated on every request).
CREATE TABLE IF NOT EXISTS location_preferences (
  user_id integer PRIMARY KEY,
  scope_type text NOT NULL,
  scope_id integer,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS location_audit_log (
  id SERIAL PRIMARY KEY,
  organization_id integer,
  business_location_id integer,
  actor_id integer,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id integer,
  changed_fields text,
  summary text,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE inventory_locations ADD COLUMN IF NOT EXISTS business_location_id integer;
ALTER TABLE cash_drawers ADD COLUMN IF NOT EXISTS business_location_id integer;
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization_id integer;

CREATE INDEX IF NOT EXISTS idx_legal_entities_org ON legal_entities (organization_id);
CREATE INDEX IF NOT EXISTS idx_franchise_operators_org ON franchise_operators (organization_id);
CREATE INDEX IF NOT EXISTS idx_business_locations_org ON business_locations (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_business_locations_entity ON business_locations (legal_entity_id);
CREATE INDEX IF NOT EXISTS idx_business_locations_operator ON business_locations (franchise_operator_id);
CREATE INDEX IF NOT EXISTS idx_business_locations_region ON business_locations (region_id);
CREATE INDEX IF NOT EXISTS idx_location_access_user ON location_access (user_id) WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_location_access_scope ON location_access (scope_type, scope_id);
CREATE INDEX IF NOT EXISTS idx_inventory_locations_business ON inventory_locations (business_location_id);
CREATE INDEX IF NOT EXISTS idx_cash_drawers_business ON cash_drawers (business_location_id);
CREATE INDEX IF NOT EXISTS idx_location_audit_org ON location_audit_log (organization_id, id);

-- Defaults: the business as it exists today becomes one organization, one
-- legal entity, one brand and one location. Codes are fixed so a re-run finds them.
INSERT INTO organizations (code, name, is_default)
SELECT 'DEFAULT', COALESCE((SELECT setting_value FROM system_settings WHERE setting_key = 'shop_name'), '99 Shop by Shahana'), 1
WHERE NOT EXISTS (SELECT 1 FROM organizations WHERE is_default = 1);

INSERT INTO legal_entities (organization_id, code, legal_name, ownership, is_default)
SELECT o.id, 'MAIN-ENTITY', o.name, 'company', 1 FROM organizations o
WHERE o.is_default = 1 AND NOT EXISTS (SELECT 1 FROM legal_entities WHERE organization_id = o.id AND is_default = 1);

INSERT INTO brands (organization_id, code, name, is_default)
SELECT o.id, 'MAIN-BRAND', o.name, 1 FROM organizations o
WHERE o.is_default = 1 AND NOT EXISTS (SELECT 1 FROM brands WHERE organization_id = o.id AND is_default = 1);

INSERT INTO business_locations (organization_id, legal_entity_id, brand_id, code, name, location_type, ownership, is_default)
SELECT o.id, e.id, b.id, 'MAIN', 'Main store', 'retail_store', 'company', 1
FROM organizations o
JOIN legal_entities e ON e.organization_id = o.id AND e.is_default = 1
JOIN brands b ON b.organization_id = o.id AND b.is_default = 1
WHERE o.is_default = 1 AND NOT EXISTS (SELECT 1 FROM business_locations WHERE organization_id = o.id AND is_default = 1);

UPDATE inventory_locations SET business_location_id = (SELECT id FROM business_locations WHERE is_default = 1 ORDER BY id LIMIT 1)
WHERE business_location_id IS NULL;
UPDATE cash_drawers SET business_location_id = (SELECT id FROM business_locations WHERE is_default = 1 ORDER BY id LIMIT 1)
WHERE business_location_id IS NULL;
UPDATE users SET organization_id = (SELECT id FROM organizations WHERE is_default = 1 ORDER BY id LIMIT 1)
WHERE organization_id IS NULL;
