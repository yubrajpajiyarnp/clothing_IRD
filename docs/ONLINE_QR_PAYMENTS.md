# Online QR payments

Last reviewed: 2026-12-07.

How customers pay an online order by scanning the shop's QR, and how staff confirm the money before the order is fulfilled. This extends the manual payment rules in [PHASE_2B_COMMERCE_POLICY.md](PHASE_2B_COMMERCE_POLICY.md). Those rules still apply: a customer's claim never marks an order paid.

## Why it was missing

The POS has shown a dynamic QR (amount filled in) since the counter billing work. The online checkout never did, for four reasons:

1. The merchant QR settings (`bank_qr_image`, `esewa_qr_image`, `payment_qr_payload`) are staff-only and were never exposed to the public API.
2. The amount was written into the QR only by a React hook running inside the POS (`usePaymentQr` in `lib/payment-qr.js`). No server code could build the QR.
3. The online "Bank / QR" method was a block of text (`describeOnlinePayment`). Nothing tied a payment to an order or to an amount.
4. Customers had no way to send proof, and staff could record a payment only at the fulfilment step.

The fix gives each order a server-side **payment request** entity. The QR helpers moved to a React-free module (`lib/payment-qr-core.js`) that the POS and the server both use.

## Flow

1. **Checkout.** The method "Pay by QR" is offered only when all three hold:
   - manual payments are enabled for the online store;
   - "Offer QR in online checkout" is on;
   - a merchant QR is uploaded.

   The quote reports `qr_payment.available`, the merchant name, and whether the amount will be filled in automatically.
2. **Order placed.** The QR is not shown at checkout. Placing the order reserves stock and fixes the total, and only then does the order page show the QR. A QR is never shown, and payment never requested, while:
   - the order is still `PENDING` (awaiting stock confirmation, for example placed while the shop server was unreachable);
   - the stock hold has expired;
   - the total is zero;
   - delivery was quoted as a range and staff have not set the final fee.
3. **QR built.** The server builds the QR from the merchant QR text:
   - EMVCo tag `01` is set to `12` (dynamic), tag `54` to the exact order total in NPR, and the CRC (tag `63`) is recomputed.
   - The order number is shown next to the QR. It is not written into tag `62`, because several Nepali wallets reject unexpected additional-data fields.
   - When the uploaded QR is not EMVCo (for example a personal wallet QR), the uploaded image is shown and the customer types the amount, which the page displays prominently.
4. **Customer pays and submits.** The customer sends the transaction ID, a screenshot, or both, through `POST /api/storefront/payment-proof`.
   - The request moves to Awaiting Verification.
   - Proof submitted during a stock hold extends it to at least 24 hours. Customers can also report an earlier Dynamic QR payment after expiry, and staff check stock again before fulfilment.
   - Staff get a neutral notification ("Payment details received … Please verify").
   - Nothing financial happens.
5. **Staff verify or reject** on the online order page (`/admin/retail-online-orders/<id>`).
   - To verify, staff confirm that the exact amount arrived and enter the bank or wallet reference.
   - To reject, staff give a reason, which the customer sees. The customer can then pay or resubmit, which opens a new request for the current total.
6. **Fulfilment.** Fulfilling a verified order posts the one canonical sale:
   - payment method `online`, with the verified reference;
   - no second payment can be taken (choosing cash is refused);
   - the delivery fee can no longer change.

   Fulfilment is blocked while a payment is awaiting verification.

## Statuses (`retail_online_payment_requests.status`)

| Status | Customer sees | Meaning |
| --- | --- | --- |
| `AWAITING_PAYMENT` | Awaiting payment | QR issued for this amount. Shown as **Expired** once the stock hold passes. |
| `AWAITING_VERIFICATION` | Awaiting verification | Customer sent proof. Staff must verify or reject. |
| `VERIFIED` | Payment verified | Staff confirmed the money. The order can be fulfilled. |
| `REJECTED` | Payment rejected | Staff gave a reason. The customer may resubmit while the order is payable. |
| `EXPIRED` | Expired | The stock hold or payment QR expired. The order stays open. |
| `SUPERSEDED` | (hidden) | The total changed (delivery fee set, new price accepted), so this QR must not be used. |

At most one request per order is open (`AWAITING_PAYMENT` or `AWAITING_VERIFICATION`), and at most one is `VERIFIED`. Unique partial indexes enforce both.

A customer can request a fresh QR from the order page or Track order. The shop checks stock before renewing an expired hold. If stock is unavailable or an earlier provider payment cannot be ruled out, the order stays open and the page explains why a new QR is unavailable.

## Money rules

- **The server decides the amount.** The QR amount is the order's stored `total`, computed by the canonical quote (discounts, coupons, tax, delivery). The client never sends an amount. Verification is refused if the request amount no longer matches the order total.
- **When the amount changes, the QR changes.** Setting a delivery fee, or accepting a new price, supersedes the old request and issues a new QR. The order total cannot change while a payment is awaiting verification or verified: price acceptance, customer cancel and delivery-fee changes all return 409.
- **Exactly one financial effect.** Verification posts no journal and no stock movement. The only accounting entry is the sale posted at fulfilment, which is idempotent (`online-order-<id>`).
- **One reference, one payment.** A bank reference can verify only one order (case-insensitive unique index). Verifying the same request twice returns the original.
- **One announcement.** Verification emits one `online_payment` notification (`online_payment:<request id>`, direction in). This is the voice credit announcement. Fulfilment of a prepaid order passes `notify: false`, so the same money is not announced again. Generating a QR or uploading a screenshot announces nothing as received.
- **Cancelling after payment.** A customer cannot cancel an order whose payment is with the store. They must contact the store, so a refund can be arranged through the normal return flow after fulfilment, or by staff cancellation and a manual refund.

## Settings (Integration → Dynamic QR)

| Key | Default | Effect |
| --- | --- | --- |
| `payment_qr_pos_enabled` | `true` | Show the QR on the POS payment screen. |
| `payment_qr_online_enabled` | `true` | Offer QR in online checkout (Integration › Dynamic QR › Online checkout). Needs only a merchant QR; it does not depend on the online store's "manual payment" switch, which covers bank-transfer instructions only. A database seeded with `false` before 2026-12-07 is switched on once, with an audit entry, unless an admin had switched online QR in Integration. |

The merchant QR image and its decoded EMVCo text are shared by both channels. Migration `011` seeds the two switches on PostgreSQL. SQLite falls back to the defaults.

Since 2026-12-07 these switches, the merchant QR, the display name, instructions, linked bank account and the "require reference / screenshot" options are edited only from **Integration → Dynamic QR** (`/admin/integrations`). General Settings no longer accepts payment QR keys. When an automatic provider is turned on for the online store, the request is issued through it, verified by the provider instead of by staff, and the customer cannot submit proof. See [INTEGRATIONS.md](INTEGRATIONS.md); Fonepay and NEPALPAY are not connected yet.

## API and permissions

| Route | Who | Purpose |
| --- | --- | --- |
| `POST /api/storefront/payment-proof` | Order owner (cookie) or tracking credentials (order number + phone) | Multipart: `reference`, `file` (JPEG/PNG/WebP, 5 MB). Origin-checked and rate-limited (10 per order per hour). |
| `GET /api/admin/retail-online-orders/<id>` | Staff with order access | Includes `payment_requests`. |
| `POST /api/admin/retail-online-orders/<id>/payment` | `retail_online_orders.verify_payment` | `{action: 'verify', request_id, reference}` or `{action: 'reject', request_id, reason}`. |
| `GET /api/admin/retail-online-orders/<id>/payment-proof?request=` | `retail_online_orders.verify_payment` | Streams the screenshot (no-store, nosniff). |
| `POST /api/admin/retail-online-orders/<id>/delivery-fee` | `retail_online_orders.fulfill` | Sets the final delivery fee so the customer can pay the exact total. |

Payment screenshots are stored under `UPLOADS_DIR/payment-proofs/` with random names. The file type is checked from its first bytes. The public media route refuses that folder.

## Hybrid offline mode

Each request records its provider, environment and configuration version, and is never moved to another provider once issued. Payment verification belongs to the cloud (`online_payment_verification` in `lib/sync/policy.js`) and is never approved offline. When sync is on, submit, verify and reject each record an `online_payment.changed` document event, with the order linked by global id. See [HYBRID_OFFLINE_ARCHITECTURE.md](HYBRID_OFFLINE_ARCHITECTURE.md).

## Code

- `lib/retail-online-qr-payments.js`: payment request service (payable state, QR sync, proof, verify, reject, views).
- `lib/payment-qr-core.js`: EMVCo helpers (`emvWithAmount`, `emvField`, `isEmvQr`, `emvCrc`). `lib/payment-qr.js` re-exports them and holds the POS hook.
- `components/store/qr-payment-panel.jsx`: customer panel. `components/commerce/online-payment-review.jsx`: staff review.
- `migrations/011_online_qr_payments.sql`: PostgreSQL table, indexes and settings. SQLite uses `ensureOnlinePaymentSchema`.

## Tests and verification status

`tests/unit/online-qr-payments.test.js` (12 tests, SQLite) covers:

- amount and CRC in the QR;
- channel switches;
- no QR before stock confirmation, after expiry, or for cash orders;
- a delivery fee superseding the QR;
- proof submission holding stock without marking the order paid;
- idempotent verification with one announcement and no journal;
- prepaid fulfilment with one sale and the verified reference;
- duplicate references;
- reject and resubmit;
- stale amounts;
- input validation;
- sync capture.

`tests/unit/payment-qr.test.js` still covers the POS QR.

Not yet verified:

- Migration `011` against PostgreSQL.
- End-to-end browser runs.
- Scanning the generated QR with real Nepali banking and wallet apps.
