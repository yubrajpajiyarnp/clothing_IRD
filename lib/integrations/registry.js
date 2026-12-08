/**
 * Registered integrations. Only real, working or honestly-labelled
 * configuration-only providers are listed; nothing here is a placeholder.
 * Categories without a provider show as empty on the Integration page.
 */
import dynamicQr from './providers/dynamic-qr.js';
import fonepay from './providers/fonepay.js';
import nepalpay from './providers/nepalpay.js';

export const INTEGRATION_CATEGORIES = [
  { id: 'payment', name: 'Payment Integrations', description: 'QR payments at the counter and in online checkout.' },
  { id: 'delivery', name: 'Delivery Integrations', description: 'Courier and delivery partners.' },
  { id: 'communication', name: 'Communication Integrations', description: 'SMS, email and WhatsApp messages.' },
  { id: 'hardware', name: 'Hardware Integrations', description: 'Printers, scanners and payment terminals.' },
  { id: 'external', name: 'External Services', description: 'Other business services.' },
];

const providers = new Map([dynamicQr, fonepay, nepalpay].map((p) => [p.id, p]));

export function getProvider(id) {
  return providers.get(String(id || '')) || null;
}

/** Providers shown to administrators (test-only adapters never are). */
export function listProviders(category = null) {
  return [...providers.values()].filter((p) => p.implementation !== 'test_only' && (!category || p.category === category));
}

/** Every adapter, including test-only ones (routing and verification use this). */
export function allProviders() {
  return [...providers.values()];
}

/** Add an adapter at runtime. Used by automated tests to install the mock provider. */
export function registerProvider(adapter) {
  if (!adapter?.id || !adapter.category) throw new Error('An integration needs an id and a category.');
  providers.set(adapter.id, adapter);
  return () => providers.delete(adapter.id);
}
