/**
 * Persistent release archive. release.md (and the legacy data/release-notes.json)
 * are import sources only: once a release is archived, removing it from the file
 * never deletes it, and a content change is kept as a new revision.
 *
 * PostgreSQL tables come from migrations/016_release_notes.sql; SQLite gets the
 * same shape from ensureReleaseNotesSchema. Relative imports only, because
 * server.js runs the startup import outside the Next bundler.
 */
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { columnExists } from '../db/schema-helpers.js';
import { logger } from '../logger.js';
import { legacyReleases, parseReleaseMarkdown, RELEASE_CATEGORIES } from './parse.js';

export const RELEASE_FILE = 'release.md';
export const LEGACY_FILE = path.join('data', 'release-notes.json');

const ensured = new WeakSet();

export async function ensureReleaseNotesSchema(db) {
  if (db.driver === 'postgres') return columnExists(db, 'release_notes', 'release_key');
  const key = db.db || db;
  if (ensured.has(key)) return true;
  await db.run(`CREATE TABLE IF NOT EXISTS release_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, release_key TEXT NOT NULL UNIQUE, version TEXT, release_date TEXT NOT NULL,
    title TEXT, summary TEXT, deployment TEXT, sections TEXT NOT NULL, markdown TEXT, checksum TEXT NOT NULL,
    revision INTEGER NOT NULL DEFAULT 1, source TEXT NOT NULL CHECK (source IN ('release_md','legacy_json')),
    first_imported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
  await db.run(`CREATE TABLE IF NOT EXISTS release_note_revisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, release_key TEXT NOT NULL REFERENCES release_notes(release_key), revision INTEGER NOT NULL,
    version TEXT, release_date TEXT NOT NULL, title TEXT, summary TEXT, deployment TEXT, sections TEXT NOT NULL, markdown TEXT,
    checksum TEXT NOT NULL, source TEXT NOT NULL, imported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (release_key, revision))`);
  await db.run('CREATE INDEX IF NOT EXISTS idx_release_notes_date ON release_notes (release_date DESC, id DESC)');
  ensured.add(key);
  return true;
}

async function readSource(root) {
  const source = { status: 'ok', errors: [], skipped: [], releases: [] };
  let text;
  try {
    text = await readFile(path.join(root, RELEASE_FILE), 'utf8');
  } catch (error) {
    source.status = error?.code === 'ENOENT' ? 'missing' : 'unreadable';
    return source;
  }
  if (!text.trim()) { source.status = 'empty'; return source; }
  const parsed = parseReleaseMarkdown(text);
  Object.assign(source, parsed);
  if (parsed.errors.length) source.status = parsed.releases.length ? 'partial' : 'invalid';
  else if (!parsed.releases.length) source.status = 'empty';
  return source;
}

async function readLegacy(root) {
  try {
    return legacyReleases(JSON.parse(await readFile(path.join(root, LEGACY_FILE), 'utf8')));
  } catch (error) {
    if (error?.code !== 'ENOENT') logger.warn('release_notes_legacy_unreadable', { message: error?.message });
    return [];
  }
}

const insertRevision = (tx, release, revision, source) => tx.run(
  `INSERT INTO release_note_revisions (release_key, revision, version, release_date, title, summary, deployment, sections, markdown, checksum, source)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (release_key, revision) DO NOTHING`,
  [release.key, revision, release.version, release.date, release.title, release.summary, release.deployment,
    JSON.stringify(release.sections), release.markdown, release.checksum, source]);

/**
 * Imports the given releases in one transaction. Idempotent: unchanged content does
 * nothing; changed content appends the next revision; nothing is ever deleted.
 * Safe when several processes start together (advisory lock on PostgreSQL; the
 * unique keys and the revision compare-and-set guard both drivers).
 */
export async function importReleases(db, releases, source) {
  const counts = { inserted: 0, revised: 0, unchanged: 0 };
  if (!releases.length) return counts;
  await db.transaction(async (tx) => {
    if (tx.driver === 'postgres') await tx.get("SELECT pg_advisory_xact_lock(hashtext('shop99_release_notes_import'))");
    for (const release of releases) {
      const current = await tx.get('SELECT checksum, revision FROM release_notes WHERE release_key = ?', [release.key]);
      if (current && current.checksum === release.checksum) { counts.unchanged += 1; continue; }
      if (!current) {
        const made = await tx.run(
          `INSERT INTO release_notes (release_key, version, release_date, title, summary, deployment, sections, markdown, checksum, revision, source)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?) ON CONFLICT (release_key) DO NOTHING`,
          [release.key, release.version, release.date, release.title, release.summary, release.deployment,
            JSON.stringify(release.sections), release.markdown, release.checksum, source]);
        if (made?.changes) { await insertRevision(tx, release, 1, source); counts.inserted += 1; }
        continue;
      }
      const next = Number(current.revision) + 1;
      const added = await insertRevision(tx, release, next, source);
      if (!added?.changes) continue;
      await tx.run(
        `UPDATE release_notes SET version = ?, release_date = ?, title = ?, summary = ?, deployment = ?, sections = ?, markdown = ?,
           checksum = ?, revision = ?, updated_at = CURRENT_TIMESTAMP WHERE release_key = ? AND revision = ?`,
        [release.version, release.date, release.title, release.summary, release.deployment, JSON.stringify(release.sections),
          release.markdown, release.checksum, next, release.key, current.revision]);
      counts.revised += 1;
    }
  });
  return counts;
}

// Per process: the files are parsed again only when they change (mtime and size).
const state = { signature: null, running: null, source: null, archive: null };

async function signature(root) {
  const part = async (file) => {
    try { const s = await stat(path.join(root, file)); return `${s.mtimeMs}:${s.size}`; } catch { return 'none'; }
  };
  return `${await part(RELEASE_FILE)}|${await part(LEGACY_FILE)}`;
}

/**
 * Imports release.md and the legacy JSON into the archive when either file changed.
 * Never throws: a bad file or a database error leaves the archive as it was, and the
 * next call retries.
 */
export async function syncReleaseArchive(db, { root = process.cwd(), force = false } = {}) {
  const sig = await signature(root);
  if (!force && sig === state.signature) return { source: state.source, archive: state.archive };
  if (state.running) return state.running;
  state.running = (async () => {
    const source = await readSource(root);
    if (source.status !== 'ok') {
      logger.warn('release_notes_source', { status: source.status, errors: source.errors.slice(0, 5).map((e) => `line ${e.line}: ${e.message}`) });
    }
    let archive = 'ok';
    try {
      if (!(await ensureReleaseNotesSchema(db))) {
        archive = 'unavailable';
        logger.warn('release_notes_schema_missing', { hint: 'run npm run db:migrate (016_release_notes.sql)' });
      } else {
        const legacy = await importReleases(db, await readLegacy(root), 'legacy_json');
        const current = await importReleases(db, source.releases, 'release_md');
        if (legacy.inserted || legacy.revised || current.inserted || current.revised) {
          logger.info('release_notes_imported', { legacy, release_md: current });
        }
        state.signature = sig;
      }
    } catch (error) {
      archive = 'error';
      logger.error('release_notes_import_failed', { message: error?.message });
    }
    state.source = source;
    state.archive = archive;
    return { source, archive };
  })().finally(() => { state.running = null; });
  return state.running;
}

const parseSections = (text) => {
  let value = {};
  try { value = JSON.parse(text || '{}'); } catch { /* shown as empty */ }
  return Object.fromEntries(RELEASE_CATEGORIES.map((key) => [key, Array.isArray(value?.[key]) ? value[key] : []]));
};

const iso = (value) => (value instanceof Date ? value.toISOString() : value || null);

/** Archived releases, newest first, each with its earlier revisions. */
export async function listArchivedReleases(db) {
  const rows = await db.all(
    `SELECT release_key, version, release_date, title, summary, deployment, sections, checksum, revision, source, first_imported_at, updated_at
     FROM release_notes ORDER BY release_date DESC, id DESC`);
  const history = await db.all(
    `SELECT r.release_key, r.revision, r.checksum, r.title, r.summary, r.sections, r.imported_at
     FROM release_note_revisions r JOIN release_notes n ON n.release_key = r.release_key
     WHERE r.revision < n.revision ORDER BY r.release_key, r.revision DESC`);
  const byKey = new Map();
  for (const row of history) {
    if (!byKey.has(row.release_key)) byKey.set(row.release_key, []);
    byKey.get(row.release_key).push({ revision: Number(row.revision), title: row.title, summary: row.summary,
      sections: parseSections(row.sections), imported_at: iso(row.imported_at) });
  }
  return rows.map((row) => ({
    key: row.release_key, version: row.version, date: String(row.release_date).slice(0, 10), title: row.title, summary: row.summary,
    deployment: row.deployment, sections: parseSections(row.sections), revision: Number(row.revision), source: row.source,
    first_imported_at: iso(row.first_imported_at), updated_at: iso(row.updated_at), previous: byKey.get(row.release_key) || [],
  }));
}

/** When the archive cannot be read (PostgreSQL migration not run yet): the files, unarchived. */
export async function unarchivedReleases(root = process.cwd()) {
  const [source, legacy] = [await readSource(root), await readLegacy(root)];
  const keys = new Set(source.releases.map((r) => r.key));
  return [...source.releases, ...legacy.filter((r) => !keys.has(r.key))]
    .map((r) => ({ ...r, revision: 1, previous: [], source: r.markdown ? 'release_md' : 'legacy_json' }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
