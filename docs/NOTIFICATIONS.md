# Transaction notifications and voice announcements

Last reviewed: 2026-12-07.

Staff get a live notification, and optionally a spoken "soundbox" announcement, whenever money moves. That covers:

- Counter (POS) sales and online sales.
- Refunds, voids and exchanges.
- Customer credit collections.
- Supplier payments and expenses.
- Store credit corrections.
- New online orders that are waiting for payment.

## Rules

- **Notifications observe; they never change money.**
  - The notification row is written inside the business transaction, as an outbox under a savepoint.
  - If the notification write fails, only the savepoint rolls back. The sale, refund or payment still commits, and a warning is logged.
  - The writer never touches balances, stock or journals.
- **Only committed events are delivered.** Delivery reads the table, so a rolled-back sale has no row and is never announced.
- **One event per transaction.**
  - Each event has a unique `event_key`, for example `sale:42`, `return:7`, `void:42`, `collection:3` or `supplier_payment:<journal id>`, and inserts use `ON CONFLICT DO NOTHING`.
  - Retried checkouts return the original sale and never add a second event.
- **Amounts come from server records.**
  - Sales use the applied payment allocations, not the cash tendered, so a split payment is counted once.
  - Refunds use the posted return total. Collections and supplier payments use the posted amount.
- **Direction is honest:**
  - `in`: money actually received.
  - `out`: money actually paid out.
  - `neutral`: everything else, including credit sales, pending online payments, store credit issued or used, refunds to store credit or to the customer's credit balance, and owner-paid expenses.
  - Credit and store credit are never announced as money received or debited.
- **Net events for compound operations.** A void emits one `void` event, not a separate refund. An exchange emits one event with the net amount in or out.

| Kind | Source | Event key | Direction |
| --- | --- | --- | --- |
| `sale`, `online_sale` | `checkoutSale` (`lib/retail-sales.js`) | `sale:<id>` | in when paid; neutral on credit, store credit or zero |
| `online_order` | `createOnlineOrder` | `online_order:<id>` | neutral (`PENDING_PAYMENT`) |
| `online_payment` | `submitPaymentProof` (`lib/retail-online-qr-payments.js`) | `online_payment_submitted:<request id>` | neutral (`AWAITING_VERIFICATION`): proof received, not money |
| `online_payment` | `verifyPayment` | `online_payment:<request id>` | in (`VERIFIED`). Fulfilling the prepaid order passes `notify: false`, so the money is announced once. See `docs/ONLINE_QR_PAYMENTS.md` |
| `online_payment` | `applyAutomaticOnlinePayment` (automatic provider, MATCHED only) | `online_payment:<request id>` | in. Phrase `provider_paid` ("Payment successful. {amount} credited through {method}."), `{method}` = provider name. See `docs/INTEGRATIONS.md` |
| `refund` | `postReturn` (`lib/retail-returns.js`) | `return:<id>` | out for cash, online or bank; neutral for store credit or AR |
| `void` | `voidSale` (`lib/retail-void.js`) | `void:<sale id>` | out when money was returned |
| `exchange` | `lib/retail-exchanges.js` | `exchange:<id>` | net in or out |
| `collection` | `collectRetailCredits` | `collection:<id>` | in |
| `supplier_payment` | `paySupplier` | `supplier_payment:<journal id>` | out |
| `expense` | `POST /api/admin/expenses` | `expense:<id>` | out, or neutral when paid from the owner's pocket |
| `store_credit` | `adjustStoreCredit` | `store_credit:<txn id>` | neutral |

Editing an expense does not create a new notification.

## Storage

The three tables are in Postgres migration `009_transaction_notifications.sql`. On SQLite, `ensureNotificationSchema` creates them.

- `transaction_notifications`:
  - Kind, phrase and direction.
  - Amounts in integer paisa: `amount_cents` (money that moved), `total_cents`, `credit_cents` and `store_credit_cents`.
  - Method, reference, status, link, actor, and `occurred_at` in UTC ISO.
- `notification_reads`: per-user read flags.
- `notification_read_marks`: a per-user "read through id" mark set by *Mark all read*.

## Who sees what

A user sees a kind only when all of these hold:

1. The kind is enabled in settings.
2. The user's role is one of the kind's recipients.
3. The role has the kind's permission. Admin always passes.

Visibility is enforced in SQL on every list, count and stream frame.

| Kind | Permission | Default recipients |
| --- | --- | --- |
| Sales, online sales, refunds, voids, exchanges | `retail_sale.view` | admin, manager, accountant, cashier |
| Online orders, online QR payments | `retail_online_orders.view` | admin, manager, accountant, cashier |
| Collections | `customer_ledger.access` | admin, manager, accountant, cashier |
| Store credit | `customers.access` | admin, manager, accountant, cashier |
| Supplier payments, expenses | `supplier_ledger.access` / `expenses.manage` | admin, manager, accountant |
| Test | (none) | admin |

## API

| Route | Who | Purpose |
| --- | --- | --- |
| `GET /api/notifications` | staff | History. Filters: `kind`, `direction`, `from`/`to` (Nepal dates), `q` (reference), `unread`. Paging: `before` and `after`. Also returns `unread`, `kinds` and the playback `config` |
| `POST /api/notifications` | staff | `{ids:[…]}` or `{all:true}` marks notifications read; returns `{unread}` |
| `GET /api/notifications/stream` | staff | Live stream (Server-Sent Events over `fetch` with the bearer token) |
| `GET/PUT /api/admin/notification-settings` | admin | Settings and catalog; validated, so bad input returns 400 |
| `POST /api/admin/notification-settings/test` | admin | Records a test event (Rs 1,500.50) |

## Real-time delivery

The stream route polls the table every 1.5 s, so it works across several Node workers and on cPanel/Passenger without Redis or WebSockets.

- **Stream lifetime and heartbeat.** Each stream lives about 55 s and sends a heartbeat every 15 s.
- **Proxy buffering.** The stream opens with 2 KB of padding and sends `X-Accel-Buffering: no` so buffering proxies flush.
- **Reconnects.** The client reconnects with backoff from its last cursor, so nothing is missed and nothing is replayed.
- **Polling fallback.** After three failed connects the client polls `GET /api/notifications?after=<cursor>` every 5 s for a minute, then tries streaming again. If a proxy buffers the stream completely, the polling fallback still delivers.

## Voice and sound

Speech is the browser's `speechSynthesis`, with a short Web Audio chime: rising for money in, falling for money out.

- **Autoplay.** Browsers block speech until the user interacts with the page.
  - The header shows **Enable voice announcements** until then.
  - If the browser refuses to speak, the control turns amber and says so.
  - Billing never waits on audio, and every audio error is caught.
- **No duplicates and no replay.**
  - Only events that arrive live after the page loaded, and that are under 90 s old, are spoken.
  - Each device remembers the last 300 announced ids in `localStorage`.
  - Only one tab per device speaks, using the Web Locks API.
  - History loaded on refresh or reconnect is shown but never spoken.
- **Queue.** Announcements play one at a time, with at most 8 waiting. Phrases that arrive while speech is locked are dropped, not saved for later.
- **Languages.** English, Nepali and Hindi.
  - English amounts are spoken in words with lakh and crore grouping, including paisa: "One thousand five hundred rupees and fifty paisa".
  - Nepali and Hindi speak numerals followed by रुपैयाँ/पैसा or रुपये/पैसे.
  - If the device has no voice for the chosen language, it falls back (ne → hi → en) and the settings page says so.
- **Wording.** Each phrase can be reworded per language. Placeholders: `{amount}`, `{credit}`, `{store_credit}`, `{total}`, `{reference}` and `{method}`.

## Settings (`/admin/notification-settings`)

- **Shop-wide settings** are stored as JSON in `system_settings` under `notifications.settings`:
  - Voice, sound and on-screen toggles, plus volume, speed, language and voice.
  - Per-type notify, announce and recipient roles.
  - Per payment-method announce: cash, online/QR/bank, credit, store credit, other.
  - Quiet hours in Nepal time, during which notifications still appear but nothing is spoken.
  - Custom wording.
- **This device** (each browser's `localStorage`):
  - Mute.
  - Overrides for voice, sound and on-screen: on, off or inherit.
  - Volume, speed, language and voice.

## Tests

`tests/unit/transaction-notifications.test.js` covers:

- Cash, split, credit and part-credit sales.
- Later collections.
- Partial cash and store-credit refunds.
- Voids and supplier payments.
- Store credit corrections.
- Duplicate checkout retries.
- Failed checkouts.
- Outer rollbacks.
- A broken notification table (the sale still commits).
- Role visibility and per-user read state.
- Amount wording.

It runs on SQLite. Postgres uses the same SQL through migration 009.
