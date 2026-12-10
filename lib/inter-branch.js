/**
 * Inter-Branch Transactions: the coordination layer between company branches.
 *
 * Approved policy (owner, 2026-12-10): money between company-owned branches is
 * a MEMO ledger only. Nothing here posts a journal, touches an account, a
 * register, stock valuation or COGS. Real cash still moves through the
 * existing cash and bank tools; an entry may link to that journal.
 *
 * Stock never moves here either: stock requests, transfers and returns create
 * an ordinary DRAFT transfer in Inventory › Transfers when approved, and the
 * transfer's own dispatch/receive is the only stock effect (no revenue, no debt).
 *
 * Only active company branches of the main legal entity take part. Anything
 * involving a franchise or another company is commercial and has no approved
 * accounting policy, so it is refused.
 */
import { transactionScope } from '@/lib/db/transaction-scope.js';
import { nextDocumentNumber } from '@/lib/document-numbers.js';
import { getDefaultLocation } from '@/lib/retail-inventory.js';
import { defaultOrganization, organizationTree } from '@/lib/locations/scope.js';
import { ensureLocationSchema } from '@/lib/locations/schema.js';

export const STOCK_KINDS = ['STOCK_REQUEST', 'STOCK_TRANSFER', 'STOCK_RETURN'];
export const MONEY_KINDS = ['FUND_TRANSFER', 'EXPENSE_REIMBURSEMENT', 'CREDIT'];
export const KINDS = [...STOCK_KINDS, ...MONEY_KINDS, 'SETTLEMENT'];
export const KIND_LABEL = {
  STOCK_REQUEST: 'Stock request', STOCK_TRANSFER: 'Stock transfer', STOCK_RETURN: 'Stock return',
  FUND_TRANSFER: 'Fund transfer', EXPENSE_REIMBURSEMENT: 'Expense reimbursement', CREDIT: 'Inter-branch credit', SETTLEMENT: 'Settlement',
};
export const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

const bad = (message, status = 400, code) => Object.assign(new Error(message), { status, expose: true, code });
const ensured = new WeakSet();

export async function ensureInterBranchSchema(db) {
  if (!db || ensured.has(db)) return;
  await ensureLocationSchema(db);
  if (db.driver !== 'postgres') {
    for (const sql of [
      `CREATE TABLE IF NOT EXISTS interbranch_settings (id INTEGER PRIMARY KEY CHECK (id = 1), require_approval INTEGER NOT NULL DEFAULT 1,
        updated_by INTEGER, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
      `CREATE TABLE IF NOT EXISTS interbranch_branches (location_id INTEGER PRIMARY KEY, participating INTEGER NOT NULL DEFAULT 1,
        credit_limit_cents INTEGER, updated_by INTEGER, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
      `CREATE TABLE IF NOT EXISTS interbranch_transactions (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL,
        txn_number TEXT NOT NULL UNIQUE, kind TEXT NOT NULL CHECK (kind IN ('STOCK_REQUEST','STOCK_TRANSFER','STOCK_RETURN','FUND_TRANSFER','EXPENSE_REIMBURSEMENT','CREDIT','SETTLEMENT')),
        from_location_id INTEGER NOT NULL, to_location_id INTEGER NOT NULL, amount_cents INTEGER NOT NULL DEFAULT 0 CHECK (amount_cents >= 0),
        status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED','CANCELLED')),
        description TEXT, reference TEXT, journal_id INTEGER, transfer_id INTEGER, return_of_id INTEGER, idempotency_key TEXT UNIQUE,
        created_by INTEGER, decided_by INTEGER, decided_at TEXT, decision_note TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_interbranch_journal ON interbranch_transactions (journal_id) WHERE journal_id IS NOT NULL',
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_interbranch_transfer ON interbranch_transactions (transfer_id) WHERE transfer_id IS NOT NULL',
      'CREATE INDEX IF NOT EXISTS idx_interbranch_from ON interbranch_transactions (from_location_id, status)',
      'CREATE INDEX IF NOT EXISTS idx_interbranch_to ON interbranch_transactions (to_location_id, status)',
      `CREATE TABLE IF NOT EXISTS interbranch_transaction_lines (txn_id INTEGER NOT NULL, variant_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0), PRIMARY KEY (txn_id, variant_id))`,
      `CREATE TABLE IF NOT EXISTS interbranch_settlement_allocations (settlement_id INTEGER NOT NULL, obligation_id INTEGER NOT NULL,
        amount_cents INTEGER NOT NULL CHECK (amount_cents > 0), PRIMARY KEY (settlement_id, obligation_id))`,
    ]) await db.run(sql);
  }
  ensured.add(db);
}

/* ------------------------------------------------------------- helpers -- */

const cents = (v) => {
  const s = String(v ?? '').trim();
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(s)) throw bad('Enter an amount in rupees, up to 2 decimal places.');
  const [whole, frac = ''] = s.split('.');
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'));
};
const text = (v, max) => (v == null ? null : String(v).trim().slice(0, max) || null);

async function audit(tx, { organizationId, actorId, action, id, locationId = null, summary }) {
  await tx.run(`INSERT INTO location_audit_log (organization_id, business_location_id, actor_id, action, entity_type, entity_id, changed_fields, summary)
    VALUES (?, ?, ?, ?, 'interbranch_txn', ?, '[]', ?)`, [organizationId, locationId, actorId ?? null, action, id, String(summary).slice(0, 300)]);
}

export const isOrgAdmin = (ctx) => !!ctx.access?.orgWide && ctx.user?.role === 'admin';
const assertOrgAdmin = (ctx) => { if (!isOrgAdmin(ctx)) throw bad('Only a headquarters administrator can do this.', 403); };
/** Branch ids this caller may see: null = every branch. */
export const visibleIds = (ctx) => (isOrgAdmin(ctx) || ctx.access?.orgWide ? null : (ctx.access?.locationIds || []).map(Number));

export async function interBranchSettings(db) {
  await ensureInterBranchSchema(db);
  const row = await db.get('SELECT require_approval FROM interbranch_settings WHERE id = 1').catch(() => null);
  return { require_approval: row ? Number(row.require_approval) === 1 : true };
}

/** Every branch of the company, with whether it can take part and why not. */
export async function interBranchBranches(db) {
  await ensureInterBranchSchema(db);
  const org = await defaultOrganization(db);
  if (!org) return [];
  const tree = await organizationTree(db, org.id);
  const cfg = new Map((await db.all('SELECT * FROM interbranch_branches')).map((r) => [Number(r.location_id), r]));
  const main = await getDefaultLocation(db);
  const places = new Map((await db.all(`SELECT business_location_id, MIN(id) AS id FROM inventory_locations
    WHERE is_active = 1 AND business_location_id IS NOT NULL GROUP BY business_location_id`)).map((r) => [Number(r.business_location_id), Number(r.id)]));
  return tree.locations.map((l) => {
    const c = cfg.get(Number(l.id));
    const company = l.ownership === 'company' && Number(l.legal_entity_id) === Number(tree.defaultEntityId);
    const participating = c ? Number(c.participating) === 1 : true;
    const reason = !company ? 'Franchise or another company: commercial transactions need an approved accounting policy.'
      : l.status !== 'active' ? 'Not active.' : !participating ? 'Switched off for inter-branch transactions.' : null;
    return { id: Number(l.id), name: l.name, code: l.code, is_main: Number(l.is_default) === 1, ownership: l.ownership, status: l.status,
      place_id: Number(l.is_default) === 1 ? Number(main?.id) || null : places.get(Number(l.id)) || null,
      participating, credit_limit_cents: c?.credit_limit_cents == null ? null : Number(c.credit_limit_cents), eligible: !reason, reason };
  });
}

/** Approved obligations with what is still owed (amount less approved settlement allocations). */
async function obligations(db, where = '1=1', params = []) {
  return db.all(`SELECT t.*, t.amount_cents - COALESCE((SELECT SUM(a.amount_cents) FROM interbranch_settlement_allocations a
      JOIN interbranch_transactions s ON s.id = a.settlement_id AND s.status = 'APPROVED' WHERE a.obligation_id = t.id), 0) AS outstanding_cents
    FROM interbranch_transactions t WHERE t.kind IN ('FUND_TRANSFER','EXPENSE_REIMBURSEMENT','CREDIT') AND t.status = 'APPROVED' AND ${where}
    ORDER BY t.id`, params);
}

/** What `debtor` still owes everyone (memo). */
async function owedBy(db, debtorId) {
  const rows = await obligations(db, 't.to_location_id = ?', [debtorId]);
  return rows.reduce((n, r) => n + Number(r.outstanding_cents), 0);
}

/** Received quantity per variant of a stock transaction's transfer, less approved/pending returns. */
async function returnable(db, original) {
  if (!original.transfer_id) return new Map();
  const transfer = await db.get('SELECT status FROM retail_transfers WHERE id = ?', [original.transfer_id]);
  if (transfer?.status !== 'RECEIVED') return new Map();
  const got = await db.all('SELECT variant_id, SUM(COALESCE(received_quantity, 0)) AS q FROM retail_transfer_lines WHERE retail_transfer_id = ? GROUP BY variant_id', [original.transfer_id]);
  const back = await db.all(`SELECT l.variant_id, SUM(l.quantity) AS q FROM interbranch_transaction_lines l JOIN interbranch_transactions t ON t.id = l.txn_id
    WHERE t.return_of_id = ? AND t.status IN ('PENDING','APPROVED') GROUP BY l.variant_id`, [original.id]);
  const out = new Map(got.map((r) => [Number(r.variant_id), Number(r.q)]));
  for (const r of back) out.set(Number(r.variant_id), (out.get(Number(r.variant_id)) || 0) - Number(r.q));
  return out;
}

/* --------------------------------------------------------------- writes -- */

/**
 * Record a transaction. ctx = { access, user }. Org admins may record between
 * any branches; anyone else must cover one of the two branches, and their
 * entries always wait for headquarters approval.
 */
export async function createTransaction(db, ctx, input = {}) {
  await ensureInterBranchSchema(db);
  const kind = String(input.kind || '');
  if (!KINDS.includes(kind)) throw bad('Choose a transaction type.');
  const key = text(input.idempotency_key, 80);
  if (key) {
    const prior = await db.get('SELECT id FROM interbranch_transactions WHERE idempotency_key = ?', [key]);
    if (prior) return getTransaction(db, ctx, prior.id);
  }
  const branches = await interBranchBranches(db);
  const byId = new Map(branches.map((b) => [b.id, b]));
  let from = Number(input.from_location_id);
  let to = Number(input.to_location_id);
  let original = null;
  if (kind === 'STOCK_RETURN') {
    original = await db.get('SELECT * FROM interbranch_transactions WHERE id = ?', [Number(input.return_of_id)]);
    if (!original || !['STOCK_REQUEST', 'STOCK_TRANSFER'].includes(original.kind) || original.status !== 'APPROVED') throw bad('Choose the approved stock transaction you are returning items from.');
    from = Number(original.to_location_id); to = Number(original.from_location_id); // goods go back
  }
  for (const id of [from, to]) {
    const b = byId.get(id);
    if (!b) throw bad('Choose both branches.');
    if (!b.eligible) throw bad(`${b.name}: ${b.reason}`, 409, 'branch_not_eligible');
  }
  if (from === to) throw bad('Choose two different branches.');
  const covered = isOrgAdmin(ctx) || [from, to].some((id) => (ctx.access?.locationIds || []).map(Number).includes(id));
  if (!covered) throw bad('You can record transactions only for branches you work at.', 403);

  const lines = [];
  let amount = 0;
  if (STOCK_KINDS.includes(kind)) {
    const seen = new Set();
    for (const l of Array.isArray(input.lines) ? input.lines.slice(0, 100) : []) {
      const variantId = Number(l.variant_id); const qty = Number(l.quantity);
      if (!Number.isSafeInteger(variantId) || variantId < 1 || !Number.isInteger(qty) || qty < 1 || qty > 100000) throw bad('Each item needs a whole quantity.');
      if (seen.has(variantId)) throw bad('An item is listed twice. Combine the quantities.');
      seen.add(variantId);
      const v = await db.get('SELECT tracking_mode FROM product_variants WHERE id = ?', [variantId]);
      if (!v) throw bad('An item was not found.', 404);
      if (v.tracking_mode === 'batch' || v.tracking_mode === 'serial') throw bad('Batch- and serial-tracked items need their batch or serials: move them in Inventory › Transfers.');
      lines.push({ variant_id: variantId, quantity: qty });
    }
    if (!lines.length) throw bad('Add at least one item.');
    if (original) {
      const left = await returnable(db, original);
      for (const l of lines) if ((left.get(l.variant_id) || 0) < l.quantity) throw bad('You can return only items received on that transfer and not already returned.', 409);
    }
  } else {
    amount = cents(input.amount);
    if (amount < 1) throw bad('Enter an amount above zero.');
  }
  let journalId = null;
  if (input.journal_id != null && input.journal_id !== '') {
    journalId = Number(input.journal_id);
    if (!(await db.get('SELECT id FROM journal_entries WHERE id = ?', [journalId]))) throw bad('That journal reference was not found.', 404);
  }
  const auto = isOrgAdmin(ctx) && !(await interBranchSettings(db)).require_approval;
  const org = await defaultOrganization(db);

  const id = await db.transaction(async (raw) => {
    const tx = transactionScope(raw);
    if (journalId && await tx.get('SELECT id FROM interbranch_transactions WHERE journal_id = ?', [journalId])) throw bad('That journal is already linked to another inter-branch transaction.', 409);
    const number = await nextDocumentNumber(tx, { type: 'interbranch_txn', prefix: 'IBT' });
    const res = await tx.run(`INSERT INTO interbranch_transactions (organization_id, txn_number, kind, from_location_id, to_location_id, amount_cents,
      description, reference, journal_id, return_of_id, idempotency_key, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [org.id, number, kind, from, to, amount, text(input.description, 500), text(input.reference, 120), journalId, original?.id ?? null, key, ctx.user?.id ?? null]);
    const newId = Number(res.lastInsertRowid);
    for (const l of lines) await tx.run('INSERT INTO interbranch_transaction_lines (txn_id, variant_id, quantity) VALUES (?, ?, ?)', [newId, l.variant_id, l.quantity]);
    await audit(tx, { organizationId: org.id, actorId: ctx.user?.id, action: 'interbranch_created', id: newId, locationId: from,
      summary: JSON.stringify({ number, kind, from, to, amount_cents: amount, lines: lines.length }) });
    if (auto) await approveInTx(tx, ctx, newId, 'Approved on entry (approval not required).');
    return newId;
  });
  return getTransaction(db, ctx, id);
}

/** Approval side effects, inside the caller's transaction. Locked so a second approval is refused. */
async function approveInTx(tx, ctx, id, note) {
  const row = await tx.get(`SELECT * FROM interbranch_transactions WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [id]);
  if (!row) throw bad('Transaction not found.', 404);
  if (row.status !== 'PENDING') throw bad('This transaction has already been decided.', 409, 'already_decided');
  const branches = new Map((await interBranchBranches(tx)).map((b) => [b.id, b]));
  for (const bid of [row.from_location_id, row.to_location_id]) {
    const b = branches.get(Number(bid));
    if (!b?.eligible) throw bad(`${b?.name || 'A branch'}: ${b?.reason || 'not available.'}`, 409, 'branch_not_eligible');
  }
  let transferId = null;
  if (STOCK_KINDS.includes(row.kind)) {
    const src = branches.get(Number(row.from_location_id)).place_id;
    const dst = branches.get(Number(row.to_location_id)).place_id;
    if (!src || !dst) throw bad('Both branches need a stock place first (Locations › Manage › Registers & stock).', 409);
    if (row.kind === 'STOCK_RETURN') {
      const left = await returnable(tx, await tx.get('SELECT * FROM interbranch_transactions WHERE id = ?', [row.return_of_id]));
      const mine = await tx.all('SELECT variant_id, quantity FROM interbranch_transaction_lines WHERE txn_id = ?', [id]);
      // `left` already subtracts this pending return.
      if (mine.some((l) => (left.get(Number(l.variant_id)) || 0) < 0)) throw bad('More than was received would be returned.', 409);
    }
    const { createTransfer } = await import('@/lib/retail-transfers.js');
    const lines = await tx.all('SELECT variant_id, quantity FROM interbranch_transaction_lines WHERE txn_id = ?', [id]);
    const transfer = await createTransfer(tx, { sourceLocationId: src, destinationLocationId: dst, requestedBy: ctx.user?.id ?? null,
      reason: 'interbranch', notes: `${row.txn_number} ${KIND_LABEL[row.kind]}`, lines: lines.map((l) => ({ variantId: Number(l.variant_id), quantity: Number(l.quantity) })) });
    transferId = Number(transfer.id);
  } else if (MONEY_KINDS.includes(row.kind)) {
    const limit = branches.get(Number(row.to_location_id)).credit_limit_cents;
    if (limit != null && (await owedBy(tx, Number(row.to_location_id))) + Number(row.amount_cents) > limit) {
      throw bad(`${branches.get(Number(row.to_location_id)).name} would go over its inter-branch credit limit. Settle first or raise the limit.`, 409, 'credit_limit');
    }
  } else if (row.kind === 'SETTLEMENT') {
    // Debtor (from) pays creditor (to): allocate to the oldest open obligations first.
    const open = (await obligations(tx, 't.to_location_id = ? AND t.from_location_id = ?', [row.from_location_id, row.to_location_id])).filter((o) => Number(o.outstanding_cents) > 0);
    const total = open.reduce((n, o) => n + Number(o.outstanding_cents), 0);
    if (Number(row.amount_cents) > total) throw bad(`Only Rs ${(total / 100).toFixed(2)} is outstanding between these branches.`, 409, 'over_settlement');
    let left = Number(row.amount_cents);
    for (const o of open) {
      if (!left) break;
      const part = Math.min(left, Number(o.outstanding_cents));
      await tx.run('INSERT INTO interbranch_settlement_allocations (settlement_id, obligation_id, amount_cents) VALUES (?, ?, ?)', [id, o.id, part]);
      left -= part;
    }
  }
  await tx.run(`UPDATE interbranch_transactions SET status = 'APPROVED', transfer_id = COALESCE(?, transfer_id), decided_by = ?, decided_at = CURRENT_TIMESTAMP, decision_note = ?
    WHERE id = ? AND status = 'PENDING'`, [transferId, ctx.user?.id ?? null, text(note, 300), id]);
  await audit(tx, { organizationId: row.organization_id, actorId: ctx.user?.id, action: 'interbranch_approved', id, locationId: row.from_location_id,
    summary: JSON.stringify({ number: row.txn_number, transfer_id: transferId, note: text(note, 120) }) });
}

/** approve | reject (headquarters admin) · cancel (the recorder or headquarters, while pending). */
export async function decideTransaction(db, ctx, id, action, note = '') {
  await ensureInterBranchSchema(db);
  if (!['approve', 'reject', 'cancel'].includes(action)) throw bad('Unknown action.');
  if (action !== 'cancel') assertOrgAdmin(ctx);
  await db.transaction(async (raw) => {
    const tx = transactionScope(raw);
    if (action === 'approve') return approveInTx(tx, ctx, Number(id), note);
    const row = await tx.get(`SELECT * FROM interbranch_transactions WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [Number(id)]);
    if (!row) throw bad('Transaction not found.', 404);
    if (row.status !== 'PENDING') throw bad('This transaction has already been decided.', 409, 'already_decided');
    if (action === 'cancel' && !isOrgAdmin(ctx) && Number(row.created_by) !== Number(ctx.user?.id)) throw bad('Only the person who recorded it, or headquarters, can cancel it.', 403);
    if (action === 'reject' && String(note || '').trim().length < 3) throw bad('Give a reason for rejecting.');
    const status = action === 'reject' ? 'REJECTED' : 'CANCELLED';
    await tx.run(`UPDATE interbranch_transactions SET status = ?, decided_by = ?, decided_at = CURRENT_TIMESTAMP, decision_note = ? WHERE id = ? AND status = 'PENDING'`,
      [status, ctx.user?.id ?? null, text(note, 300), row.id]);
    await audit(tx, { organizationId: row.organization_id, actorId: ctx.user?.id, action: `interbranch_${status.toLowerCase()}`, id: row.id, locationId: row.from_location_id,
      summary: JSON.stringify({ number: row.txn_number, note: text(note, 120) }) });
  });
  return getTransaction(db, ctx, id);
}

export async function setBranchSettings(db, ctx, locationId, input = {}) {
  await ensureInterBranchSchema(db);
  assertOrgAdmin(ctx);
  const b = (await interBranchBranches(db)).find((x) => x.id === Number(locationId));
  if (!b) throw bad('Branch not found.', 404);
  const participating = input.participating === false ? 0 : 1;
  const limit = input.credit_limit == null || input.credit_limit === '' ? null : cents(input.credit_limit);
  await db.transaction(async (raw) => {
    const tx = transactionScope(raw);
    const prior = await tx.get('SELECT participating, credit_limit_cents FROM interbranch_branches WHERE location_id = ?', [b.id]);
    if (prior) await tx.run('UPDATE interbranch_branches SET participating = ?, credit_limit_cents = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE location_id = ?', [participating, limit, ctx.user?.id ?? null, b.id]);
    else await tx.run('INSERT INTO interbranch_branches (location_id, participating, credit_limit_cents, updated_by) VALUES (?, ?, ?, ?)', [b.id, participating, limit, ctx.user?.id ?? null]);
    await audit(tx, { organizationId: ctx.access.organizationId, actorId: ctx.user?.id, action: 'interbranch_branch_settings', id: null, locationId: b.id,
      summary: JSON.stringify({ name: b.name, before: prior || null, after: { participating, credit_limit_cents: limit } }) });
  });
}

export async function setInterBranchSettings(db, ctx, input = {}) {
  await ensureInterBranchSchema(db);
  assertOrgAdmin(ctx);
  const value = input.require_approval === false ? 0 : 1;
  await db.transaction(async (raw) => {
    const tx = transactionScope(raw);
    const prior = await tx.get('SELECT require_approval FROM interbranch_settings WHERE id = 1');
    if (prior) await tx.run('UPDATE interbranch_settings SET require_approval = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1', [value, ctx.user?.id ?? null]);
    else await tx.run('INSERT INTO interbranch_settings (id, require_approval, updated_by) VALUES (1, ?, ?)', [value, ctx.user?.id ?? null]);
    await audit(tx, { organizationId: ctx.access.organizationId, actorId: ctx.user?.id, action: 'interbranch_settings', id: null,
      summary: JSON.stringify({ before: prior || null, after: { require_approval: value } }) });
  });
}

/* ---------------------------------------------------------------- reads -- */

const BASE = `SELECT t.*, fl.name AS from_name, tl.name AS to_name, u.full_name AS created_by_name, d.full_name AS decided_by_name,
    rt.transfer_number, rt.status AS transfer_status, je.id AS journal_ref
  FROM interbranch_transactions t
  LEFT JOIN business_locations fl ON fl.id = t.from_location_id LEFT JOIN business_locations tl ON tl.id = t.to_location_id
  LEFT JOIN users u ON u.id = t.created_by LEFT JOIN users d ON d.id = t.decided_by
  LEFT JOIN retail_transfers rt ON rt.id = t.transfer_id LEFT JOIN journal_entries je ON je.id = t.journal_id`;

function scopeWhere(ctx, alias = 't') {
  const ids = visibleIds(ctx);
  if (!ids) return { sql: '1=1', params: [] };
  if (!ids.length) return { sql: '1=0', params: [] };
  const marks = ids.map(() => '?').join(',');
  return { sql: `(${alias}.from_location_id IN (${marks}) OR ${alias}.to_location_id IN (${marks}))`, params: [...ids, ...ids] };
}

async function withOutstanding(db, rows) {
  if (!rows.length) return rows;
  const ids = rows.filter((r) => MONEY_KINDS.includes(r.kind)).map((r) => r.id);
  const paid = ids.length ? await db.all(`SELECT a.obligation_id, SUM(a.amount_cents) AS c FROM interbranch_settlement_allocations a
    JOIN interbranch_transactions s ON s.id = a.settlement_id AND s.status = 'APPROVED' WHERE a.obligation_id IN (${ids.map(() => '?').join(',')}) GROUP BY a.obligation_id`, ids) : [];
  const byId = new Map(paid.map((p) => [Number(p.obligation_id), Number(p.c)]));
  return rows.map((r) => ({ ...r, kind_label: KIND_LABEL[r.kind],
    settled_cents: MONEY_KINDS.includes(r.kind) ? byId.get(Number(r.id)) || 0 : null,
    outstanding_cents: MONEY_KINDS.includes(r.kind) && r.status === 'APPROVED' ? Number(r.amount_cents) - (byId.get(Number(r.id)) || 0) : null }));
}

export async function listTransactions(db, ctx, { kind = '', status = '', q = '', branch = '', limit = 300 } = {}) {
  await ensureInterBranchSchema(db);
  const scope = scopeWhere(ctx);
  const where = [scope.sql]; const params = [...scope.params];
  const kinds = String(kind).split(',').filter((k) => KINDS.includes(k));
  if (kinds.length) { where.push(`t.kind IN (${kinds.map(() => '?').join(',')})`); params.push(...kinds); }
  if (STATUSES.includes(status)) { where.push('t.status = ?'); params.push(status); }
  if (branch) { where.push('(t.from_location_id = ? OR t.to_location_id = ?)'); params.push(Number(branch), Number(branch)); }
  if (q) { where.push('(LOWER(t.txn_number) LIKE ? OR LOWER(COALESCE(t.description, \'\')) LIKE ? OR LOWER(COALESCE(t.reference, \'\')) LIKE ?)'); const like = `%${String(q).toLowerCase().slice(0, 60)}%`; params.push(like, like, like); }
  const rows = await db.all(`${BASE} WHERE ${where.join(' AND ')} ORDER BY t.id DESC LIMIT ?`, [...params, Math.min(1000, Number(limit) || 300)]);
  return withOutstanding(db, rows);
}

export async function getTransaction(db, ctx, id) {
  await ensureInterBranchSchema(db);
  const scope = scopeWhere(ctx);
  const row = await db.get(`${BASE} WHERE t.id = ? AND ${scope.sql}`, [Number(id), ...scope.params]);
  if (!row) throw bad('Transaction not found.', 404);
  const [out] = await withOutstanding(db, [row]);
  out.lines = await db.all(`SELECT l.variant_id, l.quantity, v.sku, v.variant_name, p.name AS product_name FROM interbranch_transaction_lines l
    JOIN product_variants v ON v.id = l.variant_id JOIN products p ON p.id = v.product_id WHERE l.txn_id = ? ORDER BY p.name`, [out.id]);
  out.allocations = await db.all(`SELECT a.*, s.txn_number AS settlement_number, o.txn_number AS obligation_number FROM interbranch_settlement_allocations a
    JOIN interbranch_transactions s ON s.id = a.settlement_id JOIN interbranch_transactions o ON o.id = a.obligation_id
    WHERE a.settlement_id = ? OR a.obligation_id = ?`, [out.id, out.id]);
  out.history = await db.all(`SELECT a.action, a.summary, a.created_at, u.full_name AS actor FROM location_audit_log a LEFT JOIN users u ON u.id = a.actor_id
    WHERE a.entity_type = 'interbranch_txn' AND a.entity_id = ? ORDER BY a.id`, [out.id]);
  return out;
}

/** Net memo balance between every pair of branches the caller can see. Positive = `creditor` is owed. */
export async function branchBalances(db, ctx) {
  await ensureInterBranchSchema(db);
  const ids = visibleIds(ctx);
  const rows = await obligations(db);
  const pairs = new Map();
  for (const o of rows) {
    if (!Number(o.outstanding_cents)) continue;
    if (ids && !ids.includes(Number(o.from_location_id)) && !ids.includes(Number(o.to_location_id))) continue;
    const k = `${o.from_location_id}:${o.to_location_id}`;
    pairs.set(k, (pairs.get(k) || 0) + Number(o.outstanding_cents));
  }
  const names = new Map((await interBranchBranches(db)).map((b) => [b.id, b.name]));
  return [...pairs.entries()].map(([k, c]) => { const [cr, dr] = k.split(':').map(Number); return { creditor_id: cr, creditor: names.get(cr), debtor_id: dr, debtor: names.get(dr), outstanding_cents: c }; })
    .sort((a, b) => b.outstanding_cents - a.outstanding_cents);
}

/** Statement for one branch: approved obligations and settlements with a running memo balance (+ = owed to the branch). */
export async function branchStatement(db, ctx, branchId, { counterparty = null, from = null, to = null } = {}) {
  await ensureInterBranchSchema(db);
  const id = Number(branchId);
  const ids = visibleIds(ctx);
  if (ids && !ids.includes(id)) throw bad('You can see statements only for branches you work at.', 403);
  const branch = (await interBranchBranches(db)).find((b) => b.id === id);
  if (!branch) throw bad('Branch not found.', 404);
  const params = [id, id];
  let where = `t.status = 'APPROVED' AND t.kind IN ('FUND_TRANSFER','EXPENSE_REIMBURSEMENT','CREDIT','SETTLEMENT') AND (t.from_location_id = ? OR t.to_location_id = ?)`;
  if (counterparty) { where += ' AND (t.from_location_id = ? OR t.to_location_id = ?)'; params.push(Number(counterparty), Number(counterparty)); }
  const rows = await db.all(`${BASE} WHERE ${where} ORDER BY COALESCE(t.decided_at, t.created_at), t.id`, params);
  const day = (r) => String(r.decided_at || r.created_at).slice(0, 10);
  let balance = 0; let opening = 0;
  const lines = [];
  for (const r of rows) {
    // Obligation: from = creditor. Settlement: from = debtor paying, so it reduces what the payer owes.
    const sign = r.kind === 'SETTLEMENT' ? (Number(r.from_location_id) === id ? 1 : -1) : (Number(r.from_location_id) === id ? 1 : -1);
    const delta = sign * Number(r.amount_cents);
    if (from && day(r) < from) { opening += delta; balance += delta; continue; }
    if (to && day(r) > to) continue;
    balance += delta;
    lines.push({ id: r.id, date: day(r), number: r.txn_number, kind: KIND_LABEL[r.kind], counterparty: Number(r.from_location_id) === id ? r.to_name : r.from_name,
      description: r.description, reference: r.reference || (r.journal_ref ? `Journal #${r.journal_ref}` : null), owed_to_branch_cents: delta > 0 ? delta : 0, owed_by_branch_cents: delta < 0 ? -delta : 0, balance_cents: balance });
  }
  return { branch: { id: branch.id, name: branch.name, code: branch.code }, from, to, opening_cents: opening, closing_cents: balance, lines,
    note: 'Memo ledger between company branches. It posts no journals and is not part of the company accounts.' };
}

export async function overview(db, ctx) {
  await ensureInterBranchSchema(db);
  const scope = scopeWhere(ctx);
  const count = async (extra, p = []) => Number((await db.get(`SELECT COUNT(*) AS n FROM interbranch_transactions t WHERE ${scope.sql} AND ${extra}`, [...scope.params, ...p])).n);
  const balances = await branchBalances(db, ctx);
  return {
    pending: await count("t.status = 'PENDING'"),
    open_requests: await count("t.kind = 'STOCK_REQUEST' AND t.status = 'PENDING'"),
    in_transit: Number((await db.get(`SELECT COUNT(*) AS n FROM interbranch_transactions t JOIN retail_transfers rt ON rt.id = t.transfer_id
      WHERE ${scope.sql} AND rt.status IN ('DRAFT','DISPATCHED')`, scope.params)).n),
    outstanding_cents: balances.reduce((n, b) => n + b.outstanding_cents, 0),
    balances,
    recent: await listTransactions(db, ctx, { limit: 8 }),
  };
}

/** SKU search for stock lines (size/colour live in the variant name). */
export async function searchVariants(db, q) {
  const s = String(q || '').trim().toLowerCase().slice(0, 60);
  if (s.length < 2) return [];
  const like = `%${s}%`;
  return db.all(`SELECT v.id AS variant_id, v.sku, v.barcode, v.variant_name, v.tracking_mode, p.name AS product_name FROM product_variants v JOIN products p ON p.id = v.product_id
    WHERE LOWER(p.name) LIKE ? OR LOWER(COALESCE(v.sku, '')) LIKE ? OR LOWER(COALESCE(v.barcode, '')) LIKE ? OR LOWER(COALESCE(v.variant_name, '')) LIKE ?
    ORDER BY p.name, v.variant_name LIMIT 25`, [like, like, like, like]);
}

/** One branch's inter-branch position for Finance › Compare (memo ledger; no journals). */
export async function branchPosition(db, branchId, { from, to } = {}) {
  await ensureInterBranchSchema(db);
  const id = Number(branchId);
  const open = await obligations(db, '(t.from_location_id = ? OR t.to_location_id = ?)', [id, id]);
  const owedTo = open.filter((o) => Number(o.from_location_id) === id).reduce((n, o) => n + Number(o.outstanding_cents), 0);
  const owedBy = open.filter((o) => Number(o.to_location_id) === id).reduce((n, o) => n + Number(o.outstanding_cents), 0);
  const inRange = (col) => (from && to ? ` AND substr(CAST(${col} AS TEXT), 1, 10) BETWEEN ? AND ?` : '');
  const rp = from && to ? [from, to] : [];
  const pending = Number((await db.get(`SELECT COUNT(*) AS n FROM interbranch_transactions WHERE status = 'PENDING' AND (from_location_id = ? OR to_location_id = ?)`, [id, id])).n);
  const stock = Number((await db.get(`SELECT COUNT(*) AS n FROM interbranch_transactions WHERE status = 'APPROVED' AND kind IN ('STOCK_REQUEST','STOCK_TRANSFER','STOCK_RETURN')
    AND (from_location_id = ? OR to_location_id = ?)${inRange('decided_at')}`, [id, id, ...rp])).n);
  const settled = Number((await db.get(`SELECT COALESCE(SUM(amount_cents), 0) AS c FROM interbranch_transactions WHERE status = 'APPROVED' AND kind = 'SETTLEMENT'
    AND (from_location_id = ? OR to_location_id = ?)${inRange('decided_at')}`, [id, id, ...rp])).c);
  return { owed_to_cents: owedTo, owed_by_cents: owedBy, pending, stock_transactions: stock, settled_cents: settled };
}
