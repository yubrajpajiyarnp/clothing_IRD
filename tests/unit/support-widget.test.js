import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultSupportSettings, supportLinks, supportWidgetView, supportSettingsSchema } from '../../lib/support-widget.js';
import { getSupportSettings } from '../../lib/support-widget-settings.js';

test('the admin widget is opt-in and projects only visible contact details', () => {
  const settings = defaultSupportSettings();
  assert.equal(supportWidgetView(settings), null);
  settings.enabled = true;
  Object.assign(settings.profile, { email: 'provider@example.com', phone: '+9779800000100' });
  settings.profile.visible.email = false;
  const view = supportWidgetView(settings);
  assert.equal(view.phone, '+9779800000100');
  assert.equal(view.email, '');
  assert.equal(view.report, false);
});

test('legacy settings retain only the admin profile and its effective enable state', async () => {
  const { profile } = defaultSupportSettings();
  const legacy = {
    enabled: true,
    portals: {
      admin: { ...profile, enabled: true, email: 'provider@example.com' },
      customer: { ...profile, enabled: true, email: 'shop@example.com' },
      cashier: { ...profile, enabled: true, email: 'register@example.com' },
    },
  };
  const db = {
    driver: 'postgres',
    get: async () => ({ content_value: JSON.stringify(legacy) }),
  };
  assert.deepEqual(await getSupportSettings(db), {
    enabled: true, profile: { ...profile, email: 'provider@example.com' },
  });
  legacy.portals.admin.enabled = false;
  assert.equal(supportWidgetView(await getSupportSettings(db)), null);
});

test('settings reject unsafe contact links and normalize formatted international numbers', () => {
  const settings = defaultSupportSettings();
  settings.profile.whatsapp = '+977 (980) 000-0100';
  assert.equal(supportSettingsSchema.parse(settings).profile.whatsapp, '+9779800000100');
  for (const [field, value] of [
    ['faq', 'javascript:alert(1)'], ['faq', 'https://user:password@example.com'],
    ['image', '//example.com/photo.jpg'], ['image', '/storefront/../private'],
    ['email', 'x@example.com?bcc=y@example.com'], ['phone', '9800000100'], ['color', 'url(https://example.com)'],
  ]) {
    const candidate = structuredClone(settings);
    candidate.profile[field] = value;
    assert.equal(supportSettingsSchema.safeParse(candidate).success, false, field);
  }
});

test('WhatsApp and issue links encode only the typed template and permitted context', () => {
  const settings = defaultSupportSettings();
  settings.enabled = true;
  Object.assign(settings.profile, {
    whatsapp: '+9779800000100', phone: '+9779800000101',
    email: 'help+shop@example.com', message: 'Hello & नमस्ते',
  });
  const view = supportWidgetView(settings);
  const links = supportLinks(view, {
    pathname: '/admin/retail-sales-history/PRIVATE-ROUTE-TOKEN', category: 'Billing', invoice: 'INV-001',
  });
  const whatsapp = new URL(links.whatsapp);
  assert.equal(whatsapp.origin + whatsapp.pathname, 'https://wa.me/9779800000100');
  assert.equal(whatsapp.searchParams.get('text'), 'Hello & नमस्ते\nEnquiry: Billing\nModule: Sales history\nInvoice reference: INV-001');
  assert.equal(links.phone, 'tel:+9779800000101');
  assert.equal(links.email, 'mailto:help%2Bshop@example.com');
  assert.match(links.report, /^mailto:help%2Bshop@example.com\?subject=Support%20issue&body=/);
  assert.equal(new URL(supportLinks(view, { pathname: '/admin/retail-sales-history/123', invoice: 'phone=9800000100' }).whatsapp).searchParams.get('text'),
    'Hello & नमस्ते\nModule: Sales history');
});
