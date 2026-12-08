/**
 * This computer's hardware profile, in localStorage. Printer names differ
 * between computers, so assignments are per workstation, not shared. Also
 * caches the shared `hardware_*` settings so printing keeps working offline.
 * Holds no secrets: never put keys or tokens here.
 */
import { PRINTER_LANGUAGES, resolveHardwareSettings } from './config.js';

const PROFILE_KEY = 'shop99.hardware.workstation.v1';
const SHARED_KEY = 'shop99.hardware.shared.v1';
const LANGS = PRINTER_LANGUAGES.map(([id]) => id);

export const WORKSTATION_DEFAULTS = {
  name: '',
  receipt_printer: '',
  receipt_language: 'driver',
  label_printer: '',
  label_language: 'driver',
  a4_printer: '',
  auto_reconnect: true,
};

const storage = () => (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
const clip = (value, max = 120) => String(value ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);

/** Clean a profile: unknown keys dropped, languages limited to the known list. */
export function normalizeWorkstation(input = {}) {
  const raw = input && typeof input === 'object' ? input : {};
  return {
    name: clip(raw.name, 60),
    receipt_printer: clip(raw.receipt_printer),
    receipt_language: LANGS.includes(raw.receipt_language) && raw.receipt_language !== 'zpl' ? raw.receipt_language : 'driver',
    label_printer: clip(raw.label_printer),
    label_language: LANGS.includes(raw.label_language) && raw.label_language !== 'escpos' ? raw.label_language : 'driver',
    a4_printer: clip(raw.a4_printer),
    auto_reconnect: raw.auto_reconnect !== false,
  };
}

export function loadWorkstation() {
  try { return normalizeWorkstation(JSON.parse(storage()?.getItem(PROFILE_KEY) || '{}')); }
  catch { return { ...WORKSTATION_DEFAULTS }; }
}

export function saveWorkstation(profile) {
  const clean = normalizeWorkstation(profile);
  storage()?.setItem(PROFILE_KEY, JSON.stringify(clean));
  return clean;
}

export function resetWorkstation() {
  storage()?.removeItem(PROFILE_KEY);
  return { ...WORKSTATION_DEFAULTS };
}

/** Remember the shared settings last seen from the server (only `hardware_*`). */
export function cacheSharedHardware(settings = {}) {
  const shared = resolveHardwareSettings(settings);
  try { storage()?.setItem(SHARED_KEY, JSON.stringify(shared)); } catch { /* storage full: keep the old copy */ }
  return shared;
}

export function sharedHardware() {
  try { return resolveHardwareSettings(JSON.parse(storage()?.getItem(SHARED_KEY) || '{}')); }
  catch { return resolveHardwareSettings({}); }
}

/** The printer assigned to a document kind on this computer, or null. */
export function assignedPrinter(kind, profile = loadWorkstation()) {
  if (kind === 'receipt') return profile.receipt_printer ? { printer: profile.receipt_printer, language: profile.receipt_language } : null;
  if (kind === 'label') return profile.label_printer ? { printer: profile.label_printer, language: profile.label_language } : null;
  if (kind === 'a4') return profile.a4_printer ? { printer: profile.a4_printer, language: 'driver' } : null;
  return null;
}
