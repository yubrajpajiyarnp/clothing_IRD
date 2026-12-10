-- 017: branch ownership of journals (multi-location Phase 4; policy approved 2026-12-09).
-- One row per journal: the business location and legal entity it belongs to and
-- how that was decided (document, stock_movement, register, selected_branch,
-- main_default, assumed_main). journal_entries and journal_lines are not changed.
-- Existing journals are tagged by the application on first branch-scoped read
-- (lib/locations/journal-branch.js tagUntaggedJournals); nothing here edits them.
-- Additive and idempotent.

CREATE TABLE IF NOT EXISTS journal_entry_locations (
  journal_id INTEGER PRIMARY KEY,
  business_location_id INTEGER NOT NULL,
  legal_entity_id INTEGER,
  basis TEXT NOT NULL CHECK (basis IN ('document', 'stock_movement', 'register', 'selected_branch', 'main_default', 'assumed_main')),
  tagged_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journal_entry_locations_location
  ON journal_entry_locations (business_location_id, journal_id);
