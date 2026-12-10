-- Saved storefront bag of a signed-in customer (lib/store-customer-cart.js). Additive and idempotent.
-- Holds item, quantity, branch and coupon only; prices are always re-quoted on the server.
CREATE TABLE IF NOT EXISTS retail_customer_carts (
  customer_id integer PRIMARY KEY,
  lines text NOT NULL DEFAULT '[]',
  coupon_code text,
  version integer NOT NULL DEFAULT 0,
  updated_at text
);
