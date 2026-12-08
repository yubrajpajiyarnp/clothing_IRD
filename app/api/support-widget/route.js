import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard';
import { supportWidgetView } from '@/lib/support-widget';
import { getSupportSettings } from '@/lib/support-widget-settings';

const headers = { 'Cache-Control': 'private, no-store' };

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;

    const portal = new URL(request.url).searchParams.get('portal');
    if (portal !== null && portal !== 'admin') {
      return NextResponse.json({ widget: null }, { headers });
    }
    const settings = await getSupportSettings(Database.getInstance());
    return NextResponse.json({ widget: supportWidgetView(settings) }, { headers });
  } catch (error) {
    return handleRouteError(error, 'Support settings are unavailable.');
  }
}
