/**
 * Shared hardware settings and the cash-drawer gate, server side.
 *
 * Settings live in system_settings (`hardware_*`). Every change and every
 * drawer opening is written to integration_config_history (the Integration
 * module's audit table), so no new table or migration is needed. No secret
 * is stored here: the QZ private key stays in the server environment.
 */
import { ensureIntegrationSchema } from '@/lib/integrations/schema.js';
import { HARDWARE_KEYS, isOn, resolveHardwareSettings, saleOpensDrawer, validateHardwareSettings } from './config.js';

export const AUDIT_SETTINGS = 'hardware';
export const AUDIT_DRAWER = 'hardware_cash_drawer';
const nowIso = () => new Date().toISOString();
const placeholders = (n) => Array.from({ length: n }, () => '?').join(', ');

export async function readHardwareSettings(db) {
  const rows = await db.all(`SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN (${placeholders(HARDWARE_KEYS.length)})`, HARDWARE_KEYS);
  return resolveHardwareSettings(Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value])));
}

async function audit(db, { provider, action, fields = [], summary = '', actorId = null }) {
  await db.run(`INSERT INTO integration_config_history (provider, environment, config_version, action, changed_fields, summary, actor_id, created_at)
    VALUES (?, NULL, 0, ?, ?, ?, ?, ?)`, [provider, action, JSON.stringify(fields), String(summary).slice(0, 300), actorId, nowIso()]);
}

/** Validate and save; audit only the keys that changed (values are not secret, but only names are logged). */
export async function saveHardwareSettings(db, input, actor = {}) {
  const clean = validateHardwareSettings(input);
  await ensureIntegrationSchema(db);
  const before = await readHardwareSettings(db);
  const changed = Object.keys(clean).filter((key) => before[key] !== clean[key]);
  if (!changed.length) return { settings: before, changed };
  await db.transaction(async (tx) => {
    for (const key of changed) {
      await tx.run(`INSERT INTO system_settings (setting_key, setting_value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = CURRENT_TIMESTAMP`, [key, clean[key]]);
    }
    await audit(tx, { provider: AUDIT_SETTINGS, action: 'updated', fields: changed, summary: `${changed.length} hardware setting(s) changed`, actorId: actor.id || null });
  });
  return { settings: await readHardwareSettings(db), changed };
}

export async function hardwareHistory(db, limit = 40) {
  await ensureIntegrationSchema(db);
  return db.all(`SELECT h.id, h.provider, h.action, h.changed_fields, h.summary, h.created_at, u.full_name AS actor_name
    FROM integration_config_history h LEFT JOIN users u ON u.id = h.actor_id
    WHERE h.provider IN (?, ?) ORDER BY h.id DESC LIMIT ?`, [AUDIT_SETTINGS, AUDIT_DRAWER, limit]);
}

const deny = (message, status = 403, code = 'drawer_not_allowed') => Object.assign(new Error(message), { status, code });

/**
 * Decide whether the drawer may open, and record it. The caller (route) has
 * already checked the user may operate the drawer.
 *  - kind 'sale': only for a completed sale with a cash payment, once per sale.
 *  - kind 'manual' / 'test': needs a reason; always audited.
 * Returns the pulse settings the browser needs; the browser sends the pulse
 * through QZ Tray to the workstation's receipt printer.
 */
export async function authorizeDrawerOpen(db, { kind, saleId = null, reason = '' } = {}, actor = {}) {
  await ensureIntegrationSchema(db);
  const settings = await readHardwareSettings(db);
  if (!isOn(settings.hardware_drawer_enabled)) throw deny('The cash drawer is turned off in Integration › Hardware.', 409, 'drawer_disabled');
  if (kind === 'sale') {
    if (!isOn(settings.hardware_drawer_auto_open)) throw deny('Automatic drawer opening is turned off.', 409, 'drawer_auto_off');
    const id = Number(saleId);
    if (!Number.isInteger(id) || id <= 0) throw deny('Sale not found.', 404);
    const sale = await db.get('SELECT id, sale_number, status FROM retail_sales WHERE id = ?', [id]);
    if (!sale) throw deny('Sale not found.', 404);
    if (String(sale.status).toUpperCase() !== 'COMPLETED') throw deny('The drawer opens only for a completed sale.', 409);
    const payments = await db.all('SELECT method, amount FROM retail_sale_payments WHERE retail_sale_id = ?', [id]);
    if (!saleOpensDrawer({ payments })) throw deny('This sale has no cash payment, so the drawer stays closed.', 409, 'drawer_no_cash');
    const tag = JSON.stringify([`sale:${id}`]);
    const done = await db.get('SELECT id FROM integration_config_history WHERE provider = ? AND action = ? AND changed_fields = ?', [AUDIT_DRAWER, 'opened_for_sale', tag]);
    if (done) throw deny('The drawer already opened for this sale. Use Open drawer with a reason.', 409, 'drawer_already_opened');
    await audit(db, { provider: AUDIT_DRAWER, action: 'opened_for_sale', fields: [`sale:${id}`], summary: `Cash sale ${sale.sale_number || id}`, actorId: actor.id || null });
  } else if (kind === 'manual' || kind === 'test') {
    const why = String(reason || '').trim();
    if (why.length < 3) throw deny('Give a reason for opening the drawer.', 400, 'drawer_reason_required');
    await audit(db, { provider: AUDIT_DRAWER, action: kind === 'test' ? 'test_open' : 'manual_open', summary: why.slice(0, 200), actorId: actor.id || null });
  } else {
    throw deny('Unknown drawer request.', 400);
  }
  return {
    pin: settings.hardware_drawer_pin,
    on_ms: Number(settings.hardware_drawer_on_ms),
    off_ms: Number(settings.hardware_drawer_off_ms),
  };
}
