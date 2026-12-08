/**
 * Integration management: configuration, sealed credentials, switches,
 * routing, health and history. Admin-only at the API layer.
 *
 * Rules:
 *  - Secret values are encrypted (lib/integrations/vault.js) and never leave
 *    the server. Views show only whether a secret is set.
 *  - Every change bumps the provider's config_version and writes a history row
 *    with the names of changed fields, never their values.
 *  - An automatic provider can be enabled only when its adapter works and its
 *    configuration for the chosen environment passed a connection test after
 *    the last change. Nothing is shown as connected before that.
 *  - Issued payment requests keep the provider and config_version they were
 *    made with; changing configuration never rewrites them.
 */
import QRCode from 'qrcode';
import { ensureIntegrationSchema } from './schema.js';
import { allProviders, getProvider, INTEGRATION_CATEGORIES, listProviders } from './registry.js';
import { decryptSecret, encryptSecret, maskSecret, sealedKeyId, vaultStatus } from './vault.js';
import { DYNAMIC_QR_DEFAULTS, DYNAMIC_QR_SETTING_KEYS } from './providers/dynamic-qr.js';
import { emvWithAmount, inspectMerchantQr } from '@/lib/payment-qr-core.js';

const bad = (message, status = 400, code) => Object.assign(new Error(message), { status, code });
const nowIso = () => new Date().toISOString();
const ENVIRONMENTS = ['sandbox', 'production'];
const MAX_QR_IMAGE = 1_500_000;

const STATUS_LABELS = {
  default: 'Default', not_configured: 'Not Configured', configuration_required: 'Configuration Required',
  active: 'Active', inactive: 'Inactive', connection_failed: 'Connection Failed',
};

function parseJson(text, fallback) {
  try { return JSON.parse(text || ''); } catch { return fallback; }
}

async function setSetting(db, key, value) {
  await db.run(`INSERT INTO system_settings (setting_key, setting_value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = CURRENT_TIMESTAMP`, [key, value == null ? '' : String(value)]);
}

async function readSettings(db, keys) {
  const marks = keys.map(() => '?').join(',');
  const rows = await db.all(`SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN (${marks})`, keys);
  return Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
}

/** Provider switch row, created on first use. Dynamic QR is on by default; others off. */
async function providerRow(db, id) {
  let row = await db.get('SELECT * FROM integration_providers WHERE provider = ?', [id]);
  if (!row) {
    const builtIn = id === 'dynamic_qr';
    await db.run(`INSERT INTO integration_providers (provider, enabled, environment, pos_enabled, online_enabled, pos_priority, online_priority, config_version, updated_at)
      VALUES (?, ?, ?, 0, 0, ?, ?, 0, ?) ON CONFLICT (provider) DO NOTHING`,
    [id, builtIn ? 1 : 0, builtIn ? 'production' : 'sandbox', builtIn ? 1000 : 100, builtIn ? 1000 : 100, nowIso()]);
    row = await db.get('SELECT * FROM integration_providers WHERE provider = ?', [id]);
  }
  return row;
}

async function credentialRow(db, id, environment) {
  return db.get('SELECT * FROM integration_credentials WHERE provider = ? AND environment = ?', [id, environment]);
}

async function bumpVersion(db, id, actorId) {
  await db.run('UPDATE integration_providers SET config_version = config_version + 1, updated_by = ?, updated_at = ? WHERE provider = ?', [actorId || null, nowIso(), id]);
  return Number((await db.get('SELECT config_version FROM integration_providers WHERE provider = ?', [id])).config_version);
}

async function history(db, { provider, environment = null, version, action, fields = [], summary = '', actorId = null }) {
  await db.run(`INSERT INTO integration_config_history (provider, environment, config_version, action, changed_fields, summary, actor_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [provider, environment, version, action, JSON.stringify(fields), String(summary).slice(0, 300), actorId, nowIso()]);
}

/** The adapter an admin call may act on. Test-only adapters only when a test asks for them explicitly. */
function adminAdapter(id, { allowTestOnly = false } = {}) {
  const adapter = getProvider(id);
  if (!adapter || (adapter.implementation === 'test_only' && !allowTestOnly)) throw bad('Integration not found.', 404);
  return adapter;
}

const inTx = (db, work) => (typeof db.transaction === 'function' ? db.transaction(work) : work(db));

/* ------------------------------------------------------------ Dynamic QR */

const DQR_CHANNEL_KEYS = ['bank_qr_image', 'esewa_qr_image', 'payment_qr_payload', 'payment_qr_pos_enabled', 'payment_qr_online_enabled', 'shop_name', 'payment_fallback_dynamic_qr'];

async function dynamicQrState(db) {
  const s = await readSettings(db, [...DQR_CHANNEL_KEYS, ...Object.values(DYNAMIC_QR_SETTING_KEYS)]);
  const settings = Object.fromEntries(Object.entries(DYNAMIC_QR_SETTING_KEYS).map(([field, key]) => [field, s[key] ?? DYNAMIC_QR_DEFAULTS[field]]));
  const image = s.bank_qr_image || s.esewa_qr_image || '';
  const payload = s.payment_qr_payload || '';
  return {
    settings, image, payload, inspection: payload ? inspectMerchantQr(payload) : null,
    pos: String(s.payment_qr_pos_enabled ?? 'true') !== 'false',
    online: String(s.payment_qr_online_enabled ?? 'true') !== 'false',
    fallback: String(s.payment_fallback_dynamic_qr ?? 'true') !== 'false',
    shopName: s.shop_name || '',
  };
}

/* ------------------------------------------------------------------ views */

function externalStatus(adapter, row, cred) {
  if (!cred) return { status: 'not_configured', detail: 'No credentials saved for this environment.' };
  const settings = parseJson(cred.settings_json, {});
  const secrets = parseJson(cred.secrets_json, {});
  const errors = adapter.validate(settings, Object.fromEntries(Object.keys(secrets).map((k) => [k, true])));
  if (Object.keys(errors).length) return { status: 'configuration_required', detail: Object.values(errors)[0] };
  if (!adapter.capabilities?.createPayment) return { status: 'configuration_required', detail: 'Saved. Automatic verification needs the official API specification before it can be connected.' };
  if (Number(row.enabled) && row.last_test_ok != null && !Number(row.last_test_ok)) return { status: 'connection_failed', detail: row.last_test_message || 'The last connection test failed.' };
  if (Number(row.enabled)) return { status: 'active', detail: 'Connected and verifying payments.' };
  return { status: 'inactive', detail: row.last_test_ok ? 'Tested and ready. Turn it on to use it.' : 'Saved. Test the connection, then turn it on.' };
}

async function cardFor(db, adapter, dqr = null) {
  const row = await providerRow(db, adapter.id);
  const base = {
    id: adapter.id, name: adapter.name, short: adapter.short, category: adapter.category, description: adapter.description,
    built_in: adapter.builtIn, verification: adapter.verification, verification_label: adapter.verificationLabel,
    implementation: adapter.implementation, environments: adapter.environments,
    config_version: Number(row.config_version), updated_at: row.updated_at,
    pos_priority: Number(row.pos_priority), online_priority: Number(row.online_priority),
    health: { last_test_at: row.last_test_at, last_test_ok: row.last_test_ok == null ? null : Boolean(Number(row.last_test_ok)), last_test_message: row.last_test_message, last_success_at: row.last_success_at },
  };
  if (adapter.id === 'dynamic_qr') {
    const state = dqr || await dynamicQrState(db);
    const configured = Boolean(state.image || state.payload);
    const on = state.pos || state.online;
    const status = !configured ? 'configuration_required' : on ? 'default' : 'inactive';
    return {
      ...base, environment: 'production', configured, enabled: on, pos_enabled: state.pos, online_enabled: state.online,
      status, status_label: STATUS_LABELS[status],
      status_detail: !configured ? 'Upload your merchant QR to start.' : state.inspection?.canSetAmount ? 'The amount is written into the QR automatically.' : 'Customers type the amount (this QR cannot carry one).',
    };
  }
  const cred = await credentialRow(db, adapter.id, row.environment);
  const { status, detail } = externalStatus(adapter, row, cred);
  return {
    ...base, environment: row.environment, configured: Boolean(cred), enabled: Boolean(Number(row.enabled)),
    pos_enabled: Boolean(Number(row.pos_enabled)), online_enabled: Boolean(Number(row.online_enabled)),
    status, status_label: STATUS_LABELS[status], status_detail: detail,
  };
}

/** Everything the Integration page lists: categories, cards, routing, vault state. */
export async function listIntegrations(db) {
  await ensureIntegrationSchema(db);
  const dqr = await dynamicQrState(db);
  const categories = [];
  for (const category of INTEGRATION_CATEGORIES) {
    const cards = [];
    for (const adapter of listProviders(category.id)) cards.push(await cardFor(db, adapter, dqr));
    categories.push({ ...category, integrations: cards });
  }
  return { categories, routing: await paymentRouting(db), vault: vaultStatus() };
}

/** One integration for its dialog: field values, masked secrets, history. */
export async function getIntegration(db, id, { environment = null, allowTestOnly = false } = {}) {
  await ensureIntegrationSchema(db);
  const adapter = adminAdapter(id, { allowTestOnly });
  const card = await cardFor(db, adapter);
  const env = adapter.environments.includes(environment) ? environment : card.environment;
  let values = {};
  let secrets = {};
  let qr = null;
  if (adapter.id === 'dynamic_qr') {
    const state = await dynamicQrState(db);
    values = state.settings;
    qr = { image: state.image, payload_present: Boolean(state.payload), inspection: state.inspection };
  } else {
    const cred = await credentialRow(db, adapter.id, env);
    values = parseJson(cred?.settings_json, {});
    const sealed = parseJson(cred?.secrets_json, {});
    secrets = Object.fromEntries(adapter.fields.filter((f) => f.secret).map((f) => [f.key, maskSecret(sealed[f.key])]));
  }
  const rows = await db.all(`SELECT h.*, u.full_name AS actor_name FROM integration_config_history h LEFT JOIN users u ON u.id = h.actor_id
    WHERE h.provider = ? ORDER BY h.id DESC LIMIT 40`, [adapter.id]);
  return {
    integration: card, environment: env,
    fields: adapter.fields.map(({ key, label, type, secret, required, maxLength, help, options, patternHint }) => ({ key, label, type, secret: Boolean(secret), required: Boolean(required), maxLength, help, options, pattern_hint: patternHint })),
    values, secrets, qr, vault: vaultStatus(),
    capabilities: adapter.capabilities,
    history: rows.map((r) => ({ id: r.id, environment: r.environment, version: Number(r.config_version), action: r.action, fields: parseJson(r.changed_fields, []), summary: r.summary, actor: r.actor_name || null, at: r.created_at })),
  };
}

/* ------------------------------------------------------------------ save */

function cleanValue(field, raw) {
  if (field.type === 'boolean') return raw === true || raw === 'true' ? 'true' : 'false';
  if (field.type === 'bank_account') return raw == null || raw === '' ? '' : String(Number(raw) || '');
  return String(raw ?? '').trim();
}

async function assertBankAccount(db, value) {
  if (!value) return;
  const bank = await db.get('SELECT id FROM bank_accounts WHERE id = ? AND COALESCE(is_active, 1) = 1', [Number(value)]);
  if (!bank) throw bad('Choose an active bank account.');
}

async function saveDynamicQr(db, input, actorId) {
  const adapter = getProvider('dynamic_qr');
  const before = await dynamicQrState(db);
  const next = { ...before.settings };
  for (const field of adapter.fields) if (field.key in (input.settings || {})) next[field.key] = cleanValue(field, input.settings[field.key]);
  const errors = adapter.validate(next);
  if (Object.keys(errors).length) throw bad(Object.values(errors)[0]);
  await assertBankAccount(db, next.bank_account_id);
  const changed = Object.keys(next).filter((k) => String(next[k]) !== String(before.settings[k]));
  let qrChanged = false;
  if (input.qr) {
    const image = String(input.qr.image || '');
    const payload = String(input.qr.payload || '').trim();
    if (image && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > MAX_QR_IMAGE)) throw bad('Upload the merchant QR as a PNG, JPG or WebP image under 1 MB.');
    if (!image && payload) throw bad('Upload the QR image together with its data.');
    if (payload && (payload.length > 512 || !inspectMerchantQr(payload).emv)) throw bad('The QR data could not be read as a merchant QR.');
    if (image !== before.image || payload !== before.payload) {
      qrChanged = true;
      await setSetting(db, 'bank_qr_image', image);
      await setSetting(db, 'esewa_qr_image', '');
      await setSetting(db, 'payment_qr_payload', payload);
    }
  }
  for (const key of changed) await setSetting(db, DYNAMIC_QR_SETTING_KEYS[key], next[key]);
  if (!changed.length && !qrChanged) return null;
  const version = await bumpVersion(db, 'dynamic_qr', actorId);
  await history(db, {
    provider: 'dynamic_qr', environment: 'production', version, action: qrChanged ? 'qr_replaced' : 'saved', actorId,
    fields: [...changed, ...(qrChanged ? ['merchant_qr'] : [])],
    summary: qrChanged ? (input.qr?.image ? 'Merchant QR replaced.' : 'Merchant QR removed.') : 'Settings updated.',
  });
  return version;
}

/**
 * Save an integration's configuration. Secrets are only replaced when a new
 * value is typed; an empty box keeps the stored one. `clear_secrets` removes
 * optional secrets. Saving never enables a provider.
 */
export async function saveIntegration(db, id, input = {}, actor = {}, { allowTestOnly = false } = {}) {
  await ensureIntegrationSchema(db);
  const adapter = adminAdapter(id, { allowTestOnly });
  return inTx(db, async (tx) => {
    await providerRow(tx, adapter.id);
    if (adapter.id === 'dynamic_qr') {
      await saveDynamicQr(tx, input, actor.id);
      return getIntegration(tx, adapter.id);
    }
    const environment = String(input.environment || '');
    if (!adapter.environments.includes(environment)) throw bad('Choose sandbox or production.');
    const cred = await credentialRow(tx, adapter.id, environment);
    const settings = parseJson(cred?.settings_json, {});
    const sealed = parseJson(cred?.secrets_json, {});
    const changed = [];
    const rotated = [];
    for (const field of adapter.fields) {
      if (field.secret) {
        const typed = input.secrets?.[field.key];
        if (typeof typed === 'string' && typed.trim()) {
          const value = field.type === 'textarea' ? typed.trim() : typed;
          if (value.length > 8000) throw bad(`${field.label} is too long.`);
          const problem = adapter.validateSecret?.(field.key, value);
          if (problem) throw bad(problem);
          if (sealed[field.key]) rotated.push(field.key);
          sealed[field.key] = encryptSecret(value, { provider: adapter.id, environment, field: field.key });
          changed.push(field.key);
        } else if ((input.clear_secrets || []).includes(field.key) && sealed[field.key]) {
          if (field.required) throw bad(`${field.label} is required; replace it instead of removing it.`);
          delete sealed[field.key];
          changed.push(field.key);
        }
        continue;
      }
      if (!(field.key in (input.settings || {}))) continue;
      const value = cleanValue(field, input.settings[field.key]);
      if (String(settings[field.key] ?? '') !== value) changed.push(field.key);
      settings[field.key] = value;
    }
    const errors = adapter.validate(settings, Object.fromEntries(Object.keys(sealed).map((k) => [k, true])));
    // Save partial work, but never accept a malformed value that was typed.
    const typedErrors = Object.entries(errors).filter(([key]) => String(settings[key] ?? '').trim() !== '');
    if (typedErrors.length) throw bad(typedErrors[0][1]);
    await assertBankAccount(tx, settings.bank_account_id);
    if (!changed.length) return getIntegration(tx, adapter.id, { environment, allowTestOnly });
    const at = nowIso();
    if (cred) await tx.run('UPDATE integration_credentials SET settings_json = ?, secrets_json = ?, updated_by = ?, updated_at = ? WHERE id = ?', [JSON.stringify(settings), JSON.stringify(sealed), actor.id || null, at, cred.id]);
    else await tx.run('INSERT INTO integration_credentials (provider, environment, settings_json, secrets_json, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?)', [adapter.id, environment, JSON.stringify(settings), JSON.stringify(sealed), actor.id || null, at]);
    const row = await providerRow(tx, adapter.id);
    // A changed configuration must be tested again before it is trusted.
    if (row.environment === environment) await tx.run('UPDATE integration_providers SET last_test_ok = NULL, last_test_message = NULL WHERE provider = ?', [adapter.id]);
    if (row.environment === environment && Number(row.enabled) && Object.keys(errors).length) {
      await tx.run('UPDATE integration_providers SET enabled = 0 WHERE provider = ?', [adapter.id]);
    }
    const version = await bumpVersion(tx, adapter.id, actor.id);
    await history(tx, {
      provider: adapter.id, environment, version, action: rotated.length ? 'credentials_rotated' : cred ? 'updated' : 'saved', actorId: actor.id,
      fields: changed, summary: rotated.length ? `Replaced: ${rotated.join(', ')}.` : `${cred ? 'Updated' : 'Saved'} ${environment} configuration.`,
    });
    return getIntegration(tx, adapter.id, { environment, allowTestOnly });
  });
}

/** Remove a provider's configuration for one environment (Dynamic QR: restore its default wording). */
export async function resetIntegration(db, id, { environment } = {}, actor = {}) {
  await ensureIntegrationSchema(db);
  const adapter = adminAdapter(id);
  return inTx(db, async (tx) => {
    await providerRow(tx, adapter.id);
    if (adapter.id === 'dynamic_qr') {
      for (const [field, key] of Object.entries(DYNAMIC_QR_SETTING_KEYS)) await setSetting(tx, key, DYNAMIC_QR_DEFAULTS[field]);
      const version = await bumpVersion(tx, adapter.id, actor.id);
      await history(tx, { provider: adapter.id, environment: 'production', version, action: 'reset', actorId: actor.id, fields: Object.keys(DYNAMIC_QR_SETTING_KEYS), summary: 'Display settings restored to defaults. The merchant QR was kept.' });
      return getIntegration(tx, adapter.id);
    }
    if (!adapter.environments.includes(environment)) throw bad('Choose sandbox or production.');
    await tx.run('DELETE FROM integration_credentials WHERE provider = ? AND environment = ?', [adapter.id, environment]);
    const row = await providerRow(tx, adapter.id);
    if (row.environment === environment) await tx.run('UPDATE integration_providers SET enabled = 0, last_test_ok = NULL, last_test_message = NULL WHERE provider = ?', [adapter.id]);
    const version = await bumpVersion(tx, adapter.id, actor.id);
    await history(tx, { provider: adapter.id, environment, version, action: 'reset', actorId: actor.id, summary: `Removed the ${environment} configuration and its credentials.` });
    return getIntegration(tx, adapter.id, { environment });
  });
}

/* ------------------------------------------------------------ switches */

/**
 * Turn a provider on or off, choose its environment and channels.
 * Automatic providers: on only after a passing connection test of the
 * current configuration in that environment.
 */
export async function setIntegrationState(db, id, input = {}, actor = {}, { allowTestOnly = false } = {}) {
  await ensureIntegrationSchema(db);
  const adapter = adminAdapter(id, { allowTestOnly });
  return inTx(db, async (tx) => {
    const row = await providerRow(tx, adapter.id);
    const changes = [];
    if (adapter.id === 'dynamic_qr') {
      for (const [field, key] of [['pos_enabled', 'payment_qr_pos_enabled'], ['online_enabled', 'payment_qr_online_enabled']]) {
        if (typeof input[field] !== 'boolean') continue;
        await setSetting(tx, key, input[field] ? 'true' : 'false');
        changes.push(`${field}=${input[field] ? 'on' : 'off'}`);
      }
    } else {
      let environment = row.environment;
      if (input.environment != null) {
        if (!adapter.environments.includes(input.environment)) throw bad('Choose sandbox or production.');
        if (input.environment !== row.environment) {
          environment = input.environment;
          await tx.run('UPDATE integration_providers SET environment = ?, enabled = 0, last_test_ok = NULL, last_test_message = NULL WHERE provider = ?', [environment, adapter.id]);
          changes.push(`environment=${environment}`);
        }
      }
      for (const field of ['pos_enabled', 'online_enabled']) {
        if (typeof input[field] !== 'boolean') continue;
        await tx.run(`UPDATE integration_providers SET ${field} = ? WHERE provider = ?`, [input[field] ? 1 : 0, adapter.id]);
        changes.push(`${field}=${input[field] ? 'on' : 'off'}`);
      }
      if (input.enabled === true) {
        const fresh = await providerRow(tx, adapter.id);
        if (!adapter.capabilities?.createPayment) throw bad(`${adapter.name} cannot be turned on yet: automatic verification needs the official API specification. Dynamic QR keeps working.`, 409, 'specification_required');
        const cred = await credentialRow(tx, adapter.id, environment);
        const { status, detail } = externalStatus(adapter, { ...fresh, enabled: 0 }, cred);
        if (status === 'not_configured' || status === 'configuration_required') throw bad(detail, 409);
        if (!Number(fresh.last_test_ok)) throw bad('Run Test Connection successfully before turning this integration on.', 409);
        await tx.run('UPDATE integration_providers SET enabled = 1 WHERE provider = ?', [adapter.id]);
        changes.push('enabled');
      } else if (input.enabled === false && Number(row.enabled)) {
        await tx.run('UPDATE integration_providers SET enabled = 0 WHERE provider = ?', [adapter.id]);
        changes.push('disabled');
      }
    }
    if (!changes.length) return cardFor(tx, adapter);
    const version = await bumpVersion(tx, adapter.id, actor.id);
    const fresh = await providerRow(tx, adapter.id);
    await history(tx, { provider: adapter.id, environment: fresh.environment, version, action: changes.includes('enabled') ? 'enabled' : changes.includes('disabled') ? 'disabled' : 'switched', actorId: actor.id, fields: changes, summary: changes.join(', ') });
    return cardFor(tx, adapter);
  });
}

/* --------------------------------------------------------------- testing */

/** Adapter context: settings plus on-demand secret decryption (server only). */
export async function providerContext(db, id, environment = null) {
  const adapter = getProvider(id);
  if (!adapter) throw bad('Integration not found.', 404);
  const row = await providerRow(db, id);
  const env = environment || row.environment;
  const cred = await credentialRow(db, id, env);
  const settings = parseJson(cred?.settings_json, {});
  const sealed = parseJson(cred?.secrets_json, {});
  return {
    provider: id, environment: env, configVersion: Number(row.config_version), settings,
    secret: (field) => (sealed[field] ? decryptSecret(sealed[field], { provider: id, environment: env, field }) : ''),
  };
}

export async function testIntegration(db, id, actor = {}) {
  await ensureIntegrationSchema(db);
  const adapter = getProvider(id);
  if (!adapter) throw bad('Integration not found.', 404);
  const row = await providerRow(db, id);
  let result;
  if (adapter.id === 'dynamic_qr') {
    const state = await dynamicQrState(db);
    if (!state.image && !state.payload) result = { ok: false, message: 'Upload your merchant QR first.' };
    else if (state.inspection?.canSetAmount) result = { ok: true, message: `Merchant QR is valid (${state.inspection.network}). Amounts are written into the QR.` };
    else result = { ok: true, message: state.inspection?.reason || 'The QR image will be shown and customers type the amount.' };
  } else {
    const cred = await credentialRow(db, id, row.environment);
    if (!cred) result = { ok: false, message: `Save the ${row.environment} configuration first.` };
    else {
      try {
        result = await adapter.testConnection(await providerContext(db, id, row.environment));
      } catch (error) {
        result = { ok: false, message: error.status ? error.message : 'The provider could not be reached.' };
      }
    }
  }
  const at = nowIso();
  await db.run('UPDATE integration_providers SET last_test_at = ?, last_test_ok = ?, last_test_message = ?, last_success_at = CASE WHEN ? = 1 THEN ? ELSE last_success_at END WHERE provider = ?',
    [at, result.ok ? 1 : 0, String(result.message || '').slice(0, 300), result.ok ? 1 : 0, at, id]);
  await history(db, { provider: id, environment: row.environment, version: Number(row.config_version), action: result.ok ? 'test_passed' : 'test_failed', actorId: actor.id, summary: result.message });
  return { ok: Boolean(result.ok), message: result.message, code: result.code || null, integration: await cardFor(db, adapter) };
}

/** A sample QR for an amount, from the saved configuration (or an unsaved upload for Dynamic QR). */
export async function testQrGeneration(db, id, { amount = 10, payload = null } = {}) {
  await ensureIntegrationSchema(db);
  const adapter = getProvider(id);
  if (!adapter) throw bad('Integration not found.', 404);
  const value = Math.round(Number(amount) * 100) / 100;
  if (!(value > 0) || value > 1_000_000) throw bad('Enter an amount between Rs 0.01 and Rs 10,00,000.');
  if (adapter.id !== 'dynamic_qr') {
    if (!adapter.capabilities.createPayment) throw bad(`${adapter.name} QR generation needs the official API specification. Dynamic QR keeps working.`, 409, 'specification_required');
    const created = await adapter.createPayment(await providerContext(db, id), { amount: value, reference: `TEST-${Date.now()}`, channel: 'test' });
    return { image: await QRCode.toDataURL(created.qrPayload, { width: 360, margin: 2 }), amount: value, amount_in_qr: true };
  }
  const text = payload != null ? String(payload) : (await dynamicQrState(db)).payload;
  const inspection = inspectMerchantQr(text);
  if (!inspection.canSetAmount) throw bad(inspection.reason || 'Upload a merchant QR first.', 409);
  return { image: await QRCode.toDataURL(emvWithAmount(text, value), { width: 360, margin: 2, errorCorrectionLevel: 'M' }), amount: value, amount_in_qr: true, inspection };
}

/* --------------------------------------------------------------- routing */

export async function paymentRouting(db) {
  await ensureIntegrationSchema(db);
  const rows = [];
  for (const adapter of listProviders('payment')) rows.push({ adapter, row: await providerRow(db, adapter.id) });
  const order = (key) => rows.slice().sort((a, b) => Number(a.row[key]) - Number(b.row[key]) || a.adapter.id.localeCompare(b.adapter.id)).map((r) => r.adapter.id);
  const dqr = await dynamicQrState(db);
  return { pos: order('pos_priority'), online: order('online_priority'), fallback_to_dynamic_qr: dqr.fallback };
}

/** Save provider order for each channel and whether Dynamic QR is the fallback. */
export async function savePaymentRouting(db, { pos = [], online = [], fallback_to_dynamic_qr } = {}, actor = {}) {
  await ensureIntegrationSchema(db);
  const ids = listProviders('payment').map((p) => p.id);
  for (const list of [pos, online]) {
    if (!Array.isArray(list) || list.some((id) => !ids.includes(id)) || new Set(list).size !== list.length) throw bad('Provider order is invalid.');
  }
  return inTx(db, async (tx) => {
    for (const [key, list] of [['pos_priority', pos], ['online_priority', online]]) {
      for (const [index, id] of list.entries()) {
        await providerRow(tx, id);
        await tx.run(`UPDATE integration_providers SET ${key} = ? WHERE provider = ?`, [(index + 1) * 10, id]);
      }
    }
    if (typeof fallback_to_dynamic_qr === 'boolean') await setSetting(tx, 'payment_fallback_dynamic_qr', fallback_to_dynamic_qr ? 'true' : 'false');
    await history(tx, { provider: 'routing', version: 0, action: 'routing_saved', actorId: actor.id, fields: ['pos', 'online', 'fallback'], summary: `POS: ${pos.join(' > ') || '—'}; Online: ${online.join(' > ') || '—'}; fallback ${fallback_to_dynamic_qr === false ? 'off' : 'on'}.` });
    return paymentRouting(tx);
  });
}

/**
 * Which provider issues a new QR for a channel ('pos' | 'online').
 * The first enabled automatic provider for the channel, in priority order,
 * whose adapter can create payments; otherwise built-in Dynamic QR (when it
 * is on for the channel). Returns null when nothing can take QR payments.
 */
export async function selectPaymentProvider(db, channel, { exclude = [] } = {}) {
  await ensureIntegrationSchema(db);
  const key = channel === 'pos' ? 'pos' : 'online';
  const candidates = [];
  for (const adapter of allProviders()) {
    if (adapter.category !== 'payment' || adapter.id === 'dynamic_qr' || exclude.includes(adapter.id)) continue;
    const row = await providerRow(db, adapter.id);
    if (!Number(row.enabled) || !Number(row[`${key}_enabled`]) || !adapter.capabilities.createPayment) continue;
    candidates.push({ adapter, row });
  }
  candidates.sort((a, b) => Number(a.row[`${key}_priority`]) - Number(b.row[`${key}_priority`]));
  const dqrRow = await providerRow(db, 'dynamic_qr');
  const dqr = await dynamicQrState(db);
  const dqrOn = key === 'pos' ? dqr.pos : dqr.online;
  const dqrPriority = Number(dqrRow[`${key}_priority`]);
  const first = candidates[0];
  if (first && (!dqrOn || Number(first.row[`${key}_priority`]) <= dqrPriority)) {
    return { provider: first.adapter.id, adapter: first.adapter, environment: first.row.environment, configVersion: Number(first.row.config_version), automatic: true, fallbackAllowed: dqrOn && dqr.fallback };
  }
  if (dqrOn) return { provider: 'dynamic_qr', adapter: getProvider('dynamic_qr'), environment: 'production', configVersion: Number(dqrRow.config_version), automatic: false, fallbackAllowed: false };
  return null;
}

/** Record that a provider answered (or failed) during real use, for the health panel. */
export async function recordProviderHealth(db, id, ok, message = '') {
  const at = nowIso();
  await db.run(`UPDATE integration_providers SET last_success_at = CASE WHEN ? = 1 THEN ? ELSE last_success_at END,
    last_test_message = CASE WHEN ? = 1 THEN last_test_message ELSE ? END WHERE provider = ?`, [ok ? 1 : 0, at, ok ? 1 : 0, String(message).slice(0, 300), id]);
}

/* -------------------------------------------------------------- rotation */

/** Re-seal every stored secret with the current key (after setting a new INTEGRATION_ENCRYPTION_KEY). */
export async function reencryptCredentials(db, actor = {}) {
  await ensureIntegrationSchema(db);
  const status = vaultStatus();
  if (!status.ready) throw bad('Set INTEGRATION_ENCRYPTION_KEY on the server first.', 409);
  return inTx(db, async (tx) => {
    const rows = await tx.all('SELECT * FROM integration_credentials ORDER BY id');
    let count = 0;
    for (const row of rows) {
      const sealed = parseJson(row.secrets_json, {});
      let touched = false;
      for (const [field, value] of Object.entries(sealed)) {
        if (sealedKeyId(value) === status.keyId) continue;
        const plain = decryptSecret(value, { provider: row.provider, environment: row.environment, field });
        sealed[field] = encryptSecret(plain, { provider: row.provider, environment: row.environment, field });
        touched = true;
        count += 1;
      }
      if (touched) await tx.run('UPDATE integration_credentials SET secrets_json = ?, updated_at = ? WHERE id = ?', [JSON.stringify(sealed), nowIso(), row.id]);
    }
    await history(tx, { provider: 'vault', version: 0, action: 're_encrypted', actorId: actor.id, summary: `${count} credential(s) re-encrypted with key ${status.keyId}.` });
    return { reencrypted: count, keyId: status.keyId };
  });
}

export { ENVIRONMENTS };
