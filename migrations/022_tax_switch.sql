-- Settings › System Switch (PAN → VAT / IRD billing request). Additive and idempotent.
-- Control plane only: nothing here changes invoices, journals or stock.
-- Events, acknowledgements, documents and decisions are append-only (triggers below).

CREATE TABLE IF NOT EXISTS installation_identity (
  id integer PRIMARY KEY CHECK (id = 1),
  installation_id text NOT NULL,
  created_at text NOT NULL
);

CREATE TABLE IF NOT EXISTS tax_compliance_state (
  legal_entity_id integer PRIMARY KEY,
  billing_mode text NOT NULL DEFAULT 'pan' CHECK (billing_mode IN ('pan','vat')),
  tax_registration_status text NOT NULL DEFAULT 'non_vat',
  vat_number text,
  vat_effective_date text,
  ird_authorization_status text NOT NULL DEFAULT 'not_verified',
  ird_authorization_ref text,
  ird_verified_on text,
  ird_verification_basis text,
  cbms_status text NOT NULL DEFAULT 'not_configured',
  listed_software_version text,
  listing_ref text,
  technical_readiness text NOT NULL DEFAULT 'not_reviewed',
  activation_date text,
  activated_at text,
  last_hash text,
  updated_at text
);

CREATE TABLE IF NOT EXISTS tax_switch_applications (
  id SERIAL PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  legal_entity_id integer NOT NULL,
  installation_id text NOT NULL,
  status text NOT NULL DEFAULT 'requested',
  details text,
  details_submitted_at text,
  documents_verified_at text,
  info_request text,
  rejection_reason text,
  acknowledgement_id integer,
  created_by integer,
  created_at text NOT NULL,
  updated_at text
);

CREATE TABLE IF NOT EXISTS tax_switch_events (
  id SERIAL PRIMARY KEY,
  legal_entity_id integer NOT NULL,
  application_id integer,
  event text NOT NULL,
  actor_type text NOT NULL,
  actor_id integer,
  actor_name text,
  detail text,
  created_at text NOT NULL,
  prev_hash text,
  hash text NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tax_switch_events_entity ON tax_switch_events (legal_entity_id, id);

CREATE TABLE IF NOT EXISTS tax_switch_acknowledgements (
  id SERIAL PRIMARY KEY,
  application_id integer,
  legal_entity_id integer NOT NULL,
  warning_version text NOT NULL,
  statements text NOT NULL,
  legal_references text NOT NULL,
  phrase text NOT NULL,
  user_id integer NOT NULL,
  user_name text,
  created_at text NOT NULL
);

CREATE TABLE IF NOT EXISTS tax_switch_documents (
  id SERIAL PRIMARY KEY,
  application_id integer NOT NULL,
  kind text NOT NULL,
  filename text NOT NULL,
  mime text NOT NULL,
  size_bytes integer NOT NULL,
  sha256 text NOT NULL,
  sealed text NOT NULL,
  uploaded_by integer,
  created_at text NOT NULL
);

CREATE TABLE IF NOT EXISTS tax_switch_decisions (
  id SERIAL PRIMARY KEY,
  nonce text NOT NULL UNIQUE,
  installation_id text NOT NULL,
  legal_entity_id integer NOT NULL,
  application_reference text,
  decision text NOT NULL,
  payload text NOT NULL,
  signature text NOT NULL,
  key_id text NOT NULL,
  imported_by integer,
  imported_at text NOT NULL
);

CREATE OR REPLACE FUNCTION tax_switch_append_only() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['tax_switch_events','tax_switch_acknowledgements','tax_switch_documents','tax_switch_decisions'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_' || t || '_append_only') THEN
      EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION tax_switch_append_only()', 'trg_' || t || '_append_only', t);
    END IF;
  END LOOP;
END $$;
