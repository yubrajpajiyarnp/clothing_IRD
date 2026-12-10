/**
 * Release notes archive: release.md parsing and validation, idempotent import,
 * revisions, retention when a release leaves the file, legacy JSON migration,
 * concurrent imports, bad files, and the admin-only API.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

process.env.DB_NAME = `release-notes-${process.pid}-${Date.now()}.db`;
const dbFullPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'databases', process.env.DB_NAME);

const Database = (await import('../../lib/db/index.js')).default;
const { parseReleaseMarkdown, legacyReleases } = await import('../../lib/release-notes/parse.js');
const archive = await import('../../lib/release-notes/archive.js');
const route = await import('../../app/api/admin/release-notes/route.js');
const db = Database.getInstance();
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'shop99-release-'));
fs.mkdirSync(path.join(root, 'data'));

test.after(async () => {
  await Database.close();
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${dbFullPath}${suffix}`); } catch {}
  fs.rmSync(root, { recursive: true, force: true });
});

const write = (text) => fs.writeFileSync(path.join(root, 'release.md'), text);
const sync = () => archive.syncReleaseArchive(db, { root, force: true });
const rows = () => db.all('SELECT release_key, revision, checksum FROM release_notes ORDER BY release_key');
const v100 = '## [1.0.0] - 2026-12-01\n\n### Added\n- First feature.\n';
const v110 = '## [1.1.0] - 2026-12-05 - Faster billing\nQuicker checkout.\nStatus: production\n\n### Changed\n- Billing is quicker\n  across all tills.\n### Security\n- Safer **logins**.\n';

test('parser reads versions, titles, summaries, status, wrapped bullets and skips Unreleased', () => {
  const { releases, errors, skipped } = parseReleaseMarkdown(`# Release Notes\n\nIntro text.\n\n## [Unreleased]\n### Added\n- Not yet.\n\n${v110}\n${v100}\n[1.0.0]: https://example.com\n`, { today: '2026-12-09' });
  assert.deepEqual(errors, []);
  assert.deepEqual(skipped.map((s) => s.version), ['Unreleased']);
  assert.deepEqual(releases.map((r) => r.version), ['1.1.0', '1.0.0']);
  const [r] = releases;
  assert.equal(r.title, 'Faster billing');
  assert.equal(r.summary, 'Quicker checkout.');
  assert.equal(r.deployment, 'production');
  assert.deepEqual(r.sections.changed, ['Billing is quicker across all tills.']);
  assert.deepEqual(r.sections.security, ['Safer **logins**.']);
  assert.equal(releases[1].deployment, null);
});

test('parser rejects bad versions, dates, sections, empty and duplicate releases, keeping the valid ones', () => {
  const text = [
    '## [abc] - 2026-12-01\n### Added\n- x',
    '## [2.0.0] - 2026-02-30\n### Added\n- x',
    '## [2.0.1] - 2099-01-01\n### Added\n- x',
    '## [2.0.2] - 2026-12-01\n### Improvements\n- x',
    '## [2.0.3] - 2026-12-01\n### Added',
    '## [2.0.4]\n### Added\n- x',
    '## Notes about things',
    '## [2.0.5] - 2026-12-01\n### Added\nnot a bullet',
    v100, v100,
  ].join('\n\n');
  const { releases, errors } = parseReleaseMarkdown(text, { today: '2026-12-09' });
  assert.deepEqual(releases.map((r) => r.version), ['1.0.0']);
  assert.equal(errors.length, 9);
  assert.ok(errors.every((e) => e.line > 0 && e.message));
  // Whitespace-only edits keep the checksum; content edits change it.
  const same = parseReleaseMarkdown(v100.replace('- First feature.', '-   First feature.   '), { today: '2026-12-09' }).releases[0];
  assert.equal(same.checksum, releases[0].checksum);
  assert.notEqual(parseReleaseMarkdown(v100.replace('First', 'Second'), { today: '2026-12-09' }).releases[0].checksum, releases[0].checksum);
});

test('import is idempotent, keeps revisions, and never deletes a release removed from the file', async () => {
  write(`# Release Notes\n\n${v100}`);
  assert.equal((await sync()).archive, 'ok');
  await sync();
  assert.deepEqual((await rows()).map((r) => [r.release_key, r.revision]), [['1.0.0', 1]]);

  write(`# Release Notes\n\n${v110}\n${v100}`);
  await sync();
  assert.deepEqual((await rows()).map((r) => [r.release_key, r.revision]), [['1.0.0', 1], ['1.1.0', 1]]);

  // Same version, changed content: one visible release, revision 2, revision 1 kept.
  write(`# Release Notes\n\n${v110}\n${v100.replace('First feature.', 'First feature, corrected.')}`);
  await sync();
  const list = await archive.listArchivedReleases(db);
  assert.deepEqual(list.map((r) => r.key), ['1.1.0', '1.0.0']);
  const old = list.find((r) => r.key === '1.0.0');
  assert.equal(old.revision, 2);
  assert.deepEqual(old.sections.added, ['First feature, corrected.']);
  assert.deepEqual(old.previous.map((p) => [p.revision, p.sections.added[0]]), [[1, 'First feature.']]);
  assert.equal((await db.get("SELECT COUNT(*) AS n FROM release_note_revisions WHERE release_key = '1.0.0'")).n, 2);

  // Older releases removed from the file, then the file deleted: the archive keeps them all.
  write(`# Release Notes\n\n${v110}`);
  await sync();
  fs.unlinkSync(path.join(root, 'release.md'));
  const gone = await sync();
  assert.equal(gone.source.status, 'missing');
  assert.equal((await rows()).length, 2);
});

test('invalid or empty files import nothing and keep the archive', async () => {
  const before = await rows();
  write('');
  assert.equal((await sync()).source.status, 'empty');
  write('## [9.9.9] - not-a-date\n### Added\n- x\n');
  const bad = await sync();
  assert.equal(bad.source.status, 'invalid');
  assert.deepEqual(await rows(), before);
});

test('legacy JSON history migrates once with its dates and wording, mapping improved to Changed', async () => {
  const legacy = [{ id: '2026-09-26-old', date: '2026-09-26', title: 'Old release', summary: 'Earlier work.', improved: ['Better stock.'], added: ['Counts.'], fixed: [], security: [], deployment: 'production' }];
  assert.deepEqual(legacyReleases(legacy)[0].sections.changed, ['Better stock.']);
  fs.writeFileSync(path.join(root, 'data', 'release-notes.json'), JSON.stringify(legacy));
  await sync();
  await sync();
  const row = (await archive.listArchivedReleases(db)).find((r) => r.key === '2026-09-26-old');
  assert.equal(row.version, null);
  assert.equal(row.date, '2026-09-26');
  assert.equal(row.source, 'legacy_json');
  assert.equal(row.deployment, 'production');
  assert.deepEqual(row.sections.added, ['Counts.']);
  assert.equal((await db.get("SELECT COUNT(*) AS n FROM release_notes WHERE release_key = '2026-09-26-old'")).n, 1);
});

test('parallel startup and page requests import once, with no duplicates', async () => {
  write('## [3.0.0] - 2026-12-08\n### Fixed\n- Parallel safe.\n');
  await Promise.all([1, 2, 3, 4].map(() => archive.syncReleaseArchive(db, { root })));
  write('## [3.0.0] - 2026-12-08\n### Fixed\n- Parallel safe, reworded.\n');
  await Promise.all([1, 2, 3, 4].map(() => archive.syncReleaseArchive(db, { root })));
  // A second import of the same content (another process starting later) changes nothing.
  const again = parseReleaseMarkdown('## [3.0.0] - 2026-12-08\n### Fixed\n- Parallel safe, reworded.\n', { today: '2026-12-09' }).releases;
  assert.deepEqual(await archive.importReleases(db, again, 'release_md'), { inserted: 0, revised: 0, unchanged: 1 });
  assert.equal((await db.get("SELECT COUNT(*) AS n FROM release_notes WHERE release_key = '3.0.0'")).n, 1);
  assert.equal((await db.get("SELECT revision FROM release_notes WHERE release_key = '3.0.0'")).revision, 2);
  assert.equal((await db.get("SELECT COUNT(*) AS n FROM release_note_revisions WHERE release_key = '3.0.0'")).n, 2);
});

test('the API is admin only and returns the newest release first', async () => {
  const token = async (role) => {
    const user = await db.get('SELECT id FROM users WHERE role = ? ORDER BY id LIMIT 1', [role]);
    const value = `test-${role}-${randomBytes(8).toString('hex')}`;
    await db.run('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)', [user.id, value, new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ')]);
    return value;
  };
  const get = async (url, role) => route.GET(new Request(`http://127.0.0.1${url}`, { headers: { authorization: `Bearer ${await token(role)}` } }));
  assert.equal((await get('/api/admin/release-notes', 'cashier')).status, 403);
  const res = await get('/api/admin/release-notes', 'admin');
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.archived, true);
  assert.ok(body.releases.length > 0);
  assert.equal(body.latest_key, body.releases[0].key);
  assert.ok(body.releases.every((r, i) => i === 0 || body.releases[i - 1].date >= r.date));
  const summary = await (await get('/api/admin/release-notes?summary=1', 'admin')).json();
  assert.deepEqual(Object.keys(summary), ['latest_key']);
});
