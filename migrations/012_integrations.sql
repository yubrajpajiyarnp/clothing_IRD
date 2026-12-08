-- Integration module (lib/integrations/): provider switches and routing,
-- encrypted credentials per environment, configuration history, provider
-- events, and QR payment requests raised at the POS. Credentials are sealed
-- with a key held only in the server environment (INTEGRATION_ENCRYPTION_KEY).
CREATE TABLE IF NOT EXISTS integration_providers (
  provider text PRIMARY KEY,
  enabled integer NOT NULL DEFAULT 0,
  environment text NOT NULL DEFAULT 'sandbox' CHECK (environment IN ('sandbox', 'production')),
  pos_enabled integer NOT NULL DEFAULT 0,
  online_enabled integer NOT NULL DEFAULT 0,
  pos_priority integer NOT NULL DEFAULT 100,
  online_priority integer NOT NULL DEFAULT 100,
  config_version integer NOT NULL DEFAULT 0,
  last_test_at text,
  last_test_ok integer,
  last_test_message text,
  last_success_at text,
  updated_by integer REFERENCES users(id),
  updated_at text
);

CREATE TABLE IF NOT EXISTS integration_credentials (
  id serial PRIMARY KEY,
  provider text NOT NULL,
  environment text NOT NULL CHECK (environment IN ('sandbox', 'production')),
  settings_json text NOT NULL DEFAULT '{}',
  secrets_json text NOT NULL DEFAULT '{}',
  updated_by integer REFERENCES users(id),
  updated_at text NOT NULL,
  UNIQUE (provider, environment)
);

-- Field names only; secret values are never written here.
CREATE TABLE IF NOT EXISTS integration_config_history (
  id serial PRIMARY KEY,
  provider text NOT NULL,
  environment text,
  config_version integer NOT NULL,
  action text NOT NULL,
  changed_fields text NOT NULL DEFAULT '[]',
  summary text,
  actor_id integer REFERENCES users(id),
  created_at text NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_integration_history_provider ON integration_config_history (provider, id);

-- What a payment provider reported. dedupe_key makes a repeated callback a no-op.
CREATE TABLE IF NOT EXISTS payment_provider_events (
  id serial PRIMARY KEY,
  provider text NOT NULL,
  environment text,
  source text NOT NULL,
  request_kind text,
  request_id integer,
  provider_txn_id text,
  dedupe_key text UNIQUE,
  amount numeric(14,2),
  currency text,
  merchant_id text,
  outcome text NOT NULL,
  detail_json text NOT NULL DEFAULT '{}',
  received_at text NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payment_provider_events_request ON payment_provider_events (request_kind, request_id);

-- QR payment requests raised at the counter. Settled inside checkoutSale.
CREATE TABLE IF NOT EXISTS retail_pos_payment_requests (
  id serial PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  provider text NOT NULL DEFAULT 'dynamic_qr',
  config_version integer NOT NULL DEFAULT 0,
  qr_payload text,
  amount_in_qr integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'AWAITING_PAYMENT' CHECK (status IN ('AWAITING_PAYMENT', 'VERIFIED', 'CANCELLED', 'EXPIRED')),
  retail_sale_id integer REFERENCES retail_sales(id),
  verified_reference text,
  verification_method text,
  bank_account_id integer,
  created_by integer REFERENCES users(id),
  decided_by integer REFERENCES users(id),
  decided_at text,
  expires_at text NOT NULL,
  created_at text NOT NULL,
  updated_at text NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_pos_payment_request_sale ON retail_pos_payment_requests (retail_sale_id) WHERE retail_sale_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pos_payment_requests_status ON retail_pos_payment_requests (status, id);

-- Provider and configuration version on online payment requests: an issued
-- request keeps the provider, merchant configuration and version it was made with.
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'dynamic_qr';
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS config_version integer NOT NULL DEFAULT 0;
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS environment text;
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS provider_request_ref text;
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS provider_txn_id text;
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS verification_method text;
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS received_amount numeric(14,2);
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS bank_account_id integer;
ALTER TABLE retail_online_payment_requests ADD COLUMN IF NOT EXISTS last_checked_at text;

-- Built-in Dynamic QR is the default provider and is always present.
INSERT INTO integration_providers (provider, enabled, environment, pos_enabled, online_enabled, pos_priority, online_priority)
VALUES ('dynamic_qr', 1, 'production', 1, 1, 1000, 1000) ON CONFLICT (provider) DO NOTHING;
INSERT INTO system_settings (setting_key, setting_value) VALUES ('payment_fallback_dynamic_qr', 'true') ON CONFLICT (setting_key) DO NOTHING;
