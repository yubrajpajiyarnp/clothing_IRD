import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { COLOR_FIELDS, FONT_OPTIONS, MAX_HERO_SLIDES, SECTION_TYPES, TEMPLATES, defaultTheme } from '@/lib/storefront-templates.js';
import { discardDraftTheme, getThemeState, publishTheme, restoreDefaultTheme, saveDraftTheme } from '@/lib/storefront-theme.js';

const access = { roles: ['admin', 'cashier'], permission: 'cms.manage' };

function catalog() {
  return {
    templates: Object.entries(TEMPLATES).map(([id, preset]) => ({
      id, label: preset.label, tagline: preset.tagline, inspiration: preset.inspiration, defaults: defaultTheme(id),
    })),
    fonts: Object.entries(FONT_OPTIONS).map(([id, font]) => ({ id, label: font.label, stack: font.stack })),
    sections: Object.entries(SECTION_TYPES).map(([id, section]) => ({ id, ...section })),
    colors: COLOR_FIELDS,
    maxSlides: MAX_HERO_SLIDES,
  };
}

/** Theme editor state: published theme, draft and the option catalogue. */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    return NextResponse.json({ ...(await getThemeState(Database.getInstance())), catalog: catalog() });
  } catch (error) {
    return handleRouteError(error, 'Could not load the storefront theme.');
  }
}

/** Save the draft. Shoppers keep seeing the published theme. */
export async function PUT(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => null);
    return NextResponse.json(await saveDraftTheme(Database.getInstance(), body?.theme));
  } catch (error) {
    return handleRouteError(error, 'Could not save the draft theme.');
  }
}

/** publish | discard | restore */
export async function POST(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => null);
    const db = Database.getInstance();
    if (body?.action === 'publish') return NextResponse.json(await publishTheme(db, body.theme || null));
    if (body?.action === 'discard') return NextResponse.json(await discardDraftTheme(db));
    if (body?.action === 'restore') {
      if (!TEMPLATES[body.template]) return NextResponse.json({ error: 'Choose one of the available templates.' }, { status: 400 });
      return NextResponse.json(await restoreDefaultTheme(db, body.template));
    }
    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    return handleRouteError(error, 'Could not update the storefront theme.');
  }
}
