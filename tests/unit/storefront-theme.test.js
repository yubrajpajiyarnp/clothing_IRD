import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import {
  LEGACY_KEYS, SECTION_IDS, TEMPLATE_IDS, contrastRatio, defaultTheme, normalizeTheme, readableOn,
  themeFromLegacy, themeRootProps, validateThemeInput, visibleSections,
} from '../../lib/storefront-templates.js';
import {
  DRAFT_KEY, PUBLISHED_KEY, discardDraftTheme, getPublishedTheme, getThemeState, publishTheme, restoreDefaultTheme, saveDraftTheme,
} from '../../lib/storefront-theme.js';

const file = path.join(os.tmpdir(), `storefront-theme-${process.pid}-${Date.now()}.db`);
const db = new PosDatabase(file);
test.after(async () => {
  try { await db.close(); } catch {}
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${file}${suffix}`); } catch {}
});

async function setRow(key, value) {
  await db.run(
    `INSERT INTO site_content (content_key, content_value) VALUES (?, ?)
     ON CONFLICT (content_key) DO UPDATE SET content_value = EXCLUDED.content_value`,
    [key, value]
  );
}
const rowValue = async (key) => (await db.get('SELECT content_value FROM site_content WHERE content_key = ?', [key]))?.content_value;

test('there are exactly four templates and every default theme is valid and complete', () => {
  assert.deepEqual(TEMPLATE_IDS, ['modern', 'premium', 'luxe', 'everyday']);
  for (const id of TEMPLATE_IDS) {
    const theme = defaultTheme(id);
    assert.equal(theme.template, id);
    assert.deepEqual(validateThemeInput(theme), []);
    assert.deepEqual(theme.sections.map((section) => section.id).sort(), [...SECTION_IDS].sort());
    assert.ok(visibleSections(theme).includes('hero'));
    assert.deepEqual(normalizeTheme(theme), theme, 'a default theme survives normalisation unchanged');
  }
});

test('normalizeTheme repairs damaged data instead of breaking the storefront', () => {
  const theme = normalizeTheme({
    template: 'nope',
    colors: { accent: 'red', ink: '#ABCDEF' },
    fonts: { heading: 'comic-sans' },
    logo: 'javascript:alert(1)',
    hero: { slides: [{ image: 'http://insecure.example/a.jpg', title: 'Kept' }, { title: '' }, ...Array(9).fill({ title: 'x' })] },
    sections: [{ id: 'trending', visible: true }, { id: 'trending' }, { id: 'bogus' }],
    announcement: { text: 'Hi', href: '//evil.example' },
  });
  assert.equal(theme.template, 'modern');
  assert.equal(theme.colors.accent, defaultTheme('modern').colors.accent);
  assert.equal(theme.colors.ink, '#abcdef');
  assert.equal(theme.fonts.heading, defaultTheme('modern').fonts.heading);
  assert.equal(theme.logo, '');
  assert.equal(theme.hero.slides.length, 4, 'slides are capped and empty ones dropped');
  assert.equal(theme.hero.slides[0].image, '');
  assert.equal(theme.announcement.href, '');
  assert.deepEqual(theme.sections[0], { id: 'trending', visible: true, title: '' });
  assert.equal(theme.sections.filter((section) => section.id === 'trending').length, 1);
  assert.equal(theme.sections.length, SECTION_IDS.length, 'missing sections are appended, hidden');
  assert.ok(theme.sections.slice(1).every((section) => !section.visible));
});

test('validateThemeInput reports unsafe links and colours by name', () => {
  const errors = validateThemeInput({
    ...defaultTheme('premium'),
    colors: { accent: '#12345' },
    hero: { slides: [{ title: 'A', cta_href: 'javascript:alert(1)' }] },
    promo: { cta_href: 'http://example.com' },
  });
  assert.equal(errors.length, 3);
  assert.match(errors.join(' '), /Brand accent/);
  assert.match(errors.join(' '), /Banner 1/);
  assert.match(errors.join(' '), /promotion/);
});

test('button text stays readable on any accent', () => {
  for (const accent of ['#ffffff', '#ffe600', '#e5304f', '#111111', '#b0894f']) {
    assert.ok(contrastRatio(accent, readableOn(accent)) >= 3, `${accent} has a readable foreground`);
  }
  const props = themeRootProps(defaultTheme('luxe'));
  assert.equal(props['data-template'], 'luxe');
  assert.equal(props.style['--sf-on-accent'], '#ffffff');
});

test('legacy appearance settings map onto the closest template', () => {
  assert.equal(themeFromLegacy({}), null);
  const ocean = themeFromLegacy({ 'appearance.layout': 'clean', 'appearance.theme': 'ocean' });
  assert.equal(ocean.template, 'everyday');
  assert.equal(ocean.colors.accent, '#205b91');
  const custom = themeFromLegacy({ 'appearance.layout': 'editorial', 'appearance.theme': 'custom', 'appearance.accent': '#123456', 'home.hero_image': '/uploads/menu/hero.jpg' });
  assert.equal(custom.template, 'luxe');
  assert.equal(custom.colors.accent, '#123456');
  assert.equal(custom.hero.slides[0].image, '/uploads/menu/hero.jpg');
  const kitty = themeFromLegacy({ 'appearance.layout': 'gallery', 'home.hero_image': '/storefront/kitty-hero.webp' });
  assert.equal(kitty.template, 'premium');
  assert.equal(kitty.hero.slides.length, 0, 'the retired mascot artwork is not carried over');
});

test('draft, publish, discard and restore keep shoppers on the published theme until publish', async () => {
  // A shop upgraded from the old settings reads the translated theme.
  await getThemeState(db); // creates the table
  await setRow('appearance.layout', 'quick');
  await setRow('appearance.theme', 'plum');
  let state = await getThemeState(db);
  assert.equal(state.migratedFromLegacy, true);
  assert.equal(state.published.template, 'modern');
  assert.equal(state.hasDraft, false);

  const draft = { ...defaultTheme('luxe'), announcement: { text: 'Winter edit', href: '/categories' } };
  state = await saveDraftTheme(db, draft);
  assert.equal(state.hasDraft, true);
  assert.equal(state.draft.template, 'luxe');
  assert.equal((await getPublishedTheme(db)).template, 'modern', 'saving a draft does not change the live site');

  await assert.rejects(() => saveDraftTheme(db, { ...draft, logo: 'ftp://x/logo.png' }), { status: 400 });
  assert.equal((await getThemeState(db)).draft.template, 'luxe', 'a rejected save keeps the previous draft');

  state = await discardDraftTheme(db);
  assert.equal(state.hasDraft, false);
  assert.equal(state.draft.template, 'modern');

  await saveDraftTheme(db, draft);
  state = await publishTheme(db, null);
  assert.equal(state.published.template, 'luxe');
  assert.equal(state.published.announcement.text, 'Winter edit');
  assert.equal(state.hasDraft, false);
  assert.equal(state.migratedFromLegacy, false);
  assert.equal(await rowValue(DRAFT_KEY), undefined);
  for (const key of LEGACY_KEYS) assert.equal(await rowValue(key), undefined, `${key} is retired on publish`);

  state = await restoreDefaultTheme(db, 'everyday');
  assert.equal(state.draft.template, 'everyday');
  assert.equal(state.published.template, 'luxe', 'restoring defaults only touches the draft');

  await setRow(PUBLISHED_KEY, '{not json');
  assert.equal((await getPublishedTheme(db)).template, 'modern', 'a corrupt row falls back to the default theme');
});
