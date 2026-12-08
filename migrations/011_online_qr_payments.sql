-- Dynamic QR payments for online orders (lib/retail-online-qr-payments.js).
-- A payment request records the exact server-calculated amount and QR issued
-- for an order, the customer's proof, and staff verification. It has no
-- accounting effect: the canonical sale posted at fulfilment is the only one.
CREATE TABLE IF NOT EXISTS retail_online_payment_requests (
  id serial PRIMARY KEY,
  order_id integer NOT NULL REFERENCES retail_online_orders(id) ON DELETE CASCADE,
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  qr_payload text,
  amount_in_qr integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'AWAITING_PAYMENT'
    CHECK (status IN ('AWAITING_PAYMENT', 'AWAITING_VERIFICATION', 'VERIFIED', 'REJECTED', 'EXPIRED', 'SUPERSEDED')),
  customer_reference text,
  proof_file text,
  submitted_at text,
  verified_reference text,
  decided_by integer REFERENCES users(id),
  decided_at text,
  rejection_reason text,
  expires_at text,
  created_at text NOT NULL,
  updated_at text NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_online_payment_requests_order ON retail_online_payment_requests (order_id, id);
-- At most one verified payment per order, one per bank reference, and one open request per order.
CREATE UNIQUE INDEX IF NOT EXISTS uq_online_payment_verified_order ON retail_online_payment_requests (order_id) WHERE status = 'VERIFIED';
CREATE UNIQUE INDEX IF NOT EXISTS uq_online_payment_verified_reference ON retail_online_payment_requests (LOWER(verified_reference)) WHERE status = 'VERIFIED';
CREATE UNIQUE INDEX IF NOT EXISTS uq_online_payment_open ON retail_online_payment_requests (order_id) WHERE status IN ('AWAITING_PAYMENT', 'AWAITING_VERIFICATION');

-- Separate switches for the POS and online checkout. POS keeps today's behaviour.
INSERT INTO system_settings (setting_key, setting_value) VALUES ('payment_qr_pos_enabled', 'true') ON CONFLICT (setting_key) DO NOTHING;
INSERT INTO system_settings (setting_key, setting_value) VALUES ('payment_qr_online_enabled', 'false') ON CONFLICT (setting_key) DO NOTHING;
