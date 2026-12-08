import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { STAFF_ROLES } from '@/lib/notification-speech.js';
import {
  getNotificationSettings, latestNotificationId, listNotifications, markAllNotificationsRead, markNotificationsRead,
  unreadCount, visibleKinds,
} from '@/lib/transaction-notifications.js';

const access = { roles: STAFF_ROLES };
const noStore = { 'Cache-Control': 'no-store, max-age=0' };

/** Playback settings every staff device needs; recipients stay server-side. */
function playbackConfig(settings, kinds) {
  const { voice, sound, visual, volume, rate, language, voiceName, formats, methods, quiet } = settings;
  return { voice, sound, visual, volume, rate, language, voiceName, formats, methods, quiet,
    speakKinds: kinds.filter((kind) => settings.kinds[kind]?.speak) };
}

/**
 * Notifications visible to the signed-in staff member.
 * `after=<id>` returns newer rows oldest-first (the polling fallback);
 * otherwise newest-first history with filters and `before` paging.
 */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    const url = new URL(request.url);
    const param = (key) => url.searchParams.get(key) || null;
    const settings = await getNotificationSettings(db);
    const kinds = await visibleKinds(db, auth.user, settings);
    const items = await listNotifications(db, auth.user, {
      kinds, after: param('after'), before: param('before'), limit: param('limit'), kind: param('kind'),
      direction: param('direction'), from: param('from'), to: param('to'), q: param('q'), unread: param('unread') === '1',
    });
    return NextResponse.json({
      items, kinds, unread: await unreadCount(db, auth.user, kinds), latestId: await latestNotificationId(db),
      config: playbackConfig(settings, kinds),
    }, { headers: noStore });
  } catch (error) {
    return handleRouteError(error, 'Could not load notifications.');
  }
}

/** { ids: [..] } marks some read; { all: true } marks everything up to now. */
export async function POST(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    const body = await request.json().catch(() => ({}));
    if (body?.all) await markAllNotificationsRead(db, auth.user);
    else await markNotificationsRead(db, auth.user, body?.ids);
    return NextResponse.json({ unread: await unreadCount(db, auth.user) }, { headers: noStore });
  } catch (error) {
    return handleRouteError(error, 'Could not update notifications.');
  }
}
