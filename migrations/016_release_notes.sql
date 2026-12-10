-- 016: persistent release archive for the Release Notes page.
-- release.md and data/release-notes.json are import sources only; rows here are
-- never deleted when a release leaves the file. A changed release appends a row to
-- release_note_revisions and moves release_notes.revision forward.
-- Additive and idempotent. SQLite gets the same shape from
-- lib/release-notes/archive.js (ensureReleaseNotesSchema).

CREATE TABLE IF NOT EXISTS release_notes (
  id SERIAL PRIMARY KEY,
  release_key TEXT NOT NULL UNIQUE,
  version TEXT,
  release_date TEXT NOT NULL,
  title TEXT,
  summary TEXT,
  deployment TEXT,
  sections TEXT NOT NULL,
  markdown TEXT,
  checksum TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  source TEXT NOT NULL CHECK (source IN ('release_md', 'legacy_json')),
  first_imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS release_note_revisions (
  id SERIAL PRIMARY KEY,
  release_key TEXT NOT NULL REFERENCES release_notes (release_key),
  revision INTEGER NOT NULL,
  version TEXT,
  release_date TEXT NOT NULL,
  title TEXT,
  summary TEXT,
  deployment TEXT,
  sections TEXT NOT NULL,
  markdown TEXT,
  checksum TEXT NOT NULL,
  source TEXT NOT NULL,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (release_key, revision)
);

CREATE INDEX IF NOT EXISTS idx_release_notes_date ON release_notes (release_date DESC, id DESC);
