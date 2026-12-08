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
import { paySupplier } from '../../lib/accounting-suppliers.js';
import { holdSale, checkoutSale, ensureRetailSalesSchema } from '../../lib/retail-sales.js';
import { ensureRetailInventorySchema, receiveStock, getDefaultLocation } from '../../lib/retail-inventory.js';
import { createReturn, postReturn, ensureRetailReturnsSchema } from '../../lib/retail-returns.js';
import { ensureRetailPurchasingSchema } from '../../lib/retail-purchasing.js';
import { adjustStoreCredit } from '../../lib/retail-store-credit.js';
import { collectRetailCredits } from '../../lib/retail-receivables.js';
import { voidSale } from '../../lib/retail-void.js';
import { amountWords, numberToWords, renderAnnouncement } from '../../lib/notification-speech.js';
import {
  getNotificationSettings, listNotifications, markAllNotificationsRead, markNotificationsRead, recordTransactionEvent,
  saveNotificationSettings, unreadCount, visibleKinds,
} from '../../lib/transaction-notifications.js';

const file = path.join(os.tmpdir(), `tx-notifications-${process.pid}-${Date.now()}.db`);
const db = new PosDatabase(file);
const admin = { id: 1, role: 'admin' };
let day;
let location;
let seq = 0;

test.after(async () => {
  try { await db.close(); } catch {}
  for (const suffix of ['', '-shm', '-wal']) try { fs.unlinkSync(`${file}${suffix}`); } catch {}
});

async function product({ price = 100, cost = 40, stock = 20 } = {}) {
  const category = await db.get('SELECT id FROM product_categories ORDER BY id LIMIT 1');
  const id = (await db.run('INSERT INTO products (name,category_id,base_price,is_available) VALUES (?,?,?,1)', [`Soundbox ${++seq}`, category.id, price])).lastInsertRowid;
  const [variant] = await ensureStandardVariant(db, id, { price, stockUnit: 'pcs' });
  if (stock > 0) await receiveStock(db, { variantId: variant.id, locationId: location.id, quantity: stock, unitCost: cost, movementType: 'OPENING_STOCK', referenceType: 'soundbox_fixture', referenceId: seq, businessDayId: day.id });
  return { id, variantId: variant.id, price };
}

async function checkout(item, quantity, payments, extra = {}) {
  const lines = [{ variant_id: item.variantId, quantity }];
  const held = await holdSale(db, { lines, cashierId: admin.id, customerId: extra.customerId });
  return checkoutSale(db, held.id, {
    lines, payments: payments.map((p) => (p.method === 'cash' ? { ...p, cash_tendered: p.cash_tendered ?? p.amount } : p)),
    cashierId: admin.id, customerId: extra.customerId, allowCredit: true, idempotencyKey: extra.key || `soundbox-${held.id}-${Date.now()}`,
  });
}

const eventFor = (key) => db.get('SELECT * FROM transaction_notifications WHERE event_key = ?', [key]);
const countFor = async (key) => Number((await db.get('SELECT COUNT(*) AS n FROM transaction_notifications WHERE event_key = ?', [key])).n);

test('setup', async () => {
  await ensureAccountingSchema(db);
  await ensureProductVariantsSchema(db);
  await ensureRetailInventorySchema(db);
  await ensureRetailSalesSchema(db);
  await ensureRetailReturnsSchema(db);
  await ensureRetailPurchasingSchema(db);
  day = await openBusinessDay(db, { business_date: getNepaliDateString(), opening_cash: 0 }, { id: 1, full_name: 'Admin', role: 'admin' });
  location = await getDefaultLocation(db);
  if (!(await db.get('SELECT id FROM product_categories LIMIT 1'))) await db.run("INSERT INTO product_categories (name, display_order) VALUES ('Soundbox', 1)");
  if (!(await db.get('SELECT id FROM customers LIMIT 1'))) await db.run("INSERT INTO customers (name,phone) VALUES ('Soundbox Customer','9800000001')");
  if (!(await db.get('SELECT id FROM suppliers LIMIT 1'))) await db.run("INSERT INTO suppliers (name,normalized_name) VALUES ('Soundbox Supplier','soundbox supplier')");
  assert.ok(day.id && location.id);
});

test('announcements speak the recorded amount, with paisa, in lakh grouping', () => {
  assert.equal(numberToWords(1500), 'one thousand five hundred');
  assert.equal(numberToWords(150000), 'one lakh fifty thousand');
  assert.equal(numberToWords(12345678), 'one crore twenty three lakh forty five thousand six hundred seventy eight');
  assert.equal(amountWords(150050), 'one thousand five hundred rupees and fifty paisa');
  assert.equal(amountWords(100), 'one rupee');
  assert.equal(amountWords(150000, 'ne'), '1500 रुपैयाँ');
  assert.equal(amountWords(150050, 'hi'), '1500 रुपये 50 पैसे');
  const base = { amount_cents: 0, total_cents: 0, credit_cents: 0, store_credit_cents: 0 };
  assert.equal(renderAnnouncement({ ...base, phrase: 'sale_paid', amount_cents: 150000 }), 'Payment received. One thousand five hundred rupees credited.');
  assert.equal(renderAnnouncement({ ...base, phrase: 'refund', amount_cents: 50000 }), 'Refund successful. Five hundred rupees debited.');
  assert.equal(renderAnnouncement({ ...base, phrase: 'online_paid', amount_cents: 200000 }), 'Online payment received. Two thousand rupees credited.');
  assert.equal(renderAnnouncement({ ...base, phrase: 'supplier_payment', amount_cents: 300000 }), 'Three thousand rupees debited towards supplier payment.');
  assert.equal(renderAnnouncement({ ...base, phrase: 'sale_credit', credit_cents: 200000 }), 'Credit sale completed for two thousand rupees.');
  assert.equal(renderAnnouncement({ ...base, phrase: 'refund_store_credit', total_cents: 50000 }), 'Five hundred rupees issued as store credit.');
  assert.equal(renderAnnouncement({ ...base, phrase: 'sale_paid', amount_cents: 150000 }, { custom: { en: { sale_paid: 'Got {amount}!' } } }), 'Got one thousand five hundred rupees!');
});

test('cash sale: one "in" notification; a retried checkout never adds a second', async () => {
  const item = await product({ price: 1500 });
  const key = `retry-${Date.now()}`;
  const sale = await checkout(item, 1, [{ method: 'cash', amount: 1500, cash_tendered: 2000 }], { key });
  const again = await checkoutSale(db, sale.id, { payments: [{ method: 'cash', amount: 1500, cash_tendered: 2000 }], cashierId: admin.id, idempotencyKey: key });
  assert.equal(again.id, sale.id);
  const row = await eventFor(`sale:${sale.id}`);
  assert.equal(row.phrase, 'sale_paid');
  assert.equal(row.direction, 'in');
  assert.equal(Number(row.amount_cents), 150000, 'the applied amount, never the cash tendered');
  assert.equal(row.reference, sale.sale_number);
  assert.equal(row.link, `/admin/retail-sales-history/${sale.id}`);
  assert.equal(await countFor(`sale:${sale.id}`), 1);
});

test('split payment counts the amount once; credit and part-credit are never "received"', async () => {
  const customer = await db.get('SELECT id FROM customers ORDER BY id LIMIT 1');
  const item = await product({ price: 150 });
  const split = await checkout(item, 1, [{ method: 'cash', amount: 50 }, { method: 'online', amount: 100 }]);
  const splitRow = await eventFor(`sale:${split.id}`);
  assert.equal(Number(splitRow.amount_cents), 15000);
  assert.equal(splitRow.payment_method, 'cash+online');

  const credit = await checkout(item, 1, [{ method: 'credit', amount: 150 }], { customerId: customer.id });
  const creditRow = await eventFor(`sale:${credit.id}`);
  assert.equal(creditRow.phrase, 'sale_credit');
  assert.equal(creditRow.direction, 'neutral');
  assert.equal(Number(creditRow.amount_cents), 0);
  assert.equal(Number(creditRow.credit_cents), 15000);

  const part = await checkout(item, 1, [{ method: 'cash', amount: 100 }, { method: 'credit', amount: 50 }], { customerId: customer.id });
  const partRow = await eventFor(`sale:${part.id}`);
  assert.equal(partRow.phrase, 'sale_partial_credit');
  assert.equal(Number(partRow.amount_cents), 10000);
  assert.equal(Number(partRow.credit_cents), 5000);

  // Collecting the balance later is the moment money arrives.
  const collection = await collectRetailCredits(db, { customerId: customer.id, allocations: [{ saleId: credit.id, amount: 150 }], method: 'cash', actorId: admin.id, externalRef: `col-${Date.now()}` });
  const collected = await eventFor(`collection:${collection.id}`);
  assert.equal(collected.direction, 'in');
  assert.equal(Number(collected.amount_cents), 15000);
});

test('a failed checkout leaves no notification', async () => {
  const item = await product({ price: 100, stock: 1 });
  const before = Number((await db.get('SELECT COUNT(*) AS n FROM transaction_notifications')).n);
  await assert.rejects(checkout(item, 5, [{ method: 'cash', amount: 500 }]));
  assert.equal(Number((await db.get('SELECT COUNT(*) AS n FROM transaction_notifications')).n), before);
});

test('refunds: money back is "out", store credit is not money', async () => {
  const customer = await db.get('SELECT id FROM customers ORDER BY id LIMIT 1');
  const item = await product({ price: 500 });
  const sale = await checkout(item, 2, [{ method: 'cash', amount: 1000 }], { customerId: customer.id });
  const partial = await createReturn(db, { originalSaleId: sale.id, cashierId: admin.id, lines: [{ originalSaleLineId: sale.lines[0].id, quantity: 1, condition: 'UNOPENED', disposition: 'RETURN_TO_SELLABLE' }] });
  const cash = await postReturn(db, partial.id, { postedBy: admin.id, refundMethod: 'cash', businessDayId: day.id });
  const cashRow = await eventFor(`return:${cash.id}`);
  assert.equal(cashRow.phrase, 'refund');
  assert.equal(cashRow.direction, 'out');
  assert.equal(Number(cashRow.amount_cents), 50000);

  const rest = await createReturn(db, { originalSaleId: sale.id, cashierId: admin.id, lines: [{ originalSaleLineId: sale.lines[0].id, quantity: 1, condition: 'UNOPENED', disposition: 'RETURN_TO_SELLABLE' }] });
  const credit = await postReturn(db, rest.id, { postedBy: admin.id, refundMethod: 'store_credit', businessDayId: day.id });
  const creditRow = await eventFor(`return:${credit.id}`);
  assert.equal(creditRow.phrase, 'refund_store_credit');
  assert.equal(creditRow.direction, 'neutral');
  assert.equal(Number(creditRow.amount_cents), 0);
  assert.equal(Number(creditRow.total_cents), 50000);
});

test('a voided sale reports one cancellation, not a separate refund', async () => {
  const item = await product({ price: 300 });
  const sale = await checkout(item, 1, [{ method: 'cash', amount: 300 }]);
  const result = await voidSale(db, sale.id, { cashierId: admin.id, approverId: admin.id, reason: 'Rang up the wrong item' });
  const row = await eventFor(`void:${sale.id}`);
  assert.equal(row.phrase, 'void_refund');
  assert.equal(row.status, 'CANCELLED');
  assert.equal(Number(row.amount_cents), 30000);
  assert.equal(await countFor(`return:${result.retail_return.id}`), 0);
});

test('supplier payments are "out"; store credit corrections are neutral', async () => {
  const supplier = await db.get('SELECT id FROM suppliers ORDER BY id LIMIT 1');
  const journalId = await paySupplier(db, { supplier_id: supplier.id, amount: 3000, method: 'cash', created_by: admin.id, allow_over: true });
  const paid = await eventFor(`supplier_payment:${journalId}`);
  assert.equal(paid.direction, 'out');
  assert.equal(Number(paid.amount_cents), 300000);

  const customer = await db.get('SELECT id FROM customers ORDER BY id LIMIT 1');
  const adjusted = await adjustStoreCredit(db, { customerId: customer.id, amount: 250, reason: 'Goodwill credit', createdBy: admin.id });
  const row = await eventFor(`store_credit:${adjusted.transactionId}`);
  assert.equal(row.phrase, 'store_credit_issued');
  assert.equal(row.direction, 'neutral');
});

test('outbox: a rolled-back business transaction leaves no notification', async () => {
  const key = `rollback-${Date.now()}`;
  await assert.rejects(db.transaction(async (tx) => {
    await recordTransactionEvent(tx, { key, kind: 'sale', phrase: 'sale_paid', direction: 'in', amountCents: 100 });
    throw new Error('business failure');
  }), /business failure/);
  assert.equal(await countFor(key), 0);
});

test('a broken notification table never fails a sale', async () => {
  await db.run('ALTER TABLE transaction_notifications RENAME TO transaction_notifications_saved');
  await db.run('CREATE TABLE transaction_notifications (id INTEGER PRIMARY KEY, event_key TEXT UNIQUE)');
  try {
    const item = await product({ price: 120 });
    const sale = await checkout(item, 1, [{ method: 'cash', amount: 120 }]);
    assert.equal(sale.status, 'COMPLETED');
    const persisted = await db.get('SELECT status FROM retail_sales WHERE id = ?', [sale.id]);
    assert.equal(persisted.status, 'COMPLETED', 'the sale committed even though its notification could not be written');
  } finally {
    await db.run('DROP TABLE transaction_notifications');
    await db.run('ALTER TABLE transaction_notifications_saved RENAME TO transaction_notifications');
  }
});

test('visibility follows role recipients and permissions; read state is per user', async () => {
  const cashier = { id: 9001, role: 'cashier' };
  const inventory = { id: 9002, role: 'inventory_staff' };
  const cashierKinds = await visibleKinds(db, cashier);
  assert.ok(cashierKinds.includes('sale'));
  assert.ok(!cashierKinds.includes('supplier_payment'), 'supplier payments are not sent to cashiers by default');
  assert.ok(!cashierKinds.includes('expense'));
  assert.deepEqual(await visibleKinds(db, inventory), [], 'inventory staff get no money notifications');
  const adminItems = await listNotifications(db, admin, { limit: 100 });
  const cashierItems = await listNotifications(db, cashier, { limit: 100 });
  assert.ok(adminItems.some((item) => item.kind === 'supplier_payment'));
  assert.ok(!cashierItems.some((item) => item.kind === 'supplier_payment'));

  const settings = await getNotificationSettings(db);
  settings.kinds.sale.roles = ['admin', 'manager'];
  await saveNotificationSettings(db, settings);
  assert.ok(!(await visibleKinds(db, cashier)).includes('sale'), 'removing a role from recipients hides the type');
  settings.kinds.sale.roles = ['admin', 'manager', 'accountant', 'cashier'];
  await saveNotificationSettings(db, settings);

  const before = await unreadCount(db, admin);
  assert.ok(before > 0);
  await markNotificationsRead(db, admin, [adminItems[0].id, adminItems[0].id]);
  assert.equal(await unreadCount(db, admin), before - 1);
  assert.equal(await unreadCount(db, { id: 9003, role: 'admin' }), before, 'another user keeps their own unread state');
  await markAllNotificationsRead(db, admin);
  assert.equal(await unreadCount(db, admin), 0);
  const filtered = await listNotifications(db, admin, { q: adminItems[0].reference, limit: 5 });
  assert.ok(filtered.every((item) => String(item.reference).includes(adminItems[0].reference)));
  const outOnly = await listNotifications(db, admin, { direction: 'out', limit: 50 });
  assert.ok(outOnly.length && outOnly.every((item) => item.direction === 'out'));
});
