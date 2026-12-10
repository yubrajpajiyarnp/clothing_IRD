/**
 * Branch ownership of journals (multi-location Phase 4, policy approved 2026-12-09).
 *
 * Each journal gets one row in journal_entry_locations: the branch (business
 * location) and legal entity it belongs to, and how that was decided. Journals
 * themselves are never edited; reports filter journals through this table, and
 * the same calculation code then runs on the filtered journals.
 *
 * Ownership, first match wins:
 *   document        the source document's stock place (sale, return, receipt, count…)
 *   stock_movement  a stock movement recorded for the same source
 *   register        a line on a register (cash drawer) that belongs to a branch
 *   selected_branch the one branch selected in the sidebar when it was recorded
 *   main_default    otherwise the main store (head office)
 * Historical journals are tagged the same way once, except that the selection
 * at the time is unknown: those fall back to `assumed_main`.
 *
 * Nothing is ever split or allocated across branches.
 */
import { columnExists } from '../db/schema-helpers.js';
import { getLocationAccess, requestSelection } from './scope.js';
import { requestLocationScope } from '../request-context.js';

const fail = (message, status, code) => Object.assign(new Error(message), { status, code, expose: true });

// source_type -> SQL giving the inventory place (inventory_locations.id) of the source document.
const PLACE_OF = {
  retail_sale: 'SELECT location_id AS place FROM retail_sales WHERE id = ?',
  retail_sale_restore: 'SELECT location_id AS place FROM retail_sales WHERE id = ?',
  retail_return: 'SELECT s.location_id AS place FROM retail_returns r JOIN retail_sales s ON s.id = r.original_sale_id WHERE r.id = ?',
  retail_exchange: 'SELECT s.location_id AS place FROM retail_exchanges x JOIN retail_sales s ON s.id = x.new_sale_id WHERE x.id = ?',
  retail_online_order: 'SELECT location_id AS place FROM retail_online_orders WHERE id = ?',
  online_order: 'SELECT location_id AS place FROM retail_online_orders WHERE id = ?',
  goods_receipt: 'SELECT location_id AS place FROM goods_receipts WHERE id = ?',
  purchase_return: 'SELECT location_id AS place FROM purchase_returns WHERE id = ?',
  retail_inventory_adjustment: 'SELECT location_id AS place FROM retail_inventory_adjustments WHERE id = ?',
  retail_stock_count: 'SELECT location_id AS place FROM retail_stock_counts WHERE id = ?',
  warranty_economic: 'SELECT s.location_id AS place FROM warranty_economics w JOIN warranty_claims c ON c.id = w.claim_id JOIN retail_sales s ON s.id = c.sale_id WHERE w.id = ?',
};

const ensured = new WeakSet();

/** SQLite table; PostgreSQL gets it from migrations/017_journal_branch_tags.sql. Returns false when missing. */
export async function ensureJournalBranchSchema(db) {
  const key = db.db || db;
  if (ensured.has(key)) return true;
  if (db.driver === 'postgres') {
    const ok = await columnExists(db, 'journal_entry_locations', 'journal_id');
    if (ok) ensured.add(key);
    return ok;
  }
  await db.run(`CREATE TABLE IF NOT EXISTS journal_entry_locations (
    journal_id INTEGER PRIMARY KEY, business_location_id INTEGER NOT NULL, legal_entity_id INTEGER,
    basis TEXT NOT NULL, tagged_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
  await db.run('CREATE INDEX IF NOT EXISTS idx_journal_entry_locations_location ON journal_entry_locations (business_location_id, journal_id)');
  ensured.add(key);
  return true;
}

async function mainLocation(db) {
  return db.get(`SELECT bl.id, bl.legal_entity_id FROM business_locations bl JOIN organizations o ON o.id = bl.organization_id
    WHERE o.is_default = 1 AND bl.is_default = 1 ORDER BY bl.id LIMIT 1`).catch(() => null);
}

async function placeBranch(db, placeId, mainId) {
  if (!placeId) return null;
  const row = await db.get('SELECT business_location_id AS loc FROM inventory_locations WHERE id = ?', [placeId]).catch(() => null);
  return row ? Number(row.loc || mainId) : null;
}

/**
 * The selected branch of the request being handled, validated against the
 * recording user's access. Null when there is no request, no single branch
 * selected, or no user. Throws 403 for a selection the user may not use.
 */
async function selectedBranch(db, userId) {
  const header = requestLocationScope();
  if (!userId || !header) return null;
  const user = await db.get('SELECT id, role, organization_id FROM users WHERE id = ?', [userId]);
  if (!user) return null;
  const access = await getLocationAccess(db, user);
  let selection;
  try {
    selection = await requestSelection(db, { headers: { get: () => header } }, access, userId);
  } catch {
    throw fail('The branch selected in the sidebar is not one you may record at. Choose your branch again.', 403, 'location_forbidden');
  }
  return selection.locationIds.length === 1 ? Number(selection.locationIds[0]) : null;
}

/** Decide a journal's branch. `historical` = backfill, where the selection at the time is unknown. */
export async function resolveJournalBranch(db, { source_type, source_id, lines = [], created_by = null, historical = false }) {
  const main = await mainLocation(db);
  if (!main) return null; // Locations not set up: nothing to tag.
  const mainId = Number(main.id);
  // A reversal belongs to the journal it reverses; a re-posted source keeps its first owner.
  // Editing a historical document never moves it to the branch selected now.
  const inherited = source_type === 'reversal' && source_id != null
    ? await db.get('SELECT business_location_id, legal_entity_id, basis FROM journal_entry_locations WHERE journal_id = ?', [source_id]).catch(() => null)
    : source_type && source_id != null
      ? await db.get(`SELECT t.business_location_id, t.legal_entity_id, t.basis FROM journal_entries je
          JOIN journal_entry_locations t ON t.journal_id = je.id WHERE je.source_type = ? AND je.source_id = ? ORDER BY je.id LIMIT 1`,
        [source_type, source_id]).catch(() => null)
      : null;
  if (inherited) return { business_location_id: Number(inherited.business_location_id), legal_entity_id: inherited.legal_entity_id, basis: inherited.basis };
  let loc = null;
  let basis = null;
  if (source_type && source_id != null && PLACE_OF[source_type]) {
    const row = await db.get(PLACE_OF[source_type], [source_id]).catch(() => null);
    loc = await placeBranch(db, row?.place, mainId);
    if (loc) basis = 'document';
  }
  if (!loc && source_type && source_id != null) {
    const row = await db.get('SELECT location_id AS place FROM inventory_movements WHERE reference_type = ? AND reference_id = ? ORDER BY id LIMIT 1',
      [source_type, source_id]).catch(() => null);
    loc = await placeBranch(db, row?.place, mainId);
    if (loc) basis = 'stock_movement';
  }
  if (!loc) {
    const drawers = [...new Set(lines.map((l) => Number(l.drawer_id)).filter(Boolean))];
    if (drawers.length) {
      const rows = await db.all(`SELECT DISTINCT COALESCE(business_location_id, ?) AS loc FROM cash_drawers WHERE id IN (${drawers.map(() => '?').join(',')})`,
        [mainId, ...drawers]).catch(() => []);
      // A journal touching registers of two branches stays with the main store (never split).
      if (rows.length === 1) { loc = Number(rows[0].loc); basis = 'register'; }
    }
  }
  if (!loc && !historical) {
    loc = await selectedBranch(db, created_by);
    if (loc) basis = 'selected_branch';
  }
  if (!loc) { loc = mainId; basis = historical ? 'assumed_main' : 'main_default'; }
  const entity = loc === mainId ? main.legal_entity_id
    : (await db.get('SELECT legal_entity_id FROM business_locations WHERE id = ?', [loc]))?.legal_entity_id ?? null;
  return { business_location_id: loc, legal_entity_id: entity, basis };
}

/**
 * Called by postJournal before it writes anything, so a refused selection (403)
 * leaves no partial journal. A missing table (un-migrated PostgreSQL) plans nothing.
 */
export async function planJournalTag(db, args) {
  if (!(await ensureJournalBranchSchema(db))) return null;
  return resolveJournalBranch(db, args);
}

/** Called by postJournal after the journal lines, in the same transaction. */
export async function writeJournalTag(db, journalId, tag) {
  if (!journalId || !tag) return;
  await db.run(`INSERT INTO journal_entry_locations (journal_id, business_location_id, legal_entity_id, basis) VALUES (?, ?, ?, ?)
    ON CONFLICT (journal_id) DO NOTHING`, [journalId, tag.business_location_id, tag.legal_entity_id, tag.basis]);
}

let backfilledUpTo = new WeakMap();

/** Tags every journal that has no tag yet (history, or journals posted before this existed). Idempotent. */
export async function tagUntaggedJournals(db) {
  if (!(await ensureJournalBranchSchema(db))) return false;
  const key = db.db || db;
  const maxId = Number((await db.get('SELECT MAX(id) AS id FROM journal_entries'))?.id || 0);
  if (backfilledUpTo.get(key) >= maxId) return true;
  const rows = await db.all(`SELECT je.id, je.source_type, je.source_id FROM journal_entries je
    WHERE NOT EXISTS (SELECT 1 FROM journal_entry_locations t WHERE t.journal_id = je.id) ORDER BY je.id`);
  for (const row of rows) {
    const lines = await db.all('SELECT drawer_id FROM journal_lines WHERE journal_id = ?', [row.id]);
    const tag = await resolveJournalBranch(db, { ...row, lines, historical: true });
    if (!tag) return true;
    await db.run(`INSERT INTO journal_entry_locations (journal_id, business_location_id, legal_entity_id, basis) VALUES (?, ?, ?, ?)
      ON CONFLICT (journal_id) DO NOTHING`, [row.id, tag.business_location_id, tag.legal_entity_id, tag.basis]);
  }
  backfilledUpTo.set(key, maxId);
  return true;
}

export function resetJournalBranchCache() { backfilledUpTo = new WeakMap(); }

/**
 * The finance scope of a request: company-wide (no filter) only when the
 * selection covers every location of the organization; otherwise the selected
 * branches' journals. Fails closed (503) when branch tags are unavailable.
 */
export async function financeScope(db, ctx) {
  const tagged = await ensureJournalBranchSchema(db).catch(() => false);
  if (!ctx || ctx.unscoped) return { companyWide: true, locationIds: null, label: 'All locations', tagged };
  const t = ctx.access.tree;
  const selected = new Set(ctx.locationIds.map(Number));
  const companyWide = !!ctx.access.orgWide && t.locations.every((l) => selected.has(Number(l.id)) || l.status === 'archived');
  const entity = await db.get('SELECT legal_name, trade_name FROM legal_entities WHERE id = ?', [ctx.branch?.legal_entity_id || t.defaultEntityId]).catch(() => null);
  const base = { entity: entity?.trade_name || entity?.legal_name || null, currency: 'NPR' };
  if (companyWide) return { ...base, companyWide: true, locationIds: null, label: 'All locations', code: null, tagged };
  if (!tagged || !(await tagUntaggedJournals(db))) {
    throw fail('Branch finance is not set up on this server yet. Ask your technician to run the database update.', 503, 'branch_finance_missing');
  }
  const ids = [...selected];
  return { ...base, companyWide: false, tagged: true, locationIds: ids,
    label: ctx.branch ? ctx.branch.name : `${ids.length} locations`, code: ctx.branch?.code || null };
}

/** SQL filter for a journal_entries alias; empty when company-wide. */
export function journalScopeSql(scope, alias = 'je') {
  if (!scope || scope.companyWide || !scope.locationIds) return { sql: '', params: [] };
  if (!scope.locationIds.length) return { sql: ' AND 1=0', params: [] };
  return {
    sql: ` AND ${alias}.id IN (SELECT journal_id FROM journal_entry_locations WHERE business_location_id IN (${scope.locationIds.map(() => '?').join(',')}))`,
    params: scope.locationIds,
  };
}

/**
 * SQL filter for documents that own journals (expenses, payments…): a document
 * belongs to the branch of its first journal; one with no journal belongs to
 * the main store. Empty when company-wide.
 */
export function documentScopeSql(scope, sourceType, idExpr, mainId) {
  if (!scope || scope.companyWide || !scope.locationIds) return { sql: '', params: [] };
  if (!scope.locationIds.length) return { sql: ' AND 1=0', params: [] };
  return {
    sql: ` AND COALESCE((SELECT t.business_location_id FROM journal_entries je JOIN journal_entry_locations t ON t.journal_id = je.id
      WHERE je.source_type = ? AND je.source_id = ${idExpr} ORDER BY je.id LIMIT 1), ?) IN (${scope.locationIds.map(() => '?').join(',')})`,
    params: [sourceType, mainId, ...scope.locationIds],
  };
}

/** Header block for a report: which data the server actually used. */
export function scopeHeading(scope) {
  return { entity: scope?.entity || null, branch: scope?.label || 'All locations', branch_code: scope?.code || null,
    company_wide: !!scope?.companyWide, currency: 'NPR', generated_at: new Date().toISOString() };
}
