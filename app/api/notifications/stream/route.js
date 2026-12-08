import Database from '@/lib/db/index.js';
import { requireAuth } from '@/lib/api-guard.js';
import { logger } from '@/lib/logger.js';
import { STAFF_ROLES } from '@/lib/notification-speech.js';
import { getNotificationSettings, latestNotificationId, listNotifications, unreadCount, visibleKinds } from '@/lib/transaction-notifications.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const POLL_MS = 1500;
const HEARTBEAT_MS = 15000;
// Short-lived streams: the client reconnects from its cursor. This keeps
// cPanel/Passenger workers free and survives proxies that cut idle requests.
const LIFETIME_MS = 55000;
// Visibility is re-read periodically so a permission change takes effect.
const REFRESH_KINDS_MS = 30000;

/**
 * Server-sent events over a streamed fetch (the client sends its bearer
 * token, which EventSource cannot). Every worker reads committed rows from
 * the database, so delivery works across processes and devices.
 */
export async function GET(request) {
  const auth = await requireAuth(request, { roles: STAFF_ROLES });
  if (auth.error) return auth.error;
  const db = Database.getInstance();
  const url = new URL(request.url);
  const requested = Number(url.searchParams.get('after'));
  let cursor = Number.isSafeInteger(requested) && requested >= 0 ? requested : await latestNotificationId(db);
  let kinds = await visibleKinds(db, auth.user, await getNotificationSettings(db));
  const encoder = new TextEncoder();
  let closed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event, data) => {
        if (closed) return;
        try { controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)); } catch { closed = true; }
      };
      const close = () => {
        if (closed) return;
        closed = true;
        try { controller.close(); } catch { /* already closed */ }
      };
      request.signal?.addEventListener('abort', close);
      // Padding defeats proxies that buffer the first few kilobytes.
      controller.enqueue(encoder.encode(`:${' '.repeat(2048)}\n\n`));
      send('ready', { cursor, kinds, unread: await unreadCount(db, auth.user, kinds) });
      const started = Date.now();
      let lastBeat = started;
      let lastKinds = started;
      while (!closed && Date.now() - started < LIFETIME_MS) {
        await new Promise((resolve) => setTimeout(resolve, POLL_MS));
        if (closed) break;
        try {
          if (Date.now() - lastKinds > REFRESH_KINDS_MS) {
            kinds = await visibleKinds(db, auth.user, await getNotificationSettings(db));
            lastKinds = Date.now();
          }
          const items = await listNotifications(db, auth.user, { kinds, after: cursor, limit: 50 });
          if (items.length) {
            cursor = items[items.length - 1].id;
            send('notifications', { items, cursor, unread: await unreadCount(db, auth.user, kinds) });
            lastBeat = Date.now();
          } else {
            // Rows this user cannot see still advance the cursor.
            const latest = await latestNotificationId(db);
            if (latest > cursor) cursor = latest;
            if (Date.now() - lastBeat > HEARTBEAT_MS) { send('ping', { cursor }); lastBeat = Date.now(); }
          }
        } catch (error) {
          logger.warn('notification_stream_poll_failed', { message: error?.message });
          send('ping', { cursor });
        }
      }
      send('bye', { cursor });
      close();
    },
    cancel() { closed = true; },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
