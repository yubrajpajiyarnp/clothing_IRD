/**
 * release.md parser (Keep a Changelog style). Pure: no file or database access,
 * so the importer, the startup hook and the tests share it.
 *
 *   ## [1.2.0] - 2026-12-09 - Optional title
 *   Optional summary paragraph.
 *   Status: production            (optional; omitted = verified in development)
 *   ### Added | Changed | Fixed | Deprecated | Removed | Security
 *   - One change per bullet.
 *
 * `## [Unreleased]` is skipped (never published). A release with an invalid
 * version or date, an unknown section, or no bullets is reported and not
 * imported; the valid releases in the same file still are.
 *
 * Relative imports only: server.js loads this outside the Next bundler.
 */
import { createHash } from 'node:crypto';

export const RELEASE_CATEGORIES = ['added', 'changed', 'fixed', 'deprecated', 'removed', 'security'];

const HEADING = /^##(?!#)\s*(.*)$/;
const RELEASE_HEAD = /^\[([^\]]+)\](?:\s+[-–—]\s+(\S+))?(?:\s+[-–—]\s+(.+?))?\s*$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const LINK_REF = /^\[[^\]]+\]:\s+\S+/;
const BULLET = /^(\s*)[-*+]\s+(.*)$/;

function validDate(value, today) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return 'Release date must be written as YYYY-MM-DD.';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return `"${value}" is not a real date.`;
  // One day of slack for timezones; anything later is a planned release, not a published one.
  if (value > new Date(Date.parse(`${today}T00:00:00Z`) + 86400000).toISOString().slice(0, 10)) return `${value} is in the future.`;
  return null;
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  return JSON.stringify(value ?? null);
}

/** Content checksum: whitespace-only edits to the Markdown do not make a new revision. */
export function releaseChecksum(release) {
  const sections = Object.fromEntries(RELEASE_CATEGORIES.map((key) => [key, release.sections?.[key] || []]));
  return createHash('sha256').update(canonical({
    version: release.version || null, date: release.date, title: release.title || null,
    summary: release.summary || null, deployment: release.deployment || null, sections,
  })).digest('hex');
}

function emptySections() {
  return Object.fromEntries(RELEASE_CATEGORIES.map((key) => [key, []]));
}

/**
 * Returns { releases, errors, skipped }. errors: [{ line, version?, message }].
 * Never throws on bad input.
 */
export function parseReleaseMarkdown(text, { today = new Date().toISOString().slice(0, 10) } = {}) {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let current = null;
  let fence = false;
  lines.forEach((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    const head = !fence && line.match(HEADING);
    if (head) {
      current = { line: index + 1, heading: head[1].trim(), body: [], raw: [line] };
      blocks.push(current);
    } else if (current) {
      if (!fence && /^#\s/.test(line)) { current = null; return; }
      current.body.push({ text: line, line: index + 1, fence });
      current.raw.push(line);
    }
  });

  const releases = [];
  const errors = [];
  const skipped = [];
  const seen = new Set();
  for (const block of blocks) {
    const match = block.heading.match(RELEASE_HEAD);
    const version = match ? match[1].trim().replace(/^v(?=\d)/i, '') : null;
    const fail = (message, line = block.line) => errors.push({ line, version, message });
    if (!match) { fail(`"## ${block.heading}" is not a release heading. Use "## [1.0.0] - YYYY-MM-DD".`); continue; }
    if (/^unreleased$/i.test(version)) { skipped.push({ line: block.line, version: 'Unreleased' }); continue; }
    if (!SEMVER.test(version)) { fail(`"${match[1]}" is not a version number such as 1.4.0.`); continue; }
    const dateError = validDate(match[2], today);
    if (dateError) { fail(dateError); continue; }
    if (seen.has(version)) { fail(`Version ${version} appears more than once; only the first is imported.`); continue; }

    const sections = emptySections();
    const summary = [];
    let deployment = null;
    let category = null;
    let item = null;
    let invalid = false;
    for (const { text, line, fence: inFence } of block.body) {
      if (inFence || LINK_REF.test(text.trim())) continue;
      const sub = text.match(/^###\s+(.+?)\s*$/);
      if (sub) {
        const key = sub[1].toLowerCase();
        if (!RELEASE_CATEGORIES.includes(key)) { fail(`Unknown section "### ${sub[1]}". Use Added, Changed, Fixed, Deprecated, Removed or Security.`, line); invalid = true; break; }
        category = key; item = null; continue;
      }
      if (!text.trim()) { item = null; continue; }
      if (!category) {
        const status = text.trim().match(/^status:\s*(production|development)\s*$/i);
        if (status) deployment = status[1].toLowerCase() === 'production' ? 'production' : null;
        else summary.push(text.trim());
        continue;
      }
      const bullet = text.match(BULLET);
      if (bullet) { item = bullet[2].trim(); if (item) sections[category].push(item); else item = null; continue; }
      // A wrapped line continues the previous bullet.
      if (item !== null && /^\s+\S/.test(text) && sections[category].length) {
        const list = sections[category];
        list[list.length - 1] = `${list[list.length - 1]} ${text.trim()}`;
        item = list[list.length - 1];
        continue;
      }
      fail(`Line ${line} is not a bullet. Start each change with "- ".`, line); invalid = true; break;
    }
    if (invalid) continue;
    if (!RELEASE_CATEGORIES.some((key) => sections[key].length)) { fail(`Version ${version} has no changes listed.`); continue; }

    seen.add(version);
    const release = {
      key: version, version, date: match[2], title: match[3]?.trim() || null,
      summary: summary.join(' ') || null, deployment, sections,
      markdown: block.raw.join('\n').trim(), line: block.line,
    };
    release.checksum = releaseChecksum(release);
    releases.push(release);
  }
  return { releases, errors, skipped };
}

/** The legacy data/release-notes.json entries, unchanged in meaning ("improved" is Keep a Changelog's "Changed"). */
export function legacyReleases(entries) {
  const out = [];
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (!entry?.id || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date || '')) continue;
    const list = (value) => (Array.isArray(value) ? value.map((v) => String(v).trim()).filter(Boolean) : []);
    const sections = emptySections();
    sections.added = list(entry.added);
    sections.changed = list(entry.improved).concat(list(entry.changed));
    sections.fixed = list(entry.fixed);
    sections.deprecated = list(entry.deprecated);
    sections.removed = list(entry.removed);
    sections.security = list(entry.security);
    const release = {
      key: String(entry.id), version: entry.version ? String(entry.version) : null, date: entry.date,
      title: entry.title || null, summary: entry.summary || null,
      deployment: entry.deployment === 'production' ? 'production' : null, sections, markdown: null,
    };
    release.checksum = releaseChecksum(release);
    out.push(release);
  }
  return out;
}
