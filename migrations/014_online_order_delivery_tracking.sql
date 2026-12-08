-- Customer order tracking: courier details and estimated delivery for online orders.
-- Backward compatible and idempotent. Milestones and status history use the
-- existing retail_online_events table; no stock, payment or journal effect.
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS delivery_partner text;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS tracking_number text;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS tracking_url text;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS estimated_delivery_date text;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS delivery_remarks text;
ALTER TABLE retail_online_orders ADD COLUMN IF NOT EXISTS delivery_updated_at timestamp with time zone;
CREATE INDEX IF NOT EXISTS idx_retail_online_events_order ON retail_online_events (order_id, id);
