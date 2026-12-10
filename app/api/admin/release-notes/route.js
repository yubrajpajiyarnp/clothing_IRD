import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { listArchivedReleases, syncReleaseArchive, unarchivedReleases } from '@/lib/release-notes/archive.js';

/**
 * GET: the archived releases, newest first (admin only). ?summary=1 returns only the
 * latest release key, for the sidebar's "New" dot. Release notes are not location
 * data, so the route needs no branch scope.
 */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'], locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    const { source, archive } = await syncReleaseArchive(db);
    let releases;
    let archived = archive === 'ok';
    try {
      releases = archived ? await listArchivedReleases(db) : await unarchivedReleases();
    } catch {
      archived = false;
      releases = await unarchivedReleases();
    }
    const latest = releases[0] || null;
    if (new URL(request.url).searchParams.get('summary') === '1') {
      return NextResponse.json({ latest_key: latest?.key || null });
    }
    return NextResponse.json({
      latest_key: latest?.key || null,
      latest_version: releases.find((r) => r.version)?.version || null,
      archived,
      source: { status: source?.status || 'unknown', errors: (source?.errors || []).slice(0, 20), skipped: source?.skipped || [] },
      releases,
    });
  } catch (error) {
    return handleRouteError(error, 'Could not load release notes.');
  }
}
