/**
 * QR payment requests at the counter (POS).
 *
 * The cashier's QR for the amount to be paid by QR (the whole bill, or the QR
 * part of a split) is issued here, on the server, with the configured
 * provider. It records the provider, configuration version and amount, and
 * is settled exactly once inside checkoutSale (same transaction as the sale),
 * which is the only financial effect.
 *
 * Built-in Dynamic QR: the cashier checks the money arrived and presses Pay;
 * that is the manual verification. Automatic providers: the provider must
 * confirm the payment first (status check or callback).
 */
import { randomBytes } from 'node:crypto';
import QRCode from 'qrcode';
import { ensureIntegrationSchema } from '@/lib/integrations/schema.js';
import { getProvider } from '@/lib/integrations/registry.js';
import { providerContext, recordProviderHealth, selectPaymentProvider } from '@/lib/integrations/service.js';
import { canSetAmount, emvWithAmount } from '@/lib/payment-qr-core.js';

const bad = (message, status = 400) => Object.assign(new Error(message), { status });
const round2 = (n) => Math.round(Number(n) * 100) / 100;
const cents = (n) => Math.round(Number(n) * 100);
const nowIso = () => new Date().toISOString();
export const POS_QR_MINUTES = 30;

async function dynamicQrConfig(db) {
  const rows = await db.all(`SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN
    ('bank_qr_image','esewa_qr_image','payment_qr_payload','payment_qr_bank_account_id','payment_qr_display_name')`);
  const s = Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
  return {
    image: s.bank_qr_image || s.esewa_qr_image || '',
    payload: canSetAmount(s.payment_qr_payload || '') ? s.payment_qr_payload : '',
    bankAccountId: Number(s.payment_qr_bank_account_id) || null,
    displayName: s.payment_qr_display_name || 'Pay by QR',
  };
}

function lazyStatus(row) {
  if (row.status === 'AWAITING_PAYMENT' && Date.parse(row.expires_at) <= Date.now()) return 'EXPIRED';
  return row.status;
}

async function view(db, row) {
  const adapter = getProvider(row.provider);
  const status = lazyStatus(row);
  let image = null;
  if (status === 'AWAITING_PAYMENT' || status === 'VERIFIED') {
    if (row.qr_payload) image = await QRCode.toDataURL(row.qr_payload, { width: 480, margin: 2, errorCorrectionLevel: 'M' });
    else if (row.provider === 'dynamic_qr') image = (await dynamicQrConfig(db)).image || null;
  }
  return {
    id: row.id, reference: row.reference, amount: round2(row.amount), status, provider: row.provider,
    provider_name: adapter?.name || row.provider, verification: adapter?.verification || 'manual',
    amount_in_qr: Boolean(Number(row.amount_in_qr)), qr_image: image, expires_at: row.expires_at,
    retail_sale_id: row.retail_sale_id || null, verified_reference: row.verified_reference || null,
  };
}

/**
 * Before an unused QR is cancelled or replaced, make sure it was not paid.
 * Automatic providers are asked first (the customer may have paid a moment
 * ago); a paid QR is never dropped, and the bill must keep that amount.
 * Dynamic QR needs no check: the cashier confirms the money by hand.
 */
async function confirmUnpaid(db, id, actorId) {
  const row = await db.get('SELECT * FROM retail_pos_payment_requests WHERE id = ?', [Number(id) || -1]);
  if (!row || row.retail_sale_id || (actorId && row.created_by && Number(row.created_by) !== Number(actorId))) return;
  const paid = () => Object.assign(bad(`The customer already paid Rs ${round2(row.amount).toFixed(2)} by QR ${row.reference}. Complete the sale for that amount instead of changing it.`, 409), { code: 'qr_already_paid' });
  if (row.status === 'VERIFIED') throw paid();
  const adapter = getProvider(row.provider);
  if (row.status !== 'AWAITING_PAYMENT' || adapter?.verification !== 'automatic') return;
  const { checkAndApply } = await import('@/lib/integrations/payments.js');
  try {
    await checkAndApply(db, 'pos', row.id);
  } catch {
    throw Object.assign(bad(`${adapter.name} could not confirm that QR ${row.reference} is unpaid. Try again before changing the amount.`, 409), { code: 'qr_check_pending' });
  }
  const after = await db.get('SELECT status FROM retail_pos_payment_requests WHERE id = ?', [row.id]);
  if (after?.status === 'VERIFIED') throw paid();
}

/**
 * Issue a QR for `amount` at the counter. `replaces`: the cashier's previous
 * unpaid request (the amount changed), which is cancelled so it cannot be
 * used for a later sale.
 */
export async function createPosPaymentRequest(db, { amount, replaces = null, actorId = null } = {}) {
  await ensureIntegrationSchema(db);
  const value = round2(amount);
  if (!(value > 0) || value > 10_000_000 || Math.abs(value - Number(amount)) > 0.0001) throw bad('Enter the amount to pay by QR (up to two decimals).');
  if (replaces) await confirmUnpaid(db, replaces, actorId);
  const choice = await selectPaymentProvider(db, 'pos');
  if (!choice) throw bad('QR payment is turned off for the counter. Turn on Dynamic QR or a payment integration in Integration.', 409);
  let created = null;
  let provider = choice;
  if (choice.automatic) {
    try {
      const ctx = await providerContext(db, choice.provider);
      created = await choice.adapter.createPayment(ctx, { amount: value, reference: null, channel: 'pos' });
      await recordProviderHealth(db, choice.provider, true);
    } catch (error) {
      await recordProviderHealth(db, choice.provider, false, error.message);
      if (!choice.fallbackAllowed) throw bad(`${choice.adapter.name} could not issue a QR. Take another payment method.`, 503);
      provider = await selectPaymentProvider(db, 'pos', { exclude: [choice.provider] });
      if (!provider || provider.provider !== 'dynamic_qr') throw bad(`${choice.adapter.name} could not issue a QR. Take another payment method.`, 503);
    }
  }
  return db.transaction(async (tx) => {
    if (replaces) {
      await tx.run(`UPDATE retail_pos_payment_requests SET status = 'CANCELLED', updated_at = ? WHERE id = ? AND status = 'AWAITING_PAYMENT' AND retail_sale_id IS NULL AND (created_by = ? OR ? IS NULL)`,
        [nowIso(), Number(replaces) || -1, actorId, actorId]);
    }
    const at = nowIso();
    const reference = `POS-${randomBytes(5).toString('hex').toUpperCase()}`;
    let payload = null;
    let bankAccountId = null;
    if (provider.provider === 'dynamic_qr') {
      const config = await dynamicQrConfig(tx);
      if (!config.image && !config.payload) throw bad('Upload the merchant QR in Integration → Dynamic QR first.', 409);
      payload = config.payload ? emvWithAmount(config.payload, value) : null;
      bankAccountId = config.bankAccountId;
    } else {
      payload = created.qrPayload;
      bankAccountId = Number((await providerContext(tx, provider.provider)).settings.bank_account_id) || null;
    }
    const expires = new Date(Math.min(Date.parse(created?.expiresAt || '') || Infinity, Date.now() + POS_QR_MINUTES * 60000)).toISOString();
    const inserted = await tx.run(`INSERT INTO retail_pos_payment_requests
      (reference, amount, provider, config_version, qr_payload, amount_in_qr, status, bank_account_id, created_by, expires_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'AWAITING_PAYMENT', ?, ?, ?, ?, ?)`,
    [created?.providerRequestRef || reference, value, provider.provider, provider.configVersion, payload, payload ? 1 : 0, bankAccountId, actorId, expires, at, at]);
    return view(tx, await tx.get('SELECT * FROM retail_pos_payment_requests WHERE id = ?', [inserted.lastInsertRowid]));
  });
}

export async function getPosPaymentRequest(db, id) {
  await ensureIntegrationSchema(db);
  const row = await db.get('SELECT * FROM retail_pos_payment_requests WHERE id = ?', [Number(id) || -1]);
  if (!row) throw bad('QR payment not found.', 404);
  return view(db, row);
}

export async function cancelPosPaymentRequest(db, id, { actorId = null } = {}) {
  await ensureIntegrationSchema(db);
  await confirmUnpaid(db, id, actorId);
  await db.run(`UPDATE retail_pos_payment_requests SET status = 'CANCELLED', decided_by = ?, decided_at = ?, updated_at = ? WHERE id = ? AND status = 'AWAITING_PAYMENT' AND retail_sale_id IS NULL`,
    [actorId, nowIso(), nowIso(), Number(id) || -1]);
  return getPosPaymentRequest(db, id);
}

/** A bank reference already confirmed a QR payment (counter or online)? */
export async function referenceAlreadyUsed(tx, reference, { exceptPosId = null } = {}) {
  if (!reference) return false;
  const pos = await tx.get(`SELECT id FROM retail_pos_payment_requests WHERE status = 'VERIFIED' AND LOWER(verified_reference) = LOWER(?) AND id <> ?`, [reference, exceptPosId || -1]);
  if (pos) return true;
  try {
    return Boolean(await tx.get(`SELECT id FROM retail_online_payment_requests WHERE status = 'VERIFIED' AND LOWER(verified_reference) = LOWER(?)`, [reference]));
  } catch {
    return false; // SQLite: online payments not set up on this database yet
  }
}

/**
 * Called by checkoutSale inside the sale transaction for an online allocation
 * that carries qr_request_id. Ties the QR to the sale exactly once and returns
 * the bank account its money is booked against.
 */
export async function settlePosPaymentRequest(tx, { requestId, saleId, amount, reference = null, actorId = null }) {
  await ensureIntegrationSchema(tx);
  const row = await tx.get(`SELECT * FROM retail_pos_payment_requests WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [Number(requestId) || -1]);
  if (!row) throw bad('The QR payment for this bill was not found. Show a new QR.', 409);
  if (row.retail_sale_id) {
    if (Number(row.retail_sale_id) === Number(saleId)) return row;
    throw bad('This QR payment was already used for another sale.', 409);
  }
  if (cents(row.amount) !== cents(amount)) throw bad(`The QR was issued for Rs ${round2(row.amount).toFixed(2)}, not Rs ${round2(amount).toFixed(2)}. Show a new QR for the current amount.`, 409);
  const adapter = getProvider(row.provider);
  const automatic = adapter?.verification === 'automatic';
  if (row.status === 'CANCELLED') throw bad('This QR was replaced. Show the current QR.', 409);
  if (automatic && row.status !== 'VERIFIED') throw bad(`${adapter.name} has not confirmed this payment yet. Wait for confirmation or take another payment method.`, 409);
  if (!automatic && row.status !== 'AWAITING_PAYMENT') throw bad('This QR can no longer be used. Show a new QR.', 409);
  if (!automatic && Date.parse(row.expires_at) <= Date.now()) throw bad('This QR expired. Show a new QR before taking payment.', 409);
  const ref = String(reference || '').trim() || row.verified_reference || null;
  if (ref && await referenceAlreadyUsed(tx, ref, { exceptPosId: row.id })) throw bad(`Reference ${ref} already confirmed another payment.`, 409);
  const at = nowIso();
  await tx.run(`UPDATE retail_pos_payment_requests SET status = 'VERIFIED', retail_sale_id = ?, verified_reference = ?, verification_method = ?, decided_by = COALESCE(decided_by, ?), decided_at = COALESCE(decided_at, ?), updated_at = ? WHERE id = ?`,
    [saleId, ref, automatic ? 'automatic' : 'manual', actorId, at, at, row.id]);
  return tx.get('SELECT * FROM retail_pos_payment_requests WHERE id = ?', [row.id]);
}

/** Provider confirmed a counter payment (before the cashier completes the sale). */
export async function markPosRequestPaid(tx, row, result) {
  await tx.run(`UPDATE retail_pos_payment_requests SET status = 'VERIFIED', verified_reference = ?, verification_method = 'automatic', decided_at = ?, updated_at = ? WHERE id = ? AND status = 'AWAITING_PAYMENT'`,
    [result.providerTxnId, nowIso(), nowIso(), row.id]);
}
