// Phase 1 of the hybrid offline-first work: identity, ownership policy, event
// envelope, transactional outbox and inbox. Runs as a `local` shop server.
process.env.SYNC_NODE_ROLE = 'local';

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import { ensureProductVariantsSchema, ensureStandardVariant } from '../../lib/product-variants.js';
import { openBusinessDay } from '../../lib/business-days.js';
import { getNepaliDateString } from '../../lib/time-utils.js';
import { ensureAccountingSchema } from '../../lib/accounting.js';
import { holdSale, checkoutSale, ensureRetailSalesSchema } from '../../lib/retail-sales.js';
import { ensureRetailInventorySchema, receiveStock, getDefaultLocation } from '../../lib/retail-inventory.js';
import { ensureRetailReturnsSchema } from '../../lib/retail-returns.js';
import { voidSale } from '../../lib/retail-void.js';
import { uuidv7, isUuid } from '../../lib/sync/ids.js';
import { canonicalJson, eventHash, validateEnvelope, compatibility, EVENT_TYPES } from '../../lib/sync/envelope.js';
import { DATA_OWNERSHIP, DOCUMENT_SERIES, OFFLINE_CAPABILITIES, OWNERS, mayWrite, mayIssueDocumentNumber, offlineDecision } from '../../lib/sync/policy.js';
import { getNodeIdentity, resetSyncCaches, ensureSyncSchema } from '../../lib/sync/store.js';
import { recordSyncEvent, pendingOutbox, markAcked, markSendFailed, outboxStats, rowToEnvelope } from '../../lib/sync/outbox.js';
import { applyInboundBatch, applyInboundTransaction, registerInboundHandler, inboxStats, ACK_STATUSES } from '../../lib/sync/inbox.js';

const tmp = (name) => path.join(os.tmpdir(), `sync-${name}-${process.pid}-${Date.now()}.db`);
const files = [];
function openDb(name) {
  const file = tmp(name);
  files.push(file);
  return new PosDatabase(file);
}
const shop = openDb('shop');
const cloud = openDb('cloud');
const admin = { id: 1, role: 'admin' };
let day;
let location;
let seq = 0;

test.after(async () => {
  for (const db of [shop, cloud]) { try { await db.close(); } catch {} }
  for (const file of files) for (const suffix of ['', '-shm', '-wal']) { try { fs.unlinkSync(`${file}${suffix}`); } catch {} }
});

async function product({ price = 100, cost = 40, stock = 10 } = {}) {
  const category = await shop.get('SELECT id FROM product_categories ORDER BY id LIMIT 1');
  const id = (await shop.run('INSERT INTO products (name,category_id,base_price,is_available) VALUES (?,?,?,1)', [`Sync item ${++seq}`, category.id, price])).lastInsertRowid;
  const [variant] = await ensureStandardVariant(shop, id, { price, stockUnit: 'pcs' });
  if (stock > 0) await receiveStock(shop, { variantId: variant.id, locationId: location.id, quantity: stock, unitCost: cost, movementType: 'OPENING_STOCK', referenceType: 'sync_fixture', referenceId: seq, businessDayId: day.id });
  return { id, variantId: variant.id, price };
}

async function sell(item, quantity, key = null) {
  const lines = [{ variant_id: item.variantId, quantity }];
  const held = await holdSale(shop, { lines, cashierId: admin.id });
  const amount = item.price * quantity;
  return checkoutSale(shop, held.id, { lines, payments: [{ method: 'cash', amount, cash_tendered: amount }], cashierId: admin.id, idempotencyKey: key || `sync-${held.id}-${Date.now()}` });
}

const outboxRows = (db = shop) => db.all('SELECT * FROM sync_outbox ORDER BY origin_seq');
const lastSeq = async () => Number((await shop.get('SELECT MAX(origin_seq) AS s FROM sync_outbox')).s || 0);

/* ---------------------------------------------------------------- pure parts */

test('global ids are UUIDv7, unique and increasing within a millisecond', () => {
  const ids = Array.from({ length: 2000 }, () => uuidv7(1_700_000_000_000));
  assert.ok(ids.every(isUuid));
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), ids, 'same-millisecond ids keep their order');
  assert.equal(ids[0][14], '7');
});

test('the envelope hash covers the payload and identity; any change is detected', () => {
  assert.equal(canonicalJson({ b: 1, a: { d: [2, 1], c: null } }), canonicalJson({ a: { c: null, d: [2, 1] }, b: 1 }));
  const envelope = {
    event_id: uuidv7(), transaction_id: uuidv7(), origin_node: uuidv7(), origin_seq: 1, event_type: 'sync.test', entity_type: 'test',
    entity_gid: null, schema_version: 1, envelope_version: 1, depends_on: [], payload: { amount_cents: 150000 },
  };
  envelope.payload_hash = eventHash(envelope);
  assert.deepEqual(validateEnvelope(envelope), []);
  assert.match(validateEnvelope({ ...envelope, payload: { amount_cents: 1500000 } }).join(' '), /Integrity check failed/);
  assert.match(validateEnvelope({ ...envelope, origin_seq: 2 }).join(' '), /Integrity/);
  assert.match(validateEnvelope({ ...envelope, origin_seq: 0 }).join(' '), /origin_seq/);
  assert.equal(compatibility({ ...envelope, schema_version: 2 }).ok, false, 'a newer payload version waits for an upgrade');
  assert.equal(compatibility({ ...envelope, envelope_version: 9 }).ok, false);
  assert.equal(compatibility({ ...envelope, event_type: 'future.thing' }).ok, false);
});

test('ownership: every domain has one owner, and each document series one issuer', () => {
  const tables = new Set();
  for (const file of fs.readdirSync('migrations').filter((f) => f.endsWith('.sql'))) {
    for (const match of fs.readFileSync(path.join('migrations', file), 'utf8').matchAll(/create table (?:if not exists )?(?:public\.)?([a-z_]+)/gi)) tables.add(match[1].toLowerCase());
  }
  const seen = new Set();
  for (const row of DATA_OWNERSHIP) {
    assert.ok(OWNERS.includes(row.owner), `${row.domain} has a valid owner`);
    assert.ok(!seen.has(row.domain), `${row.domain} is listed once`);
    seen.add(row.domain);
    for (const table of row.tables) assert.ok(tables.has(table), `${row.domain}: table ${table} exists in migrations`);
  }
  for (const type of Object.values(EVENT_TYPES)) assert.ok(seen.has(type.domain), `event domain ${type.domain} has an owner`);
  const prefixes = Object.values(DOCUMENT_SERIES).map((s) => s.prefix);
  assert.equal(new Set(prefixes).size, prefixes.length, 'no two series share a prefix');
  assert.equal(mayIssueDocumentNumber('local', 'retail_sale'), true);
  assert.equal(mayIssueDocumentNumber('cloud', 'retail_sale'), false, 'the cloud never prints shop invoice numbers');
  assert.equal(mayIssueDocumentNumber('local', 'retail_online_order'), false);
  assert.equal(mayIssueDocumentNumber('standalone', 'retail_online_order'), true);
  assert.equal(mayWrite('cloud', 'inventory_movements'), false, 'only the inventory authority moves stock');
  assert.equal(mayWrite('local', 'online_orders'), false);
  assert.equal(mayWrite('local', 'catalog'), false, 'catalog edits go to the central authority');
  assert.equal(mayWrite('local', 'customer_profiles'), true, 'versioned records are editable on both');
  assert.equal(mayWrite('standalone', 'online_orders'), true);
});

test('offline capability matrix', () => {
  assert.equal(offlineDecision('pos_sale').allowed, true);
  assert.equal(offlineDecision('store_credit_redeem').policy, 'safeguarded');
  for (const id of ['permission_change', 'price_change', 'online_payment_approval', 'authority_transfer', 'destructive_db']) {
    const decision = offlineDecision(id);
    assert.equal(decision.allowed, false, `${id} is restricted offline`);
    assert.ok(decision.reason, `${id} explains why`);
  }
  assert.equal(offlineDecision('no_such_thing').allowed, false, 'unknown operations are refused');
  assert.ok(OFFLINE_CAPABILITIES.filter((c) => c.policy === 'safeguarded').every((c) => c.requires), 'each safeguard names its limit');
});

test('migration 010 and the SQLite schema define the same tables and columns', async () => {
  const sql = fs.readFileSync('migrations/010_sync_foundation.sql', 'utf8');
  const probe = openDb('schema');
  await ensureSyncSchema(probe);
  for (const [, table, body] of sql.matchAll(/CREATE TABLE IF NOT EXISTS (\w+) \(([\s\S]*?)\n\);/g)) {
    const pgColumns = body.split('\n').map((line) => line.trim().split(/\s+/)[0]).filter((name) => /^[a-z_]+$/.test(name) && !['primary', 'unique', 'check'].includes(name));
    const sqliteColumns = (await probe.all(`PRAGMA table_info(${table})`)).map((c) => c.name);
    assert.deepEqual([...sqliteColumns].sort(), [...pgColumns].sort(), `${table} columns match`);
  }
  await probe.close();
});

/* -------------------------------------------------------------------- outbox */

test('setup a local shop server', async () => {
  await ensureAccountingSchema(shop);
  await ensureProductVariantsSchema(shop);
  await ensureRetailInventorySchema(shop);
  await ensureRetailSalesSchema(shop);
  await ensureRetailReturnsSchema(shop);
  day = await openBusinessDay(shop, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: 1, full_name: 'Admin', role: 'admin' });
  location = await getDefaultLocation(shop);
  if (!(await shop.get('SELECT id FROM product_categories LIMIT 1'))) await shop.run("INSERT INTO product_categories (name, display_order) VALUES ('Sync', 1)");
  const identity = await getNodeIdentity(shop);
  assert.equal(identity.role, 'local');
  assert.ok(isUuid(identity.nodeId));
});

test('a sale records its movements, journal and document as one origin transaction', async () => {
  const item = await product({ price: 1500 });
  const before = await lastSeq();
  const sale = await sell(item, 1);
  const rows = (await outboxRows()).filter((r) => r.origin_seq > before);
  const types = rows.map((r) => r.event_type);
  assert.ok(types.includes('inventory.movement'), 'stock movement captured');
  assert.ok(types.includes('journal.posted'), 'sale journal captured');
  assert.equal(types[types.length - 1], 'retail_sale.completed', 'the document closes the transaction');
  assert.equal(new Set(rows.map((r) => r.transaction_id)).size, 1, 'all share one transaction id');
  rows.forEach((row, i) => assert.equal(Number(row.origin_seq), before + 1 + i, 'sequence numbers are consecutive'));
  for (const row of rows) assert.deepEqual(validateEnvelope(rowToEnvelope(row)), [], `${row.event_type} passes integrity`);

  const doc = rowToEnvelope(rows[rows.length - 1]);
  assert.equal(doc.payload.row.sale_number, sale.sale_number, 'friendly invoice number kept');
  assert.ok(isUuid(doc.entity_gid));
  assert.equal(doc.payload.children.retail_sale_lines.length, 1);
  assert.ok(isUuid(doc.payload.children.retail_sale_lines[0].refs.variant_id), 'foreign keys travel as global ids');
  const movement = rowToEnvelope(rows.find((r) => r.event_type === 'inventory.movement'));
  assert.equal(Number(movement.payload.movement.quantity), -1);
  assert.ok(Number(movement.payload.movement.total_cost) > 0, 'the exact carrying value travels with the movement');
  const journal = rowToEnvelope(rows.find((r) => r.event_type === 'journal.posted'));
  const debit = journal.payload.lines.reduce((s, l) => s + Number(l.debit), 0);
  const credit = journal.payload.lines.reduce((s, l) => s + Number(l.credit), 0);
  assert.equal(Math.round(debit * 100), Math.round(credit * 100), 'the journal travels balanced');
  assert.ok(journal.payload.lines.every((l) => l.account_code), 'accounts travel by code');
});

test('a retried checkout records nothing new', async () => {
  const item = await product({ price: 200 });
  const key = `retry-${Date.now()}`;
  const sale = await sell(item, 1, key);
  const count = (await outboxRows()).length;
  const again = await checkoutSale(shop, sale.id, { payments: [{ method: 'cash', amount: 200, cash_tendered: 200 }], cashierId: admin.id, idempotencyKey: key });
  assert.equal(again.id, sale.id);
  assert.equal((await outboxRows()).length, count);
});

test('a failed or rolled-back transaction leaves no event and no sequence gap', async () => {
  const item = await product({ price: 100, stock: 1 });
  const before = await lastSeq();
  await assert.rejects(sell(item, 5));
  await assert.rejects(shop.transaction(async (tx) => {
    await recordSyncEvent(tx, { eventType: 'sync.test', payload: { n: 1 }, idempotencyKey: `rollback-${Date.now()}` });
    throw new Error('business failure');
  }), /business failure/);
  assert.equal(await lastSeq(), before);
  await shop.transaction((tx) => recordSyncEvent(tx, { eventType: 'sync.test', payload: { n: 2 }, idempotencyKey: `after-${Date.now()}` }));
  assert.equal(await lastSeq(), before + 1, 'the next event takes the next number: no gap');
});

test('events can only be recorded inside the business transaction', async () => {
  await assert.rejects(recordSyncEvent(shop, { eventType: 'sync.test', payload: {}, idempotencyKey: 'outside' }), /inside the business transaction/);
  // Stock received outside any transaction is wrapped so the movement and its event commit together.
  const before = await lastSeq();
  await product({ price: 50, stock: 3 });
  const rows = (await outboxRows()).filter((r) => r.origin_seq > before);
  assert.equal(rows.filter((r) => r.event_type === 'inventory.movement').length, 1);
});

test('a void records the return and the voided sale, with reversing journals', async () => {
  const item = await product({ price: 300 });
  const sale = await sell(item, 1);
  const before = await lastSeq();
  await voidSale(shop, sale.id, { cashierId: admin.id, approverId: admin.id, reason: 'Wrong item scanned' });
  const types = (await outboxRows()).filter((r) => r.origin_seq > before).map((r) => r.event_type);
  assert.ok(types.includes('retail_return.posted'));
  assert.ok(types.includes('retail_sale.voided'));
  assert.ok(types.includes('inventory.movement'), 'stock coming back is a movement, not a balance overwrite');
  assert.ok(types.includes('journal.posted'));
});

test('the send queue never splits a transaction and backs off in order', async () => {
  const all = await pendingOutbox(shop, { limit: 500 });
  const first = await pendingOutbox(shop, { limit: 3 });
  const lastTx = first[first.length - 1].transaction_id;
  assert.equal(first.filter((e) => e.transaction_id === lastTx).length, all.filter((e) => e.transaction_id === lastTx).length, 'whole transaction included');
  await markSendFailed(shop, [all[0].event_id], new Error('cloud unreachable'), { now: Date.now() });
  assert.deepEqual(await pendingOutbox(shop, { limit: 50 }), [], 'nothing jumps the queue while the head waits');
  const later = new Date(Date.now() + 60_000).toISOString();
  assert.ok((await pendingOutbox(shop, { limit: 50, now: later })).length > 0, 'retried after the backoff');
});

test('role mismatch: a database never runs under the wrong identity', async () => {
  process.env.SYNC_NODE_ROLE = 'cloud';
  resetSyncCaches();
  try {
    await assert.rejects(getNodeIdentity(shop), /belongs to the local server/);
  } finally {
    process.env.SYNC_NODE_ROLE = 'local';
    resetSyncCaches();
  }
});

test('standalone servers record nothing', async () => {
  process.env.SYNC_NODE_ROLE = 'standalone';
  resetSyncCaches();
  try {
    const count = (await outboxRows()).length;
    const category = await shop.get('SELECT id FROM product_categories ORDER BY id LIMIT 1');
    const id = (await shop.run('INSERT INTO products (name,category_id,base_price,is_available) VALUES (?,?,?,1)', ['Standalone', category.id, 10])).lastInsertRowid;
    const [variant] = await ensureStandardVariant(shop, id, { price: 10, stockUnit: 'pcs' });
    await receiveStock(shop, { variantId: variant.id, locationId: location.id, quantity: 1, unitCost: 5, movementType: 'OPENING_STOCK', referenceType: 'sync_fixture', referenceId: 9999, businessDayId: day.id });
    assert.equal((await outboxRows()).length, count);
  } finally {
    process.env.SYNC_NODE_ROLE = 'local';
    resetSyncCaches();
  }
});

/* --------------------------------------------------------------------- inbox */

const effects = [];
function testHandler(failOn = null) {
  return async (tx, envelope) => {
    if (failOn && failOn(envelope)) throw new Error('handler failed');
    await tx.run('CREATE TABLE IF NOT EXISTS sync_test_effects (event_id TEXT PRIMARY KEY, n INTEGER)');
    await tx.run('INSERT INTO sync_test_effects (event_id, n) VALUES (?, ?)', [envelope.event_id, envelope.payload.n ?? null]);
  };
}
const effectCount = async () => { await cloud.run('CREATE TABLE IF NOT EXISTS sync_test_effects (event_id TEXT PRIMARY KEY, n INTEGER)'); return Number((await cloud.get('SELECT COUNT(*) AS c FROM sync_test_effects')).c); };

/** Origin-side helper: record `count` test events in one shop transaction. */
async function shopTransaction(count = 1, extra = {}) {
  return shop.transaction(async (tx) => {
    const out = [];
    for (let i = 0; i < count; i += 1) out.push(await recordSyncEvent(tx, { eventType: 'sync.test', payload: { n: i, ...extra }, idempotencyKey: `t-${uuidv7()}` }));
    return out;
  });
}

test('inbox: applies once, in order; redelivery and lost acknowledgements are harmless', async () => {
  // Bring the receiver to the shop's current position so only new test transactions matter.
  const unregister = registerInboundHandler('sync.test', testHandler());
  const passthrough = ['journal.posted', 'inventory.movement', 'retail_sale.completed', 'retail_sale.voided', 'retail_return.posted', 'journal.source_cleared']
    .map((type) => registerInboundHandler(type, async () => {}));
  try {
    const backlog = await pendingOutbox(shop, { limit: 500, now: new Date(Date.now() + 3_600_000).toISOString() });
    const results = await applyInboundBatch(cloud, backlog);
    assert.ok(results.every((r) => r.status === 'applied'), JSON.stringify(results.filter((r) => r.status !== 'applied')));
    await markAcked(shop, results.flatMap((r) => r.event_ids));
    assert.equal((await outboxStats(shop)).pending, 0);

    const before = await effectCount();
    const [event] = await shopTransaction(1);
    assert.equal((await applyInboundTransaction(cloud, [event])).status, 'applied');
    // The acknowledgement is lost: the shop sends again. And again.
    assert.equal((await applyInboundTransaction(cloud, [event])).status, 'duplicate');
    assert.equal((await applyInboundBatch(cloud, [event]))[0].status, 'duplicate');
    assert.ok(ACK_STATUSES.includes('duplicate'));
    assert.equal(await effectCount(), before + 1, 'exactly one business effect');
  } finally {
    unregister();
    passthrough.forEach((fn) => fn());
  }
});

test('inbox: a transaction arriving before an earlier one waits, then applies in order', async () => {
  const unregister = registerInboundHandler('sync.test', testHandler());
  try {
    const before = await effectCount();
    const [sale] = await shopTransaction(1, { what: 'sale' });
    const [refund] = await shopTransaction(1, { what: 'refund' });
    const early = await applyInboundTransaction(cloud, [refund]);
    assert.equal(early.status, 'deferred');
    assert.match(early.reason, /Waiting for event/);
    assert.equal(await effectCount(), before, 'nothing applied out of order');
    const results = await applyInboundBatch(cloud, [sale]);
    assert.equal(results[0].status, 'applied');
    assert.equal(await effectCount(), before + 2, 'the waiting refund applied after its sale');
    assert.equal((await applyInboundTransaction(cloud, [refund])).status, 'duplicate');
  } finally { unregister(); }
});

test('inbox: a multi-event transaction is all or nothing; repeated failure quarantines', async () => {
  let failing = true;
  const unregister = registerInboundHandler('sync.test', testHandler((e) => failing && e.payload.n === 1));
  try {
    const before = await effectCount();
    const group = await shopTransaction(2);
    const checkpoint = (await inboxStats(cloud)).checkpoints[0].appliedThrough;
    const first = await applyInboundTransaction(cloud, group);
    assert.equal(first.status, 'failed');
    assert.equal(await effectCount(), before, 'the first event\'s effect rolled back with the second');
    assert.equal((await inboxStats(cloud)).checkpoints[0].appliedThrough, checkpoint, 'checkpoint unchanged');
    for (let i = 0; i < 3; i += 1) await applyInboundTransaction(cloud, group);
    const last = await applyInboundTransaction(cloud, group);
    assert.equal(last.status, 'quarantined');
    const incidents = await cloud.all(`SELECT * FROM sync_incidents WHERE kind = 'apply_failed'`);
    assert.equal(incidents.length, 1, 'the Conflict Resolution Center sees it');
    // Later events from the same origin wait behind it: history is never skipped.
    const [next] = await shopTransaction(1);
    failing = false;
    assert.equal((await applyInboundTransaction(cloud, [next])).status, 'deferred');
    assert.equal((await applyInboundTransaction(cloud, group)).status, 'quarantined', 'quarantine holds until an administrator acts');
  } finally { unregister(); }
});

test('inbox: tampering, sequence reuse and malformed groups are rejected and logged', async () => {
  const fresh = openDb('cloud2');
  const unregister = registerInboundHandler('sync.test', testHandler());
  try {
    const [event] = await shopTransaction(1);
    const tampered = { ...event, payload: { ...event.payload, n: 999 } };
    assert.equal((await applyInboundTransaction(fresh, [tampered])).status, 'rejected');
    const forged = { ...event, event_id: uuidv7() };
    forged.payload_hash = eventHash(forged);
    // The genuine event takes the slot first (as a deferred arrival), then a forged one claims the same sequence.
    await applyInboundTransaction(fresh, [event]);
    assert.equal((await applyInboundTransaction(fresh, [forged])).status, 'rejected');
    const kinds = (await fresh.all('SELECT kind FROM sync_incidents')).map((r) => r.kind);
    assert.ok(kinds.includes('integrity') && kinds.includes('equivocation'));
    const [a] = await shopTransaction(1);
    const [b] = await shopTransaction(1);
    assert.equal((await applyInboundTransaction(fresh, [a, b])).status, 'rejected', 'two transactions are not one');
  } finally { unregister(); await fresh.close(); }
});

test('inbox: newer formats and unknown dependencies wait instead of failing', async () => {
  const fresh = openDb('cloud3');
  const unregister = registerInboundHandler('sync.test', testHandler());
  try {
    await getNodeIdentity(fresh);
    const node = uuidv7();
    const make = (s, extra = {}) => {
      const e = { event_id: uuidv7(), transaction_id: uuidv7(), origin_node: node, origin_seq: s, event_type: 'sync.test', entity_type: 'test', entity_gid: null, schema_version: 1, envelope_version: 1, depends_on: [], payload: { n: s }, ...extra };
      e.payload_hash = eventHash(e);
      return e;
    };
    const newer = make(1, { schema_version: 2 });
    assert.match((await applyInboundTransaction(fresh, [newer])).reason, /newer application version/);
    // A different origin whose first transaction depends on an event not yet received.
    const dependent = make(1, { origin_node: uuidv7(), depends_on: [uuidv7()] });
    const waiting = await applyInboundTransaction(fresh, [dependent]);
    assert.equal(waiting.status, 'deferred');
    assert.match(waiting.reason, /Waiting for event/);
  } finally { unregister(); await fresh.close(); }
});

test('inbox: real sale events wait until Phase 3 handlers exist', async () => {
  const fresh = openDb('cloud4');
  await getNodeIdentity(fresh);
  const item = await product({ price: 400 });
  const before = await lastSeq();
  await sell(item, 1);
  // Replay the shop's whole history so the sale's transaction is next in sequence.
  const history = (await outboxRows()).map(rowToEnvelope);
  const results = await applyInboundBatch(fresh, history);
  const saleResult = results.find((r) => r.event_ids.some((id) => history.find((e) => e.event_id === id && e.origin_seq > before)));
  assert.equal(saleResult.status, 'deferred');
  assert.match(results[0].reason, /cannot apply/);
  assert.equal(Number((await fresh.get('SELECT COUNT(*) AS n FROM sync_inbox')).n), history.length, 'held durably, not lost');
  await fresh.close();
});
