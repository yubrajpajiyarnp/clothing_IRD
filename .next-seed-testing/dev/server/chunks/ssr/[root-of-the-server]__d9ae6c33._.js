module.exports = [
"[project]/Desktop/99shop-system-main/app/favicon.ico.mjs { IMAGE => \"[project]/Desktop/99shop-system-main/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/favicon.ico.mjs { IMAGE => \"[project]/Desktop/99shop-system-main/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)"));
}),
"[project]/Desktop/99shop-system-main/app/icon.png.mjs { IMAGE => \"[project]/Desktop/99shop-system-main/app/icon.png (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/icon.png.mjs { IMAGE => \"[project]/Desktop/99shop-system-main/app/icon.png (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)"));
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/app/global-error.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/global-error.js [app-rsc] (ecmascript)"));
}),
"[project]/Desktop/99shop-system-main/app/layout.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/layout.js [app-rsc] (ecmascript)"));
}),
"[project]/Desktop/99shop-system-main/app/error.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/error.js [app-rsc] (ecmascript)"));
}),
"[project]/Desktop/99shop-system-main/app/not-found.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/not-found.js [app-rsc] (ecmascript)"));
}),
"[project]/Desktop/99shop-system-main/app/store/layout.jsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/store/layout.jsx [app-rsc] (ecmascript)"));
}),
"[project]/Desktop/99shop-system-main/app/store/loading.js [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/store/loading.js [app-rsc] (ecmascript)"));
}),
"[project]/Desktop/99shop-system-main/lib/suppliers.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Supplier master: the table every goods receipt, purchase order and return
 * points at, plus find-or-create and the paged list the Purchases screens use.
 */ __turbopack_context__.s([
    "ensureSupplierSchema",
    ()=>ensureSupplierSchema,
    "listSuppliers",
    ()=>listSuppliers,
    "normalizeName",
    ()=>normalizeName,
    "resolveSupplier",
    ()=>resolveSupplier
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/paginate.js [app-rsc] (ecmascript)");
;
;
function normalizeName(name = '') {
    return String(name).toLowerCase().replace(/\s+/g, ' ').trim();
}
async function ensureSupplierSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      normalized_name TEXT NOT NULL UNIQUE,
      phone TEXT, email TEXT, address TEXT, notes TEXT,
      is_archived INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
}
async function resolveSupplier(db, name, extra = {}) {
    const clean = String(name || '').trim();
    if (!clean) return null;
    const key = normalizeName(clean);
    const existing = await db.get(`SELECT * FROM suppliers WHERE normalized_name = ?`, [
        key
    ]);
    if (existing) return existing;
    await db.run(`INSERT INTO suppliers (name, normalized_name, phone, email, address, notes)
     VALUES (?, ?, ?, ?, ?, ?)`, [
        clean,
        key,
        extra.phone || null,
        extra.email || null,
        extra.address || null,
        extra.notes || null
    ]);
    return db.get(`SELECT * FROM suppliers WHERE normalized_name = ?`, [
        key
    ]);
}
const SUPPLIER_SORTS = {
    name: 's.name',
    phone: 's.phone',
    email: 's.email',
    created_at: 's.created_at'
};
const SUPPLIER_SEARCH_COLUMNS = [
    's.name',
    's.phone',
    's.email',
    's.address',
    's.notes'
];
async function listSuppliers(db, { includeArchived = false, page = 1, pageSize = 50, exportAll = false, sort = '', dir = 'ASC', search = '' } = {}) {
    const conditions = [
        includeArchived ? '1=1' : 'COALESCE(s.is_archived, 0) = 0'
    ];
    const params = [];
    const searchClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["buildSearch"])(search, SUPPLIER_SEARCH_COLUMNS);
    if (searchClause.clause) {
        conditions.push(searchClause.clause);
        params.push(...searchClause.params);
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["paginateQuery"])(db, {
        columns: `s.*,
      (SELECT COUNT(*) FROM goods_receipts g WHERE g.supplier_id = s.id AND g.status = 'POSTED') AS purchase_count,
      (SELECT COALESCE(SUM(l.net_amount), 0) FROM goods_receipt_lines l
        JOIN goods_receipts g ON g.id = l.goods_receipt_id
        WHERE g.supplier_id = s.id AND g.status = 'POSTED') AS total_spend,
      (SELECT MAX(g.posted_at) FROM goods_receipts g WHERE g.supplier_id = s.id AND g.status = 'POSTED') AS last_purchase_at`,
        from: 'suppliers s',
        where: conditions.join(' AND '),
        params,
        orderBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveOrderBy"])(sort, dir, SUPPLIER_SORTS, 'name', 's.id'),
        page,
        pageSize,
        exportAll
    });
}
}),
"[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Monetary allocation uses integer cents and thousandths of a stock unit. */ __turbopack_context__.s([
    "allocateValue",
    ()=>allocateValue,
    "cents",
    ()=>cents,
    "money",
    ()=>money,
    "movementTotal",
    ()=>movementTotal,
    "proportionalValue",
    ()=>proportionalValue,
    "summarizeMovements",
    ()=>summarizeMovements,
    "units",
    ()=>units
]);
function scaled(value, digits) {
    let text = String(value ?? 0);
    if (/e/i.test(text)) text = Number(value).toFixed(12);
    const match = /^(-?)(\d+)(?:\.(\d*))?$/.exec(text);
    if (!match) throw new Error('Invalid inventory monetary/quantity value');
    const fraction = (match[3] || '').padEnd(digits + 1, '0');
    let result = BigInt(match[2]) * 10n ** BigInt(digits) + BigInt(fraction.slice(0, digits) || 0);
    if (Number(fraction[digits]) >= 5) result++;
    if (match[1]) result = -result;
    if (result > BigInt(Number.MAX_SAFE_INTEGER) || result < -BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Inventory amount exceeds safe range');
    return result;
}
const cents = (value)=>scaled(value, 2);
const units = (value)=>scaled(value, 3);
const money = (value)=>Number(value) / 100;
function proportionalValue(total, part, whole, { floor = false } = {}) {
    const value = cents(total), numerator = units(part), denominator = units(whole);
    if (value < 0n || numerator < 0n || denominator <= 0n || numerator > denominator) throw new Error('Invalid inventory allocation');
    return money((value * numerator + (floor ? 0n : denominator / 2n)) / denominator);
}
function allocateValue(total, quantities) {
    const weights = quantities.map(units);
    if (weights.some((q)=>q < 0n)) throw new Error('Negative allocation quantity');
    const whole = weights.reduce((sum, q)=>sum + q, 0n);
    if (whole <= 0n) throw new Error('Allocation needs positive quantity');
    const value = cents(total);
    if (value < 0n) throw new Error('Negative inventory value');
    let cumulative = 0n, allocated = 0n;
    return weights.map((q)=>{
        cumulative += q;
        const target = value * cumulative / whole;
        const result = target - allocated;
        allocated = target;
        return money(result);
    });
}
function movementTotal(applied) {
    return money(applied.reduce((sum, entry)=>sum + cents(entry.movement.total_cost || 0), 0n));
}
function summarizeMovements(applied) {
    const total = movementTotal(applied);
    const quantity = applied.reduce((sum, row)=>sum + Math.abs(Number(row.movement.quantity)), 0);
    return {
        ...applied[0],
        movement: {
            ...applied[0].movement,
            total_cost: total,
            unit_cost: quantity ? total / quantity : 0
        }
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/inventory-valuation-view.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Read-only allocation of the global SKU pool in stable location/balance order.
__turbopack_context__.s([
    "inventoryValuationView",
    ()=>inventoryValuationView
]);
const inventoryValuationView = `CREATE VIEW IF NOT EXISTS inventory_balance_valuation AS
SELECT b.*,CASE WHEN b.pool_quantity>0 THEN
  (FLOOR(ROUND(COALESCE(c.carrying_value,0)*100,0)*ROUND(b.cumulative_quantity*1000,0)/ROUND(b.pool_quantity*1000,0))
  -FLOOR(ROUND(COALESCE(c.carrying_value,0)*100,0)*ROUND((b.cumulative_quantity-b.quantity_on_hand)*1000,0)/ROUND(b.pool_quantity*1000,0)))/100.0
  ELSE 0 END AS allocated_value
FROM (SELECT ib.*,
  SUM(quantity_on_hand) OVER (PARTITION BY variant_id) AS pool_quantity,
  SUM(quantity_on_hand) OVER (PARTITION BY variant_id ORDER BY location_id,id ROWS UNBOUNDED PRECEDING) AS cumulative_quantity
  FROM inventory_balances ib) b
LEFT JOIN inventory_costs c ON c.variant_id=b.variant_id`;
}),
"[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Retail inventory: variant + location + batch stock.
 *
 * inventory_locations, inventory_batches, inventory_balances (current state)
 * and inventory_movements (audit ledger) — see the schema migration. Expiry-tracked
 * batches and more than one stockroom are both supported.
 *
 * Every exported mutator here never opens its own transaction. Callers wrap
 * in db.transaction().
 */ __turbopack_context__.s([
    "MOVEMENT_TYPES",
    ()=>MOVEMENT_TYPES,
    "TRACKING_MODES",
    ()=>TRACKING_MODES,
    "adjustStock",
    ()=>adjustStock,
    "createLocation",
    ()=>createLocation,
    "ensureRetailInventorySchema",
    ()=>ensureRetailInventorySchema,
    "getAvailableStock",
    ()=>getAvailableStock,
    "getDefaultLocation",
    ()=>getDefaultLocation,
    "getExpiredStock",
    ()=>getExpiredStock,
    "getExpiringStock",
    ()=>getExpiringStock,
    "getInTransitLocation",
    ()=>getInTransitLocation,
    "getInventoryValuation",
    ()=>getInventoryValuation,
    "getMovementHistory",
    ()=>getMovementHistory,
    "getMovingAverageCost",
    ()=>getMovingAverageCost,
    "getOrCreateBatch",
    ()=>getOrCreateBatch,
    "getQuarantineLocation",
    ()=>getQuarantineLocation,
    "getSellableBatches",
    ()=>getSellableBatches,
    "getSellableStock",
    ()=>getSellableStock,
    "getSellableStockBulk",
    ()=>getSellableStockBulk,
    "getStockByBatch",
    ()=>getStockByBatch,
    "getStockByLocation",
    ()=>getStockByLocation,
    "getSuggestedFEFOBatch",
    ()=>getSuggestedFEFOBatch,
    "issueStock",
    ()=>issueStock,
    "listLocations",
    ()=>listLocations,
    "needsReorder",
    ()=>needsReorder,
    "openingStock",
    ()=>openingStock,
    "receiveStock",
    ()=>receiveStock
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/tx-context.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/store.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$suppliers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/suppliers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$valuation$2d$view$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-valuation-view.js [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const TRACKING_MODES = [
    'none',
    'batch',
    'serial'
];
const MOVEMENT_TYPES = [
    'OPENING_STOCK',
    'PURCHASE_RECEIPT',
    'SALE',
    'CUSTOMER_RETURN',
    'PURCHASE_RETURN',
    'TRANSFER_OUT',
    'TRANSFER_IN',
    'STOCK_ADJUSTMENT_IN',
    'STOCK_ADJUSTMENT_OUT',
    'DAMAGE',
    'EXPIRY',
    'LOSS',
    'SHRINKAGE',
    'TESTER',
    'SAMPLE',
    'INTERNAL_USE'
];
// Movement types whose quantity must be positive (stock in) vs negative (stock out).
const INBOUND_TYPES = new Set([
    'OPENING_STOCK',
    'PURCHASE_RECEIPT',
    'CUSTOMER_RETURN',
    'TRANSFER_IN',
    'STOCK_ADJUSTMENT_IN'
]);
const OUTBOUND_TYPES = new Set([
    'SALE',
    'PURCHASE_RETURN',
    'TRANSFER_OUT',
    'STOCK_ADJUSTMENT_OUT',
    'DAMAGE',
    'EXPIRY',
    'LOSS',
    'SHRINKAGE',
    'TESTER',
    'SAMPLE',
    'INTERNAL_USE'
]);
let ENSURED = false;
async function ensureRetailInventorySchema(db) {
    // inventory_batches references suppliers — guarantee the table exists on
    // SQLite (Postgres already has it from the migrations).
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$suppliers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSupplierSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      branch_id INTEGER,
      name TEXT NOT NULL,
      code TEXT,
      location_type TEXT NOT NULL DEFAULT 'shop',
      is_default INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_locations_one_default
       ON inventory_locations((1)) WHERE is_default = 1`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
      batch_number TEXT NOT NULL,
      manufactured_date DATE,
      expiry_date DATE,
      supplier_id INTEGER REFERENCES suppliers(id),
      unit_cost NUMERIC(14,2),
      status TEXT NOT NULL DEFAULT 'active',
      received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(variant_id, batch_number)
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_balances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
      location_id INTEGER NOT NULL REFERENCES inventory_locations(id),
      batch_id INTEGER REFERENCES inventory_batches(id),
      quantity_on_hand NUMERIC(14,3) NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_balances_with_batch
       ON inventory_balances(variant_id, location_id, batch_id) WHERE batch_id IS NOT NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_balances_no_batch
       ON inventory_balances(variant_id, location_id) WHERE batch_id IS NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
      location_id INTEGER NOT NULL REFERENCES inventory_locations(id),
      batch_id INTEGER REFERENCES inventory_batches(id),
      movement_type TEXT NOT NULL,
      quantity NUMERIC(14,3) NOT NULL,
      balance_after NUMERIC(14,3),
      unit_cost NUMERIC(14,2),
      total_cost NUMERIC(14,2),
      reference_type TEXT,
      reference_id INTEGER,
      reason TEXT,
      business_day_id INTEGER,
      created_by INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_movements_dedupe_batch
       ON inventory_movements(variant_id, location_id, batch_id, movement_type, reference_type, reference_id)
       WHERE batch_id IS NOT NULL AND reference_type IS NOT NULL AND reference_id IS NOT NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_movements_dedupe_nobatch
       ON inventory_movements(variant_id, location_id, movement_type, reference_type, reference_id)
       WHERE batch_id IS NULL AND reference_type IS NOT NULL AND reference_id IS NOT NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_costs (
      variant_id INTEGER PRIMARY KEY REFERENCES product_variants(id) ON DELETE CASCADE,
      average_cost NUMERIC(14,4) NOT NULL DEFAULT 0,
      quantity_on_hand NUMERIC(14,3) NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'tracking_mode', "TEXT NOT NULL DEFAULT 'none'");
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_costs', 'carrying_value', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_costs', 'baseline_value', 'NUMERIC(14,2) NOT NULL DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_costs', 'baseline_movement_id', 'INTEGER NOT NULL DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_movements', 'carrying_value_delta', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$valuation$2d$view$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inventoryValuationView"]);
    if (db.driver !== 'postgres') await db.run(`UPDATE inventory_costs SET carrying_value=ROUND(quantity_on_hand*average_cost,2),
    baseline_value=ROUND(quantity_on_hand*average_cost,2),baseline_movement_id=COALESCE((SELECT MAX(id) FROM inventory_movements),0) WHERE carrying_value IS NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'reorder_point', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'reorder_quantity', 'NUMERIC(14,2)');
    // Phase 5: getSellableStock()/getSellableBatches() below only ever checked
    // batch status — a location itself could never be excluded. A quarantine/
    // returns-holding location needs real on-hand quantity (honest inventory)
    // but must never count as sellable or be offered to FEFO.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_locations', 'is_sellable', 'INTEGER NOT NULL DEFAULT 1');
    if (!ENSURED) {
        const existingDefault = await db.get(`SELECT id FROM inventory_locations WHERE is_default = 1 LIMIT 1`);
        if (!existingDefault) {
            await db.run(`INSERT INTO inventory_locations (name, code, location_type, is_default, is_active) VALUES (?, ?, ?, 1, 1)`, [
                'Main Store',
                'MAIN',
                'shop'
            ]);
        }
        const existingQuarantine = await db.get(`SELECT id FROM inventory_locations WHERE code = 'QUARANTINE'`);
        if (!existingQuarantine) {
            await db.run(`INSERT INTO inventory_locations (name, code, location_type, is_sellable, is_active) VALUES (?, ?, ?, 0, 1)`, [
                'Returns Quarantine',
                'QUARANTINE',
                'damaged'
            ]);
        }
        // Phase 6: a shared holding location for dispatched-but-not-yet-received
        // transfer stock. Movements are tagged with reference_type/reference_id
        // back to the specific transfer, so pooling non-batch quantity here is
        // safe (fungible) and batch-tracked stock is always drawn back out by its
        // exact batch_id — never FEFO — so concurrent transfers of the same
        // variant never cross-contaminate each other's receipt.
        const existingTransit = await db.get(`SELECT id FROM inventory_locations WHERE code = 'IN_TRANSIT'`);
        if (!existingTransit) {
            await db.run(`INSERT INTO inventory_locations (name, code, location_type, is_sellable, is_active) VALUES (?, ?, ?, 0, 1)`, [
                'In Transit',
                'IN_TRANSIT',
                'in_transit'
            ]);
        }
        ENSURED = true;
    }
}
async function getQuarantineLocation(db) {
    await ensureRetailInventorySchema(db);
    return db.get(`SELECT * FROM inventory_locations WHERE code = 'QUARANTINE' LIMIT 1`);
}
async function getInTransitLocation(db) {
    await ensureRetailInventorySchema(db);
    return db.get(`SELECT * FROM inventory_locations WHERE code = 'IN_TRANSIT' LIMIT 1`);
}
async function getDefaultLocation(db) {
    await ensureRetailInventorySchema(db);
    return db.get(`SELECT * FROM inventory_locations WHERE is_default = 1 LIMIT 1`);
}
async function listLocations(db, { activeOnly = true } = {}) {
    await ensureRetailInventorySchema(db);
    return db.all(`SELECT * FROM inventory_locations ${activeOnly ? 'WHERE is_active = 1' : ''} ORDER BY is_default DESC, name`);
}
async function createLocation(db, { name, code = null, locationType = 'shop', branchId = null }) {
    await ensureRetailInventorySchema(db);
    const clean = String(name || '').trim();
    if (!clean) throw new Error('Location name required');
    const result = await db.run(`INSERT INTO inventory_locations (name, code, location_type, branch_id) VALUES (?, ?, ?, ?)`, [
        clean,
        code || null,
        locationType,
        branchId
    ]);
    return db.get(`SELECT * FROM inventory_locations WHERE id = ?`, [
        result.lastInsertRowid
    ]);
}
async function getVariant(db, variantId) {
    const variant = await db.get(`SELECT * FROM product_variants WHERE id = ?`, [
        variantId
    ]);
    if (!variant) throw Object.assign(new Error(`Variant ${variantId} not found`), {
        status: 404
    });
    return variant;
}
async function getOrCreateBatch(db, { variantId, batchNumber, manufacturedDate = null, expiryDate = null, supplierId = null, unitCost = null }) {
    await ensureRetailInventorySchema(db);
    const number = String(batchNumber || '').trim();
    if (!number) throw new Error('batchNumber required for a batch-tracked variant');
    const existing = await db.get(`SELECT * FROM inventory_batches WHERE variant_id = ? AND batch_number = ?`, [
        variantId,
        number
    ]);
    if (existing) return existing;
    const result = await db.run(`INSERT INTO inventory_batches
       (variant_id, batch_number, manufactured_date, expiry_date, supplier_id, unit_cost)
     VALUES (?, ?, ?, ?, ?, ?)`, [
        variantId,
        number,
        manufacturedDate,
        expiryDate,
        supplierId,
        unitCost
    ]);
    return db.get(`SELECT * FROM inventory_batches WHERE id = ?`, [
        result.lastInsertRowid
    ]);
}
/**
 * The one write path for inventory_balances + inventory_movements. Every
 * exported mutator below funnels through this. Never opens its own
 * transaction — pass a tx-scoped db when the caller has one open.
 */ async function postMovement(db, opts) {
    // With synchronisation on, the movement and its outbox event must commit together.
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["syncEnabled"])() && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentTransactionContext"])() && typeof db.transaction === 'function') {
        return db.transaction((tx)=>postMovement(tx, opts));
    }
    const { variantId, locationId, batchId = null, movementType, quantity, unitCost = null, totalValue = null, referenceType = null, referenceId = null, reason = null, businessDayId = null, createdBy = null, allowNegative = false } = opts;
    if (!MOVEMENT_TYPES.includes(movementType)) throw new Error(`Unknown movement_type "${movementType}"`);
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty === 0) throw new Error('quantity must be a non-zero number');
    if (INBOUND_TYPES.has(movementType) && qty < 0) throw new Error(`${movementType} requires a positive quantity`);
    if (OUTBOUND_TYPES.has(movementType) && qty > 0) throw new Error(`${movementType} requires a negative quantity`);
    if (referenceType && referenceId != null) {
        const dupQuery = batchId == null ? `SELECT * FROM inventory_movements
          WHERE variant_id = ? AND location_id = ? AND batch_id IS NULL AND movement_type = ?
            AND reference_type = ? AND reference_id = ?` : `SELECT * FROM inventory_movements
          WHERE variant_id = ? AND location_id = ? AND batch_id = ? AND movement_type = ?
            AND reference_type = ? AND reference_id = ?`;
        const dupParams = batchId == null ? [
            variantId,
            locationId,
            movementType,
            referenceType,
            referenceId
        ] : [
            variantId,
            locationId,
            batchId,
            movementType,
            referenceType,
            referenceId
        ];
        const dup = await db.get(dupQuery, dupParams);
        if (dup) return {
            movement: dup,
            balance: null,
            idempotentReplay: true
        };
    }
    const isPg = db.driver === 'postgres';
    const lock = isPg ? ' FOR UPDATE' : '';
    const balanceQuery = batchId == null ? `SELECT * FROM inventory_balances WHERE variant_id = ? AND location_id = ? AND batch_id IS NULL${lock}` : `SELECT * FROM inventory_balances WHERE variant_id = ? AND location_id = ? AND batch_id = ?${lock}`;
    const balanceParams = batchId == null ? [
        variantId,
        locationId
    ] : [
        variantId,
        locationId,
        batchId
    ];
    const existingBalance = await db.get(balanceQuery, balanceParams);
    const from = Number(existingBalance?.quantity_on_hand ?? 0);
    const to = from + qty;
    if (to < 0 && !allowNegative) {
        throw Object.assign(new Error(`Insufficient stock: ${from} on hand, cannot apply ${qty}.`), {
            status: 409,
            code: 'insufficient_stock'
        });
    }
    if (existingBalance) {
        await db.run(`UPDATE inventory_balances SET quantity_on_hand = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            to,
            existingBalance.id
        ]);
    } else {
        await db.run(`INSERT INTO inventory_balances (variant_id, location_id, batch_id, quantity_on_hand) VALUES (?, ?, ?, ?)`, [
            variantId,
            locationId,
            batchId,
            to
        ]);
    }
    // The monetary pool is authoritative; average cost is derived after each
    // exact currency movement. Never reconstruct value from the cached average.
    const costLock = isPg ? ' FOR UPDATE' : '';
    const existingCost = await db.get(`SELECT * FROM inventory_costs WHERE variant_id = ?${costLock}`, [
        variantId
    ]);
    const costQtyBefore = Number(existingCost?.quantity_on_hand ?? 0);
    const valueBefore = Number(existingCost?.carrying_value ?? 0);
    const avgBefore = costQtyBefore > 0 ? valueBefore / costQtyBefore : 0;
    const costQtyAfter = Math.round((costQtyBefore + qty) * 1000) / 1000;
    if (costQtyAfter < 0) throw Object.assign(new Error('Cannot allocate carrying value to negative stock.'), {
        status: 409
    });
    let totalCost;
    if (qty < 0) {
        totalCost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["proportionalValue"])(valueBefore, Math.abs(qty), costQtyBefore);
    } else if (movementType === 'TRANSFER_IN') {
        // Matching immutable outbound evidence is the sole source of transfer value.
        const source = await db.get(`SELECT SUM(total_cost) AS value,SUM(-quantity) AS quantity FROM inventory_movements
      WHERE variant_id=? AND movement_type='TRANSFER_OUT' AND reference_type=? AND reference_id=?
      AND ${batchId == null ? 'batch_id IS NULL' : 'batch_id=?'}`, [
            variantId,
            referenceType,
            referenceId,
            ...batchId == null ? [] : [
                batchId
            ]
        ]);
        if (!source || Math.abs(Number(source.quantity) - qty) > 0.0005 || source.value == null) throw new Error('Transfer inbound requires matching outbound monetary evidence');
        totalCost = Number(source.value);
    } else {
        totalCost = totalValue == null ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["money"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cents"])((unitCost == null ? avgBefore : Number(unitCost)) * qty)) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["money"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cents"])(totalValue));
    }
    if (totalCost < 0) throw new Error('Inventory value must be nonnegative');
    const delta = qty > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cents"])(totalCost) : -(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cents"])(totalCost);
    const valueAfter = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["money"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cents"])(valueBefore) + delta);
    const avgAfter = costQtyAfter > 0 ? valueAfter / costQtyAfter : 0;
    const postedUnitCost = totalCost / Math.abs(qty);
    if (existingCost) {
        await db.run(`UPDATE inventory_costs SET average_cost = ?, quantity_on_hand = ?, carrying_value=?, updated_at = CURRENT_TIMESTAMP WHERE variant_id = ?`, [
            avgAfter,
            costQtyAfter,
            valueAfter,
            variantId
        ]);
    } else {
        await db.run(`INSERT INTO inventory_costs (variant_id, average_cost, quantity_on_hand,carrying_value) VALUES (?, ?, ?,?)`, [
            variantId,
            avgAfter,
            costQtyAfter,
            valueAfter
        ]);
    }
    const result = await db.run(`INSERT INTO inventory_movements
       (variant_id, location_id, batch_id, movement_type, quantity, balance_after, unit_cost, total_cost,
        reference_type, reference_id, reason, business_day_id, created_by,carrying_value_delta)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)`, [
        variantId,
        locationId,
        batchId,
        movementType,
        qty,
        to,
        postedUnitCost,
        totalCost,
        referenceType,
        referenceId,
        reason,
        businessDayId,
        createdBy,
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["money"])(delta)
    ]);
    const movement = await db.get(`SELECT * FROM inventory_movements WHERE id = ?`, [
        result.lastInsertRowid
    ]);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["captureMovement"])(db, movement);
    return {
        movement,
        balance: {
            variantId,
            locationId,
            batchId,
            from,
            to
        },
        averageCost: {
            before: avgBefore,
            after: avgAfter
        },
        idempotentReplay: false
    };
}
async function getMovingAverageCost(db, variantId) {
    await ensureRetailInventorySchema(db);
    const row = await db.get(`SELECT * FROM inventory_costs WHERE variant_id = ?`, [
        variantId
    ]);
    return {
        averageCost: Number(row?.quantity_on_hand) > 0 ? Number(row.carrying_value) / Number(row.quantity_on_hand) : 0,
        quantityOnHand: Number(row?.quantity_on_hand ?? 0)
    };
}
async function getInventoryValuation(db) {
    await ensureRetailInventorySchema(db);
    const rows = await db.all(`SELECT variant_id, average_cost, quantity_on_hand,carrying_value FROM inventory_costs`);
    let total = 0;
    const byVariant = [];
    for (const r of rows){
        const value = Number(r.carrying_value);
        total = round2(total + value);
        byVariant.push({
            variantId: r.variant_id,
            averageCost: Number(r.average_cost),
            quantityOnHand: Number(r.quantity_on_hand),
            value
        });
    }
    return {
        total,
        byVariant
    };
}
async function receiveStock(db, opts) {
    const { variantId, locationId = null, quantity, unitCost = null, totalValue = null, movementType = 'PURCHASE_RECEIPT', referenceType = null, referenceId = null, reason = null, businessDayId = null, createdBy = null, batchId = null, batchNumber = null, manufacturedDate = null, expiryDate = null, supplierId = null } = opts;
    await ensureRetailInventorySchema(db);
    const variant = await getVariant(db, variantId);
    const location = locationId || (await getDefaultLocation(db))?.id;
    if (!location) throw new Error('No inventory location available');
    if (batchId && variant.tracking_mode !== 'batch') {
        throw Object.assign(new Error(`"${variant.variant_name}" is not batch-tracked — cannot receive against a batch.`), {
            status: 400
        });
    }
    let resolvedBatchId = batchId;
    if (variant.tracking_mode === 'batch' && !resolvedBatchId) {
        if (!batchNumber) throw new Error(`"${variant.variant_name}" is batch-tracked — batchNumber is required to receive stock.`);
        const batch = await getOrCreateBatch(db, {
            variantId,
            batchNumber,
            manufacturedDate,
            expiryDate,
            supplierId,
            unitCost: unitCost ?? null
        });
        resolvedBatchId = batch.id;
    } else if (resolvedBatchId) {
        const batch = await db.get(`SELECT id FROM inventory_batches WHERE id = ? AND variant_id = ?`, [
            resolvedBatchId,
            variantId
        ]);
        if (!batch) throw Object.assign(new Error('Batch does not belong to this variant'), {
            status: 400
        });
    }
    return postMovement(db, {
        variantId,
        locationId: location,
        batchId: resolvedBatchId,
        movementType,
        quantity: Math.abs(Number(quantity)),
        unitCost,
        totalValue,
        referenceType,
        referenceId,
        reason,
        businessDayId,
        createdBy
    });
}
async function openingStock(db, opts) {
    return receiveStock(db, {
        ...opts,
        movementType: 'OPENING_STOCK'
    });
}
async function issueStock(db, opts) {
    const { variantId, locationId = null, quantity, unitCost = null, movementType = 'SALE', referenceType = null, referenceId = null, reason = null, businessDayId = null, createdBy = null, batchId = null, allowNegative = false } = opts;
    await ensureRetailInventorySchema(db);
    const variant = await getVariant(db, variantId);
    const location = locationId || (await getDefaultLocation(db))?.id;
    if (!location) throw new Error('No inventory location available');
    const need = Math.abs(Number(quantity));
    if (!Number.isFinite(need) || need <= 0) throw new Error('quantity must be positive');
    if (batchId && variant.tracking_mode !== 'batch') {
        throw Object.assign(new Error(`"${variant.variant_name}" is not batch-tracked — cannot issue against a batch.`), {
            status: 400
        });
    }
    if (variant.tracking_mode !== 'batch') {
        const applied = await postMovement(db, {
            variantId,
            locationId: location,
            batchId: null,
            movementType,
            quantity: -need,
            unitCost,
            referenceType,
            referenceId,
            reason,
            businessDayId,
            createdBy,
            allowNegative
        });
        return [
            applied
        ];
    }
    // Batch-tracked: explicit batch, or FEFO across sellable batches.
    if (batchId) {
        const batch = await db.get(`SELECT * FROM inventory_batches WHERE id = ? AND variant_id = ?`, [
            batchId,
            variantId
        ]);
        if (!batch) throw Object.assign(new Error('Batch does not belong to this variant'), {
            status: 400
        });
        const applied = await postMovement(db, {
            variantId,
            locationId: location,
            batchId,
            movementType,
            quantity: -need,
            unitCost: unitCost ?? batch.unit_cost,
            referenceType,
            referenceId,
            reason,
            businessDayId,
            createdBy,
            allowNegative
        });
        return [
            applied
        ];
    }
    const sellable = await getSellableBatches(db, variantId, location);
    const totalSellable = sellable.reduce((sum, b)=>sum + Number(b.quantity_on_hand || 0), 0);
    if (totalSellable < need && !allowNegative) {
        throw Object.assign(new Error(`Insufficient sellable stock for "${variant.variant_name}": need ${need}, ${totalSellable} available (expired/written-off batches excluded).`), {
            status: 409,
            code: 'insufficient_stock'
        });
    }
    const applied = [];
    let remaining = need;
    for (const batch of sellable){
        if (remaining <= 0) break;
        const draw = Math.min(remaining, Number(batch.quantity_on_hand || 0));
        if (draw <= 0) continue;
        applied.push(await postMovement(db, {
            variantId,
            locationId: location,
            batchId: batch.batch_id,
            movementType,
            quantity: -draw,
            unitCost: unitCost ?? batch.unit_cost,
            referenceType,
            referenceId,
            reason,
            businessDayId,
            createdBy
        }));
        remaining -= draw;
    }
    if (remaining > 0) {
        // allowNegative: draw the rest from the earliest sellable batch (or, with
        // none sellable, the variant has no batch to attach to — reject).
        const fallbackBatch = sellable[0];
        if (!fallbackBatch) throw Object.assign(new Error('No batch available to record negative stock against.'), {
            status: 409
        });
        applied.push(await postMovement(db, {
            variantId,
            locationId: location,
            batchId: fallbackBatch.batch_id,
            movementType,
            quantity: -remaining,
            unitCost: unitCost ?? fallbackBatch.unit_cost,
            referenceType,
            referenceId,
            reason,
            businessDayId,
            createdBy,
            allowNegative: true
        }));
    }
    return applied;
}
async function adjustStock(db, opts) {
    const { quantity, movementType } = opts;
    if (!movementType) throw new Error('movementType required');
    const qty = Number(quantity);
    if (INBOUND_TYPES.has(movementType)) return receiveStock(db, {
        ...opts,
        quantity: Math.abs(qty),
        movementType
    });
    return issueStock(db, {
        ...opts,
        quantity: Math.abs(qty),
        movementType
    });
}
async function getAvailableStock(db, variantId, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const row = await db.get(`SELECT COALESCE(SUM(quantity_on_hand), 0) AS total
       FROM inventory_balances
      WHERE variant_id = ? ${locationId ? 'AND location_id = ?' : ''}`, locationId ? [
        variantId,
        locationId
    ] : [
        variantId
    ]);
    return Number(row?.total || 0);
}
async function getSellableStock(db, variantId, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const today = new Date().toISOString().slice(0, 10);
    const row = await db.get(`SELECT COALESCE(SUM(b.quantity_on_hand), 0) AS total
       FROM inventory_balances b
       JOIN inventory_locations loc ON loc.id = b.location_id
       LEFT JOIN inventory_batches ib ON ib.id = b.batch_id
      WHERE b.variant_id = ? AND loc.is_sellable = 1
        ${locationId ? 'AND b.location_id = ?' : ''}
        AND (b.batch_id IS NULL OR (ib.status = 'active' AND (ib.expiry_date IS NULL OR ib.expiry_date >= ?)))`, locationId ? [
        variantId,
        locationId,
        today
    ] : [
        variantId,
        today
    ]);
    return Number(row?.total || 0);
}
async function getSellableStockBulk(db, variantIds, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const ids = (variantIds || []).map(Number).filter(Boolean);
    if (!ids.length) return {};
    const today = new Date().toISOString().slice(0, 10);
    const placeholders = ids.map(()=>'?').join(',');
    const rows = await db.all(`SELECT b.variant_id, COALESCE(SUM(b.quantity_on_hand), 0) AS total
       FROM inventory_balances b
       JOIN inventory_locations loc ON loc.id = b.location_id
       LEFT JOIN inventory_batches ib ON ib.id = b.batch_id
      WHERE b.variant_id IN (${placeholders}) AND loc.is_sellable = 1
        ${locationId ? 'AND b.location_id = ?' : ''}
        AND (b.batch_id IS NULL OR (ib.status = 'active' AND (ib.expiry_date IS NULL OR ib.expiry_date >= ?)))
      GROUP BY b.variant_id`, locationId ? [
        ...ids,
        locationId,
        today
    ] : [
        ...ids,
        today
    ]);
    const map = {};
    for (const r of rows)map[r.variant_id] = Number(r.total);
    return map;
}
async function getStockByBatch(db, variantId, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    return db.all(`SELECT b.*, ib.batch_number, ib.expiry_date, ib.manufactured_date, ib.status AS batch_status
       FROM inventory_balances b
       JOIN inventory_batches ib ON ib.id = b.batch_id
      WHERE b.variant_id = ? ${locationId ? 'AND b.location_id = ?' : ''}
      ORDER BY ib.expiry_date IS NULL, ib.expiry_date, ib.received_at`, locationId ? [
        variantId,
        locationId
    ] : [
        variantId
    ]);
}
async function getStockByLocation(db, variantId) {
    await ensureRetailInventorySchema(db);
    return db.all(`SELECT l.id AS location_id, l.name AS location_name, COALESCE(SUM(b.quantity_on_hand), 0) AS quantity
       FROM inventory_locations l
       LEFT JOIN inventory_balances b ON b.location_id = l.id AND b.variant_id = ?
      WHERE l.is_active = 1
      GROUP BY l.id, l.name
      ORDER BY l.is_default DESC, l.name`, [
        variantId
    ]);
}
async function getSellableBatches(db, variantId, locationId) {
    await ensureRetailInventorySchema(db);
    const today = new Date().toISOString().slice(0, 10);
    return db.all(`SELECT b.id AS balance_id, b.batch_id, b.quantity_on_hand, ib.batch_number, ib.expiry_date, ib.unit_cost
       FROM inventory_balances b
       JOIN inventory_batches ib ON ib.id = b.batch_id
       JOIN inventory_locations loc ON loc.id = b.location_id
      WHERE b.variant_id = ? AND b.location_id = ? AND b.quantity_on_hand > 0 AND loc.is_sellable = 1
        AND ib.status = 'active' AND (ib.expiry_date IS NULL OR ib.expiry_date >= ?)
      ORDER BY ib.expiry_date IS NULL, ib.expiry_date, ib.received_at`, [
        variantId,
        locationId,
        today
    ]);
}
async function getSuggestedFEFOBatch(db, variantId, locationId, quantityNeeded = 1) {
    const sellable = await getSellableBatches(db, variantId, locationId);
    let remaining = Number(quantityNeeded) || 0;
    const plan = [];
    for (const batch of sellable){
        if (remaining <= 0) break;
        const draw = Math.min(remaining, Number(batch.quantity_on_hand));
        if (draw <= 0) continue;
        plan.push({
            batchId: batch.batch_id,
            batchNumber: batch.batch_number,
            expiryDate: batch.expiry_date,
            quantity: draw
        });
        remaining -= draw;
    }
    return {
        plan,
        fullyCovered: remaining <= 0
    };
}
async function getExpiredStock(db, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const today = new Date().toISOString().slice(0, 10);
    return db.all(`SELECT b.*, ib.batch_number, ib.expiry_date, v.variant_name, v.product_id, mi.name AS product_name
       FROM inventory_balances b
       JOIN inventory_batches ib ON ib.id = b.batch_id
       JOIN product_variants v ON v.id = b.variant_id
       JOIN products mi ON mi.id = v.product_id
      WHERE b.quantity_on_hand > 0 AND ib.status = 'active' AND ib.expiry_date IS NOT NULL AND ib.expiry_date < ?
        ${locationId ? 'AND b.location_id = ?' : ''}
      ORDER BY ib.expiry_date`, locationId ? [
        today,
        locationId
    ] : [
        today
    ]);
}
async function getExpiringStock(db, days = 30, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const today = new Date();
    const until = new Date(today.getTime() + Number(days) * 86400000).toISOString().slice(0, 10);
    const todayStr = today.toISOString().slice(0, 10);
    return db.all(`SELECT b.*, ib.batch_number, ib.expiry_date, v.variant_name, v.product_id, mi.name AS product_name
       FROM inventory_balances b
       JOIN inventory_batches ib ON ib.id = b.batch_id
       JOIN product_variants v ON v.id = b.variant_id
       JOIN products mi ON mi.id = v.product_id
      WHERE b.quantity_on_hand > 0 AND ib.status = 'active'
        AND ib.expiry_date IS NOT NULL AND ib.expiry_date BETWEEN ? AND ?
        ${locationId ? 'AND b.location_id = ?' : ''}
      ORDER BY ib.expiry_date`, locationId ? [
        todayStr,
        until,
        locationId
    ] : [
        todayStr,
        until
    ]);
}
async function getMovementHistory(db, variantId, { limit = 100 } = {}) {
    await ensureRetailInventorySchema(db);
    return db.all(`SELECT * FROM inventory_movements WHERE variant_id = ? ORDER BY created_at DESC, id DESC LIMIT ?`, [
        variantId,
        limit
    ]);
}
async function needsReorder(db, variantId) {
    const variant = await getVariant(db, variantId);
    const point = variant.reorder_point;
    if (point == null) return false;
    const sellable = await getSellableStock(db, variantId);
    return sellable <= Number(point);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-after-sales-schema.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ensureAfterSalesSchema",
    ()=>ensureAfterSalesSchema
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
;
;
const schema = "-- Phase 2D: additive documents and immutable commercial/analytical evidence.\nCREATE TABLE IF NOT EXISTS warranty_policies (\n id SERIAL PRIMARY KEY, name TEXT NOT NULL, scope TEXT NOT NULL CHECK(scope IN ('BUSINESS','BRAND','PRODUCT','SKU')),\n scope_key TEXT NOT NULL DEFAULT '', duration INTEGER NOT NULL CHECK(duration BETWEEN 1 AND 3650),\n duration_unit TEXT NOT NULL CHECK(duration_unit IN ('DAYS','MONTHS')), start_event TEXT NOT NULL DEFAULT 'FULFILLED_SALE' CHECK(start_event='FULFILLED_SALE'),\n coverage TEXT NOT NULL, exclusions TEXT NOT NULL DEFAULT '', proof_required INTEGER NOT NULL DEFAULT 1,\n serial_required INTEGER NOT NULL DEFAULT 0, customer_required INTEGER NOT NULL DEFAULT 0,\n replacement_rule TEXT NOT NULL CHECK(replacement_rule IN ('ORIGINAL_EXPIRY','NEW_FULL','SPECIFIED')),\n replacement_days INTEGER CHECK(replacement_days BETWEEN 1 AND 3650), active INTEGER NOT NULL DEFAULT 1,\n version INTEGER NOT NULL DEFAULT 1, created_by INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_policy_active_scope ON warranty_policies(scope,scope_key) WHERE active=1;\nCREATE TABLE IF NOT EXISTS warranty_snapshots (\n id SERIAL PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES retail_sales(id), sale_line_id INTEGER NOT NULL REFERENCES retail_sale_lines(id),\n variant_id INTEGER NOT NULL REFERENCES product_variants(id), customer_id INTEGER REFERENCES customers(id),\n serial_number TEXT NOT NULL DEFAULT '', quantity NUMERIC(14,3) NOT NULL CHECK(quantity>0),\n policy_id INTEGER REFERENCES warranty_policies(id), terms TEXT NOT NULL, starts_at TIMESTAMP NOT NULL, expires_at TIMESTAMP,\n origin_claim_id INTEGER, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_snapshot_original ON warranty_snapshots(sale_line_id,serial_number) WHERE origin_claim_id IS NULL;\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_snapshot_replacement ON warranty_snapshots(origin_claim_id) WHERE origin_claim_id IS NOT NULL;\nCREATE INDEX IF NOT EXISTS warranty_snapshot_customer ON warranty_snapshots(customer_id,id);\nCREATE INDEX IF NOT EXISTS warranty_snapshot_serial ON warranty_snapshots(serial_number);\nCREATE TABLE IF NOT EXISTS warranty_claims (\n id SERIAL PRIMARY KEY, claim_number TEXT NOT NULL UNIQUE, snapshot_id INTEGER REFERENCES warranty_snapshots(id),\n sale_id INTEGER NOT NULL REFERENCES retail_sales(id), sale_line_id INTEGER NOT NULL REFERENCES retail_sale_lines(id),\n variant_id INTEGER NOT NULL REFERENCES product_variants(id), customer_id INTEGER REFERENCES customers(id),\n serial_number TEXT NOT NULL DEFAULT '', quantity NUMERIC(14,3) NOT NULL CHECK(quantity>0),\n issue TEXT NOT NULL, description TEXT NOT NULL, condition TEXT NOT NULL DEFAULT '', accessories TEXT NOT NULL DEFAULT '',\n status TEXT NOT NULL DEFAULT 'SUBMITTED', eligibility TEXT NOT NULL, resolution TEXT,\n disposition TEXT, custody TEXT NOT NULL DEFAULT 'CUSTOMER', assigned_to INTEGER REFERENCES users(id),\n channel TEXT NOT NULL, idempotency_key TEXT NOT NULL UNIQUE, request_hash TEXT NOT NULL,\n return_id INTEGER REFERENCES retail_returns(id), replacement_serial TEXT, replacement_variant_id INTEGER REFERENCES product_variants(id),\n created_by INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, resolved_at TIMESTAMP, closed_at TIMESTAMP\n);\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_claim_open_serial ON warranty_claims(serial_number) WHERE serial_number<>'' AND status NOT IN ('CLOSED','CANCELLED');\nCREATE INDEX IF NOT EXISTS warranty_claim_worklist ON warranty_claims(status,created_at);\nCREATE INDEX IF NOT EXISTS warranty_claim_sale ON warranty_claims(sale_line_id);\nCREATE INDEX IF NOT EXISTS warranty_claim_customer ON warranty_claims(customer_id,id);\nCREATE TABLE IF NOT EXISTS warranty_events (\n id SERIAL PRIMARY KEY, claim_id INTEGER REFERENCES warranty_claims(id), kind TEXT NOT NULL, actor_id INTEGER REFERENCES users(id),\n internal_note TEXT NOT NULL DEFAULT '', customer_note TEXT NOT NULL DEFAULT '', evidence TEXT NOT NULL DEFAULT '{}',\n request_key TEXT, request_hash TEXT, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n UNIQUE(claim_id,request_key)\n);\nCREATE TABLE IF NOT EXISTS warranty_inspections (\n id SERIAL PRIMARY KEY, claim_id INTEGER NOT NULL REFERENCES warranty_claims(id), received_condition TEXT NOT NULL,\n observed_fault TEXT NOT NULL, test_result TEXT NOT NULL, customer_damage INTEGER NOT NULL DEFAULT 0,\n eligibility TEXT NOT NULL, recommended_resolution TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '',\n inspector_id INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS warranty_repairs (\n id SERIAL PRIMARY KEY, claim_id INTEGER NOT NULL UNIQUE REFERENCES warranty_claims(id), status TEXT NOT NULL DEFAULT 'IN_PROGRESS',\n technician_id INTEGER REFERENCES users(id), diagnosis TEXT NOT NULL, work_performed TEXT NOT NULL DEFAULT '',\n started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, completed_at TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS warranty_economics (\n id SERIAL PRIMARY KEY, claim_id INTEGER NOT NULL REFERENCES warranty_claims(id), kind TEXT NOT NULL CHECK(kind IN ('PART','REPLACEMENT')),\n variant_id INTEGER NOT NULL REFERENCES product_variants(id), quantity NUMERIC(14,3) NOT NULL CHECK(quantity>0),\n serial_numbers TEXT NOT NULL DEFAULT '[]', carrying_value NUMERIC(14,2) NOT NULL DEFAULT 0,\n created_by INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_one_replacement ON warranty_economics(claim_id) WHERE kind='REPLACEMENT';\nCREATE TABLE IF NOT EXISTS warranty_rmas (\n id SERIAL PRIMARY KEY, rma_number TEXT NOT NULL UNIQUE, claim_id INTEGER NOT NULL UNIQUE REFERENCES warranty_claims(id),\n supplier_id INTEGER NOT NULL REFERENCES suppliers(id), grn_id INTEGER REFERENCES goods_receipts(id),\n supplier_reference TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'SENT', expected_date DATE,\n outcome TEXT, notes TEXT NOT NULL DEFAULT '', sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, completed_at TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS operations_policies (\n variant_id INTEGER PRIMARY KEY REFERENCES product_variants(id), config TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,\n updated_by INTEGER REFERENCES users(id), updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS operations_snapshots (\n id SERIAL PRIMARY KEY, variant_id INTEGER NOT NULL REFERENCES product_variants(id), horizon INTEGER NOT NULL,\n fingerprint TEXT NOT NULL UNIQUE, evidence TEXT NOT NULL, generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE INDEX IF NOT EXISTS operations_snapshot_variant ON operations_snapshots(variant_id,generated_at);\nCREATE TABLE IF NOT EXISTS operations_decisions (\n id SERIAL PRIMARY KEY, snapshot_id INTEGER NOT NULL REFERENCES operations_snapshots(id), action TEXT NOT NULL,\n suggested_quantity NUMERIC(14,3) NOT NULL, final_quantity NUMERIC(14,3), supplier_id INTEGER REFERENCES suppliers(id),\n reason TEXT NOT NULL, actor_id INTEGER REFERENCES users(id), po_id INTEGER REFERENCES purchase_orders(id),\n request_key TEXT NOT NULL UNIQUE, request_hash TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS operations_policy_audit (\n id SERIAL PRIMARY KEY, variant_id INTEGER NOT NULL REFERENCES product_variants(id), before_config TEXT, after_config TEXT NOT NULL,\n actor_id INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE INDEX IF NOT EXISTS phase2d_demand_lines ON retail_sale_lines(variant_id,retail_sale_id);\nCREATE INDEX IF NOT EXISTS phase2d_demand_sales ON retail_sales(completed_at,id) WHERE status='COMPLETED';\nCREATE INDEX IF NOT EXISTS phase2d_stock_history ON inventory_movements(variant_id,created_at);\nINSERT INTO accounts(code,name,type,subtype,is_active,is_system)\nVALUES ('5043','Warranty & After-Sales Expense','expense','warranty',1,1) ON CONFLICT(code) DO NOTHING;\n";
async function ensureAfterSalesSchema(db) {
    if (db.driver === 'postgres') return;
    for (const statement of schema.replaceAll('SERIAL PRIMARY KEY', 'INTEGER PRIMARY KEY AUTOINCREMENT').split(';').map((s)=>s.trim()).filter(Boolean))await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, statement);
    for (const [name, type] of [
        [
            'ownership',
            "TEXT NOT NULL DEFAULT 'CUSTOMER'"
        ],
        [
            'source_location_id',
            'INTEGER'
        ],
        [
            'rma_location_id',
            'INTEGER'
        ],
        [
            'replacement_serial',
            'TEXT'
        ],
        [
            'purchase_return_id',
            'INTEGER'
        ]
    ])await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'warranty_rmas', name, type);
    await db.run("INSERT INTO inventory_locations(name,code,location_type,is_sellable,is_active) SELECT 'Supplier warranty custody','SUPPLIER_RMA','damaged',0,1 WHERE NOT EXISTS(SELECT 1 FROM inventory_locations WHERE code='SUPPLIER_RMA')");
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'warranty_claims', 'batch_id', 'INTEGER');
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-warranty-rules.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CLAIM_FLOW",
    ()=>CLAIM_FLOW,
    "CUSTOMER_CLAIM_STATES",
    ()=>CUSTOMER_CLAIM_STATES,
    "assertClaimTransition",
    ()=>assertClaimTransition,
    "evaluateWarranty",
    ()=>evaluateWarranty,
    "warrantyError",
    ()=>warrantyError,
    "warrantyExpiry",
    ()=>warrantyExpiry
]);
const warrantyError = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const CLAIM_FLOW = Object.freeze({
    SUBMITTED: [
        'AWAITING_ITEM',
        'RECEIVED',
        'CANCELLED'
    ],
    AWAITING_ITEM: [
        'RECEIVED',
        'CANCELLED'
    ],
    RECEIVED: [
        'INSPECTION'
    ],
    INSPECTION: [
        'APPROVED',
        'REJECTED'
    ],
    APPROVED: [
        'REPAIR_IN_PROGRESS',
        'SENT_TO_SUPPLIER',
        'READY_FOR_PICKUP'
    ],
    REPAIR_IN_PROGRESS: [
        'AWAITING_PARTS',
        'READY_FOR_PICKUP',
        'SENT_TO_SUPPLIER'
    ],
    AWAITING_PARTS: [
        'REPAIR_IN_PROGRESS'
    ],
    SENT_TO_SUPPLIER: [
        'READY_FOR_PICKUP'
    ],
    REJECTED: [
        'READY_FOR_PICKUP'
    ],
    READY_FOR_PICKUP: [
        'RESOLVED'
    ],
    RESOLVED: [
        'CLOSED'
    ],
    CLOSED: [],
    CANCELLED: []
});
const CUSTOMER_CLAIM_STATES = {
    SUBMITTED: 'Request received',
    AWAITING_ITEM: 'Item needed',
    RECEIVED: 'Item received',
    INSPECTION: 'Under review',
    APPROVED: 'Service approved',
    REJECTED: 'Review completed',
    REPAIR_IN_PROGRESS: 'Repair in progress',
    AWAITING_PARTS: 'Waiting for parts',
    SENT_TO_SUPPLIER: 'Waiting for supplier',
    READY_FOR_PICKUP: 'Ready for pickup',
    RESOLVED: 'Completed',
    CLOSED: 'Completed',
    CANCELLED: 'Cancelled'
};
function warrantyExpiry(start, duration, unit) {
    const date = new Date(start);
    if (!Number.isFinite(date.getTime()) || !Number.isInteger(Number(duration)) || duration < 1 || duration > 3650) throw warrantyError('Invalid warranty duration or start date.');
    if (unit === 'DAYS') date.setUTCDate(date.getUTCDate() + Number(duration));
    else if (unit === 'MONTHS') {
        date.setTime(date.getTime() + 345 * 60000);
        const day = date.getUTCDate();
        date.setUTCDate(1);
        date.setUTCMonth(date.getUTCMonth() + Number(duration));
        const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
        date.setUTCDate(Math.min(day, end));
        date.setTime(date.getTime() - 345 * 60000);
    } else throw warrantyError('Duration unit must be DAYS or MONTHS.');
    return date.toISOString();
}
function evaluateWarranty({ snapshot, now = new Date(), customerId, serialValid = true, refunded = false, replaced = false, proof = false }) {
    if (refunded) return 'ALREADY_REFUNDED';
    if (replaced) return 'ALREADY_REPLACED';
    if (!serialValid) return 'INVALID_SERIAL';
    if (!snapshot) return 'MANUAL_REVIEW_REQUIRED';
    if (!snapshot.policy_id) return 'NO_WARRANTY';
    const terms = typeof snapshot.terms === 'string' ? JSON.parse(snapshot.terms) : snapshot.terms;
    if (terms.customer_required && (!customerId || Number(customerId) !== Number(snapshot.customer_id))) return 'PROOF_ISSUE';
    if (terms.proof_required && !proof) return 'PROOF_ISSUE';
    if (terms.serial_required && !snapshot.serial_number) return 'INVALID_SERIAL';
    if (new Date(now) < new Date(snapshot.starts_at)) return 'MANUAL_REVIEW_REQUIRED';
    return new Date(now) >= new Date(snapshot.expires_at) ? 'EXPIRED' : 'COVERED';
}
function assertClaimTransition(from, to) {
    if (!CLAIM_FLOW[from]?.includes(to)) throw warrantyError(`Cannot move ${from} to ${to}.`, 409);
}
}),
"[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Short, staff-facing document numbers: INV-001, GRN-001, CN-001 and so on.
 *
 * One counter per document type, so numbers run 001, 002, 003 for each kind of
 * document and never restart or collide. These are display/search/print
 * identifiers; internal row ids are unaffected.
 */ __turbopack_context__.s([
    "ensureDocumentNumberSchema",
    ()=>ensureDocumentNumberSchema,
    "formatDocumentNumber",
    ()=>formatDocumentNumber,
    "nextDocumentNumber",
    ()=>nextDocumentNumber
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
;
const WIDTH = 3;
async function ensureDocumentNumberSchema(db) {
    const pk = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["serialPkSql"])(db);
    await db.run(`CREATE TABLE IF NOT EXISTS document_counters (
    ${pk},
    document_type TEXT NOT NULL UNIQUE,
    last_value INTEGER NOT NULL DEFAULT 0,
    updated_at ${db.driver === 'postgres' ? 'TIMESTAMP' : 'DATETIME'} DEFAULT CURRENT_TIMESTAMP
  )`).catch(()=>{});
}
function formatDocumentNumber(prefix, value) {
    const cleanPrefix = String(prefix || '').toUpperCase();
    return `${cleanPrefix}-${String(Number(value) || 0).padStart(WIDTH, '0')}`;
}
async function nextDocumentNumber(db, { type, prefix, seed = 0 }) {
    if (!type || !prefix) throw new Error('Document number type and prefix are required.');
    await ensureDocumentNumberSchema(db);
    const cleanType = String(type).toLowerCase();
    const seedValue = Math.max(0, Number(seed) || 0);
    if (db.driver === 'postgres') {
        await db.run(`INSERT INTO document_counters (document_type, last_value)
       VALUES (?, ?)
       ON CONFLICT (document_type) DO NOTHING`, [
            cleanType,
            seedValue
        ]);
        const row = await db.get(`SELECT last_value FROM document_counters WHERE document_type = ? FOR UPDATE`, [
            cleanType
        ]);
        const next = Math.max(Number(row?.last_value || 0), seedValue) + 1;
        await db.run(`UPDATE document_counters
       SET last_value = ?, updated_at = CURRENT_TIMESTAMP
       WHERE document_type = ?`, [
            next,
            cleanType
        ]);
        return formatDocumentNumber(prefix, next);
    }
    await db.run(`INSERT OR IGNORE INTO document_counters (document_type, last_value)
     VALUES (?, ?)`, [
        cleanType,
        seedValue
    ]);
    const row = await db.get(`SELECT last_value FROM document_counters WHERE document_type = ?`, [
        cleanType
    ]);
    const next = Math.max(Number(row?.last_value || 0), seedValue) + 1;
    await db.run(`UPDATE document_counters
     SET last_value = ?, updated_at = CURRENT_TIMESTAMP
     WHERE document_type = ?`, [
        next,
        cleanType
    ]);
    return formatDocumentNumber(prefix, next);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Serial-number lifecycle for tracking_mode='serial' variants (high-value
 * accessories/electronics/warranty items) — NONE/BATCH were already live;
 * this completes SERIAL. Layered on top of lib/retail-inventory.js exactly
 * the way inventory_batches is: `inventory_balances`/`inventory_movements`
 * stay the ONE quantity source of truth (receiveStock/issueStock, called
 * unmodified, batch_id left NULL for serial mode); `inventory_serials` adds
 * per-unit IDENTITY on top, never a second quantity ledger. A serial-tracked
 * variant's on-hand count and its count of IN_STOCK serial rows must always
 * agree — that agreement is a derived fact from this layering, not
 * separately maintained state.
 *
 * Serial numbers are unique across the whole business (not just within a
 * variant) — spec explicit. Cosmetics/general retail is untouched: nothing
 * here runs unless a variant is actually tracking_mode='serial'.
 */ __turbopack_context__.s([
    "SERIAL_STATUSES",
    ()=>SERIAL_STATUSES,
    "allocateSerialsForSale",
    ()=>allocateSerialsForSale,
    "applySerialStockChange",
    ()=>applySerialStockChange,
    "ensureRetailSerialsSchema",
    ()=>ensureRetailSerialsSchema,
    "getSerial",
    ()=>getSerial,
    "listSerialsForVariant",
    ()=>listSerialsForVariant,
    "reclassifySerials",
    ()=>reclassifySerials,
    "registerSerialsOnReceipt",
    ()=>registerSerialsOnReceipt,
    "replaceCustomerServiceSerial",
    ()=>replaceCustomerServiceSerial,
    "returnSerial",
    ()=>returnSerial,
    "returnSerialToSupplier",
    ()=>returnSerialToSupplier,
    "setWarranty",
    ()=>setWarranty,
    "transferSerial",
    ()=>transferSerial
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
;
;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const SERIAL_STATUSES = [
    'IN_STOCK',
    'RESERVED',
    'SOLD',
    'RETURNED',
    'QUARANTINE',
    'DAMAGED',
    'MISSING',
    'CONSUMED',
    'RETURNED_TO_SUPPLIER',
    'WARRANTY_SERVICE',
    'WARRANTY_SUPPLIER'
];
async function ensureRetailSerialsSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_return_serial_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    return_line_id INTEGER NOT NULL,
    serial_id INTEGER NOT NULL,
    UNIQUE (return_line_id, serial_id)
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_serials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    variant_id INTEGER NOT NULL,
    serial_number TEXT NOT NULL UNIQUE,
    location_id INTEGER,
    status TEXT NOT NULL DEFAULT 'IN_STOCK',
    supplier_id INTEGER,
    reference_type TEXT,
    reference_id INTEGER,
    unit_cost NUMERIC(14,4),
    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sold_at TIMESTAMP,
    sale_line_id INTEGER,
    returned_at TIMESTAMP,
    warranty_months INTEGER,
    warranty_end_date DATE,
    warranty_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE INDEX IF NOT EXISTS idx_inventory_serials_variant ON inventory_serials(variant_id)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE INDEX IF NOT EXISTS idx_inventory_serials_status ON inventory_serials(status)`);
    // Captured at GRN DRAFT time, same as goods_receipt_line_batches — the
    // actual inventory_serials rows are only created when the GRN posts.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS goods_receipt_line_serials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    goods_receipt_line_id INTEGER NOT NULL,
    serial_number TEXT NOT NULL
  )`);
}
function dedupe(serials) {
    const clean = (serials || []).map((s)=>String(s).trim()).filter(Boolean);
    const unique = [
        ...new Set(clean)
    ];
    if (unique.length !== clean.length) throw bad('Duplicate serial numbers were entered.');
    return unique;
}
async function applySerialStockChange(db, { variantId, locationId, serialNumbers, direction, movementType, referenceType, referenceId, unitCost = null, endingStatus = 'MISSING', createdBy = null, reason = null }) {
    await ensureRetailSerialsSchema(db);
    const serials = dedupe(serialNumbers);
    if (!serials.length) throw bad('Select the exact serial identities.');
    const location = await db.get(`SELECT code FROM inventory_locations WHERE id=?`, [
        locationId
    ]);
    if (!location) throw bad('Inventory location not found.', 404);
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    for (const serial of serials){
        const row = await db.get(`SELECT id,variant_id,location_id,status FROM inventory_serials WHERE serial_number=?${lock}`, [
            serial
        ]);
        if (direction === 'in') {
            if (row) throw bad(`Serial "${serial}" already exists. Resolve its existing history before adding stock.`, 409);
        } else {
            if (!row || Number(row.variant_id) !== Number(variantId) || Number(row.location_id) !== Number(locationId) || ![
                'IN_STOCK',
                'QUARANTINE'
            ].includes(row.status)) throw bad(`Serial "${serial}" is not available at this location.`, 409);
        }
    }
    if (direction === 'in') {
        const applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
            variantId,
            locationId,
            quantity: serials.length,
            unitCost,
            movementType,
            referenceType,
            referenceId,
            createdBy,
            reason
        });
        for (const serial of serials)await db.run(`INSERT INTO inventory_serials
      (variant_id,serial_number,location_id,status,unit_cost,reference_type,reference_id)
      VALUES (?,?,?,?,?,?,?)`, [
            variantId,
            serial,
            locationId,
            location.code === 'QUARANTINE' ? 'QUARANTINE' : 'IN_STOCK',
            applied.movement.unit_cost,
            referenceType,
            referenceId
        ]);
        return applied;
    }
    const [applied] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId,
        locationId,
        quantity: serials.length,
        movementType,
        referenceType,
        referenceId,
        createdBy,
        reason
    });
    for (const serial of serials)await db.run(`UPDATE inventory_serials SET status=?,updated_at=CURRENT_TIMESTAMP WHERE serial_number=?`, [
        endingStatus,
        serial
    ]);
    return applied;
}
async function reclassifySerials(db, { variantId, fromLocationId, toLocationId, serialNumbers, referenceType, referenceId, createdBy = null, reason = null }) {
    await ensureRetailSerialsSchema(db);
    const serials = dedupe(serialNumbers);
    if (!serials.length) throw bad('Select the exact serial identities.');
    const source = await db.get(`SELECT code FROM inventory_locations WHERE id=?`, [
        fromLocationId
    ]);
    const destination = await db.get(`SELECT code FROM inventory_locations WHERE id=?`, [
        toLocationId
    ]);
    if (!source || !destination || source.code === destination.code) throw bad('Choose distinct valid locations.');
    const requiredStatus = source.code === 'QUARANTINE' ? 'QUARANTINE' : 'IN_STOCK';
    const endingStatus = destination.code === 'QUARANTINE' ? 'QUARANTINE' : 'IN_STOCK';
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    for (const serial of serials){
        const row = await db.get(`SELECT variant_id,location_id,status FROM inventory_serials WHERE serial_number=?${lock}`, [
            serial
        ]);
        if (!row || Number(row.variant_id) !== Number(variantId) || Number(row.location_id) !== Number(fromLocationId) || row.status !== requiredStatus) throw bad(`Serial "${serial}" is not available at the source location.`, 409);
    }
    const [out] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId,
        locationId: fromLocationId,
        quantity: serials.length,
        movementType: 'TRANSFER_OUT',
        referenceType,
        referenceId,
        createdBy,
        reason
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
        variantId,
        locationId: toLocationId,
        quantity: serials.length,
        movementType: 'TRANSFER_IN',
        referenceType,
        referenceId,
        createdBy,
        reason
    });
    for (const serial of serials)await db.run(`UPDATE inventory_serials SET status=?,location_id=?,updated_at=CURRENT_TIMESTAMP WHERE serial_number=?`, [
        endingStatus,
        toLocationId,
        serial
    ]);
    return out;
}
async function registerSerialsOnReceipt(db, { variantId, locationId, serialNumbers, unitCost = null, totalValue = null, supplierId = null, referenceType = null, referenceId = null, businessDayId = null, createdBy = null, reason = null }) {
    await ensureRetailSerialsSchema(db);
    const serials = dedupe(serialNumbers);
    if (!serials.length) throw bad('At least one serial number is required.');
    for (const s of serials){
        const existing = await db.get(`SELECT id FROM inventory_serials WHERE serial_number = ?`, [
            s
        ]);
        if (existing) throw bad(`Serial "${s}" already exists in the system — serial numbers must be globally unique.`, 409);
    }
    const applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
        variantId,
        locationId,
        quantity: serials.length,
        unitCost,
        totalValue,
        movementType: 'PURCHASE_RECEIPT',
        referenceType,
        referenceId,
        reason,
        businessDayId,
        createdBy
    });
    for (const s of serials){
        await db.run(`INSERT INTO inventory_serials (variant_id, serial_number, location_id, status, supplier_id, reference_type, reference_id, unit_cost)
       VALUES (?, ?, ?, 'IN_STOCK', ?, ?, ?, ?)`, [
            variantId,
            s,
            locationId,
            supplierId,
            referenceType,
            referenceId,
            unitCost
        ]);
    }
    return {
        serials,
        movement: applied.movement
    };
}
async function allocateSerialsForSale(db, { variantId, locationId, serialNumbers, saleLineId, movementType = 'SALE', referenceType = 'retail_sale_line', referenceId = null, businessDayId = null, createdBy = null, reason = null }) {
    await ensureRetailSerialsSchema(db);
    const serials = dedupe(serialNumbers);
    if (!serials.length) throw bad('Select the exact serial(s) being sold.');
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    for (const s of serials){
        const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?${lock}`, [
            s
        ]);
        if (!row) throw bad(`Serial "${s}" not found.`, 404);
        if (Number(row.variant_id) !== Number(variantId)) throw bad(`Serial "${s}" does not belong to this product.`, 400);
        if (row.status !== 'IN_STOCK') throw bad(`Serial "${s}" is not available for sale (status: ${row.status}).`, 409);
        if (locationId && Number(row.location_id) !== Number(locationId)) throw bad(`Serial "${s}" is not at the selling location.`, 409);
    }
    const applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId,
        locationId,
        quantity: serials.length,
        movementType,
        referenceType,
        referenceId: referenceId ?? saleLineId,
        businessDayId,
        createdBy,
        reason
    });
    for (const s of serials){
        await db.run(`UPDATE inventory_serials SET status = 'SOLD', sale_line_id = ?, sold_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE serial_number = ?`, [
            saleLineId,
            s
        ]);
    }
    return {
        serials,
        applied
    };
}
async function returnSerial(db, { serialNumber, originalSaleLineId, returnLineId, disposition = 'IN_STOCK', locationId, unitCost = null, totalValue = null, businessDayId = null, createdBy = null }) {
    await ensureRetailSerialsSchema(db);
    if (!Number.isSafeInteger(Number(returnLineId)) || Number(returnLineId) <= 0) throw bad('A stable return line identity is required.');
    // The caller owns the transaction. Lock identity before replay detection so
    // concurrent retries cannot insert two events or mutate a later sale's state.
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?${lock}`, [
        String(serialNumber).trim()
    ]);
    if (!row) throw bad(`Serial "${serialNumber}" not found.`, 404);
    const line = await db.get(`SELECT original_sale_line_id,variant_id FROM retail_return_lines WHERE id=?`, [
        returnLineId
    ]);
    if (!line || Number(line.original_sale_line_id) !== Number(originalSaleLineId) || Number(line.variant_id) !== Number(row.variant_id)) {
        throw bad('Serial return event does not match the original sale line.');
    }
    const event = await db.get(`SELECT id FROM retail_return_serial_events WHERE return_line_id=? AND serial_id=?`, [
        returnLineId,
        row.id
    ]);
    if (event) return row;
    if (Number(row.sale_line_id) !== Number(originalSaleLineId)) {
        throw bad(`Serial "${serialNumber}" was not sold on this sale line.`, 400);
    }
    if (![
        'IN_STOCK',
        'QUARANTINE',
        'DAMAGED'
    ].includes(disposition)) throw bad(`Unknown return disposition "${disposition}".`);
    if (row.status !== 'SOLD') throw bad(`Serial "${serialNumber}" is not sold (status: ${row.status}).`, 409);
    const inserted = await db.run(`INSERT INTO retail_return_serial_events (return_line_id,serial_id) VALUES (?,?)`, [
        returnLineId,
        row.id
    ]);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
        variantId: row.variant_id,
        locationId,
        quantity: 1,
        unitCost,
        totalValue,
        movementType: 'CUSTOMER_RETURN',
        referenceType: 'retail_return_serial_event',
        referenceId: inserted.lastInsertRowid,
        businessDayId,
        createdBy
    });
    await db.run(`UPDATE inventory_serials SET status = ?, location_id = ?, returned_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        disposition,
        locationId,
        row.id
    ]);
    return row;
}
async function returnSerialToSupplier(db, { serialNumber, receiptLineId = null, returnLineId = null, locationId = null, businessDayId = null, createdBy = null }) {
    await ensureRetailSerialsSchema(db);
    const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?`, [
        String(serialNumber).trim()
    ]);
    if (!row) throw bad(`Serial "${serialNumber}" not found.`, 404);
    if (row.status !== 'IN_STOCK') throw bad(`Serial "${serialNumber}" is not in stock (status: ${row.status}).`, 409);
    if (receiptLineId && (row.reference_type !== 'goods_receipt_line' || Number(row.reference_id) !== Number(receiptLineId))) {
        throw bad(`Serial "${serialNumber}" was not received on this receipt line.`, 409);
    }
    if (locationId && Number(row.location_id) !== Number(locationId)) throw bad(`Serial "${serialNumber}" is not at the return location.`, 409);
    const applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId: row.variant_id,
        locationId: row.location_id,
        quantity: 1,
        movementType: 'PURCHASE_RETURN',
        referenceType: returnLineId ? 'purchase_return_line_serial' : 'purchase_return_serial',
        referenceId: returnLineId ? (await db.get(`SELECT id FROM purchase_return_line_serials WHERE purchase_return_line_id=? AND serial_number=?`, [
            returnLineId,
            serialNumber
        ]))?.id : row.id,
        businessDayId,
        createdBy
    });
    await db.run(`UPDATE inventory_serials SET status = 'RETURNED_TO_SUPPLIER', updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        row.id
    ]);
    return {
        ...row,
        applied
    };
}
async function transferSerial(db, { serialNumber, fromLocationId, toLocationId, referenceType = 'retail_transfer_serial', referenceId = null, businessDayId = null, createdBy = null }) {
    await ensureRetailSerialsSchema(db);
    const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?`, [
        String(serialNumber).trim()
    ]);
    if (!row) throw bad(`Serial "${serialNumber}" not found.`, 404);
    if (row.status !== 'IN_STOCK') throw bad(`Serial "${serialNumber}" is not available to transfer (status: ${row.status}).`, 409);
    if (Number(row.location_id) !== Number(fromLocationId)) throw bad(`Serial "${serialNumber}" is not at the source location.`, 409);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId: row.variant_id,
        locationId: fromLocationId,
        quantity: 1,
        movementType: 'TRANSFER_OUT',
        referenceType,
        referenceId: referenceId ?? row.id,
        businessDayId,
        createdBy
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
        variantId: row.variant_id,
        locationId: toLocationId,
        quantity: 1,
        movementType: 'TRANSFER_IN',
        referenceType,
        referenceId: referenceId ?? row.id,
        businessDayId,
        createdBy
    });
    await db.run(`UPDATE inventory_serials SET location_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        toLocationId,
        row.id
    ]);
    return row;
}
async function setWarranty(db, { serialNumber, warrantyMonths, warrantyNotes }) {
    await ensureRetailSerialsSchema(db);
    const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?`, [
        String(serialNumber).trim()
    ]);
    if (!row) throw bad(`Serial "${serialNumber}" not found.`, 404);
    const months = Math.max(0, parseInt(warrantyMonths, 10) || 0);
    const base = row.sold_at || new Date().toISOString();
    const end = months > 0 ? new Date(new Date(base).getTime() + months * 30 * 86400000).toISOString().slice(0, 10) : null;
    await db.run(`UPDATE inventory_serials SET warranty_months = ?, warranty_end_date = ?, warranty_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        months || null,
        end,
        warrantyNotes || null,
        row.id
    ]);
    return db.get(`SELECT * FROM inventory_serials WHERE id = ?`, [
        row.id
    ]);
}
async function getSerial(db, serialNumber) {
    await ensureRetailSerialsSchema(db);
    return db.get(`SELECT s.*, v.variant_name, mi.name AS product_name, sl.product_name_snapshot, sl.retail_sale_id,
            rs.sale_number, rs.customer_id, c.name AS customer_name
       FROM inventory_serials s
       LEFT JOIN product_variants v ON v.id = s.variant_id
       LEFT JOIN products mi ON mi.id = v.product_id
       LEFT JOIN retail_sale_lines sl ON sl.id = s.sale_line_id
       LEFT JOIN retail_sales rs ON rs.id = sl.retail_sale_id
       LEFT JOIN customers c ON c.id = rs.customer_id
      WHERE s.serial_number = ?`, [
        String(serialNumber).trim()
    ]);
}
async function replaceCustomerServiceSerial(db, { oldSerial, newSerial, claimId, supplierId }) {
    const suffix = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    const original = await db.get(`SELECT * FROM inventory_serials WHERE serial_number=?${suffix}`, [
        oldSerial
    ]);
    const serial = String(newSerial || '').trim();
    if (!original || original.status !== 'WARRANTY_SUPPLIER' || !serial || serial.length > 120) throw bad('An outstanding customer-owned supplier serial and a new serial are required.', 409);
    if (await db.get('SELECT id FROM inventory_serials WHERE serial_number=?', [
        serial
    ])) throw bad('Replacement serial already exists.', 409);
    await db.run("INSERT INTO inventory_serials(variant_id,serial_number,status,supplier_id,sale_line_id,reference_type,reference_id) VALUES (?,?,'WARRANTY_SERVICE',?,?,'warranty_supplier_customer',?)", [
        original.variant_id,
        serial,
        supplierId,
        original.sale_line_id,
        claimId
    ]);
    await db.run("UPDATE inventory_serials SET status='RETURNED_TO_SUPPLIER',updated_at=CURRENT_TIMESTAMP WHERE id=?", [
        original.id
    ]);
    return serial;
}
async function listSerialsForVariant(db, variantId, { status = null, locationId = null } = {}) {
    await ensureRetailSerialsSchema(db);
    const clauses = [
        'variant_id = ?'
    ];
    const params = [
        variantId
    ];
    if (status) {
        clauses.push('status = ?');
        params.push(status);
    }
    if (locationId) {
        clauses.push('location_id = ?');
        params.push(locationId);
    }
    return db.all(`SELECT * FROM inventory_serials WHERE ${clauses.join(' AND ')} ORDER BY received_at`, params);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-purchasing.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Retail purchasing: Purchase Order -> Goods Receipt -> Accounts Payable ->
 * Supplier Payment -> Purchase Return.
 *
 * Lines are keyed to product_variants (the schema migration) and move stock
 * through lib/retail-inventory.js (receiveStock / issueStock).
 *
 * ── ACCOUNTING MODEL (see the schema migration) ─────────────────────────────────
 * Perpetual inventory: a receipt debits 1210 "Retail Inventory" and a sale
 * later debits 5080 "Cost of Goods Sold", so goods still on the shelf are
 * never expensed. Purchase tax is capitalized into the 1210 debit along with
 * the goods cost (net landed cost); there is no separate recoverable
 * input-tax account.
 *
 * A purchase return removes value at the CURRENT MOVING-AVERAGE cost, never
 * the line's entered price or the batch's original receipt cost — enforced by
 * lib/retail-inventory.js's postMovement(), which always prices an outbound
 * movement (including PURCHASE_RETURN) at the average, so this file reads the
 * actual cost back off the posted movements rather than trusting its own
 * purchase_return_lines.unit_cost input for the journal.
 *
 * Every mutator below is transaction-safe: postGoodsReceipt / postPurchaseReturn
 * wrap the whole operation (lines, inventory movements, PO/GRN status, journal)
 * in one db.transaction() and roll back completely on any failure.
 */ __turbopack_context__.s([
    "approvePurchaseOrder",
    ()=>approvePurchaseOrder,
    "cancelPurchaseOrder",
    ()=>cancelPurchaseOrder,
    "createGoodsReceipt",
    ()=>createGoodsReceipt,
    "createPurchaseOrder",
    ()=>createPurchaseOrder,
    "createPurchaseReturn",
    ()=>createPurchaseReturn,
    "ensureRetailPurchasingSchema",
    ()=>ensureRetailPurchasingSchema,
    "getGoodsReceipt",
    ()=>getGoodsReceipt,
    "getPurchaseOrder",
    ()=>getPurchaseOrder,
    "getPurchaseReturn",
    ()=>getPurchaseReturn,
    "postGoodsReceipt",
    ()=>postGoodsReceipt,
    "postPurchaseReturn",
    ()=>postPurchaseReturn,
    "reconcileRetailInventoryValuation",
    ()=>reconcileRetailInventoryValuation,
    "rejectPurchaseOrder",
    ()=>rejectPurchaseOrder,
    "submitPurchaseOrder",
    ()=>submitPurchaseOrder
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/report-dates.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
// Same set as lib/accounting.js's private CREDIT_TO_AP — a purchase left
// unpaid is a payable, not cash out. Duplicated locally rather than reaching
// into that module's internals for one constant.
const CREDIT_METHODS = new Set([
    'credit',
    'due',
    'unpaid',
    'on_credit',
    'payable'
]);
function resolvePurchasePaymentAccount(method) {
    const m = String(method || 'credit').toLowerCase();
    if (CREDIT_METHODS.has(m)) return '2010';
    if (m === 'business_funding') return '1050';
    if (m === 'owner_pocket') return '3010';
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["paymentAccountCode"])(m); // cash -> 1010, bank/card/qr/esewa/khalti/fonepay/online -> 1020
}
let ENSURED = false;
async function ensureRetailPurchasingSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailInventorySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureDocumentNumberSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    po_number TEXT NOT NULL UNIQUE,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    location_id INTEGER REFERENCES inventory_locations(id),
    order_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expected_date DATE,
    currency TEXT NOT NULL DEFAULT 'NPR',
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    created_by INTEGER,
    approved_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_order_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_order_id INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    supplier_product_code TEXT,
    ordered_quantity NUMERIC(14,3) NOT NULL,
    purchase_unit TEXT NOT NULL DEFAULT 'unit',
    conversion_factor NUMERIC(14,4) NOT NULL DEFAULT 1,
    unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    quantity_received NUMERIC(14,3) NOT NULL DEFAULT 0,
    notes TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS goods_receipts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    grn_number TEXT NOT NULL UNIQUE,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    purchase_order_id INTEGER REFERENCES purchase_orders(id),
    location_id INTEGER NOT NULL REFERENCES inventory_locations(id),
    receipt_date DATE NOT NULL DEFAULT CURRENT_DATE,
    received_by INTEGER,
    invoice_number TEXT,
    invoice_date DATE,
    payment_method TEXT NOT NULL DEFAULT 'credit',
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    posted_at TIMESTAMP,
    voided_at TIMESTAMP,
    void_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_goods_receipts_supplier_invoice_unique
    ON goods_receipts(supplier_id, invoice_number)
    WHERE invoice_number IS NOT NULL AND invoice_number <> '' AND status <> 'VOIDED'`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS goods_receipt_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    goods_receipt_id INTEGER NOT NULL REFERENCES goods_receipts(id) ON DELETE CASCADE,
    purchase_order_line_id INTEGER REFERENCES purchase_order_lines(id),
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    quantity_received NUMERIC(14,3) NOT NULL,
    purchase_unit TEXT NOT NULL DEFAULT 'unit',
    conversion_factor NUMERIC(14,4) NOT NULL DEFAULT 1,
    stock_quantity NUMERIC(14,3) NOT NULL,
    unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    notes TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS goods_receipt_line_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    goods_receipt_line_id INTEGER NOT NULL REFERENCES goods_receipt_lines(id) ON DELETE CASCADE,
    batch_number TEXT NOT NULL,
    manufactured_date DATE,
    expiry_date DATE,
    quantity NUMERIC(14,3) NOT NULL
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_returns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    return_number TEXT NOT NULL UNIQUE,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    goods_receipt_id INTEGER REFERENCES goods_receipts(id),
    location_id INTEGER NOT NULL REFERENCES inventory_locations(id),
    return_date DATE NOT NULL DEFAULT CURRENT_DATE,
    reason TEXT,
    refund_method TEXT NOT NULL DEFAULT 'credit_note',
    status TEXT NOT NULL DEFAULT 'DRAFT',
    created_by INTEGER,
    posted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_return_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_return_id INTEGER NOT NULL REFERENCES purchase_returns(id) ON DELETE CASCADE,
    goods_receipt_line_id INTEGER REFERENCES goods_receipt_lines(id),
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    batch_id INTEGER REFERENCES inventory_batches(id),
    quantity NUMERIC(14,3) NOT NULL,
    unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    inventory_unit_cost NUMERIC(14,4),
    inventory_value NUMERIC(14,2),
    variance_amount NUMERIC(14,2),
    reason TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_return_line_serials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_return_line_id INTEGER NOT NULL REFERENCES purchase_return_lines(id) ON DELETE CASCADE,
    serial_number TEXT NOT NULL,
    UNIQUE (purchase_return_line_id, serial_number)
  )`);
    if (!ENSURED) {
        // GRN posting remembers the last purchase cost on the variant.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'purchase_cost', 'NUMERIC(14,2)');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'tracking_mode', "TEXT NOT NULL DEFAULT 'none'");
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'submitted_by', 'INTEGER');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'submitted_at', 'TIMESTAMP');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'approved_at', 'TIMESTAMP');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'rejected_by', 'INTEGER');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'rejected_at', 'TIMESTAMP');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'rejection_reason', 'TEXT');
        ENSURED = true;
    }
}
function lineNet(qty, unitCost, discount, tax) {
    return round2(qty * unitCost - Number(discount || 0) + Number(tax || 0));
}
async function createPurchaseOrder(db, data) {
    const lines = (data.lines || []).map((l)=>{
        const orderedQuantity = Number(l.ordered_quantity ?? l.orderedQuantity);
        const unitCost = Number(l.unit_cost ?? l.unitCost ?? 0);
        if (!l.variant_id && !l.variantId) throw bad('Every PO line needs a variant.');
        if (!(orderedQuantity > 0)) throw bad('Ordered quantity must be greater than zero.');
        const discount = Number(l.discount_amount ?? l.discountAmount ?? 0);
        const tax = Number(l.tax_amount ?? l.taxAmount ?? 0);
        return {
            variant_id: Number(l.variant_id ?? l.variantId),
            supplier_product_code: l.supplier_product_code ?? l.supplierProductCode ?? null,
            ordered_quantity: orderedQuantity,
            purchase_unit: l.purchase_unit ?? l.purchaseUnit ?? 'unit',
            conversion_factor: Number(l.conversion_factor ?? l.conversionFactor ?? 1) || 1,
            unit_cost: unitCost,
            discount_amount: discount,
            tax_amount: tax,
            net_amount: lineNet(orderedQuantity, unitCost, discount, tax),
            notes: l.notes || null
        };
    });
    if (!lines.length) throw bad('Add at least one purchase order line.');
    if (!data.supplier_id && !data.supplierId) throw bad('Choose a supplier.');
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const poNumber = data.po_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'purchase_order',
            prefix: 'PO'
        });
        const locationId = data.location_id || data.locationId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx))?.id || null;
        const result = await tx.run(`INSERT INTO purchase_orders
         (po_number, supplier_id, location_id, order_date, expected_date, currency, notes, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'DRAFT', ?)`, [
            poNumber,
            Number(data.supplier_id ?? data.supplierId),
            locationId,
            data.order_date || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nepalDateString"])(),
            data.expected_date || null,
            data.currency || 'NPR',
            data.notes || null,
            data.created_by ?? data.createdBy ?? null
        ]);
        const poId = result.lastInsertRowid;
        for (const l of lines){
            await tx.run(`INSERT INTO purchase_order_lines
           (purchase_order_id, variant_id, supplier_product_code, ordered_quantity, purchase_unit,
            conversion_factor, unit_cost, discount_amount, tax_amount, net_amount, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                poId,
                l.variant_id,
                l.supplier_product_code,
                l.ordered_quantity,
                l.purchase_unit,
                l.conversion_factor,
                l.unit_cost,
                l.discount_amount,
                l.tax_amount,
                l.net_amount,
                l.notes
            ]);
        }
        return getPurchaseOrder(tx, poId);
    });
}
async function getPurchaseOrder(db, id) {
    const po = await db.get(`SELECT * FROM purchase_orders WHERE id = ?`, [
        id
    ]);
    if (!po) return null;
    const lines = await db.all(`SELECT pol.*, v.variant_name, v.sku, mi.name AS product_name, v.tracking_mode FROM purchase_order_lines pol
     LEFT JOIN product_variants v ON v.id = pol.variant_id
     LEFT JOIN products mi ON mi.id = v.product_id
     WHERE pol.purchase_order_id = ? ORDER BY pol.id`, [
        id
    ]);
    return {
        ...po,
        lines
    };
}
async function submitPurchaseOrder(db, id, { submittedBy = null } = {}) {
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const po = await tx.get(`SELECT id,status FROM purchase_orders WHERE id=?${lock}`, [
            id
        ]);
        if (!po) throw bad('Purchase order not found.', 404);
        if (po.status !== 'DRAFT') throw bad(`Cannot submit a PO in status ${po.status}.`, 409);
        await tx.run(`UPDATE purchase_orders SET status='PENDING_APPROVAL',submitted_by=?,submitted_at=CURRENT_TIMESTAMP,
      updated_at=CURRENT_TIMESTAMP WHERE id=?`, [
            submittedBy,
            id
        ]);
        return getPurchaseOrder(tx, id);
    });
}
async function rejectPurchaseOrder(db, id, { rejectedBy = null, reason } = {}) {
    await ensureRetailPurchasingSchema(db);
    const cleanReason = String(reason || '').trim();
    if (!cleanReason) throw bad('A rejection reason is required.');
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const po = await tx.get(`SELECT id,status FROM purchase_orders WHERE id=?${lock}`, [
            id
        ]);
        if (!po) throw bad('Purchase order not found.', 404);
        if (po.status !== 'PENDING_APPROVAL') throw bad(`Cannot reject a PO in status ${po.status}.`, 409);
        await tx.run(`UPDATE purchase_orders SET status='REJECTED',rejected_by=?,rejected_at=CURRENT_TIMESTAMP,
      rejection_reason=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`, [
            rejectedBy,
            cleanReason,
            id
        ]);
        return getPurchaseOrder(tx, id);
    });
}
async function approvePurchaseOrder(db, id, { approvedBy = null } = {}) {
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const po = await tx.get(`SELECT * FROM purchase_orders WHERE id = ?${lock}`, [
            id
        ]);
        if (!po) throw bad('Purchase order not found.', 404);
        if (po.status !== 'PENDING_APPROVAL') throw bad(`Cannot approve a PO in status ${po.status}. Submit it for approval first.`, 409);
        await tx.run(`UPDATE purchase_orders SET status = 'APPROVED', approved_by = ?, approved_at=CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            approvedBy,
            id
        ]);
        return getPurchaseOrder(tx, id);
    });
}
async function cancelPurchaseOrder(db, id, { reason = null } = {}) {
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const po = await tx.get(`SELECT * FROM purchase_orders WHERE id = ?`, [
            id
        ]);
        if (!po) throw bad('Purchase order not found.', 404);
        if (po.status === 'CANCELLED') throw bad('Already cancelled.', 409);
        const received = await tx.get(`SELECT COALESCE(SUM(quantity_received), 0) AS total FROM purchase_order_lines WHERE purchase_order_id = ?`, [
            id
        ]);
        if (Number(received?.total || 0) > 0) {
            throw bad('Stock has already been received against this PO — use a purchase return, not cancellation.', 409);
        }
        await tx.run(`UPDATE purchase_orders SET status = 'CANCELLED', notes = COALESCE(notes || ' | ', '') || ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            reason ? `Cancelled: ${reason}` : 'Cancelled',
            id
        ]);
        return getPurchaseOrder(tx, id);
    });
}
/* -------------------------------------------------------------- goods receipts */ function computeGrnLine(l) {
    const quantityReceived = Number(l.quantity_received ?? l.quantityReceived);
    if (!(quantityReceived > 0)) throw bad('Each GRN line needs a positive received quantity.');
    const conversionFactor = Number(l.conversion_factor ?? l.conversionFactor ?? 1) || 1;
    const unitCost = Number(l.unit_cost ?? l.unitCost ?? 0);
    const discount = Number(l.discount_amount ?? l.discountAmount ?? 0);
    const tax = Number(l.tax_amount ?? l.taxAmount ?? 0);
    const stockQuantity = round2(quantityReceived * conversionFactor);
    const batches = (l.batches || []).map((b)=>({
            batch_number: String(b.batch_number ?? b.batchNumber ?? '').trim(),
            manufactured_date: b.manufactured_date ?? b.manufacturedDate ?? null,
            expiry_date: b.expiry_date ?? b.expiryDate ?? null,
            quantity: Number(b.quantity)
        }));
    if (batches.length) {
        const sum = round2(batches.reduce((s, b)=>s + b.quantity, 0));
        if (Math.abs(sum - stockQuantity) > 0.005) {
            throw bad(`Batch quantities (${sum}) must add up to the line's stock quantity (${stockQuantity}).`);
        }
        if (batches.some((b)=>!b.batch_number)) throw bad('Every batch split needs a batch number.');
        if (batches.some((b)=>b.manufactured_date && b.expiry_date && b.expiry_date < b.manufactured_date)) {
            throw bad('Expiry date cannot be before the manufacturing date.');
        }
    }
    // Serial-tracked lines: exact count enforced at POST time (needs the
    // variant's tracking_mode, not known here) — captured now, validated there.
    const serialNumbers = [
        ...new Set((l.serial_numbers ?? l.serialNumbers ?? []).map((s)=>String(s).trim()).filter(Boolean))
    ];
    return {
        purchase_order_line_id: l.purchase_order_line_id ?? l.purchaseOrderLineId ?? null,
        variant_id: Number(l.variant_id ?? l.variantId),
        quantity_received: quantityReceived,
        purchase_unit: l.purchase_unit ?? l.purchaseUnit ?? 'unit',
        conversion_factor: conversionFactor,
        stock_quantity: stockQuantity,
        unit_cost: unitCost,
        discount_amount: discount,
        tax_amount: tax,
        net_amount: lineNet(quantityReceived, unitCost, discount, tax),
        notes: l.notes || null,
        batches,
        serialNumbers
    };
}
async function createGoodsReceipt(db, data) {
    const lines = (data.lines || []).map(computeGrnLine);
    if (!lines.length) throw bad('Add at least one goods receipt line.');
    if (!data.supplier_id && !data.supplierId) throw bad('Choose a supplier.');
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const grnNumber = data.grn_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'goods_receipt',
            prefix: 'GRN'
        });
        const locationId = data.location_id || data.locationId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx))?.id;
        if (!locationId) throw bad('No destination location available.');
        const result = await tx.run(`INSERT INTO goods_receipts
         (grn_number, supplier_id, purchase_order_id, location_id, receipt_date, received_by,
          invoice_number, invoice_date, payment_method, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT')`, [
            grnNumber,
            Number(data.supplier_id ?? data.supplierId),
            data.purchase_order_id ?? data.purchaseOrderId ?? null,
            locationId,
            data.receipt_date || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nepalDateString"])(),
            data.received_by ?? data.receivedBy ?? null,
            data.invoice_number ?? data.invoiceNumber ?? null,
            data.invoice_date ?? data.invoiceDate ?? null,
            data.payment_method ?? data.paymentMethod ?? 'credit',
            data.notes || null
        ]);
        const grnId = result.lastInsertRowid;
        for (const l of lines){
            const lineResult = await tx.run(`INSERT INTO goods_receipt_lines
           (goods_receipt_id, purchase_order_line_id, variant_id, quantity_received, purchase_unit,
            conversion_factor, stock_quantity, unit_cost, discount_amount, tax_amount, net_amount, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                grnId,
                l.purchase_order_line_id,
                l.variant_id,
                l.quantity_received,
                l.purchase_unit,
                l.conversion_factor,
                l.stock_quantity,
                l.unit_cost,
                l.discount_amount,
                l.tax_amount,
                l.net_amount,
                l.notes
            ]);
            const lineId = lineResult.lastInsertRowid;
            for (const b of l.batches){
                await tx.run(`INSERT INTO goods_receipt_line_batches (goods_receipt_line_id, batch_number, manufactured_date, expiry_date, quantity)
           VALUES (?, ?, ?, ?, ?)`, [
                    lineId,
                    b.batch_number,
                    b.manufactured_date,
                    b.expiry_date,
                    b.quantity
                ]);
            }
            if (l.serialNumbers.length) {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailSerialsSchema"])(tx);
                for (const serial of l.serialNumbers){
                    await tx.run(`INSERT INTO goods_receipt_line_serials (goods_receipt_line_id, serial_number) VALUES (?, ?)`, [
                        lineId,
                        serial
                    ]);
                }
            }
        }
        return getGoodsReceipt(tx, grnId);
    });
}
async function getGoodsReceipt(db, id) {
    const grn = await db.get(`SELECT * FROM goods_receipts WHERE id = ?`, [
        id
    ]);
    if (!grn) return null;
    const lines = await db.all(`SELECT grl.*, v.variant_name, v.tracking_mode, mi.name AS product_name FROM goods_receipt_lines grl
     LEFT JOIN product_variants v ON v.id = grl.variant_id
     LEFT JOIN products mi ON mi.id = v.product_id
     WHERE grl.goods_receipt_id = ? ORDER BY grl.id`, [
        id
    ]);
    for (const line of lines){
        line.batches = await db.all(`SELECT * FROM goods_receipt_line_batches WHERE goods_receipt_line_id = ? ORDER BY id`, [
            line.id
        ]);
        line.serial_numbers = (await db.all(`SELECT serial_number FROM goods_receipt_line_serials WHERE goods_receipt_line_id = ? ORDER BY id`, [
            line.id
        ]).catch(()=>[])).map((r)=>r.serial_number);
        const returned = await db.get(`SELECT COALESCE(SUM(prl.quantity),0) AS quantity FROM purchase_return_lines prl
      JOIN purchase_returns pr ON pr.id=prl.purchase_return_id WHERE prl.goods_receipt_line_id=? AND pr.status='POSTED'`, [
            line.id
        ]);
        line.returned_quantity = Number(returned?.quantity || 0);
        if (line.tracking_mode === 'batch') {
            line.inventory_batches = await db.all(`SELECT DISTINCT ib.id,ib.batch_number,ib.expiry_date,b.quantity_on_hand
        FROM inventory_movements m JOIN inventory_batches ib ON ib.id=m.batch_id
        LEFT JOIN inventory_balances b ON b.batch_id=ib.id AND b.location_id=?
        WHERE m.reference_type='goods_receipt_line' AND m.reference_id=? AND m.movement_type='PURCHASE_RECEIPT'`, [
                grn.location_id,
                line.id
            ]);
        }
        if (line.tracking_mode === 'serial') {
            line.available_serial_numbers = (await db.all(`SELECT serial_number FROM inventory_serials WHERE reference_type='goods_receipt_line'
        AND reference_id=? AND status='IN_STOCK' AND location_id=? ORDER BY serial_number`, [
                line.id,
                grn.location_id
            ])).map((r)=>r.serial_number);
        }
    }
    return {
        ...grn,
        lines
    };
}
async function recomputePurchaseOrderStatus(db, purchaseOrderId) {
    if (!purchaseOrderId) return;
    const lines = await db.all(`SELECT ordered_quantity, quantity_received FROM purchase_order_lines WHERE purchase_order_id = ?`, [
        purchaseOrderId
    ]);
    if (!lines.length) return;
    const allReceived = lines.every((l)=>Number(l.quantity_received) >= Number(l.ordered_quantity) - 0.0005);
    const anyReceived = lines.some((l)=>Number(l.quantity_received) > 0.0005);
    const status = allReceived ? 'RECEIVED' : anyReceived ? 'PARTIALLY_RECEIVED' : null;
    if (status) {
        await db.run(`UPDATE purchase_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status NOT IN ('CANCELLED','CLOSED')`, [
            status,
            purchaseOrderId
        ]);
    }
}
async function postGoodsReceipt(db, id, { postedBy = null, allowOverReceipt = false, businessDayId = null, priceUpdates = [] } = {}) {
    for (const update of priceUpdates){
        for (const key of [
            'price',
            'wholesalePrice'
        ]){
            if (update[key] != null && update[key] !== '' && !(Number(update[key]) >= 0)) throw bad('Selling prices must be non-negative numbers.');
        }
    }
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const grn = await tx.get(`SELECT * FROM goods_receipts WHERE id = ?${lock}`, [
            id
        ]);
        if (!grn) throw bad('Goods receipt not found.', 404);
        if (grn.status === 'POSTED') return getGoodsReceipt(tx, id); // idempotent replay
        if (grn.status === 'VOIDED') throw bad('This goods receipt was voided.', 409);
        const lines = await tx.all(`SELECT * FROM goods_receipt_lines WHERE goods_receipt_id = ?`, [
            id
        ]);
        if (grn.purchase_order_id) {
            const po = await tx.get(`SELECT id,supplier_id,status FROM purchase_orders WHERE id=?${lock}`, [
                grn.purchase_order_id
            ]);
            if (!po || Number(po.supplier_id) !== Number(grn.supplier_id) || ![
                'APPROVED',
                'PARTIALLY_RECEIVED'
            ].includes(po.status)) {
                throw bad('Receipt must belong to an approved purchase order for the same supplier.', 409);
            }
        }
        let totalNet = 0;
        for (const line of lines){
            const variant = await tx.get(`SELECT * FROM product_variants WHERE id = ?`, [
                line.variant_id
            ]);
            if (!variant) throw bad(`Variant ${line.variant_id} not found.`);
            if (line.purchase_order_line_id) {
                const poLine = await tx.get(`SELECT * FROM purchase_order_lines WHERE id = ?${lock}`, [
                    line.purchase_order_line_id
                ]);
                if (!poLine || Number(poLine.purchase_order_id) !== Number(grn.purchase_order_id) || Number(poLine.variant_id) !== Number(line.variant_id)) {
                    throw bad('Receipt line does not match the selected purchase order and product.', 409);
                }
                if (poLine) {
                    const remaining = round2(Number(poLine.ordered_quantity) - Number(poLine.quantity_received));
                    if (line.quantity_received - remaining > 0.005 && !allowOverReceipt) {
                        throw bad(`Over-receipt: PO line ${poLine.id} has ${remaining} ${poLine.purchase_unit} remaining, this GRN line receives ${line.quantity_received}.`, 409);
                    }
                    await tx.run(`UPDATE purchase_order_lines SET quantity_received = quantity_received + ? WHERE id = ?`, [
                        line.quantity_received,
                        poLine.id
                    ]);
                }
            } else if (grn.purchase_order_id) {
                throw bad('Every purchase order receipt line must reference its order line.', 409);
            }
            const batches = await tx.all(`SELECT * FROM goods_receipt_line_batches WHERE goods_receipt_line_id = ?`, [
                line.id
            ]);
            if (variant.tracking_mode === 'batch' && !batches.length) {
                throw bad(`"${variant.variant_name}" is batch-tracked — this GRN line needs at least one batch.`);
            }
            if (variant.tracking_mode === 'serial') {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailSerialsSchema"])(tx);
                const serialRows = await tx.all(`SELECT serial_number FROM goods_receipt_line_serials WHERE goods_receipt_line_id = ?`, [
                    line.id
                ]);
                const serials = serialRows.map((r)=>r.serial_number);
                if (serials.length !== Number(line.quantity_received)) {
                    throw bad(`"${variant.variant_name}" received quantity is ${line.quantity_received} but ${serials.length} serial number(s) were entered — they must match exactly.`, 400);
                }
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerSerialsOnReceipt"])(tx, {
                    variantId: line.variant_id,
                    locationId: grn.location_id,
                    serialNumbers: serials,
                    unitCost: line.unit_cost,
                    totalValue: line.net_amount,
                    supplierId: grn.supplier_id,
                    referenceType: 'goods_receipt_line',
                    referenceId: line.id,
                    reason: `GRN ${grn.grn_number}`,
                    businessDayId,
                    createdBy: postedBy
                });
                totalNet = round2(totalNet + Number(line.net_amount));
                continue; // registerSerialsOnReceipt already called receiveStock — skip the generic paths below.
            }
            if (batches.length) {
                const values = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["allocateValue"])(line.net_amount, batches.map((b)=>b.quantity));
                for (const [index, b] of batches.entries()){
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                        variantId: line.variant_id,
                        locationId: grn.location_id,
                        quantity: b.quantity,
                        unitCost: line.unit_cost,
                        totalValue: values[index],
                        movementType: 'PURCHASE_RECEIPT',
                        batchNumber: b.batch_number,
                        manufacturedDate: b.manufactured_date,
                        expiryDate: b.expiry_date,
                        supplierId: grn.supplier_id,
                        // Provenance is recoverable via this movement's reference_type/reference_id.
                        referenceType: 'goods_receipt_line',
                        referenceId: line.id,
                        reason: `GRN ${grn.grn_number}`,
                        businessDayId,
                        createdBy: postedBy
                    });
                }
            } else {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                    variantId: line.variant_id,
                    locationId: grn.location_id,
                    quantity: line.stock_quantity,
                    unitCost: line.unit_cost,
                    totalValue: line.net_amount,
                    movementType: 'PURCHASE_RECEIPT',
                    referenceType: 'goods_receipt_line',
                    referenceId: line.id,
                    reason: `GRN ${grn.grn_number}`,
                    businessDayId,
                    createdBy: postedBy
                });
            }
            totalNet = round2(totalNet + Number(line.net_amount));
        }
        if (grn.purchase_order_id) await recomputePurchaseOrderStatus(tx, grn.purchase_order_id);
        // The next purchase of the same item starts from what it cost this time.
        for (const line of lines){
            if (Number(line.unit_cost) > 0) await tx.run(`UPDATE product_variants SET purchase_cost = ? WHERE id = ?`, [
                line.unit_cost,
                line.variant_id
            ]);
        }
        // New selling prices typed on the purchase take effect with the stock, or not at all.
        const receivedIds = new Set(lines.map((line)=>Number(line.variant_id)));
        for (const update of priceUpdates){
            const variantId = Number(update.variantId);
            if (!receivedIds.has(variantId)) throw bad('A price change must be for an item on this purchase.');
            if (update.price != null && update.price !== '') await tx.run(`UPDATE product_variants SET price = ? WHERE id = ?`, [
                Number(update.price),
                variantId
            ]);
            if (update.wholesalePrice !== undefined) await tx.run(`UPDATE product_variants SET wholesale_price = ? WHERE id = ?`, [
                update.wholesalePrice === '' || update.wholesalePrice == null ? null : Number(update.wholesalePrice),
                variantId
            ]);
            await tx.run(`UPDATE products SET base_price = (SELECT price FROM product_variants WHERE product_id = products.id AND merchandising_active = 1 ORDER BY is_default DESC, id LIMIT 1)
        WHERE id = (SELECT product_id FROM product_variants WHERE id = ?)`, [
                variantId
            ]);
        }
        const resolvedBusinessDayId = businessDayId || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true,
            allowStale: true
        });
        if (totalNet > 0.005) {
            const creditCode = resolvePurchasePaymentAccount(grn.payment_method);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
                entry_date: grn.invoice_date || grn.receipt_date,
                memo: `Goods receipt ${grn.grn_number}${grn.invoice_number ? ` — invoice ${grn.invoice_number}` : ''}`,
                source_type: 'goods_receipt',
                source_id: grn.id,
                created_by: postedBy,
                business_day_id: resolvedBusinessDayId,
                lines: [
                    {
                        code: '1210',
                        debit: totalNet,
                        credit: 0,
                        memo: 'Retail inventory received'
                    },
                    {
                        code: creditCode,
                        debit: 0,
                        credit: totalNet,
                        supplier_id: creditCode === '2010' ? grn.supplier_id : null,
                        memo: `Paid ${grn.payment_method}`
                    }
                ]
            });
        }
        await tx.run(`UPDATE goods_receipts SET status = 'POSTED', posted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            id
        ]);
        return getGoodsReceipt(tx, id);
    });
}
/* ------------------------------------------------------------- purchase returns */ function computeReturnLine(l) {
    const quantity = Number(l.quantity);
    if (!(quantity > 0)) throw bad('Each return line needs a positive quantity.');
    return {
        goods_receipt_line_id: l.goods_receipt_line_id ?? l.goodsReceiptLineId ?? null,
        variant_id: Number(l.variant_id ?? l.variantId),
        batch_id: l.batch_id ?? l.batchId ?? null,
        quantity,
        // Supplier credit rate. Explicit if given; otherwise defaults to what we
        // actually paid on the original GRN line — resolved below, since that
        // needs a query. This is display/AP-facing only; it is NOT what removes
        // inventory value (that's always the moving average — see postPurchaseReturn).
        unit_cost: l.unit_cost != null || l.unitCost != null ? Number(l.unit_cost ?? l.unitCost) : null,
        serial_numbers: (l.serial_numbers ?? l.serialNumbers ?? []).map((s)=>String(s).trim()).filter(Boolean),
        reason: l.reason || null
    };
}
async function createPurchaseReturn(db, data) {
    const lines = (data.lines || []).map(computeReturnLine);
    if (!lines.length) throw bad('Add at least one return line.');
    if (!data.supplier_id && !data.supplierId) throw bad('Choose a supplier.');
    const receiptId = Number(data.goods_receipt_id ?? data.goodsReceiptId);
    if (!receiptId) throw bad('Choose the original posted goods receipt.');
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const receipt = await tx.get(`SELECT id,supplier_id,location_id,status FROM goods_receipts WHERE id=?`, [
            receiptId
        ]);
        if (!receipt || receipt.status !== 'POSTED' || Number(receipt.supplier_id) !== Number(data.supplier_id ?? data.supplierId)) {
            throw bad('Choose a posted receipt from the selected supplier.', 409);
        }
        if ((data.location_id ?? data.locationId) && Number(data.location_id ?? data.locationId) !== Number(receipt.location_id)) {
            throw bad('Return location must match the source receipt.', 409);
        }
        const requestedByLine = new Map();
        for (const l of lines){
            if (!l.goods_receipt_line_id) throw bad('Every return line must reference an original receipt line.');
            const source = await tx.get(`SELECT id,goods_receipt_id,variant_id,stock_quantity,unit_cost FROM goods_receipt_lines WHERE id=?`, [
                l.goods_receipt_line_id
            ]);
            if (!source || Number(source.goods_receipt_id) !== receiptId || Number(source.variant_id) !== Number(l.variant_id)) {
                throw bad('Return line does not match the original receipt and product.', 409);
            }
            const prior = await tx.get(`SELECT COALESCE(SUM(prl.quantity),0) AS quantity FROM purchase_return_lines prl
        JOIN purchase_returns pr ON pr.id=prl.purchase_return_id WHERE prl.goods_receipt_line_id=? AND pr.status='POSTED'`, [
                l.goods_receipt_line_id
            ]);
            const alreadyRequested = requestedByLine.get(Number(l.goods_receipt_line_id)) || 0;
            if (alreadyRequested + l.quantity + Number(prior?.quantity || 0) > Number(source.stock_quantity) + 0.0005) {
                throw bad('Return quantity exceeds the unreturned quantity on the original receipt.', 409);
            }
            requestedByLine.set(Number(l.goods_receipt_line_id), alreadyRequested + l.quantity);
            const variant = await tx.get(`SELECT tracking_mode, variant_name FROM product_variants WHERE id = ?`, [
                l.variant_id
            ]);
            if (!variant) throw bad(`Variant ${l.variant_id} not found.`);
            if (variant.tracking_mode === 'serial') {
                if (!Number.isInteger(l.quantity) || l.serial_numbers.length !== l.quantity || new Set(l.serial_numbers).size !== l.serial_numbers.length) {
                    throw bad('Enter one unique original serial number for each returned unit.', 409);
                }
                for (const serial of l.serial_numbers){
                    const identity = await tx.get(`SELECT id,status,location_id,reference_type,reference_id FROM inventory_serials WHERE serial_number=? AND variant_id=?`, [
                        serial,
                        l.variant_id
                    ]);
                    if (!identity || identity.status !== 'IN_STOCK' || Number(identity.location_id) !== Number(receipt.location_id) || identity.reference_type !== 'goods_receipt_line' || Number(identity.reference_id) !== Number(l.goods_receipt_line_id)) {
                        throw bad(`Serial ${serial} is not available from the selected receipt.`, 409);
                    }
                }
            } else if (l.serial_numbers.length) throw bad('Serial numbers may only be entered for serial-tracked items.');
            if (variant.tracking_mode === 'batch' && !l.batch_id) {
                throw bad(`"${variant.variant_name}" is batch-tracked — pick the batch this return comes from.`);
            }
            if (l.batch_id) {
                const batch = await tx.get(`SELECT id FROM inventory_batches WHERE id = ? AND variant_id = ?`, [
                    l.batch_id,
                    l.variant_id
                ]);
                const sourceBatch = await tx.get(`SELECT 1 AS found FROM inventory_movements WHERE variant_id=? AND batch_id=?
          AND reference_type='goods_receipt_line' AND reference_id=? AND movement_type='PURCHASE_RECEIPT' LIMIT 1`, [
                    l.variant_id,
                    l.batch_id,
                    l.goods_receipt_line_id
                ]);
                if (!sourceBatch) throw bad('Batch was not received on the selected receipt line.', 409);
                if (!batch) throw bad('That batch does not belong to this variant — cannot return Batch B stock against Batch A.', 400);
            }
            if (l.unit_cost == null) {
                // Default supplier credit rate = what we actually paid on the referenced GRN line.
                const grnLine = l.goods_receipt_line_id ? await tx.get(`SELECT unit_cost FROM goods_receipt_lines WHERE id = ?`, [
                    l.goods_receipt_line_id
                ]) : null;
                l.unit_cost = Number(grnLine?.unit_cost ?? 0);
            }
            l.net_amount = round2(l.quantity * l.unit_cost);
        }
        const returnNumber = data.return_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'purchase_return',
            prefix: 'PR'
        });
        const locationId = receipt.location_id;
        const result = await tx.run(`INSERT INTO purchase_returns
         (return_number, supplier_id, goods_receipt_id, location_id, return_date, reason, refund_method, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'DRAFT', ?)`, [
            returnNumber,
            Number(data.supplier_id ?? data.supplierId),
            data.goods_receipt_id ?? data.goodsReceiptId ?? null,
            locationId,
            data.return_date || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nepalDateString"])(),
            data.reason || null,
            data.refund_method ?? data.refundMethod ?? 'credit_note',
            data.created_by ?? data.createdBy ?? null
        ]);
        const returnId = result.lastInsertRowid;
        for (const l of lines){
            const lineResult = await tx.run(`INSERT INTO purchase_return_lines
           (purchase_return_id, goods_receipt_line_id, variant_id, batch_id, quantity, unit_cost, net_amount, reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
                returnId,
                l.goods_receipt_line_id,
                l.variant_id,
                l.batch_id,
                l.quantity,
                l.unit_cost,
                l.net_amount,
                l.reason
            ]);
            for (const serial of l.serial_numbers){
                await tx.run(`INSERT INTO purchase_return_line_serials (purchase_return_line_id,serial_number) VALUES (?,?)`, [
                    lineResult.lastInsertRowid,
                    serial
                ]);
            }
        }
        return getPurchaseReturn(tx, returnId);
    });
}
async function getPurchaseReturn(db, id) {
    const ret = await db.get(`SELECT * FROM purchase_returns WHERE id = ?`, [
        id
    ]);
    if (!ret) return null;
    const lines = await db.all(`SELECT prl.*, v.variant_name FROM purchase_return_lines prl
     LEFT JOIN product_variants v ON v.id = prl.variant_id
     WHERE prl.purchase_return_id = ? ORDER BY prl.id`, [
        id
    ]);
    for (const line of lines){
        line.serial_numbers = (await db.all(`SELECT serial_number FROM purchase_return_line_serials WHERE purchase_return_line_id=? ORDER BY id`, [
            line.id
        ])).map((row)=>row.serial_number);
    }
    return {
        ...ret,
        lines
    };
}
async function postPurchaseReturn(db, id, { postedBy = null, businessDayId = null } = {}) {
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const ret = await tx.get(`SELECT * FROM purchase_returns WHERE id = ?${lock}`, [
            id
        ]);
        if (!ret) throw bad('Purchase return not found.', 404);
        if (ret.status === 'POSTED') return getPurchaseReturn(tx, id); // idempotent replay
        if (ret.status === 'VOIDED') throw bad('This purchase return was voided.', 409);
        const lines = await tx.all(`SELECT * FROM purchase_return_lines WHERE purchase_return_id = ?`, [
            id
        ]);
        let totalSupplierCredit = 0;
        let totalInventoryValue = 0;
        for (const line of lines){
            const variant = await tx.get(`SELECT tracking_mode FROM product_variants WHERE id=?`, [
                line.variant_id
            ]);
            const serials = variant?.tracking_mode === 'serial' ? (await tx.all(`SELECT serial_number FROM purchase_return_line_serials WHERE purchase_return_line_id=? ORDER BY id`, [
                line.id
            ])).map((row)=>row.serial_number) : [];
            if (variant?.tracking_mode === 'serial' && serials.length !== Number(line.quantity)) throw bad('Return serial count must match quantity.', 409);
            const appliedMovements = serials.length ? [] : await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                variantId: line.variant_id,
                locationId: ret.location_id,
                quantity: line.quantity,
                movementType: 'PURCHASE_RETURN',
                batchId: line.batch_id,
                referenceType: 'purchase_return_line',
                referenceId: line.id,
                reason: ret.reason || `Return ${ret.return_number}`,
                businessDayId,
                createdBy: postedBy
            });
            for (const serial of serials){
                const returned = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["returnSerialToSupplier"])(tx, {
                    serialNumber: serial,
                    receiptLineId: line.goods_receipt_line_id,
                    returnLineId: line.id,
                    locationId: ret.location_id,
                    businessDayId,
                    createdBy: postedBy
                });
                appliedMovements.push(...returned.applied);
            }
            const inventoryValue = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["movementTotal"])(appliedMovements);
            const inventoryUnitCost = round2(inventoryValue / Number(line.quantity));
            // Supplier credit: whatever was set at createPurchaseReturn time (explicit,
            // or defaulted to the original GRN line's price) — untouched here.
            const supplierCredit = round2(Number(line.unit_cost) * Number(line.quantity));
            const variance = round2(supplierCredit - inventoryValue);
            await tx.run(`UPDATE purchase_return_lines
         SET net_amount = ?, inventory_unit_cost = ?, inventory_value = ?, variance_amount = ?
         WHERE id = ?`, [
                supplierCredit,
                inventoryUnitCost,
                inventoryValue,
                variance,
                line.id
            ]);
            totalSupplierCredit = round2(totalSupplierCredit + supplierCredit);
            totalInventoryValue = round2(totalInventoryValue + inventoryValue);
        }
        const totalVariance = round2(totalSupplierCredit - totalInventoryValue);
        const resolvedBusinessDayId = businessDayId || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true,
            allowStale: true
        });
        if (totalSupplierCredit > 0.005 || totalInventoryValue > 0.005) {
            const debitCode = ret.refund_method === 'cash' ? '1010' : ret.refund_method === 'bank' ? '1020' : '2010';
            const journalLines = [
                {
                    code: debitCode,
                    debit: totalSupplierCredit,
                    credit: 0,
                    supplier_id: debitCode === '2010' ? ret.supplier_id : null,
                    memo: 'Supplier credit / refund'
                },
                {
                    code: '1210',
                    debit: 0,
                    credit: totalInventoryValue,
                    memo: 'Retail inventory returned to supplier'
                }
            ];
            // Balance the two independent figures through the variance account —
            // never by silently adjusting the supplier credit or the inventory value.
            if (totalVariance > 0.005) {
                journalLines.push({
                    code: '5090',
                    debit: 0,
                    credit: totalVariance,
                    memo: 'Purchase price variance — supplier credited above carrying value'
                });
            } else if (totalVariance < -0.005) {
                journalLines.push({
                    code: '5090',
                    debit: -totalVariance,
                    credit: 0,
                    memo: 'Purchase price variance — supplier credited below carrying value'
                });
            }
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
                entry_date: ret.return_date,
                memo: `Purchase return ${ret.return_number}`,
                source_type: 'purchase_return',
                source_id: ret.id,
                created_by: postedBy,
                business_day_id: resolvedBusinessDayId,
                lines: journalLines
            });
        }
        await tx.run(`UPDATE purchase_returns SET status = 'POSTED', posted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            id
        ]);
        return getPurchaseReturn(tx, id);
    });
}
async function reconcileRetailInventoryValuation(db) {
    const valuation = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getInventoryValuation"])(db);
    const glBalance = round2(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1210'));
    const difference = round2(valuation.total - glBalance);
    return {
        inventoryValuation: valuation.total,
        glBalance,
        difference,
        reconciled: Math.abs(difference) < 0.01,
        byVariant: valuation.byVariant
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Called only inside a transaction. Sorted locks serialize POS and online demand,
 * including a SKU with no balance rows yet. No separate stock projection. */ __turbopack_context__.s([
    "lockRetailStock",
    ()=>lockRetailStock
]);
async function lockRetailStock(db, variantIds, locationId) {
    const ids = [
        ...new Set(variantIds.map(Number))
    ].sort((a, b)=>a - b);
    if (db.driver === 'postgres') for (const id of ids)await db.get('SELECT pg_advisory_xact_lock(?,?)', [
        Number(locationId),
        id
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-warranty-rma.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "dispatchOwnedRma",
    ()=>dispatchOwnedRma,
    "resolveOwnedRma",
    ()=>resolveOwnedRma
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-warranty-rules.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$purchasing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-purchasing.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-rsc] (ecmascript)");
;
;
;
;
;
const lock = (tx)=>tx.driver === 'postgres' ? ' FOR UPDATE' : '';
const nested = (tx)=>({
        ...tx,
        transaction: (fn)=>fn(tx)
    });
// Caller owns sale + claim locks. Transfers preserve value and never credit AP.
async function move(tx, c, from, to, ref, id, actorId) {
    const mode = await tx.get('SELECT tracking_mode FROM product_variants WHERE id=?', [
        c.variant_id
    ]);
    if (mode.tracking_mode === 'batch' && !c.batch_id) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Original batch identity is required.', 409);
    for (const location of [
        from,
        to
    ].sort((a, b)=>a - b))await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
        c.variant_id
    ], location);
    if (c.serial_number) {
        const serial = await tx.get(`SELECT * FROM inventory_serials WHERE serial_number=?${lock(tx)}`, [
            c.serial_number
        ]);
        if (serial.status !== 'QUARANTINE' || Number(serial.location_id) !== Number(from)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('RMA serial is no longer in the recorded custody.', 409);
    }
    const opts = {
        variantId: c.variant_id,
        batchId: c.batch_id,
        quantity: Number(c.quantity),
        referenceType: ref,
        referenceId: id,
        createdBy: actorId,
        reason: c.claim_number
    };
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
        ...opts,
        locationId: from,
        movementType: 'TRANSFER_OUT'
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
        ...opts,
        locationId: to,
        movementType: 'TRANSFER_IN'
    });
    if (c.serial_number) await tx.run('UPDATE inventory_serials SET location_id=? WHERE serial_number=?', [
        to,
        c.serial_number
    ]);
}
async function dispatchOwnedRma(tx, c, rmaId, actorId) {
    const source = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getQuarantineLocation"])(tx), destination = await tx.get("SELECT id FROM inventory_locations WHERE code='SUPPLIER_RMA'");
    if (!destination) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier RMA location has not been migrated.', 409);
    await move(tx, c, source.id, destination.id, 'warranty_rma_dispatch', rmaId, actorId);
    await tx.run("UPDATE warranty_rmas SET ownership='RETAILER',source_location_id=?,rma_location_id=? WHERE id=?", [
        source.id,
        destination.id,
        rmaId
    ]);
    await tx.run("UPDATE warranty_claims SET custody='RETAILER_SUPPLIER' WHERE id=?", [
        c.id
    ]);
}
async function resolveOwnedRma(tx, c, rma, input, actorId) {
    if (![
        'REPAIRED',
        'REJECTED',
        'NO_FAULT_FOUND',
        'REPLACED',
        'CREDIT'
    ].includes(input.outcome)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Invalid supplier outcome.');
    if (input.outcome === 'REPLACED') {
        if (!c.serial_number) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
                c.variant_id
            ], rma.rma_location_id);
            const out = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                variantId: c.variant_id,
                batchId: c.batch_id,
                locationId: rma.rma_location_id,
                quantity: Number(c.quantity),
                movementType: 'PURCHASE_RETURN',
                referenceType: 'warranty_supplier_replace',
                referenceId: rma.id,
                createdBy: actorId
            });
            const value = out.reduce((total, row)=>total + Number(row.movement.total_cost), 0);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                variantId: c.variant_id,
                locationId: rma.source_location_id,
                quantity: Number(c.quantity),
                batchNumber: input.replacement_batch || null,
                totalValue: value,
                unitCost: value / Number(c.quantity),
                movementType: 'PURCHASE_RECEIPT',
                referenceType: 'warranty_supplier_replace',
                referenceId: rma.id,
                createdBy: actorId
            });
        } else {
            if (!String(input.replacement_serial || '').trim()) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier replacement requires an exact old and new serial.');
            const original = await tx.get(`SELECT * FROM inventory_serials WHERE serial_number=?${lock(tx)}`, [
                c.serial_number
            ]);
            if (original.status !== 'QUARANTINE' || Number(original.location_id) !== Number(rma.rma_location_id)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('RMA serial is unavailable.', 409);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
                c.variant_id
            ], rma.rma_location_id);
            const [out] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                variantId: c.variant_id,
                locationId: rma.rma_location_id,
                quantity: 1,
                movementType: 'PURCHASE_RETURN',
                referenceType: 'warranty_supplier_replace',
                referenceId: rma.id,
                createdBy: actorId
            });
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerSerialsOnReceipt"])(tx, {
                variantId: c.variant_id,
                locationId: rma.source_location_id,
                serialNumbers: [
                    String(input.replacement_serial).trim()
                ],
                totalValue: Number(out.movement.total_cost),
                unitCost: Number(out.movement.total_cost),
                supplierId: rma.supplier_id,
                referenceType: 'warranty_supplier_replace',
                referenceId: rma.id,
                createdBy: actorId
            });
            await tx.run("UPDATE inventory_serials SET status='RETURNED_TO_SUPPLIER' WHERE id=?", [
                original.id
            ]);
            await tx.run("UPDATE inventory_serials SET status='QUARANTINE' WHERE serial_number=?", [
                String(input.replacement_serial).trim()
            ]);
            await tx.run('UPDATE warranty_rmas SET replacement_serial=? WHERE id=?', [
                String(input.replacement_serial).trim(),
                rma.id
            ]);
        }
    } else if (input.outcome === 'CREDIT') {
        if (!rma.grn_id || !input.grn_line_id || !Number.isFinite(Number(input.credit_unit_cost)) || Number(input.credit_unit_cost) < 0) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier credit needs original GRN line and actual granted unit credit.');
        const grn = await tx.get('SELECT location_id FROM goods_receipts WHERE id=?', [
            rma.grn_id
        ]);
        // Canonical purchase returns require the original receipt location. The
        // transfer and return are in this same transaction, so no sellable interval escapes.
        await move(tx, c, rma.rma_location_id, grn.location_id, 'warranty_rma_credit', rma.id, actorId);
        if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='IN_STOCK' WHERE serial_number=?", [
            c.serial_number
        ]);
        const ret = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$purchasing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createPurchaseReturn"])(nested(tx), {
            supplierId: rma.supplier_id,
            goodsReceiptId: rma.grn_id,
            reason: `Supplier credit for ${rma.rma_number}: ${input.note}`,
            createdBy: actorId,
            lines: [
                {
                    variant_id: c.variant_id,
                    batch_id: c.batch_id,
                    goods_receipt_line_id: Number(input.grn_line_id),
                    quantity: Number(c.quantity),
                    unit_cost: Number(input.credit_unit_cost),
                    serial_numbers: c.serial_number ? [
                        c.serial_number
                    ] : []
                }
            ]
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$purchasing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["postPurchaseReturn"])(nested(tx), ret.id, {
            postedBy: actorId
        });
        await tx.run('UPDATE warranty_rmas SET purchase_return_id=? WHERE id=?', [
            ret.id,
            rma.id
        ]);
    } else await move(tx, c, rma.rma_location_id, rma.source_location_id, 'warranty_rma_receive', rma.id, actorId);
    await tx.run('UPDATE warranty_claims SET custody=? WHERE id=?', [
        input.outcome === 'CREDIT' ? 'SUPPLIER_ACCEPTED' : 'RETAILER_QUARANTINE',
        c.id
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-reservations.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Reservations hold canonical sellable stock without physical or financial postings. */ __turbopack_context__.s([
    "consumeReservations",
    ()=>consumeReservations,
    "createReservation",
    ()=>createReservation,
    "ensureRetailReservationSchema",
    ()=>ensureRetailReservationSchema,
    "getAvailableToSell",
    ()=>getAvailableToSell,
    "getReservedQuantity",
    ()=>getReservedQuantity,
    "listReservationsForSource",
    ()=>listReservationsForSource,
    "releaseReservations",
    ()=>releaseReservations
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
;
;
;
;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
async function ensureRetailReservationSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailInventorySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    variant_id INTEGER NOT NULL,
    location_id INTEGER NOT NULL,
    quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    source_type TEXT NOT NULL,
    source_id INTEGER NOT NULL,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_reservations', 'expires_at', 'TIMESTAMP');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE INDEX IF NOT EXISTS idx_inventory_reservations_variant ON inventory_reservations(variant_id, location_id, status)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE INDEX IF NOT EXISTS idx_inventory_reservations_source ON inventory_reservations(source_type, source_id)`);
}
async function getReservedQuantity(db, variantId, locationId) {
    await ensureRetailReservationSchema(db);
    const row = await db.get(`SELECT COALESCE(SUM(quantity), 0) AS total FROM inventory_reservations WHERE variant_id = ? AND location_id = ? AND status = 'ACTIVE' AND (expires_at IS NULL OR expires_at>CURRENT_TIMESTAMP)`, [
        variantId,
        locationId
    ]);
    return Number(row?.total || 0);
}
async function getAvailableToSell(db, variantId, locationId) {
    const [sellable, reserved] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSellableStock"])(db, variantId, {
            locationId
        }),
        getReservedQuantity(db, variantId, locationId)
    ]);
    return Math.max(0, sellable - reserved);
}
/**
 * Locks the inventory_balances row (same lock issueStock's postMovement
 * takes) before checking available_to_sell — this is the serialization
 * point described in the file header.
 */ async function lockBalanceRow(db, variantId, locationId) {
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    await db.get(`SELECT id FROM inventory_balances WHERE variant_id = ? AND location_id = ?${lock}`, [
        variantId,
        locationId
    ]);
}
async function createReservation(db, { variantId, locationId, quantity, sourceType, sourceId, createdBy = null, expiresAt = null }) {
    await ensureRetailReservationSchema(db);
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || !(qty > 0)) throw bad('Reservation quantity must be positive.');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(db, [
        variantId
    ], locationId);
    await lockBalanceRow(db, variantId, locationId);
    const available = await getAvailableToSell(db, variantId, locationId);
    if (qty > available + 0.0005) {
        throw Object.assign(new Error(`Only ${available} available to sell — cannot reserve ${qty}.`), {
            status: 409,
            code: 'insufficient_stock'
        });
    }
    const result = await db.run(`INSERT INTO inventory_reservations (variant_id, location_id, quantity, status, source_type, source_id, created_by, expires_at)
     VALUES (?, ?, ?, 'ACTIVE', ?, ?, ?, ?)`, [
        variantId,
        locationId,
        qty,
        sourceType,
        sourceId,
        createdBy,
        expiresAt
    ]);
    return db.get(`SELECT * FROM inventory_reservations WHERE id = ?`, [
        result.lastInsertRowid
    ]);
}
async function releaseReservations(db, { sourceType, sourceId }) {
    await ensureRetailReservationSchema(db);
    await db.run(`UPDATE inventory_reservations SET status = 'RELEASED', updated_at = CURRENT_TIMESTAMP WHERE source_type = ? AND source_id = ? AND status = 'ACTIVE'`, [
        sourceType,
        sourceId
    ]);
}
async function consumeReservations(db, { sourceType, sourceId }) {
    await ensureRetailReservationSchema(db);
    await db.run(`UPDATE inventory_reservations SET status = 'CONSUMED', updated_at = CURRENT_TIMESTAMP WHERE source_type = ? AND source_id = ? AND status = 'ACTIVE'`, [
        sourceType,
        sourceId
    ]);
}
async function listReservationsForSource(db, sourceType, sourceId) {
    await ensureRetailReservationSchema(db);
    return db.all(`SELECT * FROM inventory_reservations WHERE source_type = ? AND source_id = ? ORDER BY id`, [
        sourceType,
        sourceId
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-returns.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/**
 * Retail customer returns, refunds and exchanges. Posted-return reversals
 * use the generic `reverseJournal` (lib/accounting-corrections.js).
 *
 * ── THE TWO-VALUE RULE ──────────────────────────────────────────────────
 * Every return line carries two independent historical numbers, both frozen
 * at the moment of the ORIGINAL sale, never today's price/cost/tax:
 *   - refund basis: unit_price, discount and tax as actually charged
 *     (derived from the immutable retail_sales/retail_sale_lines rows —
 *     header discount/tax are allocated to lines proportionally by gross
 *     amount, since Phase 4 only ever stored them at header level)
 *   - cost basis: retail_sale_lines.total_cost — the moving-average COGS
 *     Phase 4 snapshotted at sale time. A return NEVER uses today's average.
 *
 * ── DISPOSITION ACCOUNTING ─────────────────────────────────────────────
 * RETURN_TO_SELLABLE / QUARANTINE: receiveStock() at the allocated historical total cost
 *   — one movement, Dr 1210 / Cr 5080 (COGS reversal) for that amount. The
 *   only difference between the two is WHICH location (sellable default vs
 *   the non-sellable Quarantine location added in the schema migration) — quarantine
 *   stock is real on-hand quantity that getSellableStock() now excludes.
 * WRITE_OFF: the receive above, PLUS an immediate DAMAGE issueStock() out of
 *   the same quarantine location. That second leg prices at whatever the
 *   moving average becomes right after the receive blends in (same rule as
 *   every other outbound movement in this system — see lib/retail-inventory.js)
 *   which will not exactly equal the historical cost just received. That
 *   residual is real, not a bug: receiving at 120 into a variant currently
 *   averaging 150 genuinely moves the average, and the immediate write-off
 *   correctly expenses at the new blended figure. Posted as Dr 5040 (existing
 *   Inventory Loss / Damage account — reused, not a new one) / Cr 1210 for
 *   that second leg's actual value.
 * NO_STOCK_RETURN: no inventory movement, no COGS reversal — pure financial
 *   credit. Gated behind the same `allowNonResellable` authorization as any
 *   other non-standard disposition (a dedicated permission is a route-layer
 *   concern; this file just requires the flag).
 *
 * ── REVENUE/TAX REVERSAL ────────────────────────────────────────────────
 * Dr 4011 "Sales Returns" (a new contra-revenue account — nets against 4010
 * in every existing report, since lib/accounting-reports.js sums by account
 * TYPE, not hardcoded codes) and Dr 2020 (reverse the actual output VAT that
 * was charged), Cr wherever the money/liability goes: 1010 cash, 1020 bank,
 * 2030 Store Credit Liability, or 1300 AR (crediting down what the customer
 * still owed, for a return against an unpaid/partly-paid credit sale).
 *
 * ── REFUND METHOD IS AN EXPLICIT CHOICE ─────────────────────────────────
 * A mixed-payment original sale has no single correct automatic refund
 * medium (spec's own admission). This file requires the caller to state
 * refundMethod explicitly at post time rather than guessing from the
 * original payment mix; the UI can show that mix as a hint.
 */ __turbopack_context__.s([
    "createReturn",
    ()=>createReturn,
    "ensureRetailReturnsSchema",
    ()=>ensureRetailReturnsSchema,
    "getReturn",
    ()=>getReturn,
    "getReturnableLines",
    ()=>getReturnableLines,
    "listRecentReturns",
    ()=>listRecentReturns,
    "listReturnsForSale",
    ()=>listReturnsForSale,
    "postReturn",
    ()=>postReturn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-store-credit.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-loyalty.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-after-sales-schema.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/transaction-notifications.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const CONDITIONS = [
    'RESELLABLE',
    'UNOPENED',
    'OPENED',
    'DAMAGED',
    'DEFECTIVE',
    'EXPIRED',
    'WRONG_ITEM',
    'OTHER'
];
const DISPOSITIONS = [
    'RETURN_TO_SELLABLE',
    'QUARANTINE',
    'WRITE_OFF',
    'NO_STOCK_RETURN'
];
// Conservative default: a condition here can only go to RETURN_TO_SELLABLE with explicit authorization.
const RISKY_CONDITIONS = new Set([
    'OPENED',
    'DAMAGED',
    'DEFECTIVE',
    'EXPIRED'
]);
let ENSURED = false;
async function ensureRetailReturnsSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailInventorySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureDocumentNumberSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_returns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    return_number TEXT UNIQUE,
    original_sale_id INTEGER NOT NULL REFERENCES retail_sales(id),
    business_day_id INTEGER,
    customer_id INTEGER,
    cashier_id INTEGER,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    reason TEXT,
    notes TEXT,
    refund_method TEXT,
    refund_total NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_reversal_total NUMERIC(14,2) NOT NULL DEFAULT 0,
    store_credit_issued NUMERIC(14,2) NOT NULL DEFAULT 0,
    without_receipt INTEGER NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    posted_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_return_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_return_id INTEGER NOT NULL REFERENCES retail_returns(id) ON DELETE CASCADE,
    original_sale_line_id INTEGER NOT NULL REFERENCES retail_sale_lines(id),
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    quantity NUMERIC(14,3) NOT NULL,
    unit_price NUMERIC(14,2) NOT NULL,
    discount_allocated NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_allocated NUMERIC(14,2) NOT NULL DEFAULT 0,
    refund_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    unit_cogs NUMERIC(14,4),
    condition TEXT NOT NULL,
    disposition TEXT NOT NULL,
    batch_id INTEGER,
    reason TEXT,
    notes TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_return_line_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_return_line_id INTEGER NOT NULL REFERENCES retail_return_lines(id) ON DELETE CASCADE,
    batch_id INTEGER NOT NULL,
    quantity NUMERIC(14,3) NOT NULL
  )`);
    // retail_exchanges is owned by lib/retail-exchanges.js (ensureRetailExchangesSchema) —
    // not created here, this file doesn't otherwise touch it.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_return_lines', 'total_cogs', 'NUMERIC(14,2)');
    ENSURED = true;
}
/** Historical per-unit refund/discount/tax basis for one sale line — never today's price. */ function lineAllocation(sale, line) {
    const share = Number(sale.subtotal) > 0 ? Number(line.net_amount) / Number(sale.subtotal) : 0;
    const discountAllocated = round2(Number(sale.discount_amount) * share);
    const taxAllocated = round2(Number(sale.tax_amount) * share);
    const refundableTotal = round2(Number(line.net_amount) - discountAllocated + taxAllocated);
    const qty = Number(line.quantity);
    return {
        perUnitPrice: line.unit_price,
        perUnitDiscount: qty > 0 ? discountAllocated / qty : 0,
        perUnitTax: qty > 0 ? taxAllocated / qty : 0,
        perUnitRefund: qty > 0 ? refundableTotal / qty : 0,
        lineDiscountAllocated: discountAllocated,
        lineTaxAllocated: taxAllocated,
        lineRefundableTotal: refundableTotal
    };
}
/** originalQty - Σ(quantity from POSTED return lines against this sale line). */ async function returnedQtyForSaleLine(db, saleLineId) {
    const row = await db.get(`SELECT COALESCE(SUM(rl.quantity), 0) AS total
       FROM retail_return_lines rl
       JOIN retail_returns r ON r.id = rl.retail_return_id
      WHERE rl.original_sale_line_id = ? AND r.status = 'POSTED'`, [
        saleLineId
    ]);
    return Number(row?.total || 0);
}
/** Σ(quantity from POSTED return lines attributed to this specific batch, for this sale line). */ async function returnedQtyForBatch(db, saleLineId, batchId) {
    const row = await db.get(`SELECT COALESCE(SUM(rlb.quantity), 0) AS total
       FROM retail_return_line_batches rlb
       JOIN retail_return_lines rl ON rl.id = rlb.retail_return_line_id
       JOIN retail_returns r ON r.id = rl.retail_return_id
      WHERE rl.original_sale_line_id = ? AND rlb.batch_id = ? AND r.status = 'POSTED'`, [
        saleLineId,
        batchId
    ]);
    return Number(row?.total || 0);
}
async function getReturnableLines(db, saleId) {
    await ensureRetailReturnsSchema(db);
    const sale = await db.get(`SELECT s.*, c.name AS customer_name FROM retail_sales s LEFT JOIN customers c ON c.id = s.customer_id WHERE s.id = ?`, [
        saleId
    ]);
    if (!sale) throw bad('Sale not found.', 404);
    if (sale.status !== 'COMPLETED') throw bad('Only a completed sale can be returned.', 409);
    const lines = await db.all(`SELECT * FROM retail_sale_lines WHERE retail_sale_id = ? ORDER BY id`, [
        saleId
    ]);
    const out = [];
    for (const line of lines){
        const returnedQty = await returnedQtyForSaleLine(db, line.id);
        const batches = await db.all(`SELECT sb.batch_id, sb.quantity, ib.batch_number, ib.expiry_date, ib.status
         FROM retail_sale_line_batches sb JOIN inventory_batches ib ON ib.id = sb.batch_id
        WHERE sb.retail_sale_line_id = ?`, [
            line.id
        ]);
        const batchesWithRemaining = [];
        for (const b of batches){
            const returnedForBatch = await returnedQtyForBatch(db, line.id, b.batch_id);
            batchesWithRemaining.push({
                ...b,
                returnableQuantity: round2(Number(b.quantity) - returnedForBatch)
            });
        }
        out.push({
            ...line,
            returnedQuantity: returnedQty,
            returnableQuantity: round2(Number(line.quantity) - returnedQty),
            allocation: lineAllocation(sale, line),
            batches: batchesWithRemaining
        });
    }
    return {
        sale,
        lines: out
    };
}
function computeReturnLine(l) {
    const quantity = Number(l.quantity);
    if (!(quantity > 0)) throw bad('Each return line needs a positive quantity.');
    const condition = String(l.condition || '').toUpperCase();
    const disposition = String(l.disposition || '').toUpperCase();
    if (!CONDITIONS.includes(condition)) throw bad(`Unknown condition "${condition}".`);
    if (!DISPOSITIONS.includes(disposition)) throw bad(`Unknown disposition "${disposition}".`);
    return {
        original_sale_line_id: Number(l.original_sale_line_id ?? l.originalSaleLineId),
        quantity,
        condition,
        disposition,
        // The batch picker sends a string; batch ids from the database are numbers.
        batch_id: Number(l.batch_id ?? l.batchId) || null,
        reason: l.reason || null,
        notes: l.notes || null
    };
}
async function createReturn(db, data) {
    const lines = (data.lines || []).map(computeReturnLine);
    if (!lines.length) throw bad('Add at least one return line.');
    if ((data.without_receipt || data.withoutReceipt) && !String(data.reason || '').trim()) {
        throw bad('A reason is required when the customer cannot provide the receipt.');
    }
    await ensureRetailReturnsSchema(db);
    const { sale, lines: returnable } = await getReturnableLines(db, data.original_sale_id ?? data.originalSaleId);
    const byLineId = new Map(returnable.map((l)=>[
            l.id,
            l
        ]));
    return db.transaction(async (tx)=>{
        const returnNumber = data.return_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'retail_return',
            prefix: 'CN'
        });
        const result = await tx.run(`INSERT INTO retail_returns
         (return_number, original_sale_id, customer_id, cashier_id, status, reason, notes, without_receipt)
       VALUES (?, ?, ?, ?, 'DRAFT', ?, ?, ?)`, // Always the sale's own customer: a caller-supplied id would let store
        // credit or an AR reduction land on someone else's account.
        [
            returnNumber,
            sale.id,
            sale.customer_id ?? null,
            data.cashier_id ?? data.cashierId ?? null,
            data.reason || null,
            data.notes || null,
            data.without_receipt || data.withoutReceipt ? 1 : 0
        ]);
        const returnId = result.lastInsertRowid;
        for (const l of lines){
            const original = byLineId.get(l.original_sale_line_id);
            if (!original) throw bad(`Sale line ${l.original_sale_line_id} does not belong to this sale.`);
            if (l.quantity > original.returnableQuantity + 0.0005) {
                throw bad(`Cannot return ${l.quantity} of "${original.product_name_snapshot}" — only ${original.returnableQuantity} remains returnable.`, 409);
            }
            const alloc = original.allocation;
            const refundAmount = round2(alloc.perUnitRefund * l.quantity);
            const discountAllocated = round2(alloc.perUnitDiscount * l.quantity);
            const taxAllocated = round2(alloc.perUnitTax * l.quantity);
            const lineResult = await tx.run(`INSERT INTO retail_return_lines
           (retail_return_id, original_sale_line_id, variant_id, quantity, unit_price, discount_allocated,
            tax_allocated, refund_amount, unit_cogs, condition, disposition, batch_id, reason, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                returnId,
                l.original_sale_line_id,
                original.variant_id,
                l.quantity,
                alloc.perUnitPrice,
                discountAllocated,
                taxAllocated,
                refundAmount,
                original.unit_cost,
                l.condition,
                l.disposition,
                l.batch_id,
                l.reason,
                l.notes
            ]);
            const returnLineId = lineResult.lastInsertRowid;
            // Batch attribution: default to the sale line's single original batch;
            // otherwise the caller must name one of the original allocations.
            if (original.batches.length && l.disposition !== 'NO_STOCK_RETURN') {
                let batchId = l.batch_id;
                if (!batchId && original.batches.length === 1) batchId = original.batches[0].batch_id;
                if (!batchId) throw bad(`"${original.product_name_snapshot}" was sold from multiple batches — choose which one this return came from.`);
                const originalBatch = original.batches.find((b)=>b.batch_id === batchId);
                if (!originalBatch) throw bad('That batch was not part of the original sale — cannot return it to a batch it never came from.', 400);
                if (l.quantity > originalBatch.returnableQuantity + 0.0005) {
                    throw bad(`Only ${originalBatch.returnableQuantity} of batch ${originalBatch.batch_number} remains returnable from this sale.`, 409);
                }
                await tx.run(`UPDATE retail_return_lines SET batch_id = ? WHERE id = ?`, [
                    batchId,
                    returnLineId
                ]);
                await tx.run(`INSERT INTO retail_return_line_batches (retail_return_line_id, batch_id, quantity) VALUES (?, ?, ?)`, [
                    returnLineId,
                    batchId,
                    l.quantity
                ]);
            }
        }
        return getReturn(tx, returnId);
    });
}
async function getReturn(db, id) {
    const ret = await db.get(`SELECT * FROM retail_returns WHERE id = ?`, [
        id
    ]);
    if (!ret) return null;
    const lines = await db.all(`SELECT rl.*, v.variant_name, sl.product_name_snapshot, sl.variant_name_snapshot
       FROM retail_return_lines rl
       JOIN product_variants v ON v.id = rl.variant_id
       JOIN retail_sale_lines sl ON sl.id = rl.original_sale_line_id
      WHERE rl.retail_return_id = ? ORDER BY rl.id`, [
        id
    ]);
    return {
        ...ret,
        lines
    };
}
async function listReturnsForSale(db, saleId) {
    await ensureRetailReturnsSchema(db);
    return db.all(`SELECT * FROM retail_returns WHERE original_sale_id = ? ORDER BY id DESC`, [
        saleId
    ]);
}
async function listRecentReturns(db, { limit = 200 } = {}) {
    await ensureRetailReturnsSchema(db);
    return db.all(`SELECT r.*, s.sale_number, c.name AS customer_name
       FROM retail_returns r
       JOIN retail_sales s ON s.id = r.original_sale_id
       LEFT JOIN customers c ON c.id = r.customer_id
      WHERE r.status = 'POSTED'
      ORDER BY r.id DESC LIMIT ?`, [
        Math.min(500, Math.max(1, Number(limit) || 200))
    ]);
}
async function postReturn(db, id, opts = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const { postedBy = null, businessDayId = null, refundMethod, allowNonResellable = false, idempotencyKey = null } = opts;
    await ensureRetailReturnsSchema(db);
    if (idempotencyKey) {
        const existing = await db.get(`SELECT id FROM retail_returns WHERE idempotency_key = ? AND status = 'POSTED'`, [
            idempotencyKey
        ]);
        if (existing) return getReturn(db, existing.id);
    }
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const ret = await tx.get(`SELECT * FROM retail_returns WHERE id = ?${lock}`, [
            id
        ]);
        if (!ret) throw bad('Return not found.', 404);
        if (ret.status === 'POSTED') return getReturn(tx, id); // idempotent replay
        if (ret.status !== 'DRAFT') throw bad(`Cannot post a return in status ${ret.status}.`, 409);
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id = ?${lock}`, [
            ret.original_sale_id
        ]);
        if (!sale) throw bad('Original sale not found.', 404);
        const lines = await tx.all(`SELECT * FROM retail_return_lines WHERE retail_return_id = ? ORDER BY id`, [
            id
        ]);
        if (!lines.length) throw bad('This return has no lines.', 409);
        const today = new Date().toISOString().slice(0, 10);
        const businessDay = businessDayId || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true
        });
        const defaultLocation = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx);
        const quarantineLocation = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getQuarantineLocation"])(tx);
        // The original sale journal (lib/retail-sales.js: postRetailSaleJournal)
        // credits 4010 NET of discount already — discount is never its own line,
        // just netted into the amount. So reversing it means debiting 4011 for
        // that same net-of-discount, pre-tax figure: refund_amount - tax_allocated
        // (refund_amount = net_amount - discount_allocated + tax_allocated already).
        let revenueReversal = 0;
        let taxReversal = 0;
        let cogsReversalTotal = 0; // Dr 1210 / Cr 5080, applies to every physically-received disposition
        let writeOffLossTotal = 0; // Dr 5040 / Cr 1210, applies only to WRITE_OFF's second leg
        for (const line of lines){
            // Re-validate INSIDE the transaction — the authoritative check, not the create-time one.
            const earlierLines = await tx.get(`SELECT COALESCE(SUM(quantity),0) AS quantity FROM retail_return_lines
        WHERE retail_return_id=? AND original_sale_line_id=? AND id<?`, [
                id,
                line.original_sale_line_id,
                line.id
            ]);
            const returnedSoFar = await returnedQtyForSaleLine(tx, line.original_sale_line_id) + Number(earlierLines.quantity);
            // Locked (Postgres) so a concurrent postReturn() against the SAME sale
            // line — from a different DRAFT return — serializes here rather than
            // both independently computing "1 left" and both succeeding.
            const originalLine = await tx.get(`SELECT * FROM retail_sale_lines WHERE id = ?${lock}`, [
                line.original_sale_line_id
            ]);
            const warrantyReserved = await tx.get(`SELECT COALESCE(SUM(quantity),0) AS quantity FROM warranty_claims WHERE sale_line_id=? AND id<>? AND ((status NOT IN ('CLOSED','CANCELLED') AND COALESCE(resolution,'') NOT IN ('REFUNDED','STORE_CREDIT')) OR resolution IN ('REPLACED','SUPPLIER_REPLACED'))`, [
                line.original_sale_line_id,
                opts.warrantyClaimId || -1
            ]);
            if (Number(line.quantity) + returnedSoFar + Number(warrantyReserved.quantity) > Number(originalLine.quantity)) throw bad('This purchase has an active or replaced warranty claim. Resolve it through After-Sales.', 409);
            const returnable = round2(Number(originalLine.quantity) - returnedSoFar);
            if (Number(line.quantity) > returnable + 0.0005) {
                throw bad(`Over-return: only ${returnable} of "${originalLine.product_name_snapshot}" remains returnable.`, 409);
            }
            if (RISKY_CONDITIONS.has(line.condition) && line.disposition === 'RETURN_TO_SELLABLE' && !allowNonResellable) {
                throw bad(`"${originalLine.product_name_snapshot}" is ${line.condition} — cannot return it to sellable stock without authorization.`, 403);
            }
            if (line.disposition === 'NO_STOCK_RETURN' && !allowNonResellable) {
                throw bad('A no-stock (pure refund) return requires manager authorization.', 403);
            }
            revenueReversal = round2(revenueReversal + Number(line.refund_amount) - Number(line.tax_allocated));
            taxReversal = round2(taxReversal + Number(line.tax_allocated));
            const previousCost = await tx.get(`SELECT COALESCE(SUM(COALESCE(rl.total_cogs,ROUND(rl.unit_cogs*rl.quantity,2))),0) AS amount
        FROM retail_return_lines rl JOIN retail_returns rr ON rr.id=rl.retail_return_id
        WHERE rl.original_sale_line_id=? AND (rr.status='POSTED' OR (rr.id=? AND rl.id<?))`, [
                line.original_sale_line_id,
                id,
                line.id
            ]);
            const remainingCost = round2(Number(originalLine.total_cost || 0) - Number(previousCost.amount));
            if (remainingCost < 0) throw bad('Historical returned cost exceeds original sale cost. Review source evidence.', 409);
            const returnCost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["proportionalValue"])(remainingCost, line.quantity, returnable, {
                floor: true
            });
            await tx.run(`UPDATE retail_return_lines SET total_cogs=? WHERE id=?`, [
                returnCost,
                line.id
            ]);
            if (line.disposition === 'NO_STOCK_RETURN') continue;
            const targetLocation = line.disposition === 'RETURN_TO_SELLABLE' ? defaultLocation : quarantineLocation;
            const batch = line.batch_id ? await tx.get(`SELECT * FROM inventory_batches WHERE id = ?`, [
                line.batch_id
            ]) : null;
            // Expired-original-batch guard (spec §15): never let it back into sellable stock.
            if (line.disposition === 'RETURN_TO_SELLABLE' && batch?.expiry_date && batch.expiry_date < today) {
                throw bad(`Batch ${batch.batch_number} has expired — cannot return it to sellable stock. Use Quarantine or Write-off.`, 409);
            }
            const variant = await tx.get(`SELECT tracking_mode FROM product_variants WHERE id = ?`, [
                line.variant_id
            ]);
            let received;
            if (variant?.tracking_mode === 'serial') {
                const serialLock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
                const soldSerials = await tx.all(`SELECT serial_number FROM inventory_serials
            WHERE sale_line_id = ? AND status = 'SOLD' AND (?='' OR serial_number=?)
            ORDER BY id${serialLock}`, [
                    line.original_sale_line_id,
                    opts.warrantySerial || '',
                    opts.warrantySerial || ''
                ]);
                const quantity = Number(line.quantity);
                if (soldSerials.length < quantity) throw bad('The sold serial identity is no longer available for this return.', 409);
                if (soldSerials.length !== quantity) {
                    throw bad('A partial return of multiple serial-tracked units must identify the exact serial number.', 409);
                }
                const serialDisposition = line.disposition === 'RETURN_TO_SELLABLE' ? 'IN_STOCK' : line.disposition === 'WRITE_OFF' ? 'DAMAGED' : 'QUARANTINE';
                const serialValues = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["allocateValue"])(returnCost, soldSerials.map(()=>1));
                for (const [index, serial] of soldSerials.entries()){
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["returnSerial"])(tx, {
                        serialNumber: serial.serial_number,
                        originalSaleLineId: line.original_sale_line_id,
                        returnLineId: line.id,
                        disposition: serialDisposition,
                        locationId: targetLocation.id,
                        unitCost: line.unit_cogs,
                        totalValue: serialValues[index],
                        businessDayId: businessDay,
                        createdBy: postedBy
                    });
                }
            } else {
                received = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                    variantId: line.variant_id,
                    locationId: targetLocation.id,
                    quantity: line.quantity,
                    unitCost: line.unit_cogs,
                    totalValue: returnCost,
                    movementType: 'CUSTOMER_RETURN',
                    batchId: line.batch_id || null,
                    referenceType: 'retail_return_line',
                    referenceId: line.id,
                    reason: `Return ${ret.return_number}`,
                    businessDayId: businessDay,
                    createdBy: postedBy
                });
            }
            cogsReversalTotal = round2(cogsReversalTotal + returnCost);
            if (line.disposition === 'WRITE_OFF') {
                const [applied] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                    variantId: line.variant_id,
                    locationId: targetLocation.id,
                    quantity: line.quantity,
                    movementType: 'DAMAGE',
                    batchId: line.batch_id || null,
                    referenceType: 'retail_return_line_writeoff',
                    referenceId: line.id,
                    reason: `Write-off — return ${ret.return_number}`,
                    businessDayId: businessDay,
                    createdBy: postedBy
                });
                writeOffLossTotal = round2(writeOffLossTotal + Math.abs(Number(applied.movement.total_cost || 0)));
            }
            void received;
        }
        // Header discount and VAT are rounded per line, which can add a few paisa
        // over what the sale actually took; never refund more than that.
        const prior = await tx.get(`SELECT COALESCE(SUM(refund_total),0) AS total,
              COALESCE(SUM(CASE WHEN refund_method <> 'ar_reduction' THEN refund_total ELSE 0 END),0) AS paid_back
         FROM retail_returns WHERE original_sale_id = ? AND status = 'POSTED'`, [
            sale.id
        ]);
        const refundable = round2(Number(sale.grand_total) - Number(sale.delivery_charge || 0) - Number(prior.total));
        const over = round2(revenueReversal + taxReversal - refundable);
        if (over > 0) {
            revenueReversal = round2(revenueReversal - over);
            // Keep line refunds summing to the header; product reports read the lines.
            await tx.run('UPDATE retail_return_lines SET refund_amount = refund_amount - ? WHERE id = ?', [
                over,
                lines[lines.length - 1].id
            ]);
        }
        const totalRefund = round2(revenueReversal + taxReversal);
        // Refund settlement — explicit choice, validated against what's actually available.
        const method = String(refundMethod || '').toLowerCase();
        // Money (cash, online, store credit) can only go back up to what the
        // customer actually paid; the unpaid part of a credit sale comes off AR.
        if (method !== 'ar_reduction') {
            const paidLeft = round2(Number(sale.amount_paid) - Number(prior.paid_back));
            if (totalRefund > paidLeft + 0.005) {
                throw bad(`The customer has paid only Rs ${Math.max(0, paidLeft).toFixed(2)} on this sale so far. Use "Reduce customer credit" for the unpaid part.`, 409);
            }
        }
        // Staff routes pass `approval`: a large refund, or an item that does not go
        // back on the shelf (nothing physical to check later), needs a manager.
        // `offset` is what an exchange's replacement takes back out of the refund.
        if (opts.approval) {
            const { approverId = null, limit = 0, offset = 0 } = opts.approval;
            const offShelf = lines.some((line)=>line.disposition !== 'RETURN_TO_SELLABLE');
            if (!approverId && (offShelf || totalRefund - offset > limit + 0.005)) {
                throw Object.assign(bad(offShelf ? 'An item that is not going back on the shelf needs a manager or owner PIN.' : `A refund over Rs ${limit} needs a manager or owner PIN.`, 403), {
                    code: 'approval_required',
                    limit
                });
            }
            if (approverId) await tx.run("INSERT INTO retail_sale_audit (retail_sale_id, event, actor_id) VALUES (?, 'RETURN_APPROVED', ?)", [
                sale.id,
                approverId
            ]);
        }
        let creditCode;
        let storeCreditIssued = 0;
        if (method === 'store_credit') {
            if (!ret.customer_id) throw bad('Store credit requires an identified customer.', 400);
            creditCode = '2030';
            storeCreditIssued = totalRefund;
        } else if (method === 'ar_reduction') {
            if (!ret.customer_id) throw bad('AR reduction requires an identified customer.', 400);
            const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
            const creditSale = await tx.get(`SELECT amount_due FROM retail_sales WHERE id = ?${lock}`, [
                sale.id
            ]);
            if (totalRefund > Number(creditSale?.amount_due || 0) + 0.005) {
                throw bad(`Only ${round2(creditSale?.amount_due)} remains on customer credit; choose another refund method for the excess.`, 409);
            }
            creditCode = '1300';
        } else {
            creditCode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["paymentAccountCode"])(method); // cash->1010, online->1020; throws on unknown
            if (creditCode === '1010' || creditCode === '1020') {
                const available = round2(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accountBalance"])(tx, creditCode, creditCode === '1010' ? {
                    drawerId: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentDrawerId"])(tx)
                } : {}));
                if (totalRefund > available + 0.01) {
                    throw bad(`Not enough ${method} available to refund (have ${available}).`, 409);
                }
            }
        }
        const drawerId = creditCode === '1010' ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentDrawerId"])(tx) : null;
        const bankAccountId = creditCode === '1020' ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["primaryBankAccountId"])(tx) : null;
        const journalLines = [
            {
                code: '4011',
                debit: revenueReversal,
                credit: 0,
                memo: 'Sales returns'
            }
        ];
        if (taxReversal > 0.005) journalLines.push({
            code: '2020',
            debit: taxReversal,
            credit: 0,
            memo: 'Output VAT reversed'
        });
        journalLines.push({
            code: creditCode,
            debit: 0,
            credit: totalRefund,
            drawer_id: drawerId,
            bank_account_id: bankAccountId,
            customer_id: [
                '1300',
                '2030'
            ].includes(creditCode) ? ret.customer_id : null,
            memo: method === 'store_credit' ? 'Store credit issued' : method === 'ar_reduction' ? 'AR reduced' : `Refunded ${method}`
        });
        if (cogsReversalTotal > 0.005) {
            journalLines.push({
                code: '1210',
                debit: cogsReversalTotal,
                credit: 0,
                memo: 'Retail inventory restored'
            });
            journalLines.push({
                code: '5080',
                debit: 0,
                credit: cogsReversalTotal,
                memo: 'COGS reversed'
            });
        }
        if (writeOffLossTotal > 0.005) {
            journalLines.push({
                code: '5040',
                debit: writeOffLossTotal,
                credit: 0,
                memo: 'Returns write-off'
            });
            journalLines.push({
                code: '1210',
                debit: 0,
                credit: writeOffLossTotal,
                memo: 'Inventory removed — written off'
            });
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            entry_date: today,
            memo: `Customer return ${ret.return_number} — sale ${sale.sale_number}`,
            source_type: 'retail_return',
            source_id: ret.id,
            created_by: postedBy,
            business_day_id: businessDay,
            lines: journalLines
        });
        if (method === 'ar_reduction') {
            await tx.run(`UPDATE retail_sales SET amount_due = amount_due - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
                totalRefund,
                sale.id
            ]);
        }
        if (method === 'store_credit') {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStoreCredit"])(tx, {
                customerId: ret.customer_id,
                amount: totalRefund,
                sourceType: 'retail_return',
                sourceId: ret.id,
                reason: `Return ${ret.return_number}`,
                createdBy: postedBy,
                skipJournal: true
            });
        }
        // Reverse the proportionate share of loyalty points earned on the
        // original sale — see lib/retail-loyalty.js's file header. No-op if the
        // sale had no customer or earned no points.
        if (ret.customer_id) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["reversePointsForReturn"])(tx, {
                customerId: ret.customer_id,
                originalSaleId: sale.id,
                originalSubtotal: Number(sale.subtotal),
                refundAmount: revenueReversal,
                createdBy: postedBy
            });
        }
        await tx.run(`UPDATE retail_returns
       SET status = 'POSTED', refund_method = ?, refund_total = ?, tax_reversal_total = ?,
           store_credit_issued = ?, business_day_id = ?, idempotency_key = ?, posted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`, [
            method,
            totalRefund,
            taxReversal,
            storeCreditIssued,
            businessDay,
            idempotencyKey,
            id
        ]);
        // Voids and exchanges pass notify:false and report their own event.
        if (opts.notify !== false) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifyRefund"])(tx, {
                returnId: ret.id,
                returnNumber: ret.return_number,
                saleId: sale.id,
                method,
                totalAmount: totalRefund,
                actorId: postedBy
            });
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["captureDocument"])(tx, 'retail_return.posted', 'retail_return', id);
        return getReturn(tx, id);
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/retail-warranty.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "createWarrantyClaim",
    ()=>createWarrantyClaim,
    "fingerprint",
    ()=>fingerprint,
    "getWarrantyClaim",
    ()=>getWarrantyClaim,
    "listWarrantyClaims",
    ()=>listWarrantyClaims,
    "saveWarrantyPolicy",
    ()=>saveWarrantyPolicy,
    "searchWarrantyPurchases",
    ()=>searchWarrantyPurchases,
    "snapshotSaleWarranty",
    ()=>snapshotSaleWarranty,
    "warrantyAction",
    ()=>warrantyAction,
    "warrantyEligibility",
    ()=>warrantyEligibility
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-after-sales-schema.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-warranty-rules.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rma$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-warranty-rma.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-reservations.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-returns.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
;
;
const fingerprint = (value)=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(JSON.stringify(value)).digest('hex');
const lock = (db)=>db.driver === 'postgres' ? ' FOR UPDATE' : '';
const text = (value, max = 2000)=>String(value || '').trim().slice(0, max);
const key = (value)=>{
    const k = text(value, 120);
    if (k.length < 8) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('A retry key of 8–120 characters is required.');
    return k;
};
const positive = (value)=>{
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0 || n > 100000) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Enter a positive quantity.');
    return n;
};
const nested = (tx)=>({
        ...tx,
        run: tx.run.bind(tx),
        get: tx.get.bind(tx),
        all: tx.all.bind(tx),
        transaction: (fn)=>fn(tx)
    });
async function purchaseBatches(db, saleLineId, originClaimId = null) {
    if (originClaimId) return db.all(`SELECT m.batch_id,b.batch_number,SUM(-m.quantity) AS quantity FROM inventory_movements m JOIN warranty_economics e ON m.reference_type='warranty_economic' AND m.reference_id=e.id JOIN inventory_batches b ON b.id=m.batch_id WHERE e.claim_id=? AND e.kind='REPLACEMENT' GROUP BY m.batch_id,b.batch_number`, [
        originClaimId
    ]);
    return db.all('SELECT l.batch_id,b.batch_number,l.quantity FROM retail_sale_line_batches l JOIN inventory_batches b ON b.id=l.batch_id WHERE l.retail_sale_line_id=?', [
        saleLineId
    ]);
}
async function event(tx, claimId, kind, actorId, data = {}) {
    await tx.run(`INSERT INTO warranty_events(claim_id,kind,actor_id,internal_note,customer_note,evidence,request_key,request_hash) VALUES (?,?,?,?,?,?,?,?)`, [
        claimId,
        kind,
        actorId || null,
        text(data.note),
        text(data.customer_note),
        JSON.stringify(data.evidence || {}),
        data.key || null,
        data.hash || null
    ]);
}
async function saveWarrantyPolicy(db, input, actorId) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const scope = input.scope, scopeKey = scope === 'BUSINESS' ? '' : text(input.scope_key, 100);
    if (![
        'BUSINESS',
        'BRAND',
        'PRODUCT',
        'SKU'
    ].includes(scope) || scope !== 'BUSINESS' && !scopeKey) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Choose a policy scope.');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyExpiry"])(new Date(), Number(input.duration), input.duration_unit);
    if (!text(input.name) || !text(input.coverage) || ![
        'ORIGINAL_EXPIRY',
        'NEW_FULL',
        'SPECIFIED'
    ].includes(input.replacement_rule)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Name, coverage and an explicit replacement warranty rule are required.');
    if (input.replacement_rule === 'SPECIFIED') (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyExpiry"])(new Date(), Number(input.replacement_days), 'DAYS');
    return db.transaction(async (tx)=>{
        if (tx.driver === 'postgres') await tx.get('SELECT pg_advisory_xact_lock(209109,1)');
        const previous = await tx.get('SELECT * FROM warranty_policies WHERE scope=? AND scope_key=? ORDER BY id DESC LIMIT 1', [
            scope,
            scopeKey
        ]);
        await tx.run('UPDATE warranty_policies SET active=0 WHERE scope=? AND scope_key=?', [
            scope,
            scopeKey
        ]);
        const id = (await tx.run(`INSERT INTO warranty_policies(name,scope,scope_key,duration,duration_unit,coverage,exclusions,proof_required,serial_required,customer_required,replacement_rule,replacement_days,version,created_by,active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
            text(input.name, 100),
            scope,
            scopeKey,
            Number(input.duration),
            input.duration_unit,
            text(input.coverage),
            text(input.exclusions),
            input.proof_required ? 1 : 0,
            input.serial_required ? 1 : 0,
            input.customer_required ? 1 : 0,
            input.replacement_rule,
            input.replacement_rule === 'SPECIFIED' ? Number(input.replacement_days) : null,
            Number(previous?.version || 0) + 1,
            actorId,
            input.active === false ? 0 : 1
        ])).lastInsertRowid;
        await event(tx, null, 'POLICY_VERSION', actorId, {
            evidence: {
                previous_id: previous?.id || null,
                policy_id: id
            }
        });
        return tx.get('SELECT * FROM warranty_policies WHERE id=?', [
            id
        ]);
    });
}
async function snapshotSaleWarranty(tx, saleId) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(tx);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailSerialsSchema"])(tx);
    const sale = await tx.get('SELECT * FROM retail_sales WHERE id=?', [
        saleId
    ]);
    if (sale.status !== 'COMPLETED') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Warranty starts only on a fulfilled sale.');
    const lines = await tx.all(`SELECT l.*,p.id AS product_id,p.brand FROM retail_sale_lines l JOIN product_variants v ON v.id=l.variant_id JOIN products p ON p.id=v.product_id WHERE l.retail_sale_id=?`, [
        saleId
    ]);
    for (const line of lines){
        const policy = await tx.get(`SELECT * FROM warranty_policies WHERE active=1 AND ((scope='SKU' AND scope_key=?) OR (scope='PRODUCT' AND scope_key=?) OR (scope='BRAND' AND scope_key=?) OR scope='BUSINESS') ORDER BY CASE scope WHEN 'SKU' THEN 1 WHEN 'PRODUCT' THEN 2 WHEN 'BRAND' THEN 3 ELSE 4 END,id DESC LIMIT 1`, [
            String(line.variant_id),
            String(line.product_id),
            line.brand || ''
        ]);
        const serials = await tx.all("SELECT serial_number FROM inventory_serials WHERE sale_line_id=? AND status='SOLD'", [
            line.id
        ]);
        for (const serial of serials.length ? serials : [
            {
                serial_number: ''
            }
        ]){
            await tx.run(`INSERT INTO warranty_snapshots(sale_id,sale_line_id,variant_id,customer_id,serial_number,quantity,policy_id,terms,starts_at,expires_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`, [
                saleId,
                line.id,
                line.variant_id,
                sale.customer_id,
                serial.serial_number,
                serials.length ? 1 : line.quantity,
                policy?.id || null,
                JSON.stringify(policy || {}),
                sale.completed_at,
                policy ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyExpiry"])(sale.completed_at, policy.duration, policy.duration_unit) : null
            ]);
        }
    }
}
async function warrantyEligibility(db, { saleLineId, serialNumber = '', customerId = null, proof = false, now = new Date(), snapshotId = null }) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailReturnsSchema"])(db);
    const line = await db.get(`SELECT l.*,s.customer_id,s.status,s.completed_at FROM retail_sale_lines l JOIN retail_sales s ON s.id=l.retail_sale_id WHERE l.id=?`, [
        saleLineId
    ]);
    if (!line || line.status !== 'COMPLETED') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Fulfilled purchase not found.', 404);
    const snapshot = snapshotId ? await db.get('SELECT * FROM warranty_snapshots WHERE id=? AND sale_line_id=? AND serial_number=?', [
        snapshotId,
        saleLineId,
        serialNumber
    ]) : await db.get("SELECT * FROM warranty_snapshots WHERE sale_line_id=? AND serial_number=? AND (?<>'' OR origin_claim_id IS NULL) ORDER BY id DESC LIMIT 1", [
        saleLineId,
        serialNumber,
        serialNumber
    ]);
    if (snapshotId && !snapshot) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Coverage does not belong to this purchase identity.', 404);
    const serial = serialNumber ? await db.get('SELECT * FROM inventory_serials WHERE serial_number=?', [
        serialNumber
    ]) : null;
    const mode = await db.get('SELECT tracking_mode FROM product_variants WHERE id=?', [
        snapshot?.variant_id || line.variant_id
    ]);
    const returned = await db.get(`SELECT COALESCE(SUM(l.quantity),0) AS quantity FROM retail_return_lines l JOIN retail_returns r ON r.id=l.retail_return_id WHERE l.original_sale_line_id=? AND r.status='POSTED'`, [
        saleLineId
    ]);
    const replacement = await db.get("SELECT id FROM warranty_claims WHERE sale_line_id=? AND serial_number=? AND resolution IN ('REPLACED','SUPPLIER_REPLACED') LIMIT 1", [
        saleLineId,
        serialNumber
    ]);
    const status = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["evaluateWarranty"])({
        snapshot,
        now,
        customerId,
        proof,
        serialValid: mode?.tracking_mode !== 'serial' || !!serial && Number(serial.sale_line_id) === Number(saleLineId) && [
            'SOLD',
            'WARRANTY_SERVICE',
            'WARRANTY_SUPPLIER'
        ].includes(serial.status),
        refunded: Number(returned.quantity) >= Number(line.quantity),
        replaced: !!serialNumber && !!replacement
    });
    return {
        status,
        snapshot,
        line,
        returned_quantity: Number(returned.quantity)
    };
}
async function createWarrantyClaim(db, input, { actorId = null, customerId = null, selfService = false } = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const requestKey = key(input.idempotency_key), serialNumber = text(input.serial_number, 120), quantity = positive(input.quantity ?? 1);
    const issue = text(input.issue, 100), description = text(input.description);
    if (!issue || !description) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Choose an issue and describe the problem.');
    const request = {
        line: Number(input.sale_line_id),
        snapshotId: Number(input.snapshot_id) || null,
        batchId: Number(input.batch_id) || null,
        serialNumber,
        quantity,
        issue,
        description,
        customerId,
        selfService,
        condition: selfService ? '' : text(input.condition),
        accessories: selfService ? '' : text(input.accessories),
        proof: selfService || !!input.proof
    };
    const hash = fingerprint(request);
    return db.transaction(async (tx)=>{
        const line = await tx.get('SELECT retail_sale_id FROM retail_sale_lines WHERE id=?', [
            request.line
        ]);
        if (!line) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Purchase not found.', 404);
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id=?${lock(tx)}`, [
            line.retail_sale_id
        ]);
        if (selfService && (!customerId || Number(sale.customer_id) !== Number(customerId))) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Purchase not found.', 404);
        const replay = await tx.get('SELECT id,request_hash FROM warranty_claims WHERE idempotency_key=?', [
            requestKey
        ]);
        if (replay) {
            if (replay.request_hash !== hash) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Retry key was used for different claim details.', 409);
            return getWarrantyClaim(tx, replay.id, {
                customerId: selfService ? customerId : null
            });
        }
        const eligibility = await warrantyEligibility(tx, {
            saleLineId: request.line,
            serialNumber,
            snapshotId: request.snapshotId,
            customerId: sale.customer_id,
            proof: selfService || !!input.proof
        });
        if ([
            'INVALID_SERIAL',
            'ALREADY_REFUNDED',
            'ALREADY_REPLACED'
        ].includes(eligibility.status) || selfService && eligibility.status !== 'COVERED') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])(`Claim requires staff assistance: ${eligibility.status}.`, 409);
        if (serialNumber && quantity !== 1) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('A serial claim must cover exactly one unit.');
        const allocated = await tx.get(`SELECT COALESCE(SUM(quantity),0) AS quantity FROM warranty_claims WHERE sale_line_id=? AND COALESCE(snapshot_id,-1)=? AND (?='' OR serial_number=?) AND ((status NOT IN ('CLOSED','CANCELLED') AND COALESCE(resolution,'') NOT IN ('REFUNDED','STORE_CREDIT')) OR resolution IN ('REPLACED','SUPPLIER_REPLACED'))`, [
            request.line,
            eligibility.snapshot?.id || -1,
            serialNumber,
            serialNumber
        ]);
        const previouslyReturned = serialNumber || eligibility.snapshot?.origin_claim_id ? 0 : eligibility.returned_quantity;
        if (Number(allocated.quantity) + previouslyReturned + quantity > (serialNumber ? 1 : Number(eligibility.snapshot?.quantity || eligibility.line.quantity))) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('The purchase quantity is already claimed or returned.', 409);
        const mode = await tx.get('SELECT tracking_mode FROM product_variants WHERE id=?', [
            eligibility.snapshot?.variant_id || eligibility.line.variant_id
        ]);
        let batchId = request.batchId;
        if (mode.tracking_mode === 'batch') {
            const allocations = await purchaseBatches(tx, request.line, eligibility.snapshot?.origin_claim_id);
            if (!batchId && allocations.length === 1) batchId = allocations[0].batch_id;
            if (!allocations.some((b)=>Number(b.batch_id) === Number(batchId) && Number(b.quantity) >= quantity)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Choose the original purchased batch for this quantity.');
        } else if (batchId) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('This purchase is not batch tracked.');
        const number = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'warranty_claim',
            prefix: 'WC'
        });
        const id = (await tx.run(`INSERT INTO warranty_claims(claim_number,snapshot_id,sale_id,sale_line_id,variant_id,customer_id,serial_number,quantity,issue,description,condition,accessories,eligibility,channel,idempotency_key,request_hash,created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
            number,
            eligibility.snapshot?.id || null,
            sale.id,
            request.line,
            eligibility.snapshot?.variant_id || eligibility.line.variant_id,
            sale.customer_id,
            serialNumber,
            quantity,
            issue,
            description,
            selfService ? '' : text(input.condition),
            selfService ? '' : text(input.accessories),
            eligibility.status,
            selfService ? 'CUSTOMER_ACCOUNT' : 'STAFF',
            requestKey,
            hash,
            actorId
        ])).lastInsertRowid;
        await event(tx, id, 'CREATED', actorId, {
            customer_note: 'Your service request has been received.',
            evidence: {
                eligibility: eligibility.status
            }
        });
        if (batchId) await tx.run('UPDATE warranty_claims SET batch_id=? WHERE id=?', [
            batchId,
            id
        ]);
        return getWarrantyClaim(tx, id, {
            customerId: selfService ? customerId : null
        });
    });
}
async function getWarrantyClaim(db, id, { customerId = null, viewCost = false } = {}) {
    const row = await db.get(`SELECT c.*,s.sale_number,p.name AS product_name,v.sku,u.name AS customer_name FROM warranty_claims c JOIN retail_sales s ON s.id=c.sale_id JOIN product_variants v ON v.id=c.variant_id JOIN products p ON p.id=v.product_id LEFT JOIN customers u ON u.id=c.customer_id WHERE c.id=?`, [
        id
    ]);
    if (!row || customerId !== null && Number(row.customer_id) !== Number(customerId)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Claim not found.', 404);
    if (customerId !== null) return {
        id: row.id,
        claim_number: row.claim_number,
        product_name: row.product_name,
        serial_number: row.serial_number,
        issue: row.issue,
        description: row.description,
        status: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["CUSTOMER_CLAIM_STATES"][row.status],
        created_at: row.created_at,
        timeline: await db.all("SELECT customer_note AS message,created_at FROM warranty_events WHERE claim_id=? AND customer_note<>'' ORDER BY id", [
            id
        ])
    };
    return {
        ...row,
        snapshot: row.snapshot_id ? await db.get('SELECT * FROM warranty_snapshots WHERE id=?', [
            row.snapshot_id
        ]) : null,
        timeline: await db.all('SELECT * FROM warranty_events WHERE claim_id=? ORDER BY id', [
            id
        ]),
        inspections: await db.all('SELECT * FROM warranty_inspections WHERE claim_id=? ORDER BY id', [
            id
        ]),
        repair: await db.get('SELECT * FROM warranty_repairs WHERE claim_id=?', [
            id
        ]),
        rma: await db.get('SELECT * FROM warranty_rmas WHERE claim_id=?', [
            id
        ]),
        ...viewCost ? {
            economics: await db.all('SELECT * FROM warranty_economics WHERE claim_id=? ORDER BY id', [
                id
            ])
        } : {}
    };
}
async function listWarrantyClaims(db, { query = '', status = '', customerId = null, page = 1, filters = {} } = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const where = [], params = [];
    if (status) {
        where.push('c.status=?');
        params.push(status);
    }
    for (const [key, column] of Object.entries({
        eligibility: 'c.eligibility',
        resolution: 'c.resolution',
        issue: 'c.issue',
        product: 'p.name',
        brand: 'p.brand',
        customer: 'u.name',
        serial: 'c.serial_number'
    })){
        if (filters[key]) {
            where.push('LOWER(' + column + ') LIKE ?');
            params.push('%' + text(filters[key], 100).toLowerCase() + '%');
        }
    }
    if (filters.assigned) {
        where.push('c.assigned_to IN (SELECT id FROM users WHERE LOWER(full_name) LIKE ? OR LOWER(username) LIKE ?)');
        params.push(...Array(2).fill('%' + text(filters.assigned, 100).toLowerCase() + '%'));
    }
    for (const [key, op] of [
        [
            'from',
            '>='
        ],
        [
            'to',
            '<='
        ]
    ]){
        if (filters[key]) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(filters[key])) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Invalid claim date filter.');
            where.push('DATE(c.created_at)' + op + '?');
            params.push(filters[key]);
        }
    }
    if (customerId) {
        where.push('c.customer_id=?');
        params.push(customerId);
    }
    if (query) {
        where.push('(LOWER(c.claim_number) LIKE ? OR LOWER(c.serial_number) LIKE ? OR LOWER(p.name) LIKE ? OR LOWER(u.name) LIKE ? OR u.phone LIKE ?)');
        params.push(...Array(5).fill('%' + text(query, 100).toLowerCase() + '%'));
    }
    return db.all(`SELECT c.id,c.claim_number,c.status,c.eligibility,c.serial_number,c.issue,c.resolution,c.created_at,c.assigned_to,p.name AS product_name,u.name AS customer_name FROM warranty_claims c JOIN product_variants v ON v.id=c.variant_id JOIN products p ON p.id=v.product_id LEFT JOIN customers u ON u.id=c.customer_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY c.id DESC LIMIT 40 OFFSET ?`, [
        ...params,
        (Math.max(1, Math.min(10000, Number(page) || 1)) - 1) * 40
    ]);
}
async function searchWarrantyPurchases(db, { query = '', customerId = null, saleId = null, page = 1 } = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const params = [], where = [
        "s.status='COMPLETED'"
    ];
    if (saleId) {
        where.push('s.id=?');
        params.push(saleId);
    }
    if (customerId) {
        where.push('s.customer_id=?');
        params.push(customerId);
    }
    if (query) {
        const q = '%' + text(query, 100).toLowerCase() + '%';
        where.push(`(LOWER(s.sale_number) LIKE ? OR LOWER(COALESCE(w.serial_number,sid.serial_number)) LIKE ? OR LOWER(c.name) LIKE ? OR c.phone LIKE ? OR LOWER(v.sku) LIKE ? OR LOWER(p.name) LIKE ? OR EXISTS(SELECT 1 FROM product_barcodes b WHERE b.variant_id=v.id AND LOWER(b.barcode) LIKE ?) OR EXISTS(SELECT 1 FROM retail_online_orders o WHERE o.retail_sale_id=s.id AND LOWER(o.order_number) LIKE ?))`);
        params.push(...Array(8).fill(q));
    }
    const rows = await db.all(`SELECT l.id AS sale_line_id,COALESCE(w.quantity,l.quantity) AS quantity,CASE WHEN w.origin_claim_id IS NULL THEN l.product_name_snapshot ELSE p.name END AS product_name,v.sku,s.id AS sale_id,s.sale_number,s.customer_id,s.completed_at,c.name AS customer_name,w.id AS snapshot_id,w.origin_claim_id,COALESCE(w.serial_number,sid.serial_number) AS serial_number,w.expires_at,w.policy_id FROM retail_sale_lines l JOIN retail_sales s ON s.id=l.retail_sale_id LEFT JOIN warranty_snapshots w ON w.sale_line_id=l.id JOIN product_variants v ON v.id=COALESCE(w.variant_id,l.variant_id) JOIN products p ON p.id=v.product_id LEFT JOIN customers c ON c.id=s.customer_id LEFT JOIN inventory_serials sid ON sid.sale_line_id=l.id AND w.id IS NULL WHERE ${where.join(' AND ')} ORDER BY CASE WHEN COALESCE(w.serial_number,sid.serial_number)=? THEN 0 ELSE 1 END,s.id DESC,l.id LIMIT 40 OFFSET ?`, [
        ...params,
        text(query, 120),
        (Math.max(1, Math.min(10000, Number(page) || 1)) - 1) * 40
    ]);
    return Promise.all(rows.map(async (r)=>({
            ...r,
            batches: await purchaseBatches(db, r.sale_line_id, r.origin_claim_id)
        })));
}
async function consumeWarrantyStock(tx, claim, input, kind, actorId) {
    const variantId = Number(input.variant_id), quantity = kind === 'REPLACEMENT' ? Number(claim.quantity) : positive(input.quantity);
    const variant = await tx.get('SELECT tracking_mode FROM product_variants WHERE id=?', [
        variantId
    ]);
    if (!variant) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('SKU not found.', 404);
    const location = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
        variantId
    ], location.id);
    if (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getAvailableToSell"])(tx, variantId, location.id) < quantity) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Insufficient unreserved sellable stock.', 409);
    const serials = Array.isArray(input.serial_numbers) ? input.serial_numbers.map((s)=>text(s, 120)) : [];
    if (variant.tracking_mode === 'serial' && (serials.length !== quantity || new Set(serials).size !== quantity)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Capture one exact available serial per unit.');
    if (kind === 'REPLACEMENT' && claim.serial_number && variant.tracking_mode !== 'serial') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('A serialized purchase requires a serialized replacement.');
    if (kind === 'REPLACEMENT' && variant.tracking_mode === 'serial' && quantity !== 1) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Issue a serialized replacement through a single-unit claim.');
    const day = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
        required: true
    });
    const id = (await tx.run('INSERT INTO warranty_economics(claim_id,kind,variant_id,quantity,serial_numbers,created_by) VALUES (?,?,?,?,?,?)', [
        claim.id,
        kind,
        variantId,
        quantity,
        JSON.stringify(serials),
        actorId
    ])).lastInsertRowid;
    const options = {
        variantId,
        locationId: location.id,
        quantity,
        movementType: 'INTERNAL_USE',
        referenceType: 'warranty_economic',
        referenceId: id,
        createdBy: actorId,
        businessDayId: day,
        reason: `${claim.claim_number} ${kind}`
    };
    let value = 0;
    if (variant.tracking_mode === 'serial') {
        // Availability is verified separately because the low-level identity mover also supports quarantine.
        for (const s of serials){
            const row = await tx.get(`SELECT status FROM inventory_serials WHERE serial_number=?${lock(tx)}`, [
                s
            ]);
            if (row?.status !== 'IN_STOCK') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Replacement/part serial is not sellable.', 409);
        }
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applySerialStockChange"])(tx, {
            ...options,
            serialNumbers: serials,
            direction: 'out',
            endingStatus: kind === 'REPLACEMENT' ? 'SOLD' : 'CONSUMED'
        });
        value = Number(result.movement.total_cost);
        if (kind === 'REPLACEMENT') for (const s of serials)await tx.run('UPDATE inventory_serials SET sale_line_id=?,sold_at=CURRENT_TIMESTAMP WHERE serial_number=?', [
            claim.sale_line_id,
            s
        ]);
    } else for (const result of (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(tx, options)))value += Number(result.movement.total_cost);
    value = Math.round(value * 100) / 100;
    await tx.run('UPDATE warranty_economics SET carrying_value=? WHERE id=?', [
        value,
        id
    ]);
    if (value > 0) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
        source_type: 'warranty_economic',
        source_id: id,
        created_by: actorId,
        business_day_id: day,
        memo: `${claim.claim_number} ${kind}`,
        lines: [
            {
                code: '5043',
                debit: value,
                credit: 0
            },
            {
                code: '1210',
                debit: 0,
                credit: value
            }
        ]
    });
    return {
        id,
        variantId,
        serials,
        quantity
    };
}
async function warrantyAction(db, id, input, actorId) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const requestKey = key(input.idempotency_key), hash = fingerprint(input);
    return db.transaction(async (tx)=>{
        const pointer = await tx.get('SELECT sale_id FROM warranty_claims WHERE id=?', [
            id
        ]);
        if (!pointer) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Claim not found.', 404);
        await tx.get(`SELECT id FROM retail_sales WHERE id=?${lock(tx)}`, [
            pointer.sale_id
        ]);
        const c = await tx.get(`SELECT * FROM warranty_claims WHERE id=?${lock(tx)}`, [
            id
        ]);
        const replay = await tx.get('SELECT request_hash FROM warranty_events WHERE claim_id=? AND request_key=?', [
            id,
            requestKey
        ]);
        if (replay) {
            if (replay.request_hash !== hash) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Retry key conflicts with the original action.', 409);
            return getWarrantyClaim(tx, id);
        }
        const supplierAction = [
            'rma',
            'rma_receive'
        ].includes(input.action) && [
            'RETAILER_QUARANTINE',
            'RETAILER_SUPPLIER'
        ].includes(c.custody);
        if (!supplierAction && ([
            'CLOSED',
            'CANCELLED'
        ].includes(c.status) || c.status === 'RESOLVED' && !(input.action === 'transition' && input.status === 'CLOSED'))) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('This claim no longer accepts actions.', 409);
        const action = input.action, note = text(input.note);
        let next = c.status;
        if (action === 'note') {
            if (!note && !text(input.customer_note)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Enter a note.');
        } else if (action === 'inspect') {
            if (![
                'RECEIVED',
                'INSPECTION'
            ].includes(c.status)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Receive the item before inspection.', 409);
            if (!text(input.observed_fault) || !text(input.test_result) || !text(input.received_condition) || !text(input.recommended_resolution)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Inspection needs condition, observed fault, test result and recommendation.');
            const eligibility = await warrantyEligibility(tx, {
                saleLineId: c.sale_line_id,
                serialNumber: c.serial_number,
                snapshotId: c.snapshot_id,
                customerId: c.customer_id,
                proof: !!input.proof
            });
            await tx.run(`INSERT INTO warranty_inspections(claim_id,received_condition,observed_fault,test_result,customer_damage,eligibility,recommended_resolution,notes,inspector_id) VALUES (?,?,?,?,?,?,?,?,?)`, [
                id,
                text(input.received_condition),
                text(input.observed_fault),
                text(input.test_result),
                input.customer_damage ? 1 : 0,
                eligibility.status,
                text(input.recommended_resolution, 100),
                note,
                actorId
            ]);
            await tx.run('UPDATE warranty_claims SET eligibility=? WHERE id=?', [
                eligibility.status,
                id
            ]);
            next = 'INSPECTION';
        } else if (action === 'approve' || action === 'reject') {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["assertClaimTransition"])(c.status, action === 'approve' ? 'APPROVED' : 'REJECTED');
            const inspection = await tx.get('SELECT * FROM warranty_inspections WHERE claim_id=? ORDER BY id DESC LIMIT 1', [
                id
            ]);
            if (!inspection) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Inspection evidence is required.', 409);
            if (action === 'reject' && !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Rejection requires a reason.');
            if (action === 'approve' && (c.eligibility !== 'COVERED' || inspection.customer_damage) && !text(input.override_reason)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('A coverage override requires an explicit reason.');
            if (input.override_reason) await event(tx, id, 'ELIGIBILITY_OVERRIDE', actorId, {
                note: text(input.override_reason)
            });
            next = action === 'approve' ? 'APPROVED' : 'REJECTED';
        } else if (action === 'repair') {
            if (c.status !== 'APPROVED' || c.resolution) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('An unresolved approved claim is required.', 409);
            if (!text(input.diagnosis)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Enter the diagnosis.');
            await tx.run('INSERT INTO warranty_repairs(claim_id,technician_id,diagnosis) VALUES (?,?,?)', [
                id,
                actorId,
                text(input.diagnosis)
            ]);
            next = 'REPAIR_IN_PROGRESS';
        } else if (action === 'repair_update') {
            if (![
                'REPAIR_IN_PROGRESS',
                'AWAITING_PARTS'
            ].includes(c.status)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('No active repair.', 409);
            if (![
                'IN_PROGRESS',
                'AWAITING_PART',
                'TESTING',
                'COMPLETED',
                'UNREPAIRABLE'
            ].includes(input.repair_status)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Invalid repair status.');
            if (input.repair_status === 'COMPLETED' && !text(input.work_performed)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Record the work performed.');
            await tx.run("UPDATE warranty_repairs SET status=?,work_performed=?,completed_at=CASE WHEN ?='COMPLETED' THEN CURRENT_TIMESTAMP ELSE NULL END WHERE claim_id=?", [
                input.repair_status,
                text(input.work_performed),
                input.repair_status,
                id
            ]);
            next = input.repair_status === 'AWAITING_PART' ? 'AWAITING_PARTS' : 'REPAIR_IN_PROGRESS';
            if (input.repair_status === 'COMPLETED') {
                next = 'READY_FOR_PICKUP';
                await tx.run("UPDATE warranty_claims SET resolution='REPAIRED' WHERE id=?", [
                    id
                ]);
            }
        } else if (action === 'part') {
            if (c.status !== 'REPAIR_IN_PROGRESS' || c.resolution) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Parts require an active unresolved repair.', 409);
            await consumeWarrantyStock(tx, c, input, 'PART', actorId);
        } else if (action === 'replace') {
            if (c.status !== 'APPROVED' || c.resolution || c.custody !== 'STORE') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Replacement requires an approved unresolved claim with the original item received.', 409);
            if (![
                'QUARANTINE',
                'REPAIR',
                'SUPPLIER',
                'SCRAP'
            ].includes(input.disposition)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Choose the defective item disposition.');
            const snapshot = await tx.get('SELECT * FROM warranty_snapshots WHERE id=?', [
                c.snapshot_id
            ]);
            const terms = snapshot ? JSON.parse(snapshot.terms) : {};
            if (!terms.replacement_rule) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Historical replacement coverage is missing; configure and record coverage before issuing.', 409);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
                c.variant_id,
                Number(input.variant_id)
            ], (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx)).id);
            const issued = await consumeWarrantyStock(tx, c, input, 'REPLACEMENT', actorId), now = new Date().toISOString();
            const expiry = terms.replacement_rule === 'ORIGINAL_EXPIRY' ? snapshot.expires_at : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyExpiry"])(now, terms.replacement_rule === 'NEW_FULL' ? terms.duration : terms.replacement_days, terms.replacement_rule === 'NEW_FULL' ? terms.duration_unit : 'DAYS');
            await tx.run(`INSERT INTO warranty_snapshots(sale_id,sale_line_id,variant_id,customer_id,serial_number,quantity,policy_id,terms,starts_at,expires_at,origin_claim_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)`, [
                c.sale_id,
                c.sale_line_id,
                issued.variantId,
                c.customer_id,
                issued.serials[0] || '',
                issued.quantity,
                snapshot.policy_id,
                JSON.stringify(terms),
                now,
                expiry,
                id
            ]);
            await tx.run("UPDATE warranty_claims SET resolution='REPLACED',disposition=?,replacement_variant_id=?,replacement_serial=? WHERE id=?", [
                input.disposition,
                issued.variantId,
                issued.serials[0] || null,
                id
            ]);
            if (input.disposition !== 'SCRAP') {
                const quarantine = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getQuarantineLocation"])(tx);
                // Defective item acquired in exchange has no established recoverable value.
                // Quantity enters non-sellable canonical inventory at explicitly zero value.
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                    variantId: c.variant_id,
                    batchId: c.batch_id,
                    locationId: quarantine.id,
                    quantity: Number(c.quantity),
                    unitCost: 0,
                    totalValue: 0,
                    movementType: 'CUSTOMER_RETURN',
                    referenceType: 'warranty_defective_intake',
                    referenceId: c.id,
                    createdBy: actorId,
                    reason: `${c.claim_number}: defective item, zero recoverable value`
                });
                await tx.run("UPDATE warranty_claims SET custody='RETAILER_QUARANTINE' WHERE id=?", [
                    id
                ]);
                if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='QUARANTINE',location_id=? WHERE serial_number=?", [
                    quarantine.id,
                    c.serial_number
                ]);
            } else {
                await tx.run("UPDATE warranty_claims SET custody='SCRAPPED' WHERE id=?", [
                    id
                ]);
                if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='DAMAGED' WHERE serial_number=?", [
                    c.serial_number
                ]);
            }
            next = 'READY_FOR_PICKUP';
        } else if (action === 'refund') {
            if (c.status !== 'APPROVED' || c.resolution || c.custody !== 'STORE') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Refund requires an approved received claim.', 409);
            const coverage = await tx.get('SELECT origin_claim_id FROM warranty_snapshots WHERE id=?', [
                c.snapshot_id
            ]);
            if (coverage?.origin_claim_id) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('A replacement has no new paid sale to refund. Review the original economic resolution.', 409);
            if (![
                'cash',
                'bank',
                'store_credit'
            ].includes(input.refund_method)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Select cash, bank or store credit.');
            if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='SOLD' WHERE serial_number=? AND status='WARRANTY_SERVICE'", [
                c.serial_number
            ]);
            const draft = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createReturn"])(nested(tx), {
                originalSaleId: c.sale_id,
                cashierId: actorId,
                reason: `Warranty ${c.claim_number}`,
                lines: [
                    {
                        originalSaleLineId: c.sale_line_id,
                        quantity: Number(c.quantity),
                        condition: 'DEFECTIVE',
                        disposition: 'QUARANTINE',
                        batch_id: c.batch_id || null
                    }
                ]
            });
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["postReturn"])(nested(tx), draft.id, {
                postedBy: actorId,
                refundMethod: input.refund_method,
                idempotencyKey: `warranty-refund-${id}`,
                warrantyClaimId: Number(id),
                warrantySerial: c.serial_number,
                allowNonResellable: true
            });
            await tx.run('UPDATE warranty_claims SET resolution=?,return_id=?,custody=? WHERE id=?', [
                input.refund_method === 'store_credit' ? 'STORE_CREDIT' : 'REFUNDED',
                draft.id,
                'RETAILER_QUARANTINE',
                id
            ]);
            next = 'READY_FOR_PICKUP';
        } else if (action === 'rma') {
            const owned = c.custody === 'RETAILER_QUARANTINE';
            if (!owned && (![
                'APPROVED',
                'REPAIR_IN_PROGRESS'
            ].includes(c.status) || c.custody !== 'STORE' || c.resolution)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier service requires an approved received item or retailer-owned quarantine item.', 409);
            if (!input.supplier_id || !text(input.supplier_reference)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier and dispatch reference are required.');
            if (input.grn_id && !await tx.get("SELECT id FROM goods_receipts WHERE id=? AND supplier_id=? AND status='POSTED'", [
                input.grn_id,
                input.supplier_id
            ])) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Source GRN does not belong to this supplier.');
            const number = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
                type: 'warranty_rma',
                prefix: 'RMA'
            });
            const rmaId = (await tx.run('INSERT INTO warranty_rmas(rma_number,claim_id,supplier_id,grn_id,supplier_reference,expected_date,notes) VALUES (?,?,?,?,?,?,?)', [
                number,
                id,
                input.supplier_id,
                input.grn_id || null,
                text(input.supplier_reference),
                input.expected_date || null,
                note
            ])).lastInsertRowid;
            if (owned) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rma$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["dispatchOwnedRma"])(tx, c, rmaId, actorId);
            else {
                await tx.run("UPDATE warranty_claims SET custody='SUPPLIER' WHERE id=?", [
                    id
                ]);
                if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='WARRANTY_SUPPLIER' WHERE serial_number=?", [
                    c.serial_number
                ]);
                next = 'SENT_TO_SUPPLIER';
            }
        } else if (action === 'rma_receive') {
            const rma = await tx.get(`SELECT * FROM warranty_rmas WHERE claim_id=?${lock(tx)}`, [
                id
            ]);
            if (!rma || rma.status !== 'SENT' || !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Record an outstanding supplier outcome and evidence.', 409);
            if (rma.ownership === 'RETAILER') await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rma$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveOwnedRma"])(tx, c, rma, input, actorId);
            else {
                if (c.status !== 'SENT_TO_SUPPLIER' || ![
                    'REPAIRED',
                    'REJECTED',
                    'NO_FAULT_FOUND',
                    'REPLACED'
                ].includes(input.outcome)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Record a supported customer-owned supplier service outcome.', 409);
                if (input.outcome === 'REPLACED') {
                    if (!c.serial_number) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Direct customer-owned supplier replacement requires exact serial identity.', 409);
                    const snapshot = await tx.get('SELECT * FROM warranty_snapshots WHERE id=?', [
                        c.snapshot_id
                    ]);
                    const terms = snapshot ? JSON.parse(snapshot.terms) : {};
                    if (!terms.replacement_rule) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Explicit historical replacement coverage is required.', 409);
                    const serial = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["replaceCustomerServiceSerial"])(tx, {
                        oldSerial: c.serial_number,
                        newSerial: input.replacement_serial,
                        claimId: c.id,
                        supplierId: rma.supplier_id
                    });
                    const now = new Date().toISOString(), expiry = terms.replacement_rule === 'ORIGINAL_EXPIRY' ? snapshot.expires_at : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyExpiry"])(now, terms.replacement_rule === 'NEW_FULL' ? terms.duration : terms.replacement_days, terms.replacement_rule === 'NEW_FULL' ? terms.duration_unit : 'DAYS');
                    await tx.run(`INSERT INTO warranty_snapshots(sale_id,sale_line_id,variant_id,customer_id,serial_number,quantity,policy_id,terms,starts_at,expires_at,origin_claim_id) VALUES (?,?,?,?,?,1,?,?,?,?,?)`, [
                        c.sale_id,
                        c.sale_line_id,
                        c.variant_id,
                        c.customer_id,
                        serial,
                        snapshot.policy_id,
                        JSON.stringify(terms),
                        now,
                        expiry,
                        c.id
                    ]);
                    await tx.run("UPDATE warranty_claims SET replacement_serial=?,replacement_variant_id=?,resolution='SUPPLIER_REPLACED',custody='STORE' WHERE id=?", [
                        serial,
                        c.variant_id,
                        id
                    ]);
                    await tx.run('UPDATE warranty_rmas SET replacement_serial=? WHERE id=?', [
                        serial,
                        rma.id
                    ]);
                } else {
                    await tx.run("UPDATE warranty_claims SET custody='STORE',resolution=? WHERE id=?", [
                        input.outcome === 'REJECTED' ? 'NOT_COVERED' : input.outcome,
                        id
                    ]);
                    if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='WARRANTY_SERVICE' WHERE serial_number=?", [
                        c.serial_number
                    ]);
                }
                next = 'READY_FOR_PICKUP';
            }
            await tx.run("UPDATE warranty_rmas SET status='COMPLETED',outcome=?,notes=?,completed_at=CURRENT_TIMESTAMP WHERE claim_id=?", [
                input.outcome,
                note,
                id
            ]);
        } else if (action === 'transition') {
            next = input.status;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["assertClaimTransition"])(c.status, next);
            if (next === 'CANCELLED' && !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Cancellation requires a reason.');
            if (![
                'AWAITING_ITEM',
                'RECEIVED',
                'CANCELLED',
                'READY_FOR_PICKUP',
                'RESOLVED',
                'CLOSED'
            ].includes(next)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Use the evidence action for this transition.');
            if (next === 'RECEIVED') {
                if (!text(input.condition)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Record the received physical condition.');
                await tx.run("UPDATE warranty_claims SET custody='STORE',condition=?,accessories=? WHERE id=?", [
                    text(input.condition),
                    text(input.accessories),
                    id
                ]);
                if (c.serial_number) {
                    const serial = await tx.get(`SELECT status,sale_line_id FROM inventory_serials WHERE serial_number=?${lock(tx)}`, [
                        c.serial_number
                    ]);
                    if (serial?.status !== 'SOLD' || Number(serial.sale_line_id) !== Number(c.sale_line_id)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Serial is no longer customer-owned.', 409);
                    await tx.run("UPDATE inventory_serials SET status='WARRANTY_SERVICE' WHERE serial_number=?", [
                        c.serial_number
                    ]);
                }
            }
            if (next === 'READY_FOR_PICKUP' && !c.resolution) {
                if (![
                    'NO_FAULT_FOUND',
                    'NOT_COVERED',
                    'PAID_REPAIR_OFFERED',
                    'MANUFACTURER_SUPPORT'
                ].includes(input.resolution) || !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Record an operational outcome and reason.');
                await tx.run('UPDATE warranty_claims SET resolution=? WHERE id=?', [
                    input.resolution,
                    id
                ]);
            }
            if (next === 'RESOLVED') {
                if (!c.resolution || !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Resolution and collection evidence are required.');
                await tx.run('UPDATE warranty_claims SET custody=?,resolved_at=CURRENT_TIMESTAMP WHERE id=?', [
                    [
                        'REPLACED',
                        'REFUNDED',
                        'STORE_CREDIT'
                    ].includes(c.resolution) ? c.custody : 'CUSTOMER',
                    id
                ]);
                if (c.resolution === 'SUPPLIER_REPLACED') await tx.run("UPDATE inventory_serials SET status='SOLD' WHERE serial_number=?", [
                    c.replacement_serial
                ]);
                else if (c.serial_number && ![
                    'REPLACED',
                    'REFUNDED',
                    'STORE_CREDIT'
                ].includes(c.resolution)) await tx.run("UPDATE inventory_serials SET status='SOLD' WHERE serial_number=?", [
                    c.serial_number
                ]);
            }
        } else throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["warrantyError"])('Unknown claim action.');
        await tx.run("UPDATE warranty_claims SET status=?,updated_at=CURRENT_TIMESTAMP,closed_at=CASE WHEN ?='CLOSED' THEN COALESCE(closed_at,CURRENT_TIMESTAMP) ELSE closed_at END WHERE id=?", [
            next,
            next,
            id
        ]);
        await event(tx, id, action.toUpperCase(), actorId, {
            note,
            customer_note: input.customer_note,
            evidence: {
                from: c.status,
                to: next
            },
            key: requestKey,
            hash
        });
        return getWarrantyClaim(tx, id);
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/billing-totals.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Sale totals from the shop's VAT setting: discount, exclusive VAT and an
 * optional (untaxed) delivery fee for online orders.
 */ __turbopack_context__.s([
    "calculateBillTotals",
    ()=>calculateBillTotals,
    "parseSettingsRates",
    ()=>parseSettingsRates,
    "toPercent",
    ()=>toPercent
]);
function toPercent(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}
function calculateBillTotals(subtotal, opts = {}) {
    const sub = Math.max(0, Number(subtotal) || 0);
    const discountPercent = toPercent(opts.discountPercent, 0);
    const requestedDiscount = opts.discountAmount != null ? Math.max(0, Number(opts.discountAmount) || 0) : sub * discountPercent / 100;
    const discountAmount = Math.min(sub, requestedDiscount);
    const afterDiscount = Math.max(0, sub - discountAmount);
    const vatPercent = toPercent(opts.vatPercent, 0);
    const deliveryFee = Math.max(0, Number(opts.deliveryFee) || 0);
    const tax = afterDiscount * vatPercent / 100;
    // Delivery is a separate, untaxed charge, so the discount and VAT rules
    // cannot change it.
    const total = afterDiscount + tax + deliveryFee;
    return {
        subtotal: sub,
        discount: discountAmount,
        afterDiscount,
        tax,
        taxPercent: vatPercent,
        deliveryFee,
        total
    };
}
function parseSettingsRates(settings = {}) {
    return {
        vatPercent: toPercent(settings.vat_percentage ?? settings.vatPercent ?? settings.vat, 0)
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/payment-allocations.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fromCents",
    ()=>fromCents,
    "normalizePaymentMethod",
    ()=>normalizePaymentMethod,
    "toCents",
    ()=>toCents,
    "validateAllocations",
    ()=>validateAllocations
]);
const toCents = (value)=>{
    if (value === '' || value == null || typeof value === 'boolean') return 0;
    const number = Number(value);
    if (!Number.isFinite(number)) {
        throw Object.assign(new Error('Payment amounts must be valid numbers.'), {
            status: 400
        });
    }
    return Math.round(number * 100);
};
const fromCents = (value)=>Math.round(Number(value || 0)) / 100;
const fail = (message, status = 400)=>{
    throw Object.assign(new Error(message), {
        status
    });
};
const ONLINE_ALIASES = new Set([
    'online',
    'bank',
    'bank_transfer',
    'cheque',
    'card',
    'qr',
    'fonepay',
    'esewa',
    'khalti'
]);
function normalizePaymentMethod(value) {
    const method = String(value || '').trim().toLowerCase();
    return ONLINE_ALIASES.has(method) ? 'online' : method;
}
function validateAllocations(rawAllocations, expectedAmount, { customer = null, allowCredit = true, actorRole = 'admin' } = {}) {
    const expected = toCents(expectedAmount);
    if (expected <= 0) fail('The invoice amount must be greater than zero.');
    const rows = Array.isArray(rawAllocations) ? rawAllocations : [];
    const allocations = rows.map((raw)=>{
        const method = normalizePaymentMethod(raw?.method);
        if (![
            'cash',
            'online',
            'credit'
        ].includes(method)) fail('Use Cash, Online or Credit for each allocation.');
        const cents = toCents(raw.amount);
        if (cents < 0) fail('Payment allocations cannot be negative.');
        return {
            method,
            cents,
            amount: fromCents(cents),
            cashTenderedCents: toCents(raw.cash_tendered),
            provider: String(raw.provider || '').trim().slice(0, 80) || null,
            reference: String(raw.reference || raw.reference_number || '').trim().slice(0, 120) || null,
            verified: raw.verified === true,
            dueDate: raw.due_date || null,
            notes: String(raw.notes || '').trim().slice(0, 500) || null
        };
    }).filter((row)=>row.cents > 0);
    if (!allocations.length) fail('Allocate at least one payment amount.');
    const allocated = allocations.reduce((sum, row)=>sum + row.cents, 0);
    if (allocated !== expected) {
        const direction = allocated < expected ? 'under' : 'over';
        fail(`Payment allocation is ${direction} by Rs. ${fromCents(Math.abs(expected - allocated)).toFixed(2)}.`);
    }
    for (const row of allocations){
        if (row.cents > expected) fail('An allocation cannot exceed the remaining invoice amount.');
        if (row.method === 'cash') {
            if (row.cashTenderedCents < row.cents) fail('Cash tendered must cover the cash allocation.');
            row.changeCents = row.cashTenderedCents - row.cents;
            row.cashTendered = fromCents(row.cashTenderedCents);
            row.change = fromCents(row.changeCents);
        }
        if (row.method === 'online') {
            row.provider = null;
            row.verified = true;
        }
        if (row.method === 'credit') {
            if (!allowCredit) fail('Credit cannot be added while collecting an existing balance.');
            if (![
                'admin',
                'cashier'
            ].includes(String(actorRole || '').toLowerCase())) {
                fail('Administrator or cashier permission is required for credit.', 403);
            }
            if (!customer?.id) fail('Credit requires an identified customer.');
            if (customer.is_blacklisted) fail('Credit is disabled for this customer.', 403);
        // Legacy bill callers own their credit policy. Retail checkout applies
        // its limit and audited Manager/Owner override after allocation validation.
        }
    }
    return allocations;
}
}),
"[project]/Desktop/99shop-system-main/lib/promotions.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "allocatePromotionLines",
    ()=>allocatePromotionLines,
    "ensurePromotionSchema",
    ()=>ensurePromotionSchema,
    "lineMatchesPromotion",
    ()=>lineMatchesPromotion,
    "normalizePromotion",
    ()=>normalizePromotion
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
;
;
const round2 = (value)=>Math.round((Number(value) + Number.EPSILON) * 100) / 100;
// 'retail_pos' is the till; 'website' is the online store.
const validChannels = new Set([
    'retail_pos',
    'website'
]);
function jsonArray(value, fallback = []) {
    if (Array.isArray(value)) return value;
    try {
        const parsed = JSON.parse(value || '[]');
        return Array.isArray(parsed) ? parsed : fallback;
    } catch  {
        return fallback;
    }
}
function normalizePromotion(row, targets = []) {
    const scope = [
        'order',
        'category',
        'item',
        'brand',
        'variant'
    ].includes(String(row.scope || '')) ? String(row.scope) : 'order';
    const targetIds = targets.filter((target)=>Number(target.promotion_id) === Number(row.id)).filter((target)=>!target.target_type || target.target_type === scope || scope === 'order').map((target)=>Number(target.target_id)).filter((id)=>Number.isInteger(id) && id > 0);
    const targetValues = targets.filter((target)=>Number(target.promotion_id) === Number(row.id)).filter((target)=>target.target_type === scope).map((target)=>target.target_value).filter(Boolean);
    const bundleComponentIds = targets.filter((target)=>Number(target.promotion_id) === Number(row.id) && target.target_type === 'bundle_component').map((target)=>Number(target.target_id)).filter((id)=>Number.isInteger(id) && id > 0);
    return {
        ...row,
        id: Number(row.id),
        scope,
        discount_value: Number(row.discount_value || 0),
        offer_type: row.offer_type || 'discount',
        buy_quantity: Math.max(1, Number(row.buy_quantity || 1)),
        reward_quantity: Math.max(1, Number(row.reward_quantity || 1)),
        reward_discount_percent: Math.max(0, Math.min(100, Number(row.reward_discount_percent ?? 100))),
        minimum_order_amount: Number(row.minimum_order_amount || 0),
        maximum_discount_amount: row.maximum_discount_amount == null || row.maximum_discount_amount === '' ? null : Number(row.maximum_discount_amount),
        auto_apply: Boolean(Number(row.auto_apply)),
        is_active: Boolean(Number(row.is_active)),
        daily_start_time: row.daily_start_time || null,
        daily_end_time: row.daily_end_time || null,
        usage_limit: row.usage_limit == null ? null : Number(row.usage_limit),
        per_customer_limit: row.per_customer_limit == null ? null : Number(row.per_customer_limit),
        stackable: Boolean(Number(row.stackable)),
        priority: Number(row.priority || 0),
        quantity_price_amount: row.quantity_price_amount == null || row.quantity_price_amount === '' ? null : Number(row.quantity_price_amount),
        image_url: row.image_url || null,
        website_featured: Boolean(Number(row.website_featured)),
        days_of_week: jsonArray(row.days_of_week),
        channels: jsonArray(row.channels, [
            'retail_pos',
            'website'
        ]).filter((channel)=>validChannels.has(channel)),
        target_ids: targetIds,
        target_values: targetValues,
        bundle_component_ids: bundleComponentIds
    };
}
async function ensurePromotionSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `
    CREATE TABLE IF NOT EXISTS promotions (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, code TEXT, description TEXT,
      discount_type TEXT NOT NULL, discount_value REAL NOT NULL, scope TEXT NOT NULL,
      minimum_order_amount REAL DEFAULT 0, maximum_discount_amount REAL,
      starts_at DATETIME, ends_at DATETIME, days_of_week TEXT DEFAULT '[]',
      channels TEXT DEFAULT '["pos","website","qr"]', auto_apply INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1, created_by INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_promotions_code_unique ON promotions(UPPER(code)) WHERE code IS NOT NULL AND code <> ''`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `
    CREATE TABLE IF NOT EXISTS promotion_targets (
      id INTEGER PRIMARY KEY AUTOINCREMENT, promotion_id INTEGER NOT NULL, target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL, UNIQUE(promotion_id, target_type, target_id),
      FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE CASCADE
    )
  `);
    // target_id stays NOT NULL/integer (UNIQUE(promotion_id, target_type,
    // target_id)) — brand targets (products.brand is free-text, no id) don't have a real
    // id to put there, so the caller assigns a synthetic per-promotion
    // sequence number (1, 2, 3…) just to keep rows distinct, and the actual
    // brand string lives in target_value, which is what matching reads.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotion_targets', 'target_value', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `
    CREATE TABLE IF NOT EXISTS promotion_redemptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT, promotion_id INTEGER NOT NULL,
      promotion_name TEXT NOT NULL, promotion_code TEXT, channel TEXT NOT NULL,
      discount_amount REAL NOT NULL, customer_phone TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'offer_type', "TEXT DEFAULT 'discount'");
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'buy_quantity', 'INTEGER DEFAULT 1');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'reward_quantity', 'INTEGER DEFAULT 1');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'reward_discount_percent', 'REAL DEFAULT 100');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'daily_start_time', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'daily_end_time', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'usage_limit', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'per_customer_limit', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'stackable', 'INTEGER DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'image_url', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'website_featured', 'INTEGER DEFAULT 0');
    // See lib/retail-promotions.js for the stacking policy that reads
    // `priority`, and QUANTITY_PRICE/BUNDLE's use of `quantity_price_amount`
    // as the fixed group/bundle price.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'priority', 'INTEGER DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'quantity_price_amount', 'REAL');
}
function lineMatchesPromotion(promotion, item) {
    const scope = promotion?.scope || 'order';
    if (scope === 'order') return true;
    if (scope === 'brand') {
        const values = new Set((promotion?.target_values || []).map((v)=>String(v).toLowerCase()));
        if (!values.size) return false;
        const brand = String(item?.brand || '').toLowerCase();
        return brand.length > 0 && values.has(brand);
    }
    if (scope === 'variant') {
        const targets = new Set((promotion?.target_ids || []).map(Number).filter((id)=>id > 0));
        if (!targets.size) return false;
        const variantId = Number(item?.variant_id ?? 0);
        return variantId > 0 && targets.has(variantId);
    }
    const targets = new Set((promotion?.target_ids || []).map(Number).filter((id)=>id > 0));
    if (!targets.size) return false;
    const productId = Number(item?.product_id ?? item?.item_id ?? 0);
    const categoryId = Number(item?.category_id ?? 0);
    if (scope === 'item') return productId > 0 && targets.has(productId);
    if (scope === 'category') return categoryId > 0 && targets.has(categoryId);
    return false;
}
/**
 * Spread an offer across only the lines it targets.
 * Item/category offers with no targets (misconfigured) give Rs 0 — never the whole bill.
 */ /**
 * BUNDLE doesn't fit the single-scope/target-list model above — it needs
 * every listed component present together. One "complete set" = one unit of
 * each bundle_component_ids entry; discount = (sum of one-unit-each prices -
 * quantity_price_amount) per complete set, capped at how many complete sets
 * the cart actually contains (min across components of floor(qty present)).
 */ function allocateBundlePromotion(promotion, items = []) {
    const componentIds = new Set((promotion?.bundle_component_ids || []).map(Number).filter((id)=>id > 0));
    const lines = (items || []).map((item, index)=>({
            index,
            product_id: Number(item.product_id ?? item.item_id ?? 0) || null,
            variant_id: Number(item.variant_id ?? 0) || null,
            category_id: Number(item.category_id ?? 0) || null,
            quantity: Number(item.quantity || 0),
            price: Number(item.price || 0),
            subtotal: round2(Number(item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0))),
            eligible: false,
            line_discount: 0
        }));
    if (!componentIds.size) return {
        discount: 0,
        eligibleSubtotal: 0,
        lines
    };
    // The cheapest line matching each required component id (bundle targets a
    // product/variant once each — the caller is expected to list each
    // component exactly once in bundle_component_ids).
    const perComponentLine = new Map();
    for (const id of componentIds){
        const candidates = lines.filter((l)=>(l.product_id === id || l.variant_id === id) && l.quantity > 0);
        if (!candidates.length) {
            perComponentLine.set(id, null);
            continue;
        }
        perComponentLine.set(id, candidates.reduce((a, b)=>a.price <= b.price ? a : b));
    }
    if ([
        ...perComponentLine.values()
    ].some((l)=>!l)) return {
        discount: 0,
        eligibleSubtotal: 0,
        lines
    } // missing a required component
    ;
    const completeSets = Math.min(...[
        ...perComponentLine.values()
    ].map((l)=>Math.floor(l.quantity)));
    if (completeSets <= 0) return {
        discount: 0,
        eligibleSubtotal: 0,
        lines
    };
    const bundlePrice = Number(promotion.quantity_price_amount || 0);
    let eligibleSubtotal = 0;
    for (const line of perComponentLine.values()){
        line.eligible = true;
        eligibleSubtotal = round2(eligibleSubtotal + line.price * completeSets);
    }
    const discount = round2(Math.max(0, Math.min(eligibleSubtotal, eligibleSubtotal - bundlePrice * completeSets)));
    let remaining = discount;
    const eligibleLines = [
        ...perComponentLine.values()
    ];
    eligibleLines.forEach((line, idx)=>{
        const setValue = round2(line.price * completeSets);
        const share = idx === eligibleLines.length - 1 ? remaining : round2(discount * (setValue / eligibleSubtotal));
        line.line_discount = Math.min(setValue, Math.max(0, share));
        remaining = round2(remaining - line.line_discount);
    });
    return {
        discount,
        eligibleSubtotal,
        lines
    };
}
function allocatePromotionLines(promotion, items = []) {
    if (promotion?.offer_type === 'bundle') return allocateBundlePromotion(promotion, items);
    const scope = promotion?.scope || 'order';
    const targets = new Set((promotion?.target_ids || []).map(Number).filter((id)=>id > 0));
    const hasTargets = scope === 'brand' ? (promotion?.target_values || []).length > 0 : targets.size > 0;
    if (scope !== 'order' && !hasTargets) {
        return {
            discount: 0,
            eligibleSubtotal: 0,
            lines: (items || []).map((item, index)=>({
                    index,
                    product_id: Number(item.product_id ?? item.item_id ?? 0) || null,
                    category_id: Number(item.category_id ?? 0) || null,
                    quantity: Number(item.quantity || 0),
                    subtotal: round2(Number(item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0))),
                    eligible: false,
                    line_discount: 0
                }))
        };
    }
    const lines = (items || []).map((item, index)=>{
        const subtotal = round2(Number(item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0)));
        const eligible = lineMatchesPromotion(promotion, item);
        return {
            index,
            product_id: Number(item.product_id ?? item.item_id ?? 0) || null,
            category_id: Number(item.category_id ?? 0) || null,
            order_item_id: item.order_item_id != null ? Number(item.order_item_id) : null,
            quantity: Number(item.quantity || 0),
            price: Number(item.price || 0),
            subtotal,
            eligible,
            line_discount: 0
        };
    });
    const eligibleSubtotal = round2(lines.filter((line)=>line.eligible).reduce((sum, line)=>sum + line.subtotal, 0));
    if (eligibleSubtotal <= 0) return {
        discount: 0,
        eligibleSubtotal: 0,
        lines
    };
    let discount = 0;
    if (promotion.offer_type === 'buy_x_get_y') {
        const eligible = lines.filter((line)=>line.eligible).map((line)=>({
                quantity: Math.max(0, line.quantity),
                price: Math.max(0, line.price),
                index: line.index
            })).filter((line)=>line.quantity > 0);
        const totalQuantity = eligible.reduce((sum, line)=>sum + line.quantity, 0);
        const buy = Math.max(1, Number(promotion.buy_quantity || 1));
        const reward = Math.max(1, Number(promotion.reward_quantity || 1));
        let rewardUnits = Math.floor(totalQuantity / (buy + reward)) * reward;
        let rewardValue = 0;
        const unitDiscount = new Map();
        for (const line of eligible.sort((a, b)=>a.price - b.price)){
            if (rewardUnits <= 0) break;
            const used = Math.min(rewardUnits, line.quantity);
            const value = used * line.price * Number(promotion.reward_discount_percent ?? 100) / 100;
            rewardValue += value;
            unitDiscount.set(line.index, (unitDiscount.get(line.index) || 0) + value);
            rewardUnits -= used;
        }
        discount = round2(Math.min(eligibleSubtotal, rewardValue));
        for (const line of lines){
            if (unitDiscount.has(line.index)) line.line_discount = round2(unitDiscount.get(line.index));
        }
    } else if (promotion.offer_type === 'quantity_price') {
        // "3 for Rs 999" — every complete group of `buy_quantity` eligible units
        // (cheapest units first) is repriced to quantity_price_amount total.
        const eligible = lines.filter((line)=>line.eligible).flatMap((line)=>Array.from({
                length: Math.floor(line.quantity)
            }, ()=>({
                    price: line.price,
                    index: line.index
                }))).sort((a, b)=>a.price - b.price);
        const groupSize = Math.max(1, Number(promotion.buy_quantity || 1));
        const groups = Math.floor(eligible.length / groupSize);
        const groupPrice = Number(promotion.quantity_price_amount || 0);
        const unitDiscount = new Map();
        let rewardValue = 0;
        for(let g = 0; g < groups; g++){
            const units = eligible.slice(g * groupSize, (g + 1) * groupSize);
            const groupSubtotal = units.reduce((s, u)=>s + u.price, 0);
            const groupDiscount = Math.max(0, groupSubtotal - groupPrice);
            rewardValue += groupDiscount;
            for (const u of units)unitDiscount.set(u.index, (unitDiscount.get(u.index) || 0) + (groupSubtotal > 0 ? groupDiscount * (u.price / groupSubtotal) : 0));
        }
        discount = round2(Math.min(eligibleSubtotal, rewardValue));
        for (const line of lines){
            if (unitDiscount.has(line.index)) line.line_discount = round2(unitDiscount.get(line.index));
        }
    } else if (promotion.offer_type === 'quantity_discount') {
        // "Buy 5+, get 15% off" — a percent discount that only activates once
        // total eligible quantity reaches buy_quantity; below that, Rs 0.
        const eligible = lines.filter((line)=>line.eligible);
        const totalQuantity = eligible.reduce((sum, line)=>sum + line.quantity, 0);
        const threshold = Math.max(1, Number(promotion.buy_quantity || 1));
        if (totalQuantity >= threshold) {
            discount = round2(Math.min(eligibleSubtotal, eligibleSubtotal * Number(promotion.discount_value || 0) / 100));
            let remaining = discount;
            eligible.forEach((line, idx)=>{
                const share = idx === eligible.length - 1 ? remaining : round2(discount * (line.subtotal / eligibleSubtotal));
                line.line_discount = Math.min(line.subtotal, Math.max(0, share));
                remaining = round2(remaining - line.line_discount);
            });
        }
    } else {
        discount = promotion.discount_type === 'percent' ? eligibleSubtotal * Number(promotion.discount_value || 0) / 100 : Number(promotion.discount_value || 0);
        if (promotion.maximum_discount_amount != null) discount = Math.min(discount, Number(promotion.maximum_discount_amount));
        discount = round2(Math.min(eligibleSubtotal, Math.max(0, discount)));
        // Spread proportionally across eligible lines so POS can show per-item savings.
        let remaining = discount;
        const eligible = lines.filter((line)=>line.eligible && line.subtotal > 0);
        eligible.forEach((line, idx)=>{
            const share = idx === eligible.length - 1 ? remaining : round2(discount * (line.subtotal / eligibleSubtotal));
            line.line_discount = Math.min(line.subtotal, Math.max(0, share));
            remaining = round2(remaining - line.line_discount);
        });
    }
    return {
        discount,
        eligibleSubtotal,
        lines
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/promotion-display.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Shared offer badge helpers for the till and website product grids.
 * Schedule checks are safe for client + server (Nepal time).
 */ __turbopack_context__.s([
    "findPromotionForProduct",
    ()=>findPromotionForProduct,
    "isPromotionScheduledNow",
    ()=>isPromotionScheduledNow,
    "nepalClockNow",
    ()=>nepalClockNow,
    "normalizeClockTime",
    ()=>normalizeClockTime,
    "promotionBadgeLabel",
    ()=>promotionBadgeLabel
]);
function promotionBadgeLabel(promo) {
    if (!promo) return null;
    if (promo.offer_type === 'buy_x_get_y') {
        return `Buy ${promo.buy_quantity} get ${promo.reward_quantity}`;
    }
    if (promo.discount_type === 'percent') return `${promo.discount_value}% off`;
    return `Rs ${promo.discount_value} off`;
}
function findPromotionForProduct(promotions, product) {
    const productId = Number(product?.id || product?.product_id || product?.item_id || 0);
    const categoryId = Number(product?.category_id || 0);
    for (const promo of promotions || []){
        const scope = promo.scope || 'order';
        const targets = (promo.target_ids || []).map(Number);
        if (scope === 'order') return promo;
        if (scope === 'item' && targets.includes(productId)) return promo;
        if (scope === 'category' && targets.includes(categoryId)) return promo;
    }
    return null;
}
function normalizeClockTime(value) {
    if (value == null || value === '') return null;
    const raw = String(value).trim();
    const ampm = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?$/i);
    if (!ampm) return null;
    let hour = Number(ampm[1]);
    const minute = ampm[2];
    const meridiem = (ampm[3] || '').toLowerCase();
    if (meridiem === 'pm' && hour < 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
    if (!Number.isFinite(hour) || hour < 0 || hour > 23) return null;
    return `${String(hour).padStart(2, '0')}:${minute}`;
}
function nepalClockNow(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).formatToParts(now);
    let hour = parts.find((part)=>part.type === 'hour')?.value || '00';
    const minute = parts.find((part)=>part.type === 'minute')?.value || '00';
    if (hour === '24') hour = '00';
    return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;
}
function isPromotionScheduledNow(promotion, now = new Date()) {
    if (!promotion) return false;
    if (promotion.starts_at && now < new Date(promotion.starts_at)) return false;
    if (promotion.ends_at && now > new Date(promotion.ends_at)) return false;
    const days = promotion.days_of_week || [];
    if (days.length) {
        const weekday = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Kathmandu',
            weekday: 'short'
        }).format(now).toLowerCase();
        if (!days.includes(weekday)) return false;
    }
    if (promotion.daily_start_time || promotion.daily_end_time) {
        const current = nepalClockNow(now);
        const start = normalizeClockTime(promotion.daily_start_time) || '00:00';
        const end = normalizeClockTime(promotion.daily_end_time) || '23:59';
        // Exclusive end so "ends 12:00" is off at noon, not for the whole 12:00 minute.
        const inWindow = start <= end ? current >= start && current < end : current >= start || current < end;
        if (!inWindow) return false;
    }
    return true;
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-promotions.js [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

/**
 * Retail promotions. lib/promotions.js owns the schema, normalization and
 * per-line allocation (brand/variant scope, quantity_price/quantity_discount/
 * bundle offer types, priority); this file adapts the cart shape into the
 * engine's generic `items` shape and adds the stacking policy.
 *
 * ── STACKING POLICY (deterministic, not implementation-order-dependent) ───
 * Every eligible promotion is evaluated independently against the ORIGINAL
 * cart (never against another promotion's already-discounted price — that
 * would make the result depend on which order they happen to be evaluated
 * in). Then:
 *   - A matched coupon that is NOT `stackable` wins alone — every other
 *     promotion is dropped, coupon or not (spec: "coupon cannot accidentally
 *     stack ... unless explicitly allowed").
 *   - Otherwise, all `stackable=true` eligible promotions combine (each
 *     line's combined discount capped at that line's own subtotal, so
 *     stacking can never take a line negative).
 *   - All `stackable=false` (exclusive) eligible promotions compete for a
 *     single winner: highest `priority`, ties broken by highest discount,
 *     ties broken by lowest id.
 *   - Whichever total is larger — the stacked-combo or the best exclusive
 *     single — is what applies. A tie prefers the single exclusive offer
 *     (one named line on the receipt beats an unreadable pile of small ones).
 *
 * ── MARGIN PROTECTION ──────────────────────────────────────────────────────
 * A promotion may not discount a line below the variant's current moving-
 * average cost unless the caller passes allowBelowCost (gated behind the
 * existing 'retail_sale.price_override' permission at the route layer — no
 * new permission invented for this).
 */ __turbopack_context__.s([
    "buildPromotionItems",
    ()=>buildPromotionItems,
    "ensureRetailPromotionSchema",
    ()=>ensureRetailPromotionSchema,
    "evaluateRetailPromotions",
    ()=>evaluateRetailPromotions,
    "recordRetailPromotionRedemptions",
    ()=>recordRetailPromotionRedemptions
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/promotions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotion$2d$display$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/promotion-display.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/product-catalog.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
async function ensureRetailPromotionSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensurePromotionSchema"])(db);
    // buildPromotionItems() reads products.brand unconditionally on every
    // checkout (even when no promotion exists) — never assume some other code
    // path already ensured it.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureProductCatalogSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotion_redemptions', 'retail_sale_id', 'INTEGER');
}
async function buildPromotionItems(db, lines = []) {
    const items = [];
    const ids = [
        ...new Set(lines.map((l)=>Number(l.variantId ?? l.variant_id)).filter(Boolean))
    ];
    const rows = ids.length ? await db.all(`SELECT v.id AS variant_id,v.product_id,v.price,mi.category_id,mi.brand FROM product_variants v JOIN products mi ON mi.id=v.product_id WHERE v.id IN (${ids.map(()=>'?').join(',')})`, ids) : [];
    const byId = new Map(rows.map((row)=>[
            Number(row.variant_id),
            row
        ]));
    for (const l of lines){
        const variantId = Number(l.variantId ?? l.variant_id);
        const quantity = Number(l.quantity) || 0;
        if (!variantId || quantity <= 0) continue;
        const row = byId.get(variantId);
        if (!row) continue;
        // Promotions always price against the catalog price, never a cashier's
        // price-override — a promo on an overridden line would otherwise reward
        // (or double-punish) whatever the override happened to be.
        const unitPrice = Number(l.unitPrice ?? l.unit_price ?? row.price ?? 0);
        items.push({
            product_id: row.product_id,
            category_id: row.category_id,
            brand: row.brand,
            variant_id: variantId,
            price: unitPrice,
            quantity,
            subtotal: round2(unitPrice * quantity)
        });
    }
    return items;
}
async function getEligibleRetailPromotions(db, { items, couponCode = '', phone = '', now = new Date(), channel = 'retail_pos' }) {
    const code = String(couponCode || '').trim().toUpperCase();
    const rows = code ? await db.all(`SELECT * FROM promotions WHERE is_active = 1 AND UPPER(COALESCE(code,'')) = ?`, [
        code
    ]) : await db.all(`SELECT * FROM promotions WHERE is_active = 1 AND auto_apply = 1`);
    if (code && !rows.length) throw bad('This coupon code is not valid.', 404);
    if (!rows.length) return [];
    const ids = rows.map((r)=>Number(r.id));
    const placeholders = ids.map(()=>'?').join(',');
    const targets = await db.all(`SELECT * FROM promotion_targets WHERE promotion_id IN (${placeholders})`, ids);
    const usage = await db.all(`SELECT promotion_id, COUNT(*) AS uses FROM promotion_redemptions WHERE promotion_id IN (${placeholders}) GROUP BY promotion_id`, ids);
    const usageMap = new Map(usage.map((r)=>[
            Number(r.promotion_id),
            Number(r.uses || 0)
        ]));
    const normalizedPhone = String(phone || '').replace(/\s+/g, '');
    const customerUsage = normalizedPhone ? await db.all(`SELECT promotion_id, COUNT(*) AS uses FROM promotion_redemptions WHERE promotion_id IN (${placeholders}) AND customer_phone = ? GROUP BY promotion_id`, [
        ...ids,
        normalizedPhone
    ]) : [];
    const customerUsageMap = new Map(customerUsage.map((r)=>[
            Number(r.promotion_id),
            Number(r.uses || 0)
        ]));
    const subtotal = round2(items.reduce((s, i)=>s + i.subtotal, 0));
    return rows.map((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["normalizePromotion"])(row, targets)).filter((p)=>p.channels.includes(channel === 'online' ? 'website' : channel)).filter((p)=>p.scope === 'order' || p.offer_type === 'bundle' || (p.scope === 'brand' ? p.target_values.length > 0 : p.target_ids.length > 0)).filter((p)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotion$2d$display$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isPromotionScheduledNow"])(p, now) && subtotal >= p.minimum_order_amount).filter((p)=>p.usage_limit == null || (usageMap.get(p.id) || 0) < p.usage_limit).filter((p)=>channel !== 'online' || normalizedPhone || p.per_customer_limit == null).filter((p)=>!normalizedPhone || p.per_customer_limit == null || (customerUsageMap.get(p.id) || 0) < p.per_customer_limit).map((p)=>({
            promotion: p,
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["allocatePromotionLines"])(p, items)
        })).filter((r)=>r.discount > 0);
}
/** Clamp each line's combined discount so unit price never drops below moving-average cost. */ async function applyMarginFloor(db, items, combinedLineDiscount, allowBelowCost) {
    if (allowBelowCost) return combinedLineDiscount;
    const clamped = new Map();
    for (const [index, discount] of combinedLineDiscount){
        const item = items[index];
        if (!item) {
            clamped.set(index, discount);
            continue;
        }
        const { averageCost } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getMovingAverageCost"])(db, item.variant_id);
        const floorTotal = round2(averageCost * item.quantity);
        const maxDiscount = Math.max(0, round2(item.subtotal - floorTotal));
        clamped.set(index, Math.min(discount, maxDiscount));
    }
    return clamped;
}
async function evaluateRetailPromotions(db, { lines = [], couponCode = '', customerId = null, now = new Date(), channel = 'retail_pos', allowBelowCost = false } = {}) {
    await ensureRetailPromotionSchema(db);
    const items = await buildPromotionItems(db, lines);
    if (!items.length) return {
        appliedPromotions: [],
        totalDiscount: 0,
        lineDiscounts: new Map(),
        items
    };
    let phone = '';
    if (customerId) {
        const customer = await db.get(`SELECT phone FROM customers WHERE id = ?`, [
            customerId
        ]);
        phone = customer?.phone || '';
    }
    const eligible = await getEligibleRetailPromotions(db, {
        items,
        couponCode,
        phone,
        now,
        channel
    });
    if (!eligible.length) return {
        appliedPromotions: [],
        totalDiscount: 0,
        lineDiscounts: new Map(),
        items,
        phone
    };
    const couponMatch = couponCode ? eligible.find((r)=>r.promotion.code && r.promotion.code.toUpperCase() === couponCode.trim().toUpperCase()) : null;
    let chosen;
    if (couponMatch && !couponMatch.promotion.stackable) {
        chosen = [
            couponMatch
        ];
    } else {
        const stackable = eligible.filter((r)=>r.promotion.stackable);
        const exclusive = eligible.filter((r)=>!r.promotion.stackable);
        const bestExclusive = exclusive.length ? exclusive.slice().sort((a, b)=>b.promotion.priority - a.promotion.priority || b.discount - a.discount || a.promotion.id - b.promotion.id)[0] : null;
        const stackedTotal = round2(stackable.reduce((s, r)=>s + r.discount, 0));
        const exclusiveTotal = bestExclusive ? bestExclusive.discount : 0;
        chosen = stackedTotal > exclusiveTotal ? stackable : bestExclusive ? [
            bestExclusive
        ] : [];
    }
    if (!chosen.length) return {
        appliedPromotions: [],
        totalDiscount: 0,
        lineDiscounts: new Map(),
        items,
        phone
    };
    const combined = new Map();
    for (const result of chosen){
        for (const line of result.lines){
            if (!(line.line_discount > 0)) continue;
            combined.set(line.index, round2((combined.get(line.index) || 0) + line.line_discount));
        }
    }
    const lineDiscounts = await applyMarginFloor(db, items, combined, allowBelowCost);
    const totalDiscount = round2([
        ...lineDiscounts.values()
    ].reduce((s, v)=>s + v, 0));
    return {
        appliedPromotions: chosen.map((r)=>({
                id: r.promotion.id,
                name: r.promotion.name,
                code: r.promotion.code,
                offerType: r.promotion.offer_type,
                discount: round2(r.lines.reduce((s, l)=>s + Math.min(l.line_discount, lineDiscounts.get(l.index) ?? l.line_discount), 0))
            })),
        totalDiscount,
        lineDiscounts,
        items,
        phone
    };
}
async function recordRetailPromotionRedemptions(db, { appliedPromotions = [], retailSaleId, customerPhone = null, channel = 'retail_pos' }) {
    for (const promo of appliedPromotions){
        if (!(promo.discount > 0)) continue;
        const existing = await db.get(`SELECT id FROM promotion_redemptions WHERE promotion_id = ? AND retail_sale_id = ? LIMIT 1`, [
            promo.id,
            retailSaleId
        ]);
        if (existing) continue;
        const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
        const rule = await db.get(`SELECT usage_limit, per_customer_limit FROM promotions WHERE id = ?${lock}`, [
            promo.id
        ]);
        if (rule?.usage_limit != null) {
            const total = await db.get(`SELECT COUNT(*) AS uses FROM promotion_redemptions WHERE promotion_id = ?`, [
                promo.id
            ]);
            if (Number(total?.uses || 0) >= Number(rule.usage_limit)) {
                throw bad(`"${promo.name}" has reached its total usage limit.`, 409);
            }
        }
        const phone = String(customerPhone || '').replace(/\s+/g, '');
        if (phone && rule?.per_customer_limit != null) {
            const used = await db.get(`SELECT COUNT(*) AS uses FROM promotion_redemptions WHERE promotion_id = ? AND customer_phone = ?`, [
                promo.id,
                phone
            ]);
            if (Number(used?.uses || 0) >= Number(rule.per_customer_limit)) {
                throw bad(`This customer has already used "${promo.name}" the maximum number of times.`, 409);
            }
        }
        await db.run(`INSERT INTO promotion_redemptions (promotion_id, retail_sale_id, promotion_name, promotion_code, channel, discount_amount, customer_phone)
       VALUES (?, ?, ?, ?, ?, ?, ?)`, [
            promo.id,
            retailSaleId,
            promo.name,
            promo.code || null,
            channel,
            promo.discount,
            phone || null
        ]);
    }
}
;
}),
"[project]/Desktop/99shop-system-main/lib/retail-price-management.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "assignCustomerGroup",
    ()=>assignCustomerGroup,
    "auditPriceChange",
    ()=>auditPriceChange,
    "saveCustomerGroup",
    ()=>saveCustomerGroup,
    "savePriceList",
    ()=>savePriceList
]);
const bad = (message)=>Object.assign(new Error(message), {
        status: 400
    });
const text = (value, label)=>{
    const result = String(value ?? '').trim();
    if (!result || result.length > 160) throw bad(`${label} is required (maximum 160 characters)`);
    return result;
};
const number = (value, label, min = 0, max = 999999999)=>{
    if (value === '' || value == null || !Number.isFinite(Number(value)) || Number(value) < min || Number(value) > max) throw bad(`Invalid ${label}`);
    return Number(value);
};
async function auditPriceChange(db, actorId, action, sourceId, before, after, reason) {
    await db.run(`INSERT INTO retail_price_audit(actor_id,action,source_id,before_json,after_json,reason) VALUES (?,?,?,?,?,?)`, [
        actorId,
        action,
        sourceId,
        JSON.stringify(before),
        JSON.stringify(after),
        text(reason, 'Change reason')
    ]);
}
async function savePriceList(db, input, actorId) {
    const name = text(input.name, 'Name'), code = text(input.code, 'Code');
    const channel = input.channel || null;
    if (channel && ![
        'retail_pos',
        'online'
    ].includes(channel)) throw bad('Unsupported channel');
    const priority = number(input.priority ?? 0, 'priority', -10000, 10000);
    if (!Number.isInteger(priority)) throw bad('Priority must be an integer');
    const date = (value)=>{
        if (!value) return null;
        const d = new Date(value);
        if (!Number.isFinite(d.getTime())) throw bad('Invalid schedule');
        return d.toISOString();
    };
    const start = date(input.starts_at), end = date(input.ends_at);
    if (start && end && end <= start) throw bad('End must follow start');
    if (!Array.isArray(input.items) || !input.items.length || input.items.length > 1000) throw bad('Provide between 1 and 1000 price rules');
    const seen = new Set();
    const items = input.items.map((item)=>{
        const variant = item.variant_id ? number(item.variant_id, 'SKU', 1) : null, product = item.product_id ? number(item.product_id, 'product', 1) : null;
        if (variant == null === (product == null) || ![
            variant,
            product
        ].filter((v)=>v != null).every(Number.isSafeInteger)) throw bad('Each rule needs one product or SKU');
        const quantity = number(item.min_quantity ?? 1, 'minimum quantity', 0.001);
        const fixed = item.fixed_price == null || item.fixed_price === '' ? null : number(item.fixed_price, 'fixed price');
        const percent = item.adjustment_percent == null || item.adjustment_percent === '' ? null : number(item.adjustment_percent, 'adjustment percent', -100, 10000);
        if (fixed == null === (percent == null)) throw bad('Choose fixed price or percentage adjustment');
        const key = `${variant}:${product}:${quantity}`;
        if (seen.has(key)) throw bad('Duplicate price tier');
        seen.add(key);
        return {
            variant_id: variant,
            product_id: product,
            min_quantity: quantity,
            fixed_price: fixed,
            adjustment_percent: percent
        };
    });
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const before = input.id ? await tx.get(`SELECT * FROM retail_price_lists WHERE id=?${lock}`, [
            input.id
        ]) : null;
        if (input.id && !before) throw bad('Price list not found');
        if (before) before.items = await tx.all('SELECT * FROM retail_price_list_items WHERE price_list_id=? ORDER BY id', [
            before.id
        ]);
        const group = input.customer_group_id || null;
        if (group && !await tx.get('SELECT id FROM retail_customer_groups WHERE id=? AND active=1', [
            group
        ])) throw bad('Choose an active customer group');
        const fields = [
            name,
            code,
            input.active === false || input.active === 0 ? 0 : 1,
            channel,
            group,
            priority,
            start,
            end
        ];
        let id = before?.id;
        if (id) await tx.run('UPDATE retail_price_lists SET name=?,code=?,active=?,channel=?,customer_group_id=?,priority=?,starts_at=?,ends_at=? WHERE id=?', [
            ...fields,
            id
        ]);
        else id = (await tx.run('INSERT INTO retail_price_lists(name,code,active,channel,customer_group_id,priority,starts_at,ends_at,created_by) VALUES (?,?,?,?,?,?,?,?,?)', [
            ...fields,
            actorId
        ])).lastInsertRowid;
        await tx.run('DELETE FROM retail_price_list_items WHERE price_list_id=?', [
            id
        ]);
        for (const item of items)await tx.run('INSERT INTO retail_price_list_items(price_list_id,variant_id,product_id,min_quantity,fixed_price,adjustment_percent) VALUES (?,?,?,?,?,?)', [
            id,
            item.variant_id,
            item.product_id,
            item.min_quantity,
            item.fixed_price,
            item.adjustment_percent
        ]);
        await auditPriceChange(tx, actorId, 'PRICE_LIST', id, before, {
            ...input,
            id,
            items
        }, input.reason);
        return {
            id
        };
    });
}
async function saveCustomerGroup(db, input, actorId) {
    const name = text(input.name, 'Group name'), code = text(input.code, 'Group code');
    if (![
        'retail',
        'wholesale'
    ].includes(input.pricing_mode)) throw bad('Choose retail or wholesale pricing');
    return db.transaction(async (tx)=>{
        const before = input.id ? await tx.get('SELECT * FROM retail_customer_groups WHERE id=?', [
            input.id
        ]) : null;
        if (input.id && !before) throw bad('Group not found');
        let id = before?.id;
        const args = [
            name,
            code,
            input.pricing_mode,
            input.active === false || input.active === 0 ? 0 : 1
        ];
        if (id) await tx.run('UPDATE retail_customer_groups SET name=?,code=?,pricing_mode=?,active=? WHERE id=?', [
            ...args,
            id
        ]);
        else id = (await tx.run('INSERT INTO retail_customer_groups(name,code,pricing_mode,active) VALUES (?,?,?,?)', args)).lastInsertRowid;
        await auditPriceChange(tx, actorId, 'CUSTOMER_GROUP', id, before, {
            ...input,
            id
        }, input.reason);
        return {
            id
        };
    });
}
async function assignCustomerGroup(db, input, actorId) {
    return db.transaction(async (tx)=>{
        const before = await tx.get('SELECT id,commercial_group_id FROM customers WHERE id=?', [
            input.customer_id
        ]);
        if (!before) throw bad('Customer not found');
        if (input.group_id && !await tx.get('SELECT id FROM retail_customer_groups WHERE id=? AND active=1', [
            input.group_id
        ])) throw bad('Group not found');
        await tx.run('UPDATE customers SET commercial_group_id=? WHERE id=?', [
            input.group_id || null,
            before.id
        ]);
        await auditPriceChange(tx, actorId, 'CUSTOMER_GROUP_ASSIGNMENT', before.id, before, {
            group_id: input.group_id || null
        }, input.reason);
        return {
            id: before.id
        };
    });
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-margin-policy.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "checkRetailMargins",
    ()=>checkRetailMargins,
    "saveMarginPolicy",
    ()=>saveMarginPolicy
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$price$2d$management$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-price-management.js [app-rsc] (ecmascript)");
;
;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
async function saveMarginPolicy(db, input, actorId) {
    const minimum = Number(input.minimum_percent);
    if (![
        'off',
        'warn',
        'manager'
    ].includes(input.mode) || !Number.isFinite(minimum) || minimum < 0 || minimum > 100) throw bad('Choose a valid margin policy');
    return db.transaction(async (tx)=>{
        const before = await tx.get('SELECT * FROM retail_margin_policy WHERE id=1');
        await tx.run('UPDATE retail_margin_policy SET mode=?,minimum_percent=? WHERE id=1', [
            input.mode,
            minimum
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$price$2d$management$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auditPriceChange"])(tx, actorId, 'MARGIN_POLICY', 1, before, {
            mode: input.mode,
            minimum_percent: minimum
        }, input.reason);
        return {
            mode: input.mode,
            minimum_percent: minimum
        };
    });
}
async function checkRetailMargins(db, lines, { discount = 0, managerAuthorized = false, enforce = false } = {}) {
    const policy = await db.get('SELECT * FROM retail_margin_policy WHERE id=1');
    if (!policy || policy.mode === 'off') return [];
    const ids = [
        ...new Set(lines.map((line)=>line.variant_id))
    ];
    const costs = await db.all(`SELECT variant_id,quantity_on_hand,carrying_value FROM inventory_costs WHERE variant_id IN (${ids.map(()=>'?').join(',')})`, ids);
    const net = lines.map((line)=>Math.max(0, Number(line.net_amount))), total = net.reduce((a, b)=>a + b, 0);
    const shares = total > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["allocateValue"])(Math.min(total, Math.max(0, Number(discount))), net) : net.map(()=>0);
    const warnings = [];
    lines.forEach((line, index)=>{
        const cost = costs.find((row)=>Number(row.variant_id) === Number(line.variant_id));
        if (!cost || Number(cost.quantity_on_hand) <= 0) return;
        const value = Number(cost.carrying_value) / Number(cost.quantity_on_hand) * Number(line.quantity), revenue = net[index] - shares[index];
        if (value > revenue * (1 - Number(policy.minimum_percent) / 100) + 0.000001) warnings.push({
            variant_id: line.variant_id,
            message: policy.mode === 'manager' ? 'Manager price authorization required by margin policy' : 'Below configured margin target',
            requires_manager: policy.mode === 'manager' && !managerAuthorized
        });
    });
    if (enforce && warnings.some((warning)=>warning.requires_manager)) throw bad('Manager price authorization required by margin policy', 403);
    return warnings;
}
}),
"[project]/Desktop/99shop-system-main/lib/db/transaction-scope.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Explicit adapter for orchestration already running inside db.transaction.
 * All nested services share the outer commit/rollback; this never opens a connection. */ __turbopack_context__.s([
    "transactionScope",
    ()=>transactionScope
]);
function transactionScope(tx) {
    const scoped = Object.create(tx);
    scoped.transaction = async (work)=>work(scoped);
    return scoped;
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-sales.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/**
 * Retail sales: Barcode/Cart -> Held Sale -> Checkout -> Inventory deduction
 * (FEFO where batch-tracked) -> moving-average COGS -> accounting -> business
 * day -> receipt.
 *
 * ── STOCK SOURCE OF TRUTH ──────────────────────────────────────────────────
 * checkoutSale() calls lib/retail-inventory.js's issueStock() exclusively.
 *
 * ── ACCOUNTING ─────────────────────────────────────────────────────────────
 * One balanced journal per completed sale (source_type='retail_sale'):
 * Dr Cash/Bank/AR, Cr Sales Revenue, Cr VAT, plus Dr COGS(5080) / Cr Retail Inventory(1210)
 * for the cost side, in the SAME journal — COGS uses the moving-average cost
 * postMovement() already stamped on each SALE inventory_movement, never the
 * batch's original receipt cost and never the selling price.
 *
 * ── HOLD / RESUME ──────────────────────────────────────────────────────────
 * A HELD retail_sales row *is* the cart — no inventory or accounting effect
 * exists until checkoutSale() runs. It does not reserve stock (documented,
 * not pretended): two cashiers can both hold a cart against the last unit;
 * whichever completes checkout first gets it, the second's checkout rejects
 * on insufficient stock exactly like any other oversell attempt.
 */ __turbopack_context__.s([
    "cancelHeldSale",
    ()=>cancelHeldSale,
    "checkoutNewSale",
    ()=>checkoutNewSale,
    "checkoutSale",
    ()=>checkoutSale,
    "ensureRetailSalesSchema",
    ()=>ensureRetailSalesSchema,
    "getRetailSale",
    ()=>getRetailSale,
    "holdSale",
    ()=>holdSale,
    "listHeldSales",
    ()=>listHeldSales,
    "listRetailSales",
    ()=>listRetailSales,
    "quoteRetailSale",
    ()=>quoteRetailSale,
    "updateHeldSale",
    ()=>updateHeldSale
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-warranty.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$billing$2d$totals$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/billing-totals.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/payment-allocations.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/paginate.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-store-credit.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$promotions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-promotions.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-loyalty.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-pricing.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$margin$2d$policy$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-margin-policy.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-reservations.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/product-catalog.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$transaction$2d$scope$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/transaction-scope.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/transaction-notifications.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
let ENSURED = false;
async function ensureRetailSalesSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailInventorySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureDocumentNumberSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_number TEXT UNIQUE,
    location_id INTEGER REFERENCES inventory_locations(id),
    customer_id INTEGER,
    cashier_id INTEGER,
    business_day_id INTEGER,
    status TEXT NOT NULL DEFAULT 'HELD',
    subtotal NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_reason TEXT,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    grand_total NUMERIC(14,2) NOT NULL DEFAULT 0,
    amount_paid NUMERIC(14,2) NOT NULL DEFAULT 0,
    amount_due NUMERIC(14,2) NOT NULL DEFAULT 0,
    cogs_total NUMERIC(14,2) NOT NULL DEFAULT 0,
    notes TEXT,
    idempotency_key TEXT UNIQUE,
    held_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sale_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_sale_id INTEGER NOT NULL REFERENCES retail_sales(id) ON DELETE CASCADE,
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    sku_snapshot TEXT,
    product_name_snapshot TEXT NOT NULL,
    variant_name_snapshot TEXT,
    quantity NUMERIC(14,3) NOT NULL,
    unit_price NUMERIC(14,2) NOT NULL,
    list_price NUMERIC(14,2),
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    unit_cost NUMERIC(14,4),
    total_cost NUMERIC(14,2),
    notes TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sale_line_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_sale_line_id INTEGER NOT NULL REFERENCES retail_sale_lines(id) ON DELETE CASCADE,
    batch_id INTEGER NOT NULL REFERENCES inventory_batches(id),
    quantity NUMERIC(14,3) NOT NULL
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sale_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_sale_id INTEGER NOT NULL REFERENCES retail_sales(id) ON DELETE CASCADE,
    method TEXT NOT NULL,
    amount NUMERIC(14,2) NOT NULL,
    cash_tendered NUMERIC(14,2),
    change_given NUMERIC(14,2),
    reference TEXT,
    provider TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_credit_overrides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,retail_sale_id INTEGER NOT NULL UNIQUE,
    customer_id INTEGER NOT NULL,credit_amount NUMERIC(14,2) NOT NULL,
    exposure_before NUMERIC(14,2) NOT NULL,credit_limit NUMERIC(14,2) NOT NULL,
    reason TEXT NOT NULL,approved_by INTEGER NOT NULL,
    approved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sale_audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_sale_id INTEGER NOT NULL REFERENCES retail_sales(id),
    event TEXT NOT NULL,
    actor_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_sales', 'channel', "TEXT NOT NULL DEFAULT 'retail_pos'");
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_sales', 'delivery_charge', 'NUMERIC(14,2) NOT NULL DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_sale_lines', 'serial_numbers_json', 'TEXT');
    ENSURED = true;
}
async function loadVariants(db, variantIds) {
    const rows = await db.all(`SELECT v.*, mi.name AS product_name, mi.id AS product_id
     FROM product_variants v JOIN products mi ON mi.id = v.product_id
     WHERE v.id IN (${variantIds.map(()=>'?').join(',')})`, variantIds);
    return new Map(rows.map((row)=>[
            Number(row.id),
            row
        ]));
}
/** Canonical price a line should sell at, ignoring any client-supplied price unless explicitly authorized. */ function resolveLinePrice(variant, requested, allowOverride) {
    const canonical = Number(variant.price ?? 0);
    if (allowOverride && requested != null && Number.isFinite(Number(requested)) && Number(requested) >= 0) {
        return {
            unitPrice: round2(Number(requested)),
            listPrice: canonical,
            overridden: round2(Number(requested)) !== canonical
        };
    }
    return {
        unitPrice: canonical,
        listPrice: canonical,
        overridden: false
    };
}
function computeLine({ variant, quantity, unitPrice, discountAmount = 0 }) {
    const qty = Number(quantity);
    if (!(qty > 0)) throw bad('Line quantity must be positive.');
    const discount = Math.max(0, Number(discountAmount) || 0);
    const gross = round2(unitPrice * qty);
    const net = round2(Math.max(0, gross - discount));
    return {
        variant_id: variant.id,
        sku_snapshot: variant.sku || null,
        product_name_snapshot: variant.product_name,
        variant_name_snapshot: variant.variant_name,
        quantity: qty,
        unit_price: unitPrice,
        list_price: variant.price != null ? Number(variant.price) : null,
        discount_amount: discount,
        net_amount: net
    };
}
/**
 * Build (or replace) a HELD sale's lines. Server always reloads each
 * variant's canonical price; a client-requested price is honored only when
 * `allowPriceOverride` is true (the API route gates that on
 * retail_sale.price_override before calling this).
 */ async function buildLines(db, rawLines, { allowPriceOverride = false, customerId = null, channel = 'retail_pos', at = new Date(), resolvedPrices = null } = {}) {
    const lines = [];
    const prices = new Map((resolvedPrices || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveRetailPrices"])(db, rawLines, {
        customerId,
        channel,
        at
    })).map((price)=>[
            price.variant_id,
            price
        ]));
    const variants = await loadVariants(db, [
        ...prices.keys()
    ]);
    for (const l of rawLines || []){
        const variantId = Number(l.variant_id ?? l.variantId);
        if (!variantId) throw bad('Every line needs a variant.');
        const variant = variants.get(variantId);
        if (!variant) throw bad(`Variant ${variantId} not found.`, 404);
        const resolution = prices.get(variantId);
        const { unitPrice, listPrice } = resolveLinePrice({
            ...variant,
            price: resolution.unit_price
        }, l.unit_price ?? l.unitPrice, allowPriceOverride && l.price_overridden !== false);
        const line = computeLine({
            variant: {
                ...variant,
                price: listPrice
            },
            quantity: l.quantity,
            unitPrice,
            // A held cart sends the cashier's line discount as manual_discount_amount.
            discountAmount: l.discount_amount ?? l.discountAmount ?? l.manual_discount_amount ?? 0
        });
        line.serial_numbers = [
            ...new Set((l.serialNumbers || l.serial_numbers || []).map((s)=>String(s).trim()).filter(Boolean))
        ];
        line.price_resolution = {
            ...resolution,
            unit_price: unitPrice,
            reason: unitPrice !== resolution.unit_price ? 'Authorized price override' : resolution.reason
        };
        lines.push(line);
    }
    if (!lines.length) throw bad('A sale needs at least one line.');
    return lines;
}
async function replaceLines(db, saleId, lines) {
    await db.run(`DELETE FROM retail_sale_lines WHERE retail_sale_id = ?`, [
        saleId
    ]);
    for (const l of lines){
        await db.run(`INSERT INTO retail_sale_lines
         (retail_sale_id, variant_id, sku_snapshot, product_name_snapshot, variant_name_snapshot,
          quantity, unit_price, list_price, discount_amount, net_amount, serial_numbers_json,price_explanation_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)`, [
            saleId,
            l.variant_id,
            l.sku_snapshot,
            l.product_name_snapshot,
            l.variant_name_snapshot,
            l.quantity,
            l.unit_price,
            l.list_price,
            l.discount_amount,
            l.net_amount,
            JSON.stringify(l.serial_numbers || []),
            JSON.stringify(l.price_resolution)
        ]);
    }
}
function sumHeaderTotals(lines, { discountAmount = 0, vatPercent = 0, deliveryFee = 0 } = {}) {
    const subtotal = round2(lines.reduce((s, l)=>s + l.net_amount, 0));
    const totals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$billing$2d$totals$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["calculateBillTotals"])(subtotal, {
        discountAmount,
        vatPercent,
        deliveryFee
    });
    return {
        subtotal,
        discount: totals.discount,
        tax: round2(totals.tax),
        total: round2(totals.total),
        delivery_charge: round2(deliveryFee)
    };
}
async function getVatPercent(db) {
    const rows = await db.all(`SELECT setting_key, setting_value FROM system_settings`);
    const settings = {};
    for (const r of rows || [])settings[r.setting_key] = r.setting_value;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$billing$2d$totals$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseSettingsRates"])(settings).vatPercent;
}
async function quoteRetailSale(db, data, { allowDiscount = false, allowPriceOverride = false, channel = 'retail_pos', deliveryFee = 0 } = {}) {
    await ensureRetailSalesSchema(db);
    const priceContext = {
        customerId: data.customer_id,
        channel,
        at: new Date(),
        allowPriceOverride
    };
    const pricedLines = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceRetailLines"])(db, data.lines, priceContext);
    const promotion = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$promotions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["evaluateRetailPromotions"])(db, {
        channel,
        lines: pricedLines,
        couponCode: data.coupon_code,
        customerId: data.customer_id,
        allowBelowCost: allowPriceOverride
    });
    const lines = await buildLines(db, (data.lines || []).map((line, i)=>({
            ...line,
            discount_amount: (promotion.lineDiscounts.get(i) ?? 0) + (allowDiscount ? Math.max(0, Number(line.manual_discount_amount) || 0) : 0)
        })), {
        allowPriceOverride,
        ...priceContext,
        resolvedPrices: pricedLines.map((line)=>line.price_resolution)
    });
    const vatPercent = await getVatPercent(db);
    const discount = allowDiscount ? Number(data.discount_amount || 0) : 0;
    const before = sumHeaderTotals(lines, {
        discountAmount: discount,
        vatPercent
    });
    const redemption = data.redeem_loyalty_points > 0 ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteRedemption"])(db, {
        customerId: data.customer_id,
        points: data.redeem_loyalty_points,
        saleTotal: before.total
    }) : {
        points: 0,
        value: 0
    };
    const location = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db);
    const stock = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSellableStockBulk"])(db, lines.map((line)=>line.variant_id), {
        locationId: location?.id
    });
    const quantities = new Map();
    for (const line of lines)quantities.set(line.variant_id, (quantities.get(line.variant_id) || 0) + Number(line.quantity));
    const conflicts = [];
    const stock_conflicts = [];
    for (const [variantId, quantity] of quantities)if (quantity > Number(stock[variantId] || 0)) {
        const available = Number(stock[variantId] || 0);
        const line = lines.find((item)=>Number(item.variant_id) === Number(variantId));
        stock_conflicts.push({
            variant_id: variantId,
            product_name: line?.product_name_snapshot,
            variant_name: line?.variant_name_snapshot,
            sku: line?.sku_snapshot,
            requested: quantity,
            available
        });
        conflicts.push(`${line?.product_name_snapshot || 'Product'}${line?.variant_name_snapshot ? ` · ${line.variant_name_snapshot}` : ''}: ${quantity} requested, ${available} available at this location.`);
    }
    const serials = lines.flatMap((line)=>line.serial_numbers || []);
    if (new Set(serials).size !== serials.length) conflicts.push('A serial number is selected more than once.');
    if (serials.length) {
        const available = await db.all(`SELECT serial_number,variant_id FROM inventory_serials WHERE status='IN_STOCK' AND location_id=? AND serial_number IN (${serials.map(()=>'?').join(',')})`, [
            location?.id,
            ...serials
        ]);
        for (const line of lines)for (const serial of line.serial_numbers || [])if (!available.some((s)=>s.serial_number === serial && Number(s.variant_id) === Number(line.variant_id))) conflicts.push(`Serial ${serial} is no longer available. Select a replacement.`);
    }
    return {
        ...sumHeaderTotals(lines, {
            discountAmount: round2(discount + redemption.value),
            vatPercent,
            deliveryFee
        }),
        conflicts,
        stock_conflicts,
        promoDiscount: round2([
            ...promotion.lineDiscounts.values()
        ].reduce((sum, amount)=>sum + Number(amount || 0), 0)),
        lineDiscount: allowDiscount ? round2((data.lines || []).reduce((sum, line)=>sum + Math.max(0, Number(line.manual_discount_amount) || 0), 0)) : 0,
        loyaltyDiscount: redemption.value,
        margin_warnings: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$margin$2d$policy$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRetailMargins"])(db, lines, {
            discount: round2(discount + redemption.value),
            managerAuthorized: allowPriceOverride
        }),
        line_totals: lines.map((line)=>({
                variant_id: line.variant_id,
                quantity: line.quantity,
                discount_amount: line.discount_amount,
                net_amount: line.net_amount
            })),
        pricing: lines.map((line)=>line.price_resolution),
        applied_promotions: promotion.appliedPromotions
    };
}
async function holdSale(db, data) {
    await ensureRetailSalesSchema(db);
    const lines = await buildLines(db, data.lines, {
        allowPriceOverride: Boolean(data.allowPriceOverride),
        customerId: data.customer_id ?? data.customerId,
        channel: data.channel || 'retail_pos'
    });
    const locationId = data.location_id || data.locationId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db))?.id;
    return db.transaction(async (tx)=>{
        const result = await tx.run(`INSERT INTO retail_sales (location_id, customer_id, cashier_id, status, notes)
       VALUES (?, ?, ?, 'HELD', ?)`, [
            locationId,
            data.customer_id ?? data.customerId ?? null,
            data.cashier_id ?? data.cashierId ?? null,
            data.notes || null
        ]);
        const saleId = result.lastInsertRowid;
        await replaceLines(tx, saleId, lines);
        const vatPercent = await getVatPercent(tx);
        const totals = sumHeaderTotals(lines, {
            discountAmount: data.discount_amount ?? data.discountAmount ?? 0,
            vatPercent
        });
        await tx.run(`UPDATE retail_sales SET subtotal = ?, discount_amount = ?, tax_amount = ?, grand_total = ?, amount_due = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            totals.subtotal,
            totals.discount,
            totals.tax,
            totals.total,
            totals.total,
            saleId
        ]);
        return getRetailSale(tx, saleId);
    });
}
async function updateHeldSale(db, id, data) {
    await ensureRetailSalesSchema(db);
    return db.transaction(async (tx)=>{
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id = ?`, [
            id
        ]);
        if (!sale) throw bad('Sale not found.', 404);
        if (sale.status !== 'HELD') throw bad(`Cannot edit a sale in status ${sale.status}.`, 409);
        const lines = await buildLines(tx, data.lines, {
            allowPriceOverride: Boolean(data.allowPriceOverride),
            customerId: data.customer_id ?? data.customerId ?? sale.customer_id
        });
        await replaceLines(tx, id, lines);
        const vatPercent = await getVatPercent(tx);
        const totals = sumHeaderTotals(lines, {
            discountAmount: data.discount_amount ?? data.discountAmount ?? sale.discount_amount,
            vatPercent
        });
        await tx.run(`UPDATE retail_sales
       SET customer_id = ?, notes = ?, subtotal = ?, discount_amount = ?, tax_amount = ?, grand_total = ?, amount_due = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`, [
            data.customer_id ?? data.customerId ?? sale.customer_id,
            data.notes ?? sale.notes,
            totals.subtotal,
            totals.discount,
            totals.tax,
            totals.total,
            totals.total,
            id
        ]);
        return getRetailSale(tx, id);
    });
}
async function cancelHeldSale(db, id) {
    await ensureRetailSalesSchema(db);
    return db.transaction(async (tx)=>{
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id = ?`, [
            id
        ]);
        if (!sale) throw bad('Sale not found.', 404);
        if (sale.status !== 'HELD') throw bad(`Cannot cancel a sale in status ${sale.status}.`, 409);
        await tx.run(`UPDATE retail_sales SET status = 'CANCELLED', cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            id
        ]);
        return getRetailSale(tx, id);
    });
}
async function listHeldSales(db, { cashierId = null, page = 1, pageSize = 40 } = {}) {
    await ensureRetailSalesSchema(db);
    return db.all(`SELECT s.*, c.name AS customer_name, u.full_name AS cashier_name,
      (SELECT SUM(quantity) FROM retail_sale_lines l WHERE l.retail_sale_id=s.id) AS item_count
      FROM retail_sales s LEFT JOIN customers c ON c.id=s.customer_id LEFT JOIN users u ON u.id=s.cashier_id
      WHERE s.status = 'HELD' ${cashierId ? 'AND s.cashier_id = ?' : ''} ORDER BY s.held_at DESC,s.id DESC LIMIT ? OFFSET ?`, [
        ...cashierId ? [
            cashierId
        ] : [],
        Math.min(100, Math.max(1, Number(pageSize) || 40)),
        (Math.max(1, Number(page) || 1) - 1) * Math.min(100, Math.max(1, Number(pageSize) || 40))
    ]);
}
async function getRetailSale(db, id) {
    await ensureRetailSalesSchema(db);
    const sale = await db.get(`SELECT s.*, u.full_name AS cashier_name, c.name AS customer_name, c.phone AS customer_phone
     FROM retail_sales s
     LEFT JOIN users u ON u.id = s.cashier_id
     LEFT JOIN customers c ON c.id = s.customer_id
     WHERE s.id = ?`, [
        id
    ]);
    if (!sale) return null;
    const lines = await db.all(`SELECT * FROM retail_sale_lines WHERE retail_sale_id = ? ORDER BY id`, [
        id
    ]);
    const batches = await db.all(`SELECT b.* FROM retail_sale_line_batches b JOIN retail_sale_lines l ON l.id=b.retail_sale_line_id WHERE l.retail_sale_id=? ORDER BY b.id`, [
        id
    ]);
    for (const line of lines){
        try {
            line.serial_numbers = JSON.parse(line.serial_numbers_json || '[]');
        } catch  {
            line.serial_numbers = [];
        }
        line.batches = batches.filter((batch)=>Number(batch.retail_sale_line_id) === Number(line.id));
    }
    const payments = await db.all(`SELECT * FROM retail_sale_payments WHERE retail_sale_id = ? ORDER BY id`, [
        id
    ]);
    const creditOverride = await db.get(`SELECT o.credit_amount,o.exposure_before,o.credit_limit,o.reason,o.approved_at,
    u.full_name AS approved_by_name FROM retail_credit_overrides o LEFT JOIN users u ON u.id=o.approved_by
    WHERE o.retail_sale_id=?`, [
        id
    ]);
    return {
        ...sale,
        lines,
        payments,
        credit_override: creditOverride || null
    };
}
/**
 * One balanced journal for a completed sale: Dr each payment account (Cash
 * tagged to the drawer, Bank for every digital method — this app already
 * consolidated card/QR/eSewa/Khalti/Fonepay onto the Primary Bank asset, see
 * lib/accounting.js's consolidateOnlineToPrimaryBank — Accounts Receivable
 * for credit), Cr Sales Revenue, Cr VAT; then Dr COGS / Cr Retail Inventory
 * for the cost side. source_type='retail_sale' (not 'bill').
 */ async function postRetailSaleJournal(db, { saleId, entryDate, businessDayId, createdBy, payments, storeCreditAmount = 0, taxAmount, subtotalAfterDiscount, cogsTotal, customerId }) {
    const drawerId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentDrawerId"])(db);
    const bankAccountId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["primaryBankAccountId"])(db);
    const lines = payments.map((p)=>{
        const code = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["paymentAccountCode"])(p.method); // 'cash'->1010, 'online'->1020, 'credit'->1300 (AR)
        return {
            code,
            debit: p.amount,
            credit: 0,
            drawer_id: code === '1010' ? drawerId : null,
            bank_account_id: code === '1020' ? bankAccountId : null,
            customer_id: code === '1300' ? customerId || null : null,
            memo: `${p.method} payment`
        };
    });
    const scAmount = round2(Math.max(0, storeCreditAmount));
    if (scAmount > 0.005) {
        lines.push({
            code: '2030',
            debit: scAmount,
            credit: 0,
            customer_id: customerId || null,
            memo: 'Store credit redeemed'
        });
    }
    const tax = round2(Math.max(0, taxAmount));
    // subtotalAfterDiscount is already tax-EXCLUSIVE net revenue (checkoutSale
    // passes totals.subtotal - totals.discount, computed separately from tax
    // by calculateBillTotals) — do not subtract tax again here. This was a
    // real bug: dormant while every test used vatPercent=0, surfaced by
    // Phase 5's historical-tax-reversal test actually exercising VAT > 0.
    lines.push({
        code: '4010',
        debit: 0,
        credit: subtotalAfterDiscount,
        memo: 'Retail sales revenue'
    });
    if (tax > 0.005) lines.push({
        code: '2020',
        debit: 0,
        credit: tax,
        memo: 'Output VAT / tax payable'
    });
    if (cogsTotal > 0.005) {
        lines.push({
            code: '5080',
            debit: cogsTotal,
            credit: 0,
            memo: 'Cost of goods sold'
        });
        lines.push({
            code: '1210',
            debit: 0,
            credit: cogsTotal,
            memo: 'Retail inventory sold'
        });
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["postJournal"])(db, {
        entry_date: entryDate,
        memo: `Retail sale`,
        source_type: 'retail_sale',
        source_id: saleId,
        created_by: createdBy,
        business_day_id: businessDayId,
        lines
    });
}
async function checkoutSale(db, id, opts = {}) {
    const { payments: rawPayments = [], discountAmount, discountReason, customerId: requestedCustomerId, cashierId = null, allowPriceOverride = false, allowCredit = false, allowDiscount = false, allowCreditOverride = false, creditOverrideReason = null, idempotencyKey = null } = opts;
    await ensureRetailSalesSchema(db);
    if (idempotencyKey) {
        const existing = await db.get(`SELECT id FROM retail_sales WHERE idempotency_key = ? AND status = 'COMPLETED'`, [
            idempotencyKey
        ]);
        if (existing) return getRetailSale(db, existing.id);
    }
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id = ?${lock}`, [
            id
        ]);
        if (!sale) throw bad('Sale not found.', 404);
        if (sale.status === 'COMPLETED') return getRetailSale(tx, id); // idempotent replay by sale id too
        if (sale.status !== 'HELD') throw bad(`Cannot check out a sale in status ${sale.status}.`, 409);
        const customerId = requestedCustomerId === undefined ? sale.customer_id : requestedCustomerId;
        const existingLines = await tx.all(`SELECT * FROM retail_sale_lines WHERE retail_sale_id = ?`, [
            id
        ]);
        if (!existingLines.length) throw bad('This sale has no lines.', 409);
        // Reload every variant fresh — never trust a stale HELD-time price snapshot
        // either. A price override must be re-affirmed here (opts.lines +
        // allowPriceOverride), not carried in from whatever was HELD earlier.
        const sourceLines = opts.lines?.length ? opts.lines : existingLines.map((l)=>{
            let serialNumbers = [];
            try {
                serialNumbers = JSON.parse(l.serial_numbers_json || '[]');
            } catch  {}
            return {
                variantId: l.variant_id,
                quantity: l.quantity,
                discountAmount: l.discount_amount,
                serialNumbers
            };
        });
        // Promotions are re-evaluated fresh at checkout, authoritative (never
        // trusted from whatever was computed when the cart was HELD, same
        // boundary as price/discount below). line.discount_amount here means
        // "system-applied promotion discount" — the separate header
        // discountAmount below remains the cashier's own discretionary discount.
        const priceContext = {
            customerId,
            channel: opts.channel || 'retail_pos',
            at: new Date(),
            allowPriceOverride
        };
        const pricedLines = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceRetailLines"])(tx, sourceLines, priceContext);
        const promoResult = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$promotions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["evaluateRetailPromotions"])(tx, {
            channel: priceContext.channel,
            lines: pricedLines,
            couponCode: opts.couponCode,
            customerId,
            allowBelowCost: opts.allowPriceOverride
        });
        const sourceLinesWithPromo = sourceLines.map((l, i)=>({
                ...l,
                discount_amount: (promoResult.lineDiscounts.get(i) ?? 0) + (allowDiscount ? Math.max(0, Number(l.manual_discount_amount) || 0) : 0),
                discountAmount: undefined
            }));
        const refreshedLines = await buildLines(tx, sourceLinesWithPromo, {
            allowPriceOverride,
            ...priceContext,
            resolvedPrices: pricedLines.map((line)=>line.price_resolution)
        });
        await replaceLines(tx, id, refreshedLines);
        const vatPercent = await getVatPercent(tx);
        let finalDiscount = discountAmount != null ? Number(discountAmount) : Number(sale.discount_amount || 0);
        // Re-affirmed here, not trusted from HELD state — same boundary as allowPriceOverride.
        if (finalDiscount > 0.005 && !allowDiscount) finalDiscount = 0;
        // Staff checkouts pass `discountApproval`: a hand-given discount (header plus
        // line) above the limit needs a manager or owner. Promotions don't count.
        if (opts.discountApproval && allowDiscount) {
            const { approverId = null, limitPercent = 0 } = opts.discountApproval;
            const manual = round2(finalDiscount + sourceLines.reduce((s, l)=>s + Math.max(0, Number(l.manual_discount_amount) || 0), 0));
            const limit = round2(refreshedLines.reduce((s, l)=>s + Number(l.unit_price) * Number(l.quantity), 0) * limitPercent / 100);
            if (manual > limit + 0.005) {
                if (!approverId) {
                    throw Object.assign(bad(`A discount over ${limitPercent}% (Rs ${limit.toFixed(2)}) needs a manager or owner PIN.`, 403), {
                        code: 'discount_approval_required',
                        limitPercent
                    });
                }
                await tx.run("INSERT INTO retail_sale_audit (retail_sale_id, event, actor_id) VALUES (?, 'DISCOUNT_APPROVED', ?)", [
                    id,
                    approverId
                ]);
            }
        }
        // Loyalty redemption is folded into the header discount, not a payment
        // method — see lib/retail-loyalty.js's file header for why (no liability
        // account backs it, unlike store credit). Quoted against the total
        // BEFORE redemption (a max-redemption-percent cap needs the pre-discount
        // figure), then applied as an additional discount.
        let loyaltyRedemption = {
            points: 0,
            value: 0
        };
        if (opts.redeemLoyaltyPoints > 0) {
            if (!customerId) throw bad('Loyalty redemption requires an identified customer.', 400);
            const totalsBeforeLoyalty = sumHeaderTotals(refreshedLines, {
                discountAmount: finalDiscount,
                vatPercent
            });
            loyaltyRedemption = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteRedemption"])(tx, {
                customerId,
                points: opts.redeemLoyaltyPoints,
                saleTotal: totalsBeforeLoyalty.total
            });
            finalDiscount = round2(finalDiscount + loyaltyRedemption.value);
        }
        const deliveryFee = Number(opts.deliveryFee || 0);
        if (!Number.isFinite(deliveryFee) || deliveryFee < 0 || deliveryFee > 999999) throw bad('Invalid delivery charge');
        const totals = sumHeaderTotals(refreshedLines, {
            discountAmount: finalDiscount,
            vatPercent,
            deliveryFee
        });
        if (opts.expectedTotal != null && round2(opts.expectedTotal) !== totals.total) throw bad('The order price changed. Customer approval of a new quote is required.', 409);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$margin$2d$policy$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRetailMargins"])(tx, refreshedLines, {
            discount: finalDiscount,
            managerAuthorized: allowPriceOverride,
            enforce: true
        });
        // Store credit is validated/settled separately from validateAllocations()
        // (the 99 Shop-shared helper whose method allowlist is cash/online/credit
        // only) — split it out, redeem it against the customer's real balance
        // (an atomic, row-locked check inside redeemStoreCredit), and let
        // validateAllocations cover only whatever's left.
        const storeCreditEntries = (rawPayments || []).filter((p)=>String(p.method).toLowerCase() === 'store_credit');
        const storeCreditTotal = round2(storeCreditEntries.reduce((s, p)=>s + (Number(p.amount) || 0), 0));
        if (storeCreditTotal > 0 && !customerId) throw bad('Store credit requires an identified customer.', 400);
        if (storeCreditTotal > totals.total + 0.005) throw bad('Store credit allocation cannot exceed the sale total.', 400);
        const remainingAfterStoreCredit = round2(totals.total - storeCreditTotal);
        const otherPayments = (rawPayments || []).filter((p)=>String(p.method).toLowerCase() !== 'store_credit');
        // validateAllocations enforces sum(allocations) === remaining exactly
        // (and, for a 'credit' allocation, that allowCredit + an identified,
        // non-blacklisted customer are both present) — nothing further to check here.
        const checkoutCustomer = customerId ? await tx.get(`SELECT id,is_blacklisted,credit_limit FROM customers WHERE id=?${lock}`, [
            customerId
        ]) : null;
        const allocations = remainingAfterStoreCredit > 0.005 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["validateAllocations"])(otherPayments, remainingAfterStoreCredit, {
            customer: checkoutCustomer,
            allowCredit
        }) : [];
        const paidCents = allocations.filter((a)=>a.method !== 'credit').reduce((s, a)=>s + a.cents, 0) + Math.round(storeCreditTotal * 100);
        const creditCents = allocations.filter((a)=>a.method === 'credit').reduce((s, a)=>s + a.cents, 0);
        let creditOverride = null;
        if (creditCents > 0 && Number(checkoutCustomer?.credit_limit) > 0) {
            // The customer row is locked above, so two checkouts cannot both approve
            // an exposure based on the same prior total.
            const due = await tx.get(`SELECT COALESCE(SUM(amount_due),0) AS amount FROM retail_sales
        WHERE customer_id=? AND status='COMPLETED'`, [
                customerId
            ]);
            const exposure = round2(due.amount);
            const creditAmount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromCents"])(creditCents);
            const limit = round2(checkoutCustomer.credit_limit);
            if (exposure + creditAmount > limit + 0.005) {
                const reason = String(creditOverrideReason || '').trim();
                if (!allowCreditOverride || reason.length < 8) throw Object.assign(new Error(`This sale would exceed the customer credit limit by Rs ${round2(exposure + creditAmount - limit).toFixed(2)}. A Manager or Owner must enter an override reason.`), {
                    status: 409,
                    code: 'credit_limit_exceeded',
                    exposure,
                    creditLimit: limit,
                    creditAmount
                });
                creditOverride = {
                    exposure,
                    creditAmount,
                    limit,
                    reason: reason.slice(0, 500)
                };
            }
        }
        const businessDayId = sale.business_day_id || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true
        });
        const locationId = sale.location_id || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx))?.id;
        // Deduct inventory line by line — FEFO for batch-tracked variants, exact
        // variant for NONE. issueStock rejects insufficient (incl. expired-excluded)
        // stock outright; nothing partial is left behind because the whole thing
        // is one transaction.
        const finalLines = await tx.all(`SELECT * FROM retail_sale_lines WHERE retail_sale_id = ? ORDER BY id`, [
            id
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, finalLines.map((line)=>line.variant_id), locationId);
        let cogsTotal = 0;
        for(let i = 0; i < finalLines.length; i++){
            const line = finalLines[i];
            const variant = await tx.get(`SELECT tracking_mode FROM product_variants WHERE id = ?`, [
                line.variant_id
            ]);
            // Respects active online-order reservations — a unit reserved by a
            // confirmed online order is not available for a POS sale to also take.
            // See lib/retail-reservations.js's file header for how this and
            // confirmOrder() serialize against each other without touching issueStock.
            const availableToSell = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getAvailableToSell"])(tx, line.variant_id, locationId);
            if (Number(line.quantity) > availableToSell + 0.0005) {
                throw Object.assign(new Error(`"${line.product_name_snapshot}" has ${availableToSell} available to sell (some units are reserved for online orders) — cannot sell ${line.quantity}.`), {
                    status: 409,
                    code: 'insufficient_stock'
                });
            }
            let applied;
            if (variant?.tracking_mode === 'serial') {
                // Exact serials, never FEFO/"any unit" — the cart line must name
                // exactly `quantity` serial numbers for a serial-tracked variant.
                const serialNumbers = sourceLines[i]?.serialNumbers || sourceLines[i]?.serial_numbers || [];
                if (serialNumbers.length !== Number(line.quantity)) {
                    throw bad(`"${line.product_name_snapshot}" is serial-tracked — select exactly ${Number(line.quantity)} serial number(s), got ${serialNumbers.length}.`, 400);
                }
                const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["allocateSerialsForSale"])(tx, {
                    variantId: line.variant_id,
                    locationId,
                    serialNumbers,
                    saleLineId: line.id,
                    referenceId: line.id,
                    businessDayId,
                    createdBy: cashierId,
                    reason: `Sale ${sale.sale_number || '#' + sale.id}`
                });
                applied = result.applied;
            } else {
                applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                    variantId: line.variant_id,
                    locationId,
                    quantity: line.quantity,
                    movementType: 'SALE',
                    referenceType: 'retail_sale_line',
                    referenceId: line.id,
                    reason: `Sale ${sale.sale_number || '#' + sale.id}`,
                    businessDayId,
                    createdBy: cashierId
                });
            }
            let lineCost = 0;
            for (const a of applied){
                const qty = Math.abs(Number(a.movement.quantity));
                lineCost = round2(lineCost + Number(a.movement.total_cost || 0));
                if (a.movement.batch_id) {
                    await tx.run(`INSERT INTO retail_sale_line_batches (retail_sale_line_id, batch_id, quantity) VALUES (?, ?, ?)`, [
                        line.id,
                        a.movement.batch_id,
                        qty
                    ]);
                }
            }
            await tx.run(`UPDATE retail_sale_lines SET unit_cost = ?, total_cost = ? WHERE id = ?`, [
                line.quantity > 0 ? lineCost / line.quantity : 0,
                lineCost,
                line.id
            ]);
            cogsTotal = round2(cogsTotal + lineCost);
        }
        for (const a of allocations){
            await tx.run(`INSERT INTO retail_sale_payments (retail_sale_id, method, amount, cash_tendered, change_given, reference, provider)
         VALUES (?, ?, ?, ?, ?, ?, ?)`, [
                id,
                a.method,
                a.amount,
                a.cashTenderedCents ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromCents"])(a.cashTenderedCents) : null,
                a.cashTenderedCents ? round2((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromCents"])(a.cashTenderedCents) - a.amount) : null,
                a.reference,
                a.provider
            ]);
        }
        if (storeCreditTotal > 0.005) {
            // Ledger + atomic balance check/lock only — this function never posts its
            // own journal (see its doc comment); the Dr 2030 leg is added below,
            // inside this sale's own compound journal.
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redeemStoreCredit"])(tx, {
                customerId,
                amount: storeCreditTotal,
                sourceType: 'retail_sale',
                sourceId: id,
                reason: `Redeemed at checkout — sale #${id}`,
                createdBy: cashierId
            });
            await tx.run(`INSERT INTO retail_sale_payments (retail_sale_id, method, amount) VALUES (?, 'store_credit', ?)`, [
                id,
                storeCreditTotal
            ]);
        }
        if (promoResult.appliedPromotions.length) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$promotions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["recordRetailPromotionRedemptions"])(tx, {
                appliedPromotions: promoResult.appliedPromotions,
                retailSaleId: id,
                customerPhone: promoResult.phone,
                channel: priceContext.channel
            });
        }
        if (loyaltyRedemption.points > 0) {
            // Ledger only, no journal leg — see file header of lib/retail-loyalty.js.
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redeemPoints"])(tx, {
                customerId,
                points: loyaltyRedemption.points,
                sourceType: 'retail_sale',
                sourceId: id,
                reason: `Redeemed at checkout — sale #${id}`,
                createdBy: cashierId
            });
        }
        // Earned on the FINAL net subtotal — after promotions, manual discount
        // and loyalty redemption all reduced it — never on gross.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["earnPointsForSale"])(tx, {
            customerId,
            netAmount: round2(totals.subtotal - totals.discount),
            sourceType: 'retail_sale',
            sourceId: id,
            createdBy: cashierId
        });
        const saleNumber = sale.sale_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'retail_sale',
            prefix: 'INV'
        });
        await postRetailSaleJournal(tx, {
            saleId: id,
            entryDate: null,
            businessDayId,
            createdBy: cashierId,
            payments: allocations.map((a)=>({
                    method: a.method,
                    amount: a.amount
                })),
            storeCreditAmount: storeCreditTotal,
            taxAmount: totals.tax,
            subtotalAfterDiscount: round2(totals.subtotal - totals.discount + deliveryFee),
            cogsTotal,
            customerId
        });
        await tx.run(`UPDATE retail_sales
       SET sale_number = ?, status = 'COMPLETED', customer_id = ?, cashier_id = ?, business_day_id = ?,
           subtotal = ?, discount_amount = ?, discount_reason = ?, tax_amount = ?, grand_total = ?,
           amount_paid = ?, amount_due = ?, cogs_total = ?, idempotency_key = ?, completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`, [
            saleNumber,
            customerId,
            cashierId ?? sale.cashier_id,
            businessDayId,
            totals.subtotal,
            totals.discount,
            discountReason ?? sale.discount_reason,
            totals.tax,
            totals.total,
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromCents"])(paidCents),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fromCents"])(creditCents),
            cogsTotal,
            idempotencyKey,
            id
        ]);
        await tx.run('UPDATE retail_sales SET channel=?,delivery_charge=? WHERE id=?', [
            priceContext.channel,
            deliveryFee,
            id
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["snapshotSaleWarranty"])(tx, id);
        if (creditOverride) {
            await tx.run(`INSERT INTO retail_credit_overrides
        (retail_sale_id,customer_id,credit_amount,exposure_before,credit_limit,reason,approved_by)
        VALUES (?,?,?,?,?,?,?)`, [
                id,
                customerId,
                creditOverride.creditAmount,
                creditOverride.exposure,
                creditOverride.limit,
                creditOverride.reason,
                cashierId
            ]);
        }
        // Outbox row in this transaction: it exists only if the sale commits.
        // Exchanges pass notify:false and report the net movement themselves.
        if (opts.notify !== false) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifySale"])(tx, {
                saleId: id,
                saleNumber,
                channel: priceContext.channel,
                payments: allocations,
                storeCreditAmount: storeCreditTotal,
                totalAmount: totals.total,
                cashierId: cashierId ?? sale.cashier_id
            });
        }
        // Synchronisation outbox (no-op on a standalone server). Unlike the
        // notification it is recorded for every sale, exchanges included.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["captureDocument"])(tx, 'retail_sale.completed', 'retail_sale', id);
        return getRetailSale(tx, id);
    });
}
async function checkoutNewSale(db, holdData, opts = {}) {
    await ensureRetailSalesSchema(db);
    if (opts.idempotencyKey) {
        const existing = await db.get(`SELECT id FROM retail_sales WHERE idempotency_key = ? AND status = 'COMPLETED'`, [
            opts.idempotencyKey
        ]);
        if (existing) return getRetailSale(db, existing.id);
    }
    return db.transaction(async (raw)=>{
        const tx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$transaction$2d$scope$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["transactionScope"])(raw);
        const held = await holdSale(tx, holdData);
        return checkoutSale(tx, held.id, opts);
    });
}
const RETAIL_SALE_SORTS = {
    completed_at: 's.completed_at',
    sale_number: 's.sale_number',
    grand_total: 's.grand_total',
    status: 's.status'
};
const RETAIL_SALE_SEARCH_COLUMNS = [
    's.sale_number',
    'c.name',
    'c.phone',
    'u.full_name'
];
async function listRetailSales(db, { status = null, cashierId = null, customerId = null, businessDayId = null, paymentMethod = null, from = null, to = null, minAmount = null, maxAmount = null, page = 1, pageSize = 50, exportAll = false, sort = '', dir = 'DESC', search = '' } = {}) {
    await ensureRetailSalesSchema(db);
    const voidExists = "EXISTS (SELECT 1 FROM retail_sale_audit a WHERE a.retail_sale_id = s.id AND a.event = 'VOIDED')";
    const conditions = [
        "s.status <> 'HELD'"
    ]; // history = completed/cancelled, not in-progress carts
    const params = [];
    if (status === 'VOIDED') {
        conditions.push(voidExists);
    } else if (status === 'COMPLETED') {
        conditions.push("s.status = 'COMPLETED'");
        conditions.push(`NOT ${voidExists}`);
    } else if (status) {
        conditions.push('s.status = ?');
        params.push(status);
    }
    if (cashierId) {
        conditions.push('s.cashier_id = ?');
        params.push(cashierId);
    }
    if (customerId) {
        conditions.push('s.customer_id = ?');
        params.push(customerId);
    }
    if (businessDayId) {
        conditions.push('s.business_day_id = ?');
        params.push(businessDayId);
    }
    if (from) {
        conditions.push('s.completed_at >= ?');
        params.push(from);
    }
    if (to) {
        conditions.push('s.completed_at <= ?');
        params.push(`${to} 23:59:59`);
    }
    if (minAmount != null && minAmount !== '' && Number.isFinite(Number(minAmount)) && Number(minAmount) >= 0) {
        conditions.push('s.grand_total >= ?');
        params.push(Number(minAmount));
    }
    if (maxAmount != null && maxAmount !== '' && Number.isFinite(Number(maxAmount)) && Number(maxAmount) >= 0) {
        conditions.push('s.grand_total <= ?');
        params.push(Number(maxAmount));
    }
    if (paymentMethod) {
        conditions.push('EXISTS (SELECT 1 FROM retail_sale_payments p WHERE p.retail_sale_id = s.id AND p.method = ?)');
        params.push(paymentMethod);
    }
    const searchClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["buildSearch"])(search, RETAIL_SALE_SEARCH_COLUMNS);
    if (searchClause.clause) {
        const barcode = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findByBarcode"])(db, search);
        const lineTerms = [
            `lower(COALESCE(sl.sku_snapshot,'')) LIKE ?`
        ];
        const lineParams = [
            `%${search.toLowerCase()}%`
        ];
        if (barcode?.variantId) {
            lineTerms.push('sl.variant_id=?');
            lineParams.push(barcode.variantId);
        } else if (barcode?.productId) {
            lineTerms.push('sl.variant_id IN (SELECT id FROM product_variants WHERE product_id=?)');
            lineParams.push(barcode.productId);
        }
        conditions.push(`(${searchClause.clause} OR EXISTS (SELECT 1 FROM retail_sale_lines sl WHERE sl.retail_sale_id=s.id AND (${lineTerms.join(' OR ')})))`);
        params.push(...searchClause.params, ...lineParams);
    }
    const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["paginateQuery"])(db, {
        columns: `s.*, u.full_name AS cashier_name, c.name AS customer_name, CASE WHEN ${voidExists} THEN 1 ELSE 0 END AS is_voided`,
        from: `retail_sales s LEFT JOIN users u ON u.id = s.cashier_id LEFT JOIN customers c ON c.id = s.customer_id`,
        where: conditions.join(' AND '),
        params,
        orderBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveOrderBy"])(sort, dir, RETAIL_SALE_SORTS, 'completed_at', 's.id'),
        page,
        pageSize,
        exportAll
    });
    result.rows = (result.rows || []).map((row)=>({
            ...row,
            is_voided: !!Number(row.is_voided)
        }));
    return result;
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/retail-public-price.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "publicPrice",
    ()=>publicPrice,
    "quoteFingerprint",
    ()=>quoteFingerprint
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
function publicPrice(price) {
    return price ? {
        unit_price: Number(price.unit_price),
        reason: 'Online price'
    } : null;
}
function quoteFingerprint(quote) {
    const prices = quote.pricing || quote.lines.map((line)=>({
            ...line.price,
            ...line
        }));
    return (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(JSON.stringify({
        lines: prices.map((line)=>[
                Number(line.variant_id),
                Number(line.quantity),
                Number(line.unit_price ?? line.price?.unit_price)
            ]).sort((a, b)=>a[0] - b[0]),
        subtotal: Number(quote.subtotal),
        discount: Number(quote.discount),
        tax: Number(quote.tax),
        delivery: Number(quote.delivery_charge || 0),
        total: Number(quote.total)
    })).digest('hex');
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-storefront.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "availableOnline",
    ()=>availableOnline,
    "cleanPublicLines",
    ()=>cleanPublicLines,
    "commerceError",
    ()=>commerceError,
    "deliveryFeeFromSettings",
    ()=>deliveryFeeFromSettings,
    "ensureOnlineStoreSettings",
    ()=>ensureOnlineStoreSettings,
    "money",
    ()=>money,
    "onlineSettings",
    ()=>onlineSettings,
    "publicCatalog",
    ()=>publicCatalog,
    "publicProduct",
    ()=>publicProduct,
    "quoteOnlineCart",
    ()=>quoteOnlineCart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-pricing.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-sales.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-public-price.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/public-image-url.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/storefront-seed-images.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
const commerceError = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const money = (n)=>Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const visible = "p.online_enabled=1 AND p.is_available=1 AND (p.category_id IS NULL OR (c.online_enabled=1 AND c.merchandising_active=1 AND c.is_active=1))";
const placeholders = (ids)=>ids.map(()=>'?').join(',');
const cashLabel = (n)=>`Rs ${Number(n || 0).toLocaleString('en-NP', {
        maximumFractionDigits: 0
    })}`;
async function ensureOnlineStoreSettings(db) {
    if (!db) return;
    for (const [column, type] of [
        [
            'delivery_fee_min',
            'NUMERIC(14,2) NOT NULL DEFAULT 0'
        ],
        [
            'delivery_fee_max',
            'NUMERIC(14,2) NOT NULL DEFAULT 0'
        ],
        [
            'smtp_host',
            'TEXT'
        ],
        [
            'smtp_port',
            'INTEGER'
        ],
        [
            'smtp_user',
            'TEXT'
        ],
        [
            'smtp_pass',
            'TEXT'
        ],
        [
            'smtp_from',
            'TEXT'
        ],
        [
            'smtp_secure',
            'INTEGER NOT NULL DEFAULT 0'
        ]
    ])await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_online_settings', column, type);
    try {
        await db.run(`UPDATE retail_online_settings SET delivery_fee_min=delivery_fee, delivery_fee_max=delivery_fee
       WHERE id=1 AND delivery_fee_min=0 AND delivery_fee_max=0 AND delivery_fee>0`);
    } catch  {}
}
function deliveryFeeFromSettings(settings, subtotalAfterDiscount = 0) {
    const legacy = Number(settings?.delivery_fee || 0);
    let min = Number(settings?.delivery_fee_min);
    let max = Number(settings?.delivery_fee_max);
    if (!Number.isFinite(min) || min < 0) min = Number.isFinite(legacy) ? legacy : 0;
    if (!Number.isFinite(max) || max < 0) max = Number.isFinite(legacy) ? legacy : min;
    // Legacy single fee still wins until an explicit range is saved.
    if (min === 0 && max === 0 && legacy > 0) {
        min = legacy;
        max = legacy;
    }
    if (max < min) [min, max] = [
        max,
        min
    ];
    const freeAt = settings?.free_delivery_threshold;
    if (freeAt != null && freeAt !== '' && Number(subtotalAfterDiscount) >= Number(freeAt)) {
        return {
            charge: 0,
            min: 0,
            max: 0,
            estimate: 'Free',
            is_range: false,
            free: true
        };
    }
    if (min === max) {
        return {
            charge: min,
            min,
            max,
            estimate: min ? cashLabel(min) : 'Free',
            is_range: false,
            free: min === 0
        };
    }
    return {
        charge: 0,
        min,
        max,
        estimate: `${cashLabel(min)} – ${cashLabel(max)}`,
        is_range: true,
        free: false
    };
}
async function onlineSettings(db) {
    await ensureOnlineStoreSettings(db);
    const settings = await db.get('SELECT * FROM retail_online_settings WHERE id=1');
    if (!settings || !Number(settings.enabled)) throw commerceError('Online shopping is currently unavailable.', 503);
    return settings;
}
async function availableOnline(db, ids, locationId) {
    if (!ids.length) return {};
    const stock = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSellableStockBulk"])(db, ids, {
        locationId
    });
    for (const id of ids)stock[id] = Number(stock[id] || 0);
    const reserved = await db.all(`SELECT variant_id,SUM(quantity) AS quantity FROM inventory_reservations WHERE location_id=? AND variant_id IN (${placeholders(ids)}) AND status='ACTIVE' AND (expires_at IS NULL OR expires_at>CURRENT_TIMESTAMP) GROUP BY variant_id`, [
        locationId,
        ...ids
    ]);
    for (const row of reserved)stock[row.variant_id] = Math.max(0, Number(stock[row.variant_id] || 0) - Number(row.quantity));
    return stock;
}
async function publicCatalog(db, { query = '', category = '', brand = '', page = 1, sort = 'featured', attributes = '', min_price = '', max_price = '', availability = '' } = {}, { customerId = null } = {}) {
    const settings = await onlineSettings(db), size = 24, offset = (Math.min(1000, Math.max(1, Math.trunc(Number(page)) || 1)) - 1) * size;
    const pricedFilter = min_price !== '' || max_price !== '' || [
        'price_asc',
        'price_desc'
    ].includes(sort) || availability === 'in_stock';
    if ([
        min_price,
        max_price
    ].some((p)=>p !== '' && (!Number.isFinite(Number(p)) || Number(p) < 0))) throw commerceError('Enter a valid price range.');
    const clauses = [
        visible
    ], args = [];
    const q = String(query).trim().slice(0, 100);
    // PostgreSQL uses its full-text index; SQLite (local development) falls back to LIKE.
    if (q) {
        if (db.driver === 'postgres') {
            clauses.push("(to_tsvector('simple',COALESCE(p.online_title,p.name)||' '||COALESCE(p.brand,'')||' '||COALESCE(p.online_summary,'')) @@ plainto_tsquery('simple',?) OR to_tsvector('simple',COALESCE(c.name,'')) @@ plainto_tsquery('simple',?) OR EXISTS(SELECT 1 FROM product_variants sv WHERE sv.product_id=p.id AND sv.merchandising_active=1 AND (to_tsvector('simple',COALESCE(sv.variant_name,'')) @@ plainto_tsquery('simple',?) OR EXISTS(SELECT 1 FROM variant_attribute_values va JOIN product_attributes a ON a.id=va.attribute_id JOIN product_attribute_values av ON av.id=va.attribute_value_id WHERE va.variant_id=sv.id AND a.online_filter=1 AND to_tsvector('simple',av.value) @@ plainto_tsquery('simple',?)))))");
            args.push(q, q, q, q);
        } else {
            clauses.push("(lower(COALESCE(p.online_title,p.name)||' '||COALESCE(p.brand,'')||' '||COALESCE(p.online_summary,'')) LIKE ? OR lower(COALESCE(c.name,'')) LIKE ? OR EXISTS(SELECT 1 FROM product_variants sv WHERE sv.product_id=p.id AND sv.merchandising_active=1 AND (lower(COALESCE(sv.variant_name,'')) LIKE ? OR EXISTS(SELECT 1 FROM variant_attribute_values va JOIN product_attributes a ON a.id=va.attribute_id JOIN product_attribute_values av ON av.id=va.attribute_value_id WHERE va.variant_id=sv.id AND a.online_filter=1 AND lower(av.value) LIKE ?))))");
            const like = `%${q.toLowerCase()}%`;
            args.push(like, like, like, like);
        }
    }
    const filters = [
        ...new Set(String(attributes).split(',').filter(Boolean).map(Number))
    ];
    if (filters.length > 6 || filters.some((id)=>!Number.isSafeInteger(id) || id < 1)) throw commerceError('Choose at most six valid filters.');
    if (filters.length) {
        clauses.push(`EXISTS(SELECT 1 FROM product_variants fv WHERE fv.product_id=p.id AND fv.merchandising_active=1 AND (SELECT COUNT(DISTINCT va.attribute_value_id) FROM variant_attribute_values va JOIN product_attributes a ON a.id=va.attribute_id WHERE va.variant_id=fv.id AND a.online_filter=1 AND va.attribute_value_id IN (${placeholders(filters)}))=?)`);
        args.push(...filters, filters.length);
    }
    if (category) {
        clauses.push('c.id=?');
        args.push(Number(category) || -1);
    }
    if (brand) {
        clauses.push('p.brand=?');
        args.push(String(brand).slice(0, 100));
    }
    const rows = await db.all(`SELECT p.id,COALESCE(p.online_title,p.name) AS title,p.online_slug AS slug,p.online_summary AS summary,p.brand,c.name AS category,p.image_url AS fallback_image,
    v.id AS variant_id,v.mrp,(SELECT id FROM retail_product_media m WHERE m.product_id=p.id ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1) AS image_id,(SELECT url FROM retail_product_media m WHERE m.product_id=p.id ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1) AS image
    FROM products p LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) JOIN product_variants v ON v.id=(SELECT sv.id FROM product_variants sv WHERE sv.product_id=p.id AND sv.merchandising_active=1 ORDER BY sv.is_default DESC,sv.id LIMIT 1)
    WHERE ${clauses.join(' AND ')} ORDER BY ${sort === 'name' ? 'p.name,p.id' : 'p.featured DESC,p.online_sort,p.id DESC'} LIMIT ? OFFSET ?`, [
        ...args,
        pricedFilter ? 1001 : size + 1,
        pricedFilter ? 0 : offset
    ]);
    if (pricedFilter && rows.length > 1000) throw commerceError('Narrow your search or category to 1,000 products before filtering by price or availability.');
    const candidates = pricedFilter ? rows : rows.slice(0, size), prices = [];
    for(let i = 0; i < candidates.length; i += 200)prices.push(...await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveRetailPrices"])(db, candidates.slice(i, i + 200).map((r)=>({
            variant_id: r.variant_id,
            quantity: 1
        })), {
        channel: 'online',
        customerId
    }));
    const location = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db), stock = await availableOnline(db, candidates.map((r)=>r.variant_id), location.id);
    const priceMap = new Map(prices.map((p)=>[
            p.variant_id,
            p.unit_price
        ]));
    let products = candidates.map(({ image_id, fallback_image, ...row })=>({
            ...row,
            image: /^\/(?:uploads|api\/media)\/(?:products|menu)\//.test(row.image || '') ? `/api/storefront/image?id=${image_id}&w=480` : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(row.image || fallback_image) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fallbackStorefrontImage"])(row.title),
            available: stock[row.variant_id] || 0,
            price: priceMap.get(Number(row.variant_id))
        })), hasMore = rows.length > size;
    if (pricedFilter) {
        products = products.filter((p)=>(min_price === '' || p.price >= Number(min_price)) && (max_price === '' || p.price <= Number(max_price)) && (availability !== 'in_stock' || p.available > 0));
        if ([
            'price_asc',
            'price_desc'
        ].includes(sort)) products.sort((a, b)=>(sort === 'price_asc' ? a.price - b.price : b.price - a.price) || a.id - b.id);
        hasMore = products.length > offset + size;
        products = products.slice(offset, offset + size);
    }
    // Only categories that currently hold a listed product, so the filter follows the catalogue.
    const categories = await db.all(`SELECT c.id,c.name FROM product_categories c WHERE EXISTS(SELECT 1 FROM products p WHERE COALESCE(p.online_category_id,p.category_id)=c.id AND ${visible} AND EXISTS(SELECT 1 FROM product_variants v WHERE v.product_id=p.id AND v.merchandising_active=1)) ORDER BY c.display_order,c.name LIMIT 200`);
    const brands = await db.all(`SELECT DISTINCT p.brand FROM products p LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE ${visible} AND p.brand IS NOT NULL ORDER BY p.brand LIMIT 200`);
    const facets = await db.all(db.driver === 'postgres' ? `SELECT a.id,a.name,fv.id AS value_id,fv.value,fv.swatch FROM (SELECT id,name,display_order FROM product_attributes WHERE online_filter=1 ORDER BY display_order,id LIMIT 6) a CROSS JOIN LATERAL (SELECT av.id,av.value,av.swatch FROM product_attribute_values av WHERE av.attribute_id=a.id AND EXISTS(SELECT 1 FROM variant_attribute_values va JOIN product_variants v ON v.id=va.variant_id JOIN products p ON p.id=v.product_id LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE va.attribute_value_id=av.id AND v.merchandising_active=1 AND ${visible}) ORDER BY av.display_order,av.id LIMIT 40) fv ORDER BY a.display_order,a.id` : `SELECT id,name,value_id,value,swatch FROM (SELECT a.id,a.name,a.display_order,av.id AS value_id,av.value,av.swatch,ROW_NUMBER() OVER (PARTITION BY a.id ORDER BY av.display_order,av.id) AS rn FROM (SELECT id,name,display_order FROM product_attributes WHERE online_filter=1 ORDER BY display_order,id LIMIT 6) a JOIN product_attribute_values av ON av.attribute_id=a.id WHERE EXISTS(SELECT 1 FROM variant_attribute_values va JOIN product_variants v ON v.id=va.variant_id JOIN products p ON p.id=v.product_id LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE va.attribute_value_id=av.id AND v.merchandising_active=1 AND ${visible})) ranked WHERE rn<=40 ORDER BY display_order,id,rn`);
    return {
        products,
        has_more: hasMore,
        categories,
        facets,
        brands: brands.map((r)=>r.brand),
        store: {
            name: settings.store_name,
            brand_color: settings.brand_color,
            logo_url: settings.logo_url,
            contact_text: settings.contact_text,
            hero_text: settings.hero_text,
            pickup_instructions: settings.pickup_instructions,
            return_policy: settings.return_policy
        }
    };
}
async function publicProduct(db, slug, { page = 1, customerId = null, preview = false } = {}) {
    const settings = preview ? await db.get('SELECT * FROM retail_online_settings WHERE id=1') : await onlineSettings(db);
    const p = await db.get(`SELECT p.id,COALESCE(p.online_title,p.name) AS title,p.online_slug AS slug,p.brand,p.online_summary AS summary,p.online_description AS description,p.seo_title,p.seo_description,p.image_url FROM products p LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE ${preview ? 'p.is_available=1' : visible} AND (p.online_slug=? OR CAST(p.id AS TEXT)=?)`, [
        String(slug).slice(0, 160),
        String(slug).slice(0, 160)
    ]);
    if (!p) throw commerceError('Product not found.', 404);
    const rows = await db.all('SELECT id,variant_name,mrp FROM product_variants WHERE product_id=? AND merchandising_active=1 ORDER BY id LIMIT 101 OFFSET ?', [
        p.id,
        (Math.min(10, Math.max(1, Math.trunc(Number(page)) || 1)) - 1) * 100
    ]);
    const variants = rows.slice(0, 100), ids = variants.map((v)=>Number(v.id)), loc = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db);
    const prices = ids.length ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveRetailPrices"])(db, ids.map((id)=>({
            variant_id: id,
            quantity: 1
        })), {
        channel: 'online',
        customerId
    }) : [];
    const stock = await availableOnline(db, ids, loc.id);
    const attrs = ids.length ? await db.all(`SELECT va.variant_id,a.name,av.value,av.swatch FROM variant_attribute_values va JOIN product_attributes a ON a.id=va.attribute_id JOIN product_attribute_values av ON av.id=va.attribute_value_id WHERE va.variant_id IN (${placeholders(ids)}) ORDER BY a.display_order,a.id,av.display_order,av.id`, ids) : [];
    const images = await db.all('SELECT id,variant_id,url,alt FROM retail_product_media WHERE product_id=? ORDER BY is_primary DESC,display_order,id LIMIT 100', [
        p.id
    ]);
    const displayImages = images.map(({ id, ...image })=>({
            ...image,
            url: !preview && /^\/(?:uploads|api\/media)\/(?:products|menu)\//.test(image.url) ? `/api/storefront/image?id=${id}&w=960` : image.url
        }));
    if (!displayImages.length) {
        const fallback = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(p.image_url) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fallbackStorefrontImage"])(p.title);
        if (fallback) displayImages.push({
            variant_id: null,
            url: fallback,
            alt: p.title
        });
    }
    return {
        ...p,
        return_policy: settings.return_policy,
        images: displayImages,
        has_more: rows.length > 100,
        variants: variants.map((v)=>({
                ...v,
                price: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publicPrice"])(prices.find((p)=>p.variant_id === Number(v.id))),
                available: Math.max(0, stock[v.id] || 0),
                attributes: attrs.filter((a)=>Number(a.variant_id) === Number(v.id)).map(({ name, value, swatch })=>({
                        name,
                        value,
                        swatch
                    }))
            }))
    };
}
function cleanPublicLines(raw) {
    if (!Array.isArray(raw) || !raw.length || raw.length > 50) throw commerceError('Choose between 1 and 50 items.');
    const totals = new Map();
    for (const row of raw){
        if (!row || typeof row !== 'object' || Array.isArray(row)) throw commerceError('Choose valid cart items.');
        const id = Number(row.variant_id ?? row.variantId), quantity = Number(row.quantity);
        if (!Number.isSafeInteger(id) || id <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw commerceError('Choose a valid item and quantity from 1 to 99.');
        totals.set(id, (totals.get(id) || 0) + quantity);
    }
    return [
        ...totals
    ].sort((a, b)=>a[0] - b[0]).map(([variant_id, quantity])=>{
        if (quantity > 99) throw commerceError('Maximum 99 of each item.');
        return {
            variant_id,
            quantity
        };
    });
}
async function quoteOnlineCart(db, input, { customerId = null } = {}) {
    const settings = await onlineSettings(db), lines = cleanPublicLines(input.lines), ids = lines.map((l)=>l.variant_id);
    const productRows = await db.all(`SELECT v.id AS variant_id,COALESCE(p.online_title,p.name) AS title,v.variant_name,p.image_url,
    COALESCE((SELECT m.id FROM retail_product_media m WHERE m.product_id=p.id AND m.variant_id=v.id ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1),(SELECT m.id FROM retail_product_media m WHERE m.product_id=p.id AND m.variant_id IS NULL ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1)) AS image_id,
    COALESCE((SELECT m.url FROM retail_product_media m WHERE m.product_id=p.id AND m.variant_id=v.id ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1),(SELECT m.url FROM retail_product_media m WHERE m.product_id=p.id AND m.variant_id IS NULL ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1),p.image_url) AS image
    FROM product_variants v JOIN products p ON p.id=v.product_id LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE v.id IN (${placeholders(ids)}) AND v.merchandising_active=1 AND ${visible}`, ids);
    const products = productRows.map(({ image_id, image_url, image, ...row })=>({
            ...row,
            image: image_id && /^\/(?:uploads|api\/media)\/(?:products|menu)\//.test(image || '') ? `/api/storefront/image?id=${image_id}&w=480` : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(image || image_url) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fallbackStorefrontImage"])(row.title)
        }));
    if (products.length !== ids.length) throw commerceError('An item is no longer available.', 409);
    const type = input.fulfillment_type || 'PICKUP';
    if (![
        'PICKUP',
        'DELIVERY'
    ].includes(type) || type === 'DELIVERY' && !Number(settings.delivery_enabled)) throw commerceError('This delivery option is unavailable.');
    const coupon = String(input.coupon_code || '').trim().slice(0, 80);
    const quote = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteRetailSale"])(db, {
        lines,
        customer_id: customerId,
        coupon_code: coupon
    }, {
        channel: 'online'
    });
    const delivery = type === 'DELIVERY' ? deliveryFeeFromSettings(settings, quote.subtotal - quote.discount) : {
        charge: 0,
        min: 0,
        max: 0,
        estimate: null,
        is_range: false,
        free: true
    };
    const fee = delivery.charge;
    const location = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db), stock = await availableOnline(db, ids, location.id);
    return {
        quote_token: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteFingerprint"])({
            ...quote,
            delivery_charge: fee,
            total: money(quote.total + fee)
        }),
        subtotal: money(quote.subtotal + quote.promoDiscount),
        discount: money(quote.discount + quote.promoDiscount),
        tax: quote.tax,
        delivery_charge: fee,
        delivery_fee_min: delivery.min,
        delivery_fee_max: delivery.max,
        delivery_estimate: type === 'DELIVERY' ? delivery.estimate : null,
        delivery_is_range: !!delivery.is_range,
        total: money(quote.total + fee),
        coupon_code: coupon,
        fulfillment_type: type,
        location_id: location.id,
        lines: lines.map((l)=>({
                ...l,
                ...products.find((p)=>Number(p.variant_id) === l.variant_id),
                discount: Number(quote.line_totals.find((t)=>Number(t.variant_id) === l.variant_id)?.discount_amount || 0),
                line_total: Number(quote.line_totals.find((t)=>Number(t.variant_id) === l.variant_id)?.net_amount || 0),
                price: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publicPrice"])(quote.pricing.find((p)=>p.variant_id === l.variant_id)),
                available: stock[l.variant_id] || 0
            })),
        promotions: quote.applied_promotions.map((p)=>({
                name: p.name,
                discount: p.discount
            })),
        conflicts: lines.filter((l)=>l.quantity > (stock[l.variant_id] || 0)).map(()=>'This item is no longer available.'),
        delivery_enabled: !!Number(settings.delivery_enabled),
        payment_methods: Number(settings.manual_payment_enabled) ? [
            'cash',
            'online'
        ] : [
            'cash'
        ],
        payment_instructions: settings.payment_instructions,
        pickup_instructions: settings.pickup_instructions
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/retail-public-security.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "assertStoreOrigin",
    ()=>assertStoreOrigin,
    "cookieOptions",
    ()=>cookieOptions,
    "cookieValue",
    ()=>cookieValue,
    "createCustomerInvite",
    ()=>createCustomerInvite,
    "customerSession",
    ()=>customerSession,
    "findProfileUsernameForRecovery",
    ()=>findProfileUsernameForRecovery,
    "hashToken",
    ()=>hashToken,
    "issueProfileResetLink",
    ()=>issueProfileResetLink,
    "newSecret",
    ()=>newSecret,
    "normalizeRecoveryPhone",
    ()=>normalizeRecoveryPhone,
    "publicBody",
    ()=>publicBody,
    "rateLimitStore",
    ()=>rateLimitStore,
    "registerCustomerProfile",
    ()=>registerCustomerProfile,
    "resetCustomerProfilePassword",
    ()=>resetCustomerProfilePassword,
    "saveProfileRecoveryPhone",
    ()=>saveProfileRecoveryPhone,
    "storeIdentity",
    ()=>storeIdentity
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/bcryptjs/index.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-storefront.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$customer$2d$profile$2d$settings$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/customer-profile-settings.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
const hashToken = (value)=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(String(value)).digest('hex');
const newSecret = ()=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(32).toString('hex');
const cookieOptions = {
    httpOnly: true,
    sameSite: 'strict',
    secure: ("TURBOPACK compile-time value", "development") === 'production',
    path: '/'
};
function cookieValue(request, name) {
    return request.cookies?.get(name)?.value || null;
}
function assertStoreOrigin(request) {
    const url = new URL(request.url);
    // Next may normalize request.url to localhost. Host retains the browser's actual authority.
    // Behind TLS termination configure NEXT_PUBLIC_SITE_URL; do not trust arbitrary forwarded headers.
    const expected = ("TURBOPACK compile-time truthy", 1) ? new URL(("TURBOPACK compile-time value", "http://127.0.0.1:3005")).origin : "TURBOPACK unreachable";
    if (request.headers.get('origin') !== expected) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Request origin is not allowed.', 403);
}
async function publicBody(request) {
    assertStoreOrigin(request);
    if (Number(request.headers.get('content-length') || 0) > 32768) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Request is too large.', 413);
    const reader = request.body?.getReader();
    if (!reader) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Invalid request.');
    let size = 0;
    const chunks = [];
    try {
        while(true){
            const { done, value } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > 32768) {
                await reader.cancel();
                throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Request is too large.', 413);
            }
            chunks.push(Buffer.from(value));
        }
    } finally{
        reader.releaseLock();
    }
    try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
        return body;
    } catch  {
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Invalid request.');
    }
}
async function rateLimitStore(db, bucket, limit = 60, seconds = 60) {
    const start = Math.floor(Date.now() / (seconds * 1000));
    const row = await db.get(`INSERT INTO retail_public_limits(bucket,window_start,hits) VALUES (?,?,1)
    ON CONFLICT(bucket) DO UPDATE SET window_start=excluded.window_start,hits=CASE WHEN retail_public_limits.window_start=excluded.window_start THEN retail_public_limits.hits+1 ELSE 1 END RETURNING hits`, [
        hashToken(bucket),
        start
    ]);
    if (Number(row.hits) > limit) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Too many requests. Please try again shortly.', 429);
}
async function storeIdentity(db, request) {
    const token = cookieValue(request, 'shop99_customer');
    const account = token && /^[a-f0-9]{64}$/.test(token) && await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$customer$2d$profile$2d$settings$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["customerProfilesEnabled"])(db) ? await db.get(`SELECT a.id,a.customer_id,c.name,c.loyalty_points_balance,c.store_credit_balance FROM retail_customer_sessions s JOIN retail_customer_accounts a ON a.id=s.account_id JOIN customers c ON c.id=a.customer_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP AND a.active=1`, [
        hashToken(token)
    ]) : null;
    const guest = cookieValue(request, 'shop99_guest');
    return {
        customerId: account?.customer_id || null,
        account: account ? {
            name: account.name,
            loyalty_points: Number(account.loyalty_points_balance || 0),
            store_credit: Number(account.store_credit_balance || 0)
        } : null,
        ownerHash: account ? hashToken('customer:' + account.customer_id) : guest && /^[a-f0-9]{64}$/.test(guest) ? hashToken(guest) : null
    };
}
async function createCustomerInvite(db, customerId, actorId) {
    if (!await db.get('SELECT id FROM customers WHERE id=?', [
        customerId
    ])) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Customer not found.', 404);
    if (await db.get('SELECT id FROM retail_customer_accounts WHERE customer_id=?', [
        customerId
    ])) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('This customer already has an online account.', 409);
    const token = newSecret();
    await db.run('INSERT INTO retail_customer_invites(customer_id,token_hash,expires_at,created_by) VALUES (?,?,?,?)', [
        customerId,
        hashToken(token),
        new Date(Date.now() + 86400000).toISOString(),
        actorId
    ]);
    return {
        activation_code: token,
        expires_in_hours: 24
    };
}
function profileUsername(input) {
    return String(input.username || '').trim().toLowerCase();
}
function validUsername(username) {
    return /^[a-z0-9_.@+-]{3,100}$/.test(username);
}
function newProfilePassword(value) {
    const password = String(value || '');
    if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Use a password of at least 12 characters and at most 72 UTF-8 bytes.');
    }
    return password;
}
function normalizeRecoveryPhone(value) {
    const phone = String(value || '').trim().replace(/[\s()-]/g, '');
    const international = /^9\d{9}$/.test(phone) ? '+977' + phone : phone;
    if (!/^\+[1-9]\d{7,14}$/.test(international)) {
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Enter a Nepal mobile number or include your country code.');
    }
    return international;
}
function hasRecoveryPhone(account, phone) {
    const savedPhone = account?.recovery_phone || account?.phone;
    if (!savedPhone) return false;
    try {
        return normalizeRecoveryPhone(savedPhone) === phone;
    } catch  {
        return false;
    }
}
async function findProfileUsernameForRecovery(db, input) {
    const phone = normalizeRecoveryPhone(input.phone);
    const name = String(input.name || '').trim();
    if (!name || name.length > 100) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Enter the customer’s full name.');
    const candidates = await db.all(`
    SELECT a.username,a.customer_id,a.recovery_phone,c.phone
    FROM retail_customer_accounts a JOIN customers c ON c.id=a.customer_id
    WHERE LOWER(TRIM(c.name))=LOWER(?) AND a.active=1
  `, [
        name
    ]);
    const matches = candidates.filter((account)=>hasRecoveryPhone(account, phone));
    if (matches.length !== 1) {
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])(matches.length ? 'More than one profile matches. Resolve the duplicate before sharing a username.' : 'No active profile matches that name and phone number.', matches.length ? 409 : 404);
    }
    return {
        username: matches[0].username,
        customerId: matches[0].customer_id,
        phone
    };
}
async function registerCustomerProfile(db, input) {
    const username = profileUsername(input);
    const name = String(input.name || '').trim();
    const password = newProfilePassword(input.password);
    if (!validUsername(username)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Enter a valid username of 3–100 characters.');
    if (!name || name.length > 100) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Enter a name of up to 100 characters.');
    const phone = normalizeRecoveryPhone(input.phone);
    const passwordHash = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].hash(password, 12);
    const token = newSecret();
    await db.transaction(async (tx)=>{
        const customer = await tx.run('INSERT INTO customers(name) VALUES (?)', [
            name
        ]);
        const account = await tx.get(`
      INSERT INTO retail_customer_accounts(customer_id,username,password_hash,recovery_phone)
      VALUES (?,?,?,?) ON CONFLICT(username) DO NOTHING RETURNING id
    `, [
            customer.lastInsertRowid,
            username,
            passwordHash,
            phone
        ]);
        if (!account) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('That username is unavailable.', 409);
        await createProfileSession(tx, account.id, token);
    });
    return token;
}
async function issueProfileResetLink(db, input) {
    const username = profileUsername(input);
    if (!validUsername(username)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Enter a valid username.');
    const phone = normalizeRecoveryPhone(input.phone);
    const account = await db.get(`
    SELECT a.id,a.customer_id,a.recovery_phone,c.phone
    FROM retail_customer_accounts a JOIN customers c ON c.id=a.customer_id
    WHERE a.username=? AND a.active=1${db.driver === 'postgres' ? ' FOR UPDATE OF a' : ''}
  `, [
        username
    ]);
    if (!hasRecoveryPhone(account, phone)) {
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('No active profile matches that username and phone number.', 404);
    }
    const token = newSecret();
    await db.run('UPDATE retail_customer_accounts SET reset_token_hash=?,reset_expires_at=? WHERE id=?', [
        hashToken(token),
        Math.floor(Date.now() / 1000) + 1800,
        account.id
    ]);
    return {
        token,
        customerId: account.customer_id,
        phone
    };
}
async function resetCustomerProfilePassword(db, input) {
    const token = String(input.reset_token || '');
    const password = newProfilePassword(input.password);
    const invalid = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('This reset link is invalid or expired. Ask the store for a new link.', 400);
    if (!/^[a-f0-9]{64}$/.test(token)) throw invalid();
    const tokenHash = hashToken(token);
    const account = await db.get('SELECT id FROM retail_customer_accounts WHERE reset_token_hash=? AND reset_expires_at>? AND active=1', [
        tokenHash,
        Math.floor(Date.now() / 1000)
    ]);
    if (!account) throw invalid();
    const passwordHash = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].hash(password, 12);
    await db.transaction(async (tx)=>{
        const updated = await tx.get(`
      UPDATE retail_customer_accounts SET password_hash=?,reset_token_hash=NULL,reset_expires_at=NULL
      WHERE id=? AND reset_token_hash=? AND reset_expires_at>? AND active=1 RETURNING id
    `, [
            passwordHash,
            account.id,
            tokenHash,
            Math.floor(Date.now() / 1000)
        ]);
        if (!updated) throw invalid();
        await tx.run('DELETE FROM retail_customer_sessions WHERE account_id=?', [
            account.id
        ]);
    });
}
async function saveProfileRecoveryPhone(db, request, input) {
    const identity = await storeIdentity(db, request);
    if (!identity.customerId) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Sign in to update your recovery phone.', 401);
    await rateLimitStore(db, 'recovery-phone:' + identity.customerId, 8, 900);
    const phone = normalizeRecoveryPhone(input.phone);
    const account = await db.get('SELECT id,password_hash FROM retail_customer_accounts WHERE customer_id=? AND active=1', [
        identity.customerId
    ]);
    const password = String(input.password || '');
    if (!account || password.length > 128 || !await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].compare(password, account.password_hash)) {
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('The password is incorrect.', 400);
    }
    const updated = await db.get(`
    UPDATE retail_customer_accounts SET recovery_phone=?,reset_token_hash=NULL,reset_expires_at=NULL
    WHERE id=? AND password_hash=? AND active=1 RETURNING id
  `, [
        phone,
        account.id,
        account.password_hash
    ]);
    if (!updated) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Sign in again to update your recovery phone.', 401);
}
function createProfileSession(db, accountId, token) {
    return db.run('INSERT INTO retail_customer_sessions(token_hash,account_id,expires_at) VALUES (?,?,?)', [
        hashToken(token),
        accountId,
        new Date(Date.now() + 7 * 86400000).toISOString()
    ]);
}
async function customerSession(db, input) {
    const username = String(input.username || '').trim().toLowerCase(), password = String(input.password || '');
    if (!/^[a-z0-9_.@+-]{3,100}$/.test(username) || password.length < 12 || password.length > 128) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Use a valid username and a password of 12–128 characters.');
    await rateLimitStore(db, 'account:' + username, 10, 900);
    let account;
    if (input.action === 'activate') {
        const encoded = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].hash(password, 12);
        account = await db.transaction(async (tx)=>{
            const invite = await tx.get(`SELECT * FROM retail_customer_invites WHERE token_hash=? AND used_at IS NULL AND expires_at>CURRENT_TIMESTAMP${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [
                hashToken(input.activation_code || '')
            ]);
            if (!invite) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Activation code is invalid or expired.', 403);
            if (await tx.get('SELECT id FROM retail_customer_accounts WHERE username=? OR customer_id=?', [
                username,
                invite.customer_id
            ])) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Account already exists or username is unavailable.', 409);
            const id = (await tx.run('INSERT INTO retail_customer_accounts(customer_id,username,password_hash) VALUES (?,?,?)', [
                invite.customer_id,
                username,
                encoded
            ])).lastInsertRowid;
            await tx.run('UPDATE retail_customer_invites SET used_at=CURRENT_TIMESTAMP WHERE customer_id=? AND used_at IS NULL', [
                invite.customer_id
            ]);
            return {
                id
            };
        });
    } else {
        account = await db.get('SELECT id,password_hash FROM retail_customer_accounts WHERE username=? AND active=1', [
            username
        ]);
        const valid = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].compare(password, account?.password_hash || '$2b$12$KIX0JLbbUZjLrDyPSUlDUeDqrJiMk6SVFkUTpiZCu48NvwuYdGZ9y');
        if (!account || !valid) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Username or password is incorrect.', 401);
    }
    const token = newSecret();
    await db.transaction(async (tx)=>{
        const current = await tx.get(`SELECT password_hash FROM retail_customer_accounts WHERE id=? AND active=1${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [
            account.id
        ]);
        if (!current || account.password_hash && current.password_hash !== account.password_hash) {
            throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Username or password is incorrect.', 401);
        }
        await createProfileSession(tx, account.id, token);
    });
    return token;
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/components/store/storefront.jsx [app-rsc] (client reference proxy) <module evaluation>", ((__turbopack_context__) => {
"use strict";

// This file is generated by next-core EcmascriptClientReferenceModule.
__turbopack_context__.s([
    "Account",
    ()=>Account,
    "Cart",
    ()=>Cart,
    "Catalog",
    ()=>Catalog,
    "Orders",
    ()=>Orders,
    "Product",
    ()=>Product,
    "storeFetch",
    ()=>storeFetch
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const Account = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Account() from the server but Account is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx <module evaluation>", "Account");
const Cart = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Cart() from the server but Cart is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx <module evaluation>", "Cart");
const Catalog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Catalog() from the server but Catalog is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx <module evaluation>", "Catalog");
const Orders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Orders() from the server but Orders is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx <module evaluation>", "Orders");
const Product = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Product() from the server but Product is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx <module evaluation>", "Product");
const storeFetch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call storeFetch() from the server but storeFetch is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx <module evaluation>", "storeFetch");
}),
"[project]/Desktop/99shop-system-main/components/store/storefront.jsx [app-rsc] (client reference proxy)", ((__turbopack_context__) => {
"use strict";

// This file is generated by next-core EcmascriptClientReferenceModule.
__turbopack_context__.s([
    "Account",
    ()=>Account,
    "Cart",
    ()=>Cart,
    "Catalog",
    ()=>Catalog,
    "Orders",
    ()=>Orders,
    "Product",
    ()=>Product,
    "storeFetch",
    ()=>storeFetch
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const Account = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Account() from the server but Account is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx", "Account");
const Cart = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Cart() from the server but Cart is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx", "Cart");
const Catalog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Catalog() from the server but Catalog is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx", "Catalog");
const Orders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Orders() from the server but Orders is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx", "Orders");
const Product = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Product() from the server but Product is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx", "Product");
const storeFetch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call storeFetch() from the server but storeFetch is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/store/storefront.jsx", "storeFetch");
}),
"[project]/Desktop/99shop-system-main/components/store/storefront.jsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$store$2f$storefront$2e$jsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/store/storefront.jsx [app-rsc] (client reference proxy) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$store$2f$storefront$2e$jsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/store/storefront.jsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$store$2f$storefront$2e$jsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),
"[project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx [app-rsc] (client reference proxy) <module evaluation>", ((__turbopack_context__) => {
"use strict";

// This file is generated by next-core EcmascriptClientReferenceModule.
__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const __TURBOPACK__default__export__ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call the default export of [project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx <module evaluation> from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx <module evaluation>", "default");
}),
"[project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx [app-rsc] (client reference proxy)", ((__turbopack_context__) => {
"use strict";

// This file is generated by next-core EcmascriptClientReferenceModule.
__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const __TURBOPACK__default__export__ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call the default export of [project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx from the server, but it's on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx", "default");
}),
"[project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$storefront$2f$product$2d$reviews$2e$jsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__$3c$module__evaluation$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx [app-rsc] (client reference proxy) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$storefront$2f$product$2d$reviews$2e$jsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$storefront$2f$product$2d$reviews$2e$jsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),
"[project]/Desktop/99shop-system-main/lib/retail-online-orders.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/** Online orders orchestrate canonical quote, reservations and sale posting in one transaction. */ __turbopack_context__.s([
    "ORDER_SOURCES",
    ()=>ORDER_SOURCES,
    "ORDER_STATUSES",
    ()=>ORDER_STATUSES,
    "PAYMENT_STATUSES",
    ()=>PAYMENT_STATUSES,
    "cancelOnlineOrder",
    ()=>cancelOnlineOrder,
    "confirmOrder",
    ()=>confirmOrder,
    "createOnlineOrder",
    ()=>createOnlineOrder,
    "ensureRetailOnlineOrderSchema",
    ()=>ensureRetailOnlineOrderSchema,
    "fulfillOrder",
    ()=>fulfillOrder,
    "getOnlineOrder",
    ()=>getOnlineOrder,
    "listOnlineOrders",
    ()=>listOnlineOrders,
    "updateOnlineOrderStatus",
    ()=>updateOnlineOrderStatus
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-reservations.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$transaction$2d$scope$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/transaction-scope.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-sales.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-public-price.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/transaction-notifications.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const ORDER_SOURCES = [
    'WEBSITE',
    'MANUAL_ONLINE'
];
const ORDER_STATUSES = [
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'READY',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
];
const PAYMENT_STATUSES = [
    'UNPAID',
    'PENDING',
    'PARTIAL',
    'PAID',
    'REFUNDED'
];
const TERMINAL_STATUSES = new Set([
    'DELIVERED',
    'CANCELLED'
]);
async function ensureRetailOnlineOrderSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailReservationSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureDocumentNumberSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_online_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE,
    source TEXT NOT NULL DEFAULT 'MANUAL_ONLINE',
    customer_id INTEGER,
    customer_name TEXT,
    customer_phone TEXT,
    customer_email TEXT,
    fulfillment_type TEXT NOT NULL DEFAULT 'PICKUP',
    shipping_address TEXT,
    delivery_phone TEXT,
    delivery_notes TEXT,
    delivery_charge NUMERIC(14,2) NOT NULL DEFAULT 0,
    location_id INTEGER,
    status TEXT NOT NULL DEFAULT 'PENDING',
    payment_status TEXT NOT NULL DEFAULT 'UNPAID',
    payment_method TEXT,
    payment_reference TEXT,
    subtotal NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    total NUMERIC(14,2) NOT NULL DEFAULT 0,
    notes TEXT,
    retail_sale_id INTEGER,
    idempotency_key TEXT UNIQUE,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    fulfilled_at TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_online_order_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_online_order_id INTEGER NOT NULL,
    variant_id INTEGER NOT NULL,
    quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(14,2) NOT NULL,
    product_name_snapshot TEXT,
    variant_name_snapshot TEXT
  )`);
    // Never expose cost/COGS through a public catalog/order endpoint — see
    // spec §38. No cost column exists on this table by design.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_online_orders', 'cancel_reason', 'TEXT');
    for (const name of [
        'owner_hash',
        'request_hash',
        'quote_json',
        'coupon_code'
    ])await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_online_orders', name, 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_online_orders', 'reservation_expires_at', 'TIMESTAMP');
}
async function loadOrder(db, id) {
    const order = await db.get(`SELECT o.*, rs.sale_number AS retail_sale_number FROM retail_online_orders o LEFT JOIN retail_sales rs ON rs.id = o.retail_sale_id WHERE o.id = ?`, [
        id
    ]);
    if (!order) throw bad('Online order not found.', 404);
    const lines = await db.all(`SELECT ol.*, v.variant_name,v.tracking_mode FROM retail_online_order_lines ol LEFT JOIN product_variants v ON v.id = ol.variant_id WHERE ol.retail_online_order_id = ? ORDER BY ol.id`, [
        id
    ]);
    const reservations = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["listReservationsForSource"])(db, 'retail_online_order', id);
    const events = db.driver === 'postgres' ? await db.all('SELECT id,event,detail,created_at FROM retail_online_events WHERE order_id=? ORDER BY id DESC LIMIT 100', [
        id
    ]) : [];
    return {
        ...order,
        lines,
        reservations,
        events
    };
}
async function getOnlineOrder(db, id) {
    await ensureRetailOnlineOrderSchema(db);
    return loadOrder(db, id);
}
async function listOnlineOrders(db, { status = null, source = null, query = '', page = 1, limit = 50 } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    const clauses = [];
    const params = [];
    if (status === 'EXPIRED') clauses.push("retail_sale_id IS NULL AND status NOT IN ('CANCELLED','DELIVERED') AND reservation_expires_at<=CURRENT_TIMESTAMP");
    else if (status) {
        clauses.push('status = ?');
        params.push(status);
    }
    if (source) {
        clauses.push('source = ?');
        params.push(source);
    }
    if (query) {
        clauses.push("(lower(order_number) LIKE ? ESCAPE '\\' OR lower(COALESCE(customer_name,'')) LIKE ? ESCAPE '\\' OR customer_phone LIKE ? ESCAPE '\\')");
        const q = '%' + String(query).trim().slice(0, 100).toLowerCase().replace(/[\\%_]/g, '\\$&') + '%';
        params.push(q, q, q);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const size = Math.min(100, Math.max(1, Math.trunc(Number(limit)) || 50));
    params.push(size, (Math.min(10000, Math.max(1, Math.trunc(Number(page)) || 1)) - 1) * size);
    return db.all(`SELECT * FROM retail_online_orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, params);
}
async function createOnlineOrder(db, data) {
    const lines = data.lines || [];
    if (!lines.length) throw bad('Add at least one item.');
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (tx)=>{
        if (data.idempotencyKey) {
            if (tx.driver === 'postgres') await tx.get('SELECT pg_advisory_xact_lock(hashtext(?))', [
                String(data.idempotencyKey)
            ]);
            const existing = await tx.get(`SELECT id FROM retail_online_orders WHERE idempotency_key = ?`, [
                data.idempotencyKey
            ]);
            if (existing) return loadOrder(tx, existing.id);
        }
        const locationId = data.locationId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx))?.id;
        const source = ORDER_SOURCES.includes(data.source) ? data.source : 'MANUAL_ONLINE';
        const fulfillmentType = data.fulfillmentType === 'DELIVERY' ? 'DELIVERY' : 'PICKUP';
        const orderNumber = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'retail_online_order',
            prefix: 'WEB'
        });
        const quote = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteRetailSale"])(tx, {
            lines,
            customer_id: data.customerId,
            coupon_code: data.couponCode
        }, {
            channel: 'online',
            deliveryFee: Math.max(0, Number(data.deliveryCharge) || 0)
        });
        let subtotal = 0;
        const resolvedLines = [];
        for (const l of lines){
            const variant = await tx.get(`SELECT v.*, mi.name AS product_name FROM product_variants v JOIN products mi ON mi.id = v.product_id WHERE v.id = ?`, [
                Number(l.variantId ?? l.variant_id)
            ]);
            if (!variant) throw bad(`Variant ${l.variantId ?? l.variant_id} not found.`);
            const quantity = Number(l.quantity);
            if (!(quantity > 0)) throw bad('Every line needs a positive quantity.');
            const unitPrice = quote.pricing.find((p)=>p.variant_id === Number(variant.id)).unit_price; // catalog price only — never trust a client-sent price for a public/online order
            resolvedLines.push({
                variantId: variant.id,
                quantity,
                unitPrice,
                productName: variant.product_name,
                variantName: variant.variant_name
            });
            subtotal = round2(subtotal + unitPrice * quantity);
        }
        const deliveryCharge = Math.max(0, Number(data.deliveryCharge) || 0);
        subtotal = quote.subtotal;
        const total = quote.total;
        const result = await tx.run(`INSERT INTO retail_online_orders
         (order_number, source, customer_id, customer_name, customer_phone, customer_email, fulfillment_type,
          shipping_address, delivery_phone, delivery_notes, delivery_charge, location_id, status, payment_status,
          payment_method, subtotal, total, notes, idempotency_key, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 'UNPAID', ?, ?, ?, ?, ?, ?)`, [
            orderNumber,
            source,
            data.customerId ?? null,
            data.customerName || null,
            data.customerPhone || null,
            data.customerEmail || null,
            fulfillmentType,
            data.shippingAddress || null,
            data.deliveryPhone || null,
            data.deliveryNotes || null,
            deliveryCharge,
            locationId,
            data.paymentMethod || null,
            subtotal,
            total,
            data.notes || null,
            data.idempotencyKey || null,
            data.createdBy ?? null
        ]);
        const orderId = result.lastInsertRowid;
        // Neutral: an order placed is not money received.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifyOnlineOrder"])(tx, {
            orderId,
            orderNumber,
            total,
            method: data.paymentMethod || null
        });
        if (data.paymentMethod === 'online') await tx.run("UPDATE retail_online_orders SET payment_status='PENDING' WHERE id=?", [
            orderId
        ]);
        await tx.run('UPDATE retail_online_orders SET discount_amount=?,tax_amount=?,quote_json=?,coupon_code=?,owner_hash=?,request_hash=?,reservation_expires_at=? WHERE id=?', [
            quote.discount,
            quote.tax,
            JSON.stringify(quote),
            data.couponCode || null,
            data.ownerHash || null,
            data.requestHash || null,
            data.expiresAt || new Date(Date.now() + 120 * 60000).toISOString(),
            orderId
        ]);
        for (const l of resolvedLines){
            await tx.run(`INSERT INTO retail_online_order_lines (retail_online_order_id, variant_id, quantity, unit_price, product_name_snapshot, variant_name_snapshot)
         VALUES (?, ?, ?, ?, ?, ?)`, [
                orderId,
                l.variantId,
                l.quantity,
                l.unitPrice,
                l.productName,
                l.variantName
            ]);
        }
        if (tx.driver === 'postgres') {
            await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)', [
                orderId,
                'PLACED',
                data.createdBy ?? null
            ]);
            if (data.paymentMethod === 'online') await tx.run('INSERT INTO retail_online_events(order_id,event) VALUES (?,?)', [
                orderId,
                'PAYMENT_PENDING'
            ]);
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["captureDocument"])(tx, 'online_order.created', 'online_order', orderId);
        return loadOrder(tx, orderId);
    });
}
async function confirmOrder(db, id, { confirmedBy = null } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${lock}`, [
            id
        ]);
        if (!order) throw bad('Online order not found.', 404);
        if (order.status === 'CONFIRMED') return loadOrder(tx, id); // idempotent replay
        if (order.status !== 'PENDING') throw bad(`Cannot confirm an order in status ${order.status}.`, 409);
        const lines = await tx.all(`SELECT * FROM retail_online_order_lines WHERE retail_online_order_id = ? ORDER BY variant_id`, [
            id
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, lines.map((l)=>l.variant_id), order.location_id);
        for (const line of lines){
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createReservation"])(tx, {
                variantId: line.variant_id,
                locationId: order.location_id,
                quantity: line.quantity,
                sourceType: 'retail_online_order',
                sourceId: id,
                createdBy: confirmedBy,
                expiresAt: order.reservation_expires_at
            });
        }
        await tx.run(`UPDATE retail_online_orders SET status = 'CONFIRMED', confirmed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            id
        ]);
        if (tx.driver === 'postgres') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)', [
            id,
            'CONFIRMED',
            confirmedBy
        ]);
        return loadOrder(tx, id);
    });
}
async function cancelOnlineOrder(db, id, { reason = null, cancelledBy = null } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (tx)=>{
        const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [
            id
        ]);
        if (!order) throw bad('Online order not found.', 404);
        if (order.status === 'CANCELLED') return loadOrder(tx, id);
        if (order.retail_sale_id) throw bad('This order was fulfilled. Use its canonical return workflow.', 409);
        if (TERMINAL_STATUSES.has(order.status)) throw bad(`Cannot cancel a ${order.status} order.`, 409);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["releaseReservations"])(tx, {
            sourceType: 'retail_online_order',
            sourceId: id
        });
        await tx.run(`UPDATE retail_online_orders SET status = 'CANCELLED', cancel_reason = ?, cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            reason,
            id
        ]);
        if (tx.driver === 'postgres') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [
            id,
            'CANCELLED',
            cancelledBy,
            reason
        ]);
        if (tx.driver === 'postgres' && order.payment_method === 'online') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [
            id,
            'PAYMENT_REVIEW_REQUIRED',
            cancelledBy,
            'Check for a bank transfer before closing the cancellation. No automated refund was issued.'
        ]);
        return loadOrder(tx, id);
    });
}
async function updateOnlineOrderStatus(db, id, status, { actorId = null } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (tx)=>{
        const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id=?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [
            id
        ]);
        if (!order) throw bad('Online order not found.', 404);
        if (order.status === status) return loadOrder(tx, id);
        const allowed = {
            CONFIRMED: [
                'PROCESSING'
            ],
            PROCESSING: [
                'READY'
            ],
            READY: order.fulfillment_type === 'DELIVERY' ? [
                'SHIPPED'
            ] : []
        };
        if (!allowed[order.status]?.includes(status) || order.retail_sale_id) throw bad('Invalid order transition. Completion requires payment collection and fulfillment.', 409);
        if (order.reservation_expires_at && new Date(order.reservation_expires_at) <= new Date()) throw bad('Reservation expired. Cancel and reorder.', 409);
        await tx.run('UPDATE retail_online_orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?', [
            status,
            id
        ]);
        if (tx.driver === 'postgres') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)', [
            id,
            status,
            actorId
        ]);
        return loadOrder(tx, id);
    });
}
async function fulfillOrder(db, id, { cashierId = null, paymentMethod = null, paymentReference = null, paymentVerified = false, serials = {}, deliveryCharge = undefined } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (raw)=>{
        const tx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$transaction$2d$scope$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["transactionScope"])(raw);
        const locked = await tx.get(`SELECT * FROM retail_online_orders WHERE id=?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [
            id
        ]);
        if (!locked) throw bad('Online order not found.', 404);
        if (locked.retail_sale_id) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getRetailSale"])(tx, locked.retail_sale_id);
        let order = await loadOrder(tx, id);
        if (![
            'CONFIRMED',
            'PROCESSING',
            'READY',
            'SHIPPED'
        ].includes(order.status)) throw bad('Confirm the order before fulfillment.', 409);
        if (order.reservation_expires_at && new Date(order.reservation_expires_at) <= new Date()) throw bad('Reservation expired. Cancel and reorder.', 409);
        const method = paymentMethod || order.payment_method || 'cash';
        if (![
            'cash',
            'online'
        ].includes(method)) throw bad('Choose collected cash or a verified manual bank payment.');
        if (order.owner_hash && !paymentVerified) throw bad('Confirm payment collection before fulfillment.');
        if (method === 'online' && !String(paymentReference || '').trim()) throw bad('Verified bank payment reference is required.');
        // Staff may set the real delivery fee when checkout only showed a location range.
        if (order.fulfillment_type === 'DELIVERY' && deliveryCharge !== undefined && deliveryCharge !== null && deliveryCharge !== '') {
            const fee = Number(deliveryCharge);
            if (!Number.isFinite(fee) || fee < 0 || fee > 999999) throw bad('Enter a valid delivery charge.');
            const linesForQuote = order.lines.map((l)=>({
                    variant_id: l.variant_id,
                    quantity: l.quantity
                }));
            const priced = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteRetailSale"])(tx, {
                lines: linesForQuote,
                customer_id: order.customer_id,
                coupon_code: order.coupon_code
            }, {
                channel: 'online',
                deliveryFee: fee
            });
            await tx.run('UPDATE retail_online_orders SET delivery_charge=?,total=?,discount_amount=?,tax_amount=?,subtotal=?,quote_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=?', [
                fee,
                priced.total,
                priced.discount,
                priced.tax,
                priced.subtotal,
                JSON.stringify(priced),
                id
            ]);
            if (tx.driver === 'postgres') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [
                id,
                'DELIVERY_FEE_SET',
                cashierId,
                String(fee)
            ]);
            order = await loadOrder(tx, id);
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, order.lines.map((l)=>l.variant_id), order.location_id);
        const lines = order.lines.map((l)=>({
                variant_id: l.variant_id,
                quantity: l.quantity,
                serial_numbers: serials[l.variant_id] || []
            }));
        const quote = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteRetailSale"])(tx, {
            lines,
            customer_id: order.customer_id,
            coupon_code: order.coupon_code
        }, {
            channel: 'online',
            deliveryFee: Number(order.delivery_charge)
        });
        if (round2(quote.total) !== round2(order.total) || order.owner_hash && (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteFingerprint"])(quote) !== (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteFingerprint"])(JSON.parse(order.quote_json))) throw bad('The order price changed. Customer approval of a new quote is required.', 409);
        // Consumed inside the outer transaction: any failure restores the reservation.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consumeReservations"])(tx, {
            sourceType: 'retail_online_order',
            sourceId: id
        });
        const held = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["holdSale"])(tx, {
            locationId: order.location_id,
            customerId: order.customer_id,
            cashierId,
            channel: 'online',
            lines,
            notes: 'Online order ' + order.order_number
        });
        const sale = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkoutSale"])(tx, held.id, {
            channel: 'online',
            deliveryFee: Number(order.delivery_charge),
            expectedTotal: Number(order.total),
            couponCode: order.coupon_code,
            lines,
            payments: [
                {
                    method,
                    amount: quote.total,
                    reference: paymentReference || undefined,
                    cash_tendered: method === 'cash' ? quote.total : undefined
                }
            ],
            customerId: order.customer_id,
            cashierId,
            idempotencyKey: 'online-order-' + id
        });
        await tx.run("UPDATE retail_online_orders SET retail_sale_id=?,status='DELIVERED',payment_status='PAID',payment_method=?,payment_reference=?,fulfilled_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?", [
            sale.id,
            method,
            paymentReference,
            id
        ]);
        if (tx.driver === 'postgres') {
            await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)', [
                id,
                'PAYMENT_CONFIRMED',
                cashierId
            ]);
            await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [
                id,
                'FULFILLED',
                cashierId,
                'Payment collected/verified; canonical sale ' + sale.sale_number
            ]);
        }
        return sale;
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/product-reviews.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "addProductReview",
    ()=>addProductReview,
    "getProductReviewEligibility",
    ()=>getProductReviewEligibility,
    "getProductReviews",
    ()=>getProductReviews,
    "getRecentReviewPrompts",
    ()=>getRecentReviewPrompts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-commerce-schema.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-storefront.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$online$2d$orders$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-online-orders.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-sales.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$online$2d$orders$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$online$2d$orders$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
const pageSize = 20;
const purchaseSchemas = new WeakMap();
function ensureReviewPurchaseSchema(db) {
    if (db.driver === 'postgres') return Promise.resolve();
    if (!purchaseSchemas.has(db)) {
        purchaseSchemas.set(db, (async ()=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailSalesSchema"])(db);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$online$2d$orders$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailOnlineOrderSchema"])(db);
        })().catch((error)=>{
            purchaseSchemas.delete(db);
            throw error;
        }));
    }
    return purchaseSchemas.get(db);
}
const purchases = `
  FROM retail_sales s
  JOIN retail_sale_lines l ON l.retail_sale_id=s.id
  JOIN product_variants v ON v.id=l.variant_id
  LEFT JOIN retail_online_orders o ON o.retail_sale_id=s.id
  WHERE s.status='COMPLETED'
    AND NOT EXISTS (SELECT 1 FROM retail_sale_audit a WHERE a.retail_sale_id=s.id AND a.event='VOIDED')
    AND (s.channel<>'online' OR (o.status='DELIVERED' AND o.payment_status='PAID'))
`;
function purchaseOwner(identity) {
    return identity.customerId ? {
        condition: 's.customer_id=?',
        key: identity.customerId
    } : {
        condition: 'o.owner_hash=?',
        key: identity.ownerHash
    };
}
async function findReviewPurchase(db, productId, identity) {
    const owner = purchaseOwner(identity);
    return db.get(`SELECT s.id ${purchases} AND ${owner.condition} AND v.product_id=?
    ORDER BY s.id DESC LIMIT 1`, [
        owner.key,
        productId
    ]);
}
async function getProductReviewEligibility(db, productId, identity) {
    if (!identity.ownerHash) return 'purchase_required';
    const id = positiveId(productId);
    await ensureReviewPurchaseSchema(db);
    const result = await findReviewPurchase(db, id, identity);
    if (!result) return 'purchase_required';
    const review = await db.get('SELECT id FROM product_reviews WHERE product_id=? AND reviewer_hash=? AND verified_sale_id IS NOT NULL', [
        id,
        identity.ownerHash
    ]);
    return review ? 'reviewed' : 'eligible';
}
async function getRecentReviewPrompts(db, identity) {
    if (!identity.customerId || !identity.ownerHash) return [];
    await ensureReviewPurchaseSchema(db);
    const cutoff = db.driver === 'postgres' ? "CURRENT_TIMESTAMP - INTERVAL '30 days'" : "datetime('now','-30 days')";
    const recent = await db.all(`
    WITH bought AS (
      SELECT v.product_id,MAX(COALESCE(o.fulfilled_at,s.completed_at,s.created_at)) AS received_at
      ${purchases}
        AND s.customer_id=?
        AND COALESCE(o.fulfilled_at,s.completed_at,s.created_at)>=${cutoff}
      GROUP BY v.product_id
    )
    SELECT p.id,p.name,p.online_slug AS slug
    FROM bought b
    JOIN products p ON p.id=b.product_id
    JOIN product_categories c ON c.id=p.category_id
    WHERE p.is_available=1 AND c.is_active=1 AND p.online_slug IS NOT NULL AND p.online_slug<>''
      AND NOT EXISTS (SELECT 1 FROM product_reviews r
        WHERE r.product_id=p.id AND r.reviewer_hash=? AND r.verified_sale_id IS NOT NULL)
    ORDER BY b.received_at DESC,p.id DESC
    LIMIT 5
  `, [
        identity.customerId,
        identity.ownerHash
    ]);
    return recent;
}
function positiveId(value) {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Invalid product review request.');
    return id;
}
async function getProductReviews(db, productId, before = null) {
    const id = positiveId(productId);
    const cursor = before == null ? null : positiveId(before);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailCommerceSchema"])(db);
    const rows = await db.all(`
    WITH reviews AS (
      SELECT id,display_name,rating,comment,verified_sale_id,COUNT(*) OVER () AS review_count,AVG(rating) OVER () AS average_rating
      FROM product_reviews WHERE product_id=?
    )
    SELECT * FROM reviews ${cursor == null ? '' : 'WHERE id<?'}
    ORDER BY id DESC LIMIT ${pageSize + 1}
  `, cursor == null ? [
        id
    ] : [
        id,
        cursor
    ]);
    const reviews = rows.slice(0, pageSize).map(({ id, display_name, rating, comment, verified_sale_id })=>({
            id,
            display_name,
            rating,
            comment,
            verified: verified_sale_id != null
        }));
    return {
        reviews,
        count: Number(rows[0]?.review_count ?? 0),
        average: rows.length ? Number(rows[0].average_rating) : null,
        next: rows.length > pageSize ? reviews.at(-1).id : null
    };
}
async function addProductReview(db, productId, identity, input) {
    const id = positiveId(productId);
    if (!identity.ownerHash) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('A completed purchase is required to review this product.', 403);
    const rating = input.rating;
    const displayName = typeof input.display_name === 'string' ? input.display_name.trim() : '';
    const comment = typeof input.comment === 'string' ? input.comment.trim() : '';
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Choose a rating from 1 to 5 stars.');
    if (!displayName || displayName.length > 60) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Enter a display name of up to 60 characters.');
    if (!comment || comment.length > 1000) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Enter a comment of up to 1,000 characters.');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureRetailCommerceSchema"])(db);
    await ensureReviewPurchaseSchema(db);
    return db.transaction(async (tx)=>{
        const product = await tx.get(`
      SELECT p.id FROM products p
      WHERE p.id=? AND p.is_available=1
        AND EXISTS (SELECT 1 FROM product_categories c WHERE c.id IN (p.category_id,p.online_category_id) AND c.is_active=1)
    `, [
            id
        ]);
        if (!product) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('This product is unavailable for reviews.', 404);
        const purchase = await findReviewPurchase(tx, id, identity);
        if (!purchase) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('Only customers who have received this product can review it.', 403);
        const review = await tx.get(`
      INSERT INTO product_reviews (product_id,reviewer_hash,display_name,rating,comment,verified_sale_id)
      VALUES (?,?,?,?,?,?)
      ON CONFLICT (product_id,reviewer_hash) DO UPDATE
      SET display_name=excluded.display_name,rating=excluded.rating,comment=excluded.comment,verified_sale_id=excluded.verified_sale_id
      WHERE product_reviews.verified_sale_id IS NULL
      RETURNING id
    `, [
            id,
            identity.ownerHash,
            displayName,
            rating,
            comment,
            purchase.id
        ]);
        if (!review) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commerceError"])('You have already reviewed this product.', 409);
        return getProductReviews(tx, id);
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/app/store/product/[slug]/page.jsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "default",
    ()=>Page,
    "dynamic",
    ()=>dynamic,
    "generateMetadata",
    ()=>generateMetadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/headers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$security$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-public-security.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/index.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-storefront.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$store$2f$storefront$2e$jsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/store/storefront.jsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$storefront$2f$product$2d$reviews$2e$jsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/storefront/product-reviews.jsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$reviews$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/product-reviews.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$security$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$reviews$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$security$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$reviews$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
const dynamic = 'force-dynamic';
async function load(params) {
    const { slug } = await params;
    try {
        return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publicProduct"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].getInstance(), slug);
    } catch (e) {
        if (e.status === 404 || e.status === 503) (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])();
        throw e;
    }
}
async function generateMetadata({ params }) {
    const p = await load(params);
    return {
        title: p.seo_title || p.title,
        description: p.seo_description || p.summary || p.title,
        openGraph: {
            title: p.seo_title || p.title,
            description: p.seo_description || p.summary || p.title,
            images: p.images.map((i)=>({
                    url: i.url,
                    alt: i.alt || p.title
                }))
        },
        alternates: {
            canonical: `/store/product/${p.slug || p.id}`
        }
    };
}
async function Page({ params }) {
    const db = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].getInstance();
    const publicData = await load(params);
    const [identity, reviews] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cookies"])().then((cookieStore)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$security$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["storeIdentity"])(db, {
                cookies: cookieStore
            })),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$reviews$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getProductReviews"])(db, publicData.id)
    ]);
    const p = identity.customerId ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["publicProduct"])(db, publicData.slug || publicData.id, {
        customerId: identity.customerId
    }) : publicData;
    const reviewEligibility = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$reviews$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getProductReviewEligibility"])(db, p.id, identity);
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: p.title,
        description: p.summary || p.title,
        image: p.images.map((i)=>i.url),
        ...p.brand ? {
            brand: {
                '@type': 'Brand',
                name: p.brand
            }
        } : {}
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("script", {
                type: "application/ld+json",
                dangerouslySetInnerHTML: {
                    __html: JSON.stringify(schema).replace(/</g, '\\u003c')
                }
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/app/store/product/[slug]/page.jsx",
                lineNumber: 23,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$store$2f$storefront$2e$jsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Product"], {
                initial: p
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/app/store/product/[slug]/page.jsx",
                lineNumber: 24,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "store-product",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$storefront$2f$product$2d$reviews$2e$jsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                    productId: p.id,
                    initial: reviews,
                    eligibility: reviewEligibility
                }, p.id, false, {
                    fileName: "[project]/Desktop/99shop-system-main/app/store/product/[slug]/page.jsx",
                    lineNumber: 26,
                    columnNumber: 7
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/app/store/product/[slug]/page.jsx",
                lineNumber: 25,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true);
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/app/store/product/[slug]/page.jsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/app/store/product/[slug]/page.jsx [app-rsc] (ecmascript)"));
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__d9ae6c33._.js.map