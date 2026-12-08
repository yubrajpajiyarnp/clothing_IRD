import { ensureSiteContentTable } from './site-content.js';
import { defaultSupportSettings, supportSettingsSchema } from './support-widget.js';

const key = 'integration.customer_support';

export async function getSupportSettings(db) {
  await ensureSiteContentTable(db);
  const row = await db.get('SELECT content_value FROM site_content WHERE content_key = ?', [key]);
  if (row) {
    try {
      const stored = JSON.parse(row.content_value);
      const admin = stored?.portals?.admin;
      const parsed = supportSettingsSchema.safeParse(admin ? {
        enabled: stored.enabled === true && admin.enabled === true,
        profile: admin,
      } : stored);
      if (parsed.success) return parsed.data;
    } catch {
      // Recover from an invalid stored document with the widget disabled.
    }
  }
  return defaultSupportSettings();
}

export async function saveSupportSettings(db, settings) {
  await ensureSiteContentTable(db);
  await db.run(`INSERT INTO site_content (content_key, content_value, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT (content_key) DO UPDATE SET
      content_value = EXCLUDED.content_value, updated_at = CURRENT_TIMESTAMP`, [key, JSON.stringify(settings)]);
}
