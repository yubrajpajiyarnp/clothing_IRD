import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import {
  KIND_IDS, LANGUAGES, METHOD_GROUPS, NOTIFICATION_KINDS, PHRASE_IDS, PHRASE_LABELS, DEFAULT_PHRASES, STAFF_ROLES,
} from '@/lib/notification-speech.js';
import { defaultNotificationSettings, getNotificationSettings, saveNotificationSettings } from '@/lib/transaction-notifications.js';

const access = { roles: ['admin'] };

function catalog() {
  return {
    kinds: KIND_IDS.map((id) => ({ id, label: NOTIFICATION_KINDS[id].label, permission: NOTIFICATION_KINDS[id].permission })),
    roles: STAFF_ROLES,
    methods: Object.entries(METHOD_GROUPS).map(([id, label]) => ({ id, label })),
    languages: LANGUAGES,
    phrases: PHRASE_IDS.map((id) => ({ id, label: PHRASE_LABELS[id] })),
    defaultPhrases: DEFAULT_PHRASES,
    defaults: defaultNotificationSettings(),
  };
}

export async function GET(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    return NextResponse.json({ settings: await getNotificationSettings(Database.getInstance()), catalog: catalog() });
  } catch (error) {
    return handleRouteError(error, 'Could not load notification settings.');
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAuth(request, access);
    if (auth.error) return auth.error;
    const body = await request.json().catch(() => null);
    return NextResponse.json({ settings: await saveNotificationSettings(Database.getInstance(), body?.settings) });
  } catch (error) {
    return handleRouteError(error, 'Could not save notification settings.');
  }
}
