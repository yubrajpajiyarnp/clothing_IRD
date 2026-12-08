import Database from '@/lib/db/index';
import { getSiteContent } from '@/lib/site-content.js';
import { getStorefrontCategories, isOnlineOrderingEnabled } from '@/lib/storefront.js';
import { customerProfilesEnabled } from '@/lib/customer-profile-settings.js';
import { getPublishedTheme } from '@/lib/storefront-theme.js';

/** Everything the storefront shell needs, read once per request. */
export async function loadStorefrontFrame() {
  const db = Database.getInstance();
  const [categories, content, onlineEnabled, profilesEnabled, theme] = await Promise.all([
    getStorefrontCategories(),
    getSiteContent(db),
    isOnlineOrderingEnabled(),
    customerProfilesEnabled(db),
    getPublishedTheme(db),
  ]);
  return { categories, content, onlineEnabled, profilesEnabled, theme };
}
