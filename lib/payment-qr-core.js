/**
 * EMVCo merchant-QR text helpers, shared by the POS (client) and the online
 * checkout (server). Pure functions: no React, no I/O.
 */
function parseTlv(payload) {
  const fields = [];
  for (let i = 0; i < payload.length;) {
    const tag = payload.slice(i, i + 2);
    const len = payload.slice(i + 2, i + 4);
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(len) || i + 4 + Number(len) > payload.length) return null;
    fields.push([tag, payload.slice(i + 4, i + 4 + Number(len))]);
    i += 4 + Number(len);
  }
  return fields;
}

/** CRC-16/CCITT-FALSE, as EMVCo tag 63 requires. */
export function emvCrc(text) {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Value of one top-level EMVCo tag ('' when absent), e.g. '59' merchant name. */
export function emvField(payload, tag) {
  const fields = isEmvQr(payload) ? parseTlv(payload) : null;
  return fields?.find(([t]) => t === tag)?.[1] || '';
}

export function isEmvQr(payload) {
  const fields = /^000201/.test(payload || '') && parseTlv(payload);
  return Boolean(fields && fields.some(([tag]) => tag === '63'));
}

/** Same merchant QR, marked dynamic with the amount fixed. Field order kept; new tags inserted in numeric position. */
export function emvWithAmount(payload, amount) {
  const fields = parseTlv(payload).filter(([tag]) => tag !== '63');
  const put = (tag, value) => {
    const at = fields.findIndex(([t]) => t === tag);
    if (at >= 0) { fields[at] = [tag, value]; return; }
    const before = fields.findIndex(([t]) => t > tag);
    fields.splice(before < 0 ? fields.length : before, 0, [tag, value]);
  };
  put('01', '12');
  put('54', Number(amount).toFixed(2));
  const body = `${fields.map(([tag, value]) => `${tag}${String(value.length).padStart(2, '0')}${value}`).join('')}6304`;
  return body + emvCrc(body);
}

const NETWORKS = [
  [/fonepay/i, 'Fonepay'],
  [/^NCHL/i, 'NEPALPAY'],
];

/**
 * What an uploaded merchant QR contains, and whether the shop may write an
 * amount into it. The amount is only ever set on a well-formed, unexpired
 * static NPR merchant QR whose checksum is correct. A QR that is already
 * dynamic (issued for one payment), carries an amount, uses another currency
 * or fails its checksum is shown as it is and never rewritten.
 */
export function inspectMerchantQr(payload) {
  const text = String(payload || '');
  const result = { emv: false, crcValid: false, canSetAmount: false, reason: '', network: '', merchantName: '', merchantCity: '', postalCode: '', mcc: '', currency: '', pointOfInitiation: '', accounts: [] };
  if (!isEmvQr(text)) { result.reason = 'Not a merchant (EMVCo) QR. Customers will type the amount.'; return result; }
  result.emv = true;
  const fields = parseTlv(text);
  const get = (tag) => fields.find(([t]) => t === tag)?.[1] || '';
  result.crcValid = emvCrc(text.slice(0, -4)) === text.slice(-4).toUpperCase() && text.slice(-8, -4) === '6304';
  result.merchantName = get('59');
  result.merchantCity = get('60');
  result.postalCode = get('61');
  result.mcc = get('52');
  result.currency = get('53');
  result.pointOfInitiation = get('01');
  for (const [tag, value] of fields) {
    const n = Number(tag);
    if (n < 2 || n > 51) continue;
    const sub = n >= 26 ? parseTlv(value) : null;
    const guid = sub?.find(([t]) => t === '00')?.[1] || '';
    const id = sub?.filter(([t]) => t !== '00').map(([, v]) => v).join(' / ') || (n < 26 ? value : '');
    result.accounts.push({ tag, guid, id });
    if (!result.network) for (const [pattern, name] of NETWORKS) if (pattern.test(guid)) result.network = name;
  }
  if (!result.network) result.network = 'EMVCo merchant';
  if (!result.crcValid) result.reason = 'The QR checksum does not match, so it was not changed. Upload a clear image of the original merchant QR.';
  else if (result.pointOfInitiation === '12' || get('54')) result.reason = 'This is a one-time QR (already dynamic or with an amount). Upload the static merchant QR instead.';
  else if (result.currency && result.currency !== '524') result.reason = 'This QR is not in Nepali rupees (NPR).';
  else if (!result.accounts.some((a) => Number(a.tag) >= 26)) result.reason = 'No merchant account was found in this QR.';
  else result.canSetAmount = true;
  return result;
}

/** True when the shop may write an amount into this QR (see inspectMerchantQr). */
export function canSetAmount(payload) {
  return inspectMerchantQr(payload).canSetAmount;
}
