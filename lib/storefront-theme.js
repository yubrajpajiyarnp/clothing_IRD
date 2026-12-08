import { ensureSiteContentTable } from './site-content.js';
import { LEGACY_KEYS, defaultTheme, normalizeTheme, themeFromLegacy, validateThemeInput } from './storefront-templates.js';

/**
 * Storage for the storefront theme.
 *
 * Two JSON rows in `site_content`: the published theme every shopper sees, and
 * the draft the owner is editing. Neither is a site-content field, so the copy
 * editor can never overwrite them. A shop upgraded from the old layout and
 * palette settings reads a theme translated from them until it first
 * publishes, at which point the old rows are retired.
 */
export const PUBLISHED_KEY = 'storefront.theme.published';
export const DRAFT_KEY = 'storefront.theme.draft';

async function readRows(db, keys) {
  await ensureSiteContentTable(db);
  try {
    const placeholders = keys.map(() => '?').join(', ');
    const rows = await db.all(`SELECT content_key, content_value FROM site_content WHERE content_key IN (${placeholders})`, keys);
    return Object.fromEntries((rows || []).map((row) => [row.content_key, row.content_value]));
  } catch {
    // A fresh database that has not run its migrations still renders the default theme.
    return {};
  }
}

function parse(value) {
  if (!value) return null;
  try {
    return normalizeTheme(JSON.parse(value));
  } catch {
    return null;
  }
}

async function write(db, key, theme) {
  await db.run(
    `INSERT INTO site_content (content_key, content_value, updated_at)
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT (content_key) DO UPDATE SET content_value = EXCLUDED.content_value, updated_at = CURRENT_TIMESTAMP`,
    [key, JSON.stringify(theme)]
  );
}

/** The theme shoppers see. Never throws for bad data: it falls back. */
export async function getPublishedTheme(db) {
  const rows = await readRows(db, [PUBLISHED_KEY, ...LEGACY_KEYS]);
  return parse(rows[PUBLISHED_KEY]) || themeFromLegacy(rows) || defaultTheme();
}

/** Everything the editor needs: published, draft (if any) and whether they differ. */
export async function getThemeState(db) {
  const rows = await readRows(db, [PUBLISHED_KEY, DRAFT_KEY, ...LEGACY_KEYS]);
  const published = parse(rows[PUBLISHED_KEY]) || themeFromLegacy(rows) || defaultTheme();
  const draft = parse(rows[DRAFT_KEY]);
  return {
    published,
    draft: draft || published,
    hasDraft: Boolean(draft) && JSON.stringify(draft) !== JSON.stringify(published),
    migratedFromLegacy: !rows[PUBLISHED_KEY] && Boolean(themeFromLegacy(rows)),
  };
}

function checked(input) {
  const errors = validateThemeInput(input);
  if (errors.length) throw Object.assign(new Error(errors.join(' ')), { status: 400, errors });
  return normalizeTheme(input);
}

/** Save work in progress. Shoppers keep seeing the published theme. */
export async function saveDraftTheme(db, input) {
  const theme = checked(input);
  await ensureSiteContentTable(db);
  await write(db, DRAFT_KEY, theme);
  return getThemeState(db);
}

/**
 * Publish a theme (the submitted one, or the saved draft). Also retires the old
 * appearance rows, whose meaning now lives in the published theme.
 */
export async function publishTheme(db, input) {
  await ensureSiteContentTable(db);
  const theme = input ? checked(input) : (await getThemeState(db)).draft;
  await db.transaction(async (tx) => {
    await write(tx, PUBLISHED_KEY, theme);
    await tx.run('DELETE FROM site_content WHERE content_key = ?', [DRAFT_KEY]);
    for (const key of LEGACY_KEYS) await tx.run('DELETE FROM site_content WHERE content_key = ?', [key]);
  });
  return getThemeState(db);
}

/** Throw away the draft and return to the published theme. */
export async function discardDraftTheme(db) {
  await ensureSiteContentTable(db);
  await db.run('DELETE FROM site_content WHERE content_key = ?', [DRAFT_KEY]);
  return getThemeState(db);
}

/**
 * Put a template's default settings into the draft. Publishing is still a
 * separate step, so a restore can be reviewed before shoppers see it.
 */
export async function restoreDefaultTheme(db, template) {
  await ensureSiteContentTable(db);
  await write(db, DRAFT_KEY, defaultTheme(template));
  return getThemeState(db);
}
