/**
 * Multi-location tables on SQLite. PostgreSQL gets the same shape and the same
 * default rows from migrations/015_multi_location_foundation.sql.
 *
 * Safe under concurrent callers: CREATE IF NOT EXISTS, ensureColumn, and
 * default rows inserted only when missing (inside one transaction).
 */
import { ensureColumn } from '@/lib/db/schema-helpers.js';

const ensured = new WeakSet();
const STATUS3 = "CHECK (status IN ('active','suspended','archived'))";

export async function ensureLocationSchema(db) {
  if (db.driver === 'postgres') return;
  const key = db.db || db;
  if (ensured.has(key)) return;
  const tables = [
    `CREATE TABLE IF NOT EXISTS organizations (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' ${STATUS3}, is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS legal_entities (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL, code TEXT NOT NULL,
      legal_name TEXT NOT NULL, trade_name TEXT, pan_vat_number TEXT, vat_registered INTEGER NOT NULL DEFAULT 0,
      ownership TEXT NOT NULL DEFAULT 'company' CHECK (ownership IN ('company','franchise')),
      status TEXT NOT NULL DEFAULT 'active' ${STATUS3}, is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (organization_id, code))`,
    `CREATE TABLE IF NOT EXISTS brands (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL, code TEXT NOT NULL, name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' ${STATUS3}, is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (organization_id, code))`,
    `CREATE TABLE IF NOT EXISTS regions (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL, parent_id INTEGER, code TEXT NOT NULL,
      name TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (organization_id, code))`,
    `CREATE TABLE IF NOT EXISTS franchise_operators (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL, legal_entity_id INTEGER,
      code TEXT NOT NULL, name TEXT NOT NULL, owner_name TEXT, phone TEXT, email TEXT, territory TEXT, agreement_reference TEXT,
      agreement_start TEXT, agreement_end TEXT, renewal_date TEXT, support_contact TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('prospect','active','suspended','terminated','archived')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (organization_id, code))`,
    `CREATE TABLE IF NOT EXISTS business_locations (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL, legal_entity_id INTEGER NOT NULL,
      brand_id INTEGER, franchise_operator_id INTEGER, region_id INTEGER, code TEXT NOT NULL, name TEXT NOT NULL,
      location_type TEXT NOT NULL DEFAULT 'retail_store' CHECK (location_type IN ('retail_store','franchise_store','warehouse','distribution_centre','fulfillment_centre','temporary_outlet')),
      ownership TEXT NOT NULL DEFAULT 'company' CHECK (ownership IN ('company','franchise')),
      status TEXT NOT NULL DEFAULT 'active' ${STATUS3},
      address TEXT, country TEXT, province TEXT, city TEXT, phone TEXT, email TEXT, manager_user_id INTEGER, opening_date TEXT,
      business_hours TEXT, pan_vat_number TEXT, timezone TEXT NOT NULL DEFAULT 'Asia/Kathmandu', currency TEXT NOT NULL DEFAULT 'NPR',
      supplying_warehouse_id INTEGER, is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (organization_id, code))`,
    `CREATE TABLE IF NOT EXISTS location_access (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, organization_id INTEGER NOT NULL,
      scope_type TEXT NOT NULL CHECK (scope_type IN ('organization','legal_entity','franchise_operator','region','location')),
      scope_id INTEGER NOT NULL, access_role TEXT NOT NULL, register_id INTEGER, is_primary INTEGER NOT NULL DEFAULT 0,
      granted_by INTEGER, granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, revoked_by INTEGER, revoked_at TEXT)`,
    `CREATE TABLE IF NOT EXISTS location_preferences (user_id INTEGER PRIMARY KEY, scope_type TEXT NOT NULL, scope_id INTEGER,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS location_audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER, business_location_id INTEGER,
      actor_id INTEGER, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id INTEGER, changed_fields TEXT, summary TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  ];
  for (const sql of tables) await db.run(sql);
  for (const sql of [
    'CREATE INDEX IF NOT EXISTS idx_business_locations_org ON business_locations (organization_id, status)',
    'CREATE INDEX IF NOT EXISTS idx_location_access_user ON location_access (user_id, revoked_at)',
    'CREATE INDEX IF NOT EXISTS idx_location_access_scope ON location_access (scope_type, scope_id)',
    'CREATE INDEX IF NOT EXISTS idx_location_audit_org ON location_audit_log (organization_id, id)',
  ]) await db.run(sql);
  for (const [table, column] of [['inventory_locations', 'business_location_id'], ['cash_drawers', 'business_location_id'], ['users', 'organization_id']]) {
    await ensureColumn(db, table, column, 'INTEGER');
  }
  await bootstrapDefaults(db);
  ensured.add(key);
}

const has = async (db, table) => Boolean(await db.get("SELECT name FROM sqlite_master WHERE type='table' AND name=?", [table]));

/** Default organization, entity, brand and location; link existing rows. Idempotent. */
async function bootstrapDefaults(db) {
  if (await db.get('SELECT id FROM business_locations WHERE is_default = 1 LIMIT 1')) return;
  await db.transaction(async (tx) => {
    if (await tx.get('SELECT id FROM business_locations WHERE is_default = 1 LIMIT 1')) return;
    const shop = await tx.get("SELECT setting_value FROM system_settings WHERE setting_key = 'shop_name'").catch(() => null);
    const name = shop?.setting_value || '99 Shop by Shahana';
    await tx.run("INSERT OR IGNORE INTO organizations (code, name, is_default) VALUES ('DEFAULT', ?, 1)", [name]);
    const org = await tx.get("SELECT id FROM organizations WHERE code = 'DEFAULT'");
    await tx.run("INSERT OR IGNORE INTO legal_entities (organization_id, code, legal_name, ownership, is_default) VALUES (?, 'MAIN-ENTITY', ?, 'company', 1)", [org.id, name]);
    await tx.run("INSERT OR IGNORE INTO brands (organization_id, code, name, is_default) VALUES (?, 'MAIN-BRAND', ?, 1)", [org.id, name]);
    const entity = await tx.get("SELECT id FROM legal_entities WHERE organization_id = ? AND code = 'MAIN-ENTITY'", [org.id]);
    const brand = await tx.get("SELECT id FROM brands WHERE organization_id = ? AND code = 'MAIN-BRAND'", [org.id]);
    await tx.run(`INSERT OR IGNORE INTO business_locations (organization_id, legal_entity_id, brand_id, code, name, location_type, ownership, is_default)
      VALUES (?, ?, ?, 'MAIN', 'Main store', 'retail_store', 'company', 1)`, [org.id, entity.id, brand.id]);
    const main = await tx.get("SELECT id FROM business_locations WHERE organization_id = ? AND code = 'MAIN'", [org.id]);
    if (await has(tx, 'inventory_locations')) await tx.run('UPDATE inventory_locations SET business_location_id = ? WHERE business_location_id IS NULL', [main.id]);
    if (await has(tx, 'cash_drawers')) await tx.run('UPDATE cash_drawers SET business_location_id = ? WHERE business_location_id IS NULL', [main.id]);
    await tx.run('UPDATE users SET organization_id = ? WHERE organization_id IS NULL', [org.id]);
  });
}

/**
 * Registers and stock places can be created (lazily, on SQLite) after the
 * location schema ran. Add the link column if missing and attach unlinked rows
 * to the default organization's default location. Cheap; safe to call often.
 * Returns that default location id.
 */
export async function ensureLinkedRows(db) {
  await ensureLocationSchema(db);
  const main = await db.get(`SELECT l.id FROM business_locations l JOIN organizations o ON o.id = l.organization_id
    WHERE o.is_default = 1 AND l.is_default = 1 ORDER BY l.id LIMIT 1`);
  if (db.driver === 'postgres' || !main) return main?.id ?? null;
  for (const table of ['inventory_locations', 'cash_drawers']) {
    if (!(await has(db, table))) continue;
    await ensureColumn(db, table, 'business_location_id', 'INTEGER');
    await db.run(`UPDATE ${table} SET business_location_id = ? WHERE business_location_id IS NULL`, [main.id]);
  }
  return main.id;
}
