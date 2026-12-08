/**
 * Dynamic payment QR: rewrite the shop's static EMVCo merchant QR (Fonepay /
 * NepalPay / bank merchant) so the bill amount is already set. No gateway, no
 * server call — only the QR text changes. Non-EMVCo codes (personal wallet
 * QRs, URLs) fall back to the uploaded image.
 */
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { canSetAmount, emvWithAmount } from './payment-qr-core.js';

export { canSetAmount, emvCrc, emvField, emvWithAmount, inspectMerchantQr, isEmvQr } from './payment-qr-core.js';

/** React hook: generated QR with the amount when the payload is EMVCo, else the uploaded image. */
export function usePaymentQr(settings, amount) {
  const uploaded = settings?.bank_qr_image || settings?.esewa_qr_image || '';
  const payload = settings?.payment_qr_payload || '';
  const text = uploaded && Number(amount) > 0.009 && canSetAmount(payload) ? emvWithAmount(payload, amount) : '';
  const [made, setMade] = useState({ text: '', image: '' });
  useEffect(() => {
    if (!text) return undefined;
    let live = true;
    QRCode.toDataURL(text, { width: 480, margin: 2 })
      .then((image) => { if (live) setMade({ text, image }); })
      .catch(() => {});
    return () => { live = false; };
  }, [text]);
  return text && made.text === text ? { image: made.image, amountInQr: true } : { image: uploaded, amountInQr: false };
}

/** Synchronous inline SVG for print windows ('' when not EMVCo or no amount). */
export function paymentQrSvg(payload, amount) {
  if (!(Number(amount) > 0.009) || !canSetAmount(payload)) return '';
  const { modules } = QRCode.create(emvWithAmount(payload, amount), { errorCorrectionLevel: 'M' });
  const size = modules.size;
  let path = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (modules.get(y, x)) path += `M${x + 2} ${y + 2}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size + 4} ${size + 4}" shape-rendering="crispEdges" style="display:block;width:100%;height:auto"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${path}"/></svg>`;
}

/** Browser only: read the text inside an uploaded QR image (data URL). '' when unreadable. */
export async function readQrImage(dataUrl) {
  try {
    const { BrowserQRCodeReader } = await import('@zxing/browser');
    return (await new BrowserQRCodeReader().decodeFromImageUrl(dataUrl)).getText();
  } catch {
    return '';
  }
}
