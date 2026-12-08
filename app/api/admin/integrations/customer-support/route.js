import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard';
import { supportSettingsSchema } from '@/lib/support-widget';
import { getSupportSettings, saveSupportSettings } from '@/lib/support-widget-settings';

const access = { roles: ['admin'], permission: 'settings.manage' };
const headers = { 'Cache-Control': 'private, no-store' };

export async function GET(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    return NextResponse.json(await getSupportSettings(Database.getInstance()), { headers });
  } catch (error) {
    return handleRouteError(error, 'Could not load support settings.');
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    const parsed = supportSettingsSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return NextResponse.json({ error: [issue.path.join('.'), issue.message].filter(Boolean).join(' — ') }, { status: 400, headers });
    }
    await saveSupportSettings(Database.getInstance(), parsed.data);
    return NextResponse.json(parsed.data, { headers });
  } catch (error) {
    return handleRouteError(error, 'Could not save support settings.');
  }
}
