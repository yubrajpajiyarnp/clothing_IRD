/**
 * Per-transaction context. Both database adapters run every db.transaction()
 * body inside one of these, so code deep in a service (the sync outbox) can tell
 * which database transaction it is in without threading an argument through.
 * Nested transactionScope() calls share the outer context because they do not
 * open a new transaction.
 */
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

const store = new AsyncLocalStorage();

export function runInTransactionContext(fn) {
  const existing = store.getStore();
  if (existing) return fn();
  return store.run({ id: randomUUID(), startedAt: Date.now() }, fn);
}

/** The open transaction's context, or null outside a transaction. */
export function currentTransactionContext() {
  return store.getStore() || null;
}
