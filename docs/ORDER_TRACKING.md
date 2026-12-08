# Customer order tracking

Last reviewed: 2026-12-07

One order system serves two ways of tracking an online order. Both read the
same `retail_online_orders` row and the same status history.

| Customer profiles | How a customer tracks |
| --- | --- |
| Off | **Track order** (`/store/orders?track=1`): order number (the tracking ID) plus the phone used at checkout. No account. |
| On | The above, plus **Profile › My orders** (`/store/account/orders`) and the order page, with no tracking ID to type. |

Turning profiles off hides My orders but deletes and changes nothing. Every
order can still be tracked by number and phone, and reappears in My orders
when profiles are turned back on.

## Who can see which order

Ownership is checked in SQL on every request (`lib/retail-public-orders.js`):

- **Checkout browser.** The order's `owner_hash` matches the shop99_guest cookie, or the signed-in profile.
- **Signed-in profile** (view only, `account: true`). `owner_hash = hash('customer:<id>')`, or
  `customer_id` set by staff on the order. Orders are **never** linked by phone or email alone.
- **Track order.** The order number and checkout phone (last 10 digits). A wrong phone returns the same 404 as an unknown number.
- Cancel, reprice, return requests and payment proof stay limited to the checkout owner. A staff-linked
  order is view-only for the customer.
- Changing the id in the URL returns 404 for any order the caller does not own.
- Public responses carry no phone, email, owner hash, idempotency key, sale id,
  cost or staff names. Staff event details are dropped; only customer
  messages and delay reasons are shown.

APIs: `GET /api/storefront/orders` (list with tracking), `GET /api/storefront/order?id=`,
`POST /api/storefront/track`. All go through the existing public rate limits.

## Statuses

Delivery and payment are separate (`lib/retail-order-tracking.js`):

- **Delivery** comes from the existing workflow status. Pending → Order received, then
  Confirmed, Processing, **Packed** (READY, delivery) or **Ready for pickup** (READY, pickup), Shipped,
  **Out for delivery** (event only, while SHIPPED), Delivered or Collected (fulfilment), and Cancelled.
  A posted return shows **Returned** or **Partly returned**.
- **Payment.** Awaiting payment, Verification pending, Payment verified, Payment not accepted, Paid,
  Refunded, and Pay on delivery or on collection. A verified payment never moves delivery.

**Timeline rules.**

- A stage is dated only from a recorded event or the order's own timestamp column.
- Stages that fulfilment skipped are left out, never invented.
- **Delivery delayed** shows until a later stage or a "back on track" update is recorded.
- The page shows **Last updated**. If a refresh fails, it keeps the last status and says so.

Unpaid online orders are not cancelled for payment inactivity. An eligible order can renew its QR
through the existing Dynamic QR flow (`renew-payment`).

## Staff delivery updates

On the online order page (`/admin/retail-online-orders/<id>`), the **Delivery tracking** panel sets:

- the delivery partner, courier tracking number and link (http/https only);
- the estimated delivery date (AD);
- remarks and a message to the customer;
- **Out for delivery**, **Report delay** with a reason, and **Clear delay**.

`PATCH /api/admin/retail-online-orders/<id>/delivery` (`retail_online_orders.manage`) writes only these
fields and `retail_online_events`. It has no stock, payment or journal effect. Processing, packed and
shipped still use `/status`. Delivered is still `fulfillOrder`, which posts the one canonical sale.
**Status history** lists every event with the employee and the time.

Order events are now recorded on SQLite as well as Postgres.

## Customer notifications

After a staff action commits, `notifyCustomerOfOrderEvents` emails the customer through the shop's
existing SMTP (`lib/store-mail.js`). It covers payment verified, packed or ready, shipped, out for delivery,
delayed, delivered or collected, cancelled, and store messages.

- Only events recorded by that action are sent, so old history is never re-sent.
- Each event row is claimed once (`notification_status`).
- Without an email on the order, or without SMTP, nothing is sent (`NO_CHANNEL`). The website timeline still shows the update.
- No SMS or WhatsApp provider exists.
- Return and refund updates are not emailed, because returns are posted by the POS return workflow; they appear on the order page.

## Support

The order page's help box opens the shop's WhatsApp (from **Website › Wording**) with the order number,
the chosen topic and the customer's own words, or links to call or the contact page. It never includes
phone numbers, tokens or payment details. The floating Customer Care widget is staff-only
(POS provider support), so it is not used here.

## Sync and schema

- Migration `014_online_order_delivery_tracking.sql` adds `delivery_partner`, `tracking_number`,
  `tracking_url`, `estimated_delivery_date`, `delivery_remarks` and `delivery_updated_at`, plus an events index.
  SQLite adds the same columns through `ensureOrderTrackingSchema`.
- A delivery update records the document event `online_order.delivery_updated` when hybrid sync is on.

**Not built.**

- Per-item shipments: tracking is per order.
- Customer invoice download: a receipt is issued at fulfilment; the page has **Print order details**.
- Saved addresses.

Tests: `tests/unit/order-tracking.test.js`.
