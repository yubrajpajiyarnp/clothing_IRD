/** Barcode scanner test helpers (scanners in USB HID keyboard mode). */

/** Keys typed faster than this belong to one scan (same idea as the POS). */
const SCAN_GAP_MS = 60;

export function classifyScan(keys) {
  // keys: [{ key, t }] ending with the suffix key
  const last = keys[keys.length - 1];
  const chars = keys.slice(0, -1).filter((k) => k.key.length === 1);
  const gaps = chars.slice(1).map((k, i) => k.t - chars[i].t);
  const avg = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
  return {
    code: chars.map((k) => k.key).join(''),
    suffix: last?.key === 'Enter' ? 'Enter' : last?.key === 'Tab' ? 'Tab' : 'none',
    avgGapMs: Math.round(avg),
    looksScanned: chars.length >= 3 && avg > 0 && avg < SCAN_GAP_MS,
  };
}
