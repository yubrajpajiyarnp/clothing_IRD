'use client';

import { useSyncExternalStore } from 'react';
import history from '@/data/release-notes.json';

export const releaseNotesPath = '/admin/release-notes';
export const releaseNotes = [...history].sort((a, b) => b.date.localeCompare(a.date));
export const latestReleaseId = releaseNotes[0]?.id;
const readEvent = 'shop99:release-notes-read';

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

export function useUnreadRelease(userId) {
  return useSyncExternalStore(subscribe, () => {
    if (!userId || !latestReleaseId) return false;
    try { return localStorage.getItem(readKey(userId)) !== latestReleaseId; } catch { return false; }
  }, () => false);
}

export function markLatestReleaseRead(userId) {
  if (!userId || !latestReleaseId) return;
  try {
    localStorage.setItem(readKey(userId), latestReleaseId);
    window.dispatchEvent(new Event(readEvent));
  } catch {
    // The page remains usable when browser storage is unavailable.
  }
}
