/**
 * The branch header of the API request being handled, for code far below the
 * route (postJournal) that has no request object. requireAuth records it
 * synchronously, before its first await, so it belongs to that request's async
 * chain only. It is a raw value: users of it must validate it against the
 * acting user's access (see lib/locations/journal-branch.js).
 */
import { AsyncLocalStorage } from 'node:async_hooks';

const store = new AsyncLocalStorage();

export function enterRequestContext(request) {
  try {
    store.enterWith({ locationScope: request?.headers?.get?.('x-location-scope') || null });
  } catch {
    // No request headers (internal callers): nothing to record.
  }
}

export function requestLocationScope() {
  return store.getStore()?.locationScope || null;
}
