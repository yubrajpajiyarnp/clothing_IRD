-- 021: Inter-Branch Transactions (policy approved 2026-12-10). A memo ledger
-- between company branches plus stock requests that create ordinary Transfers.
-- Posts no journals; no money, stock or journal table changes. Additive and idempotent.

CREATE TABLE IF NOT EXISTS interbranch_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  require_approval INTEGER NOT NULL DEFAULT 1,
  updated_by INTEGER,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interbranch_branches (
  location_id INTEGER PRIMARY KEY,
  participating INTEGER NOT NULL DEFAULT 1,
  credit_limit_cents BIGINT,
  updated_by INTEGER,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interbranch_transactions (
  id SERIAL PRIMARY KEY,
  organization_id INTEGER NOT NULL,
  txn_number TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('STOCK_REQUEST','STOCK_TRANSFER','STOCK_RETURN','FUND_TRANSFER','EXPENSE_REIMBURSEMENT','CREDIT','SETTLEMENT')),
  from_location_id INTEGER NOT NULL,
  to_location_id INTEGER NOT NULL,
  amount_cents BIGINT NOT NULL DEFAULT 0 CHECK (amount_cents >= 0),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED','CANCELLED')),
  description TEXT,
  reference TEXT,
  journal_id INTEGER,
  transfer_id INTEGER,
  return_of_id INTEGER,
  idempotency_key TEXT UNIQUE,
  created_by INTEGER,
  decided_by INTEGER,
  decided_at TIMESTAMPTZ,
  decision_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_interbranch_journal ON interbranch_transactions (journal_id) WHERE journal_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_interbranch_transfer ON interbranch_transactions (transfer_id) WHERE transfer_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_interbranch_from ON interbranch_transactions (from_location_id, status);
CREATE INDEX IF NOT EXISTS idx_interbranch_to ON interbranch_transactions (to_location_id, status);

CREATE TABLE IF NOT EXISTS interbranch_transaction_lines (
  txn_id INTEGER NOT NULL REFERENCES interbranch_transactions (id),
  variant_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (txn_id, variant_id)
);

CREATE TABLE IF NOT EXISTS interbranch_settlement_allocations (
  settlement_id INTEGER NOT NULL REFERENCES interbranch_transactions (id),
  obligation_id INTEGER NOT NULL REFERENCES interbranch_transactions (id),
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
  PRIMARY KEY (settlement_id, obligation_id)
);
