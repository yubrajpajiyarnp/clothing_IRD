'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { apiJson } from '@/lib/authed-fetch';

export const releaseNotesPath = '/admin/release-notes';
const readEvent = 'shop99:release-notes-read';

// The newest archived release (from the server); one request per page load.
let latestKey = null;
let latestRequest = null;

function readKey(userId) {
  return `shop99:release-notes-read:${userId}`;
}

function subscribe(listener) {
  window.addEventListener(readEvent, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(readEvent, listener);
    window.removeEventListener('storage', listener);
  };
}

/** The Release Notes page already has the latest key; share it with the sidebar. */
export function setLatestReleaseKey(key) {
  if (key === latestKey) return;
  latestKey = key || null;
  window.dispatchEvent(new Event(readEvent));
}

export function useUnreadRelease(userId) {
  useEffect(() => {
    if (!userId || latestRequest) return;
    latestRequest = apiJson('/api/admin/release-notes?summary=1')
      .then((data) => setLatestReleaseKey(data?.latest_key))
      .catch(() => { latestRequest = null; });
  }, [userId]);
  return useSyncExternalStore(subscribe, () => {
    if (!userId || !latestKey) return false;
    try { return localStorage.getItem(readKey(userId)) !== latestKey; } catch { return false; }
  }, () => false);
}

export function markLatestReleaseRead(userId, key = latestKey) {
  if (!userId || !key) return;
  try {
    localStorage.setItem(readKey(userId), key);
    window.dispatchEvent(new Event(readEvent));
  } catch {
    // The page remains usable when browser storage is unavailable.
  }
}
