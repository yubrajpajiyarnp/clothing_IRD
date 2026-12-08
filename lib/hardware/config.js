/**
 * Hardware settings shared by every workstation (stored in system_settings
 * under `hardware_*`, changed only through /api/admin/hardware by an admin),
 * plus the ESC/POS control bytes this app sends. Printer NAMES are not here:
 * they differ per computer and live in the workstation profile
 * (lib/hardware/workstation.js).
 *
 * Isomorphic: no React, no Node-only imports.
 */

export const HARDWARE_DEFAULTS = {
  hardware_qz_enabled: 'false',
  hardware_auto_print_receipt: 'false',
  hardware_receipt_copies: '1',
  hardware_receipt_paper: '80', // 58 | 80 | custom
  hardware_receipt_custom_width_mm: '76',
  hardware_a4_orientation: 'portrait', // portrait | landscape
  hardware_margin_mm: '0',
  hardware_print_dpi: '203', // 203 | 300 | 600
  hardware_auto_cut: 'false',
  hardware_browser_fallback: 'true',
  hardware_drawer_enabled: 'false',
  hardware_drawer_pin: '0', // 0 = connector pin 2, 1 = pin 5
  hardware_drawer_on_ms: '50',
  hardware_drawer_off_ms: '250',
  hardware_drawer_auto_open: 'true', // after a sale with a cash payment
};

export const HARDWARE_KEYS = Object.keys(HARDWARE_DEFAULTS);

const CHOICES = {
  hardware_receipt_paper: ['58', '80', 'custom'],
  hardware_a4_orientation: ['portrait', 'landscape'],
  hardware_print_dpi: ['203', '300', '600'],
  hardware_drawer_pin: ['0', '1'],
};
const BOOLEANS = ['hardware_qz_enabled', 'hardware_auto_print_receipt', 'hardware_auto_cut', 'hardware_browser_fallback', 'hardware_drawer_enabled', 'hardware_drawer_auto_open'];
const NUMBERS = {
  hardware_receipt_copies: [1, 3],
  hardware_receipt_custom_width_mm: [40, 120],
  hardware_margin_mm: [0, 20],
  hardware_drawer_on_ms: [10, 500],
  hardware_drawer_off_ms: [10, 500],
};

export const isOn = (value) => value === true || String(value).toLowerCase() === 'true';

/** Every shared hardware setting, defaults filled in. */
export function resolveHardwareSettings(settings = {}) {
  const out = { ...HARDWARE_DEFAULTS };
  for (const key of HARDWARE_KEYS) {
    if (settings?.[key] != null && settings[key] !== '') out[key] = String(settings[key]);
  }
  return out;
}

/**
 * Validate a (partial) update. Unknown keys are rejected rather than ignored,
 * so a typo never silently saves nothing. Returns string values ready to store.
 */
export function validateHardwareSettings(input = {}) {
  const fail = (message) => { throw Object.assign(new Error(message), { status: 400, code: 'invalid_hardware_setting' }); };
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('Send the settings as an object.');
  const out = {};
  for (const [key, raw] of Object.entries(input)) {
    if (!HARDWARE_KEYS.includes(key)) fail(`Unknown hardware setting: ${String(key).slice(0, 60)}`);
    const value = String(raw ?? '').trim();
    if (BOOLEANS.includes(key)) {
      if (!['true', 'false'].includes(value.toLowerCase())) fail(`${key} must be on or off.`);
      out[key] = value.toLowerCase();
    } else if (CHOICES[key]) {
      if (!CHOICES[key].includes(value)) fail(`${key} must be one of ${CHOICES[key].join(', ')}.`);
      out[key] = value;
    } else if (NUMBERS[key]) {
      const [min, max] = NUMBERS[key];
      if (!/^\d{1,4}$/.test(value) || Number(value) < min || Number(value) > max) fail(`${key} must be a whole number from ${min} to ${max}.`);
      out[key] = String(Number(value));
    }
  }
  return out;
}

/** Paper width in mm for the receipt printer. */
export function receiptWidthMm(settings) {
  const s = resolveHardwareSettings(settings);
  if (s.hardware_receipt_paper === 'custom') return Number(s.hardware_receipt_custom_width_mm);
  return Number(s.hardware_receipt_paper);
}

/* ------------------------------------------------------------ ESC/POS */
// Only these two commands are ever sent raw, and only to a printer the
// workstation has marked as ESC/POS. Receipts themselves print through the
// driver as HTML, so the receipt template stays the single source.

/** GS V 65 3: feed 3 lines past the cutter, then cut (ESC/POS GS V function B). */
export const ESCPOS_CUT = '\x1D\x56\x41\x03';

/** ESC p m t1 t2: pulse the drawer kick connector. Times are in 2 ms units. */
export function escposDrawerPulse(settings) {
  const s = resolveHardwareSettings(settings);
  const pin = s.hardware_drawer_pin === '1' ? 1 : 0;
  const t1 = Math.min(255, Math.max(1, Math.round(Number(s.hardware_drawer_on_ms) / 2)));
  const t2 = Math.min(255, Math.max(1, Math.round(Number(s.hardware_drawer_off_ms) / 2)));
  return `\x1B\x70${String.fromCharCode(pin)}${String.fromCharCode(t1)}${String.fromCharCode(t2)}`;
}

/** Printer languages a workstation can declare for a printer. */
export const PRINTER_LANGUAGES = [
  ['driver', 'Windows/macOS driver (HTML)'],
  ['escpos', 'ESC/POS thermal (driver + raw cut/drawer)'],
  ['zpl', 'ZPL label printer (driver only)'],
];

/** Raw ESC/POS bytes may go only to a printer declared as ESC/POS. */
export const acceptsEscPos = (language) => language === 'escpos';

/** A sale may open the drawer automatically only when cash changed hands. */
export function saleOpensDrawer(sale) {
  return (sale?.payments || []).some((p) => p.method === 'cash' && Number(p.amount) > 0);
}
