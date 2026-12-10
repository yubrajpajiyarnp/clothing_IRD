-- 020: Global Clubbing switch (2026-12-10). Off for new installations; on for
-- installations that already have clubbing groups. Switching it off never deletes
-- groups, settings or orders. Additive and idempotent.

ALTER TABLE clubbing_settings ADD COLUMN IF NOT EXISTS clubbing_enabled INTEGER;

INSERT INTO clubbing_settings (id, pickup_enabled, pickup_verification, clubbing_enabled)
SELECT 1, 1, 'code', CASE WHEN EXISTS (SELECT 1 FROM clubbing_groups) THEN 1 ELSE 0 END
ON CONFLICT (id) DO NOTHING;

UPDATE clubbing_settings
SET clubbing_enabled = CASE WHEN EXISTS (SELECT 1 FROM clubbing_groups) THEN 1 ELSE 0 END
WHERE id = 1 AND clubbing_enabled IS NULL;
