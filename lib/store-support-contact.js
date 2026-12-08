import Database from '@/lib/db/index.js';
import { customerProfilesEnabled } from '@/lib/customer-profile-settings.js';
import { getSiteContent } from '@/lib/site-content.js';

/** Public store contact for the order help box: the same WhatsApp and phone the storefront shows. */
export async function orderPageContext() {
  const db = Database.getInstance();
  const [content, profilesEnabled] = await Promise.all([getSiteContent(db), customerProfilesEnabled(db)]);
  const whatsapp = String(content['contact.whatsapp_number'] || '').replace(/\D/g, '');
  const phone = String(content['contact.phone_display'] || '').replace(/[^\d+]/g, '');
  return {
    support: { whatsapp: /^[1-9]\d{7,14}$/.test(whatsapp) ? whatsapp : null, phone: phone.length >= 7 ? phone : null },
    profilesEnabled,
  };
}
