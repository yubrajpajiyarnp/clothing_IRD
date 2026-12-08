/**
 * Integration tables (SQLite). PostgreSQL gets the same shape from
 * migrations/012_integrations.sql.
 *
 *  integration_providers       one row per provider: switches, routing, health
 *  integration_credentials     per provider and environment: settings + sealed secrets
 *  integration_config_history  audit of every change (field names only, never values)
 *  payment_provider_events     what a provider reported (callback / status check), redacted
 *  retail_pos_payment_requests QR requests raised at the counter
 */
import { ensureColumn } from '@/lib/db/schema-helpers.js';

const ensured = new WeakSet();

export async function ensureIntegrationSchema(db) {
  if (db.driver === 'postgres') return;
  const key = db.db || db;
  if (ensured.has(key)) return;
  await db.run(`CREATE TABLE IF NOT EXISTS integration_providers (
    provider TEXT PRIMARY KEY,
    enabled INTEGER NOT NULL DEFAULT 0,
    environment TEXT NOT NULL DEFAULT 'sandbox' CHECK (environment IN ('sandbox','production')),
    pos_enabled INTEGER NOT NULL DEFAULT 0,
    online_enabled INTEGER NOT NULL DEFAULT 0,
    pos_priority INTEGER NOT NULL DEFAULT 100,
    online_priority INTEGER NOT NULL DEFAULT 100,
    config_version INTEGER NOT NULL DEFAULT 0,
    last_test_at TEXT,
    last_test_ok INTEGER,
    last_test_message TEXT,
    last_success_at TEXT,
    updated_by INTEGER,
    updated_at TEXT
  )`);
  await db.run(`CREATE TABLE IF NOT EXISTS integration_credentials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL,
    environment TEXT NOT NULL CHECK (environment IN ('sandbox','production')),
    settings_json TEXT NOT NULL DEFAULT '{}',
    secrets_json TEXT NOT NULL DEFAULT '{}',
    updated_by INTEGER,
    updated_at TEXT NOT NULL,
    UNIQUE (provider, environment)
  )`);
  await db.run(`CREATE TABLE IF NOT EXISTS integration_config_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL,
    environment TEXT,
    config_version INTEGER NOT NULL,
    action TEXT NOT NULL,
    changed_fields TEXT NOT NULL DEFAULT '[]',
    summary TEXT,
    actor_id INTEGER,
    created_at TEXT NOT NULL
  )`);
  await db.run('CREATE INDEX IF NOT EXISTS idx_integration_history_provider ON integration_config_history (provider, id)');
  await db.run(`CREATE TABLE IF NOT EXISTS payment_provider_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL,
    environment TEXT,
    source TEXT NOT NULL,
    request_kind TEXT,
    request_id INTEGER,
    provider_txn_id TEXT,
    dedupe_key TEXT UNIQUE,
    amount NUMERIC(14,2),
    currency TEXT,
    merchant_id TEXT,
    outcome TEXT NOT NULL,
    detail_json TEXT NOT NULL DEFAULT '{}',
    received_at TEXT NOT NULL
  )`);
  await db.run('CREATE INDEX IF NOT EXISTS idx_payment_provider_events_request ON payment_provider_events (request_kind, request_id)');
  await db.run(`CREATE TABLE IF NOT EXISTS retail_pos_payment_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT NOT NULL UNIQUE,
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    provider TEXT NOT NULL DEFAULT 'dynamic_qr',
    config_version INTEGER NOT NULL DEFAULT 0,
    qr_payload TEXT,
    amount_in_qr INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'AWAITING_PAYMENT' CHECK (status IN ('AWAITING_PAYMENT','VERIFIED','CANCELLED','EXPIRED')),
    retail_sale_id INTEGER,
    verified_reference TEXT,
    verification_method TEXT,
    bank_account_id INTEGER,
    created_by INTEGER,
    decided_by INTEGER,
    decided_at TEXT,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`);
  await db.run(`CREATE UNIQUE INDEX IF NOT EXISTS uq_pos_payment_request_sale ON retail_pos_payment_requests (retail_sale_id) WHERE retail_sale_id IS NOT NULL`);
  await db.run('CREATE INDEX IF NOT EXISTS idx_pos_payment_requests_status ON retail_pos_payment_requests (status, id)');
  ensured.add(key);
}

/** Provider columns on the online payment request table (created by lib/retail-online-qr-payments.js). */
export async function ensureOnlineRequestProviderColumns(db) {
  if (db.driver === 'postgres') return;
  for (const [column, type] of [
    ['provider', "TEXT NOT NULL DEFAULT 'dynamic_qr'"], ['config_version', 'INTEGER NOT NULL DEFAULT 0'],
    ['environment', 'TEXT'], ['provider_request_ref', 'TEXT'], ['provider_txn_id', 'TEXT'],
    ['verification_method', 'TEXT'], ['received_amount', 'NUMERIC(14,2)'], ['bank_account_id', 'INTEGER'],
    ['last_checked_at', 'TEXT'],
  ]) await ensureColumn(db, 'retail_online_payment_requests', column, type);
}
