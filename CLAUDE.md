# CLAUDE.md

Guidance for Claude Code (and any engineer) working in this repository, plus a
record of the work completed to date. Last updated: **2026-12-09**.

## What this is

**99 Shop by Shahana**: a retail ERP and public storefront for a cosmetics and
accessories shop in Surkhet, Nepal. It covers counter billing (POS), the online
store, catalog, stock, purchasing, customers, finance, double-entry accounting,
reports, HR and payroll.

- Next.js 16 (App Router, webpack build), React 19, Tailwind 4, Radix UI, Recharts.
- PostgreSQL in production (cPanel/Node via `server.js`). SQLite (`shop99.db`, `better-sqlite3`) for local development when `DATABASE_URL` is unset.
- Node `>=22 <23`. ESM throughout (`"type": "module"`). The import alias `@/*` maps to the repo root.
- Currency is NPR. The calendar supports Bikram Sambat (`lib/calendar-system.js`). Business timezone is Asia/Kathmandu.

Further reading: [README.md](README.md), [SYSTEM_OVERVIEW.md](SYSTEM_OVERVIEW.md) (every module, route and table), [docs/TRD.md](docs/TRD.md), [docs/SECURITY.md](docs/SECURITY.md), [docs/RETAIL_CANONICAL_OWNERSHIP.md](docs/RETAIL_CANONICAL_OWNERSHIP.md), [docs/INVENTORY_MONETARY_POLICY.md](docs/INVENTORY_MONETARY_POLICY.md), [docs/STOREFRONT_THEMES.md](docs/STOREFRONT_THEMES.md), [docs/NOTIFICATIONS.md](docs/NOTIFICATIONS.md), [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md), [docs/HYBRID_OFFLINE_ARCHITECTURE.md](docs/HYBRID_OFFLINE_ARCHITECTURE.md), [deploy/INSTALL.md](deploy/INSTALL.md).

## Commands

```bash
npm install
npm run dev                 # dev server, http://localhost:3004 (SQLite shop99.db if no DATABASE_URL)
npm run build               # production build (scripts/build.mjs -> next build --webpack, temp dir in .tmp/build)
npm start                   # production server (server.js)
npm run lint                # eslint
npm run test:unit           # node:test, tests/unit/*.test.js (uses tests/unit/loader-register.mjs for @/ imports)
node --import ./tests/unit/loader-register.mjs --test tests/unit/<file>.test.js   # one unit test file
npm run test:integration    # PostgreSQL; needs an isolated TEST_DATABASE_URL (creates/drops its own DBs)
npm run test:e2e            # Playwright (tests/e2e)
npm run db:migrate          # apply migrations/*.sql to DATABASE_URL (Postgres)
npm run db:pg:init          # migrate + seed Postgres
npm run demo:seed -- shop99-demo-<name>.db   # build a synthetic demo SQLite DB (refuses to overwrite)
npm run health              # health check against a running server
npm run db:diagnose | db:plan | db:snapshot | db:compare | bank:audit | sales:complete-held
```

Default local logins on a fresh SQLite DB: admin PIN `123456`, cashier PIN `7890`.

Demo server (separate DB, port 3005):

```bash
DATABASE_URL= DB_NAME=shop99-demo-training.db NEXT_DIST_DIR=.next-phase2-demo \
  UPLOADS_DIR=databases/demo-uploads NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3005 \
  npm run dev -- --hostname 127.0.0.1 --port 3005
```

`NEXT_DIST_DIR` keeps separate build outputs (`.next`, `.next-production`, `.next-phase2-*`) so dev, demo and production builds don't clobber each other.

## Architecture

```
Browser -> app/ pages & components -> app/api/**/route.js -> lib/ domain services -> lib/db/ adapter -> Postgres | SQLite
```

| Path | Role |
| --- | --- |
| `app/(store)` | Public storefront: `/`, `/shop/<category>`, `/products/<slug>`, `/categories`, `/about`, `/contact` |
| `app/store` | Online shop flow: catalog, product, bag/checkout, order tracking, customer account (`/store/account`, warranty) |
| `app/admin` | Back office (all modules); `app/cashier` is the cashier POS |
| `app/website-preview` | Preview of storefront layouts/themes |
| `app/api` | Route handlers. Source of truth for the API. `/api/storefront/*` is the only public commerce API |
| `components/` | Feature UI (`pos`, `inventory`, `accounting`, `storefront`, `store`, `commerce`, `ui` …) |
| `lib/` | Domain logic. `retail-*.js` = retail modules; `accounting*.js` = journal/ledger |
| `lib/db/` | `index.js` picks Postgres or SQLite; `sqlite-seed.js` (SQLite DDL + seed), `schema-helpers.js` (`ensureColumn`, `columnExists`), `transaction-scope.js` |
| `migrations/` | Postgres schema source of truth, applied in order |
| `deploy/` | Production install guide and seed SQL |
| `scripts/` | Migrate, seed, verify, benchmark, diagnose utilities |
| `middleware.js` | Security headers, canonical redirects |

### Core invariants (do not break)

- **One owner per figure.** See `docs/RETAIL_CANONICAL_OWNERSHIP.md`. Sales go through `lib/retail-sales.js`, stock through `lib/retail-inventory.js` (immutable `inventory_movements` ledger; `inventory_balances` is a projection, never written directly), purchasing through `lib/retail-purchasing.js`, returns through `lib/retail-returns.js`.
- **Branch ownership of journals** lives in `journal_entry_locations`, written only by `postJournal` (and the one-time history backfill). Never add a branch column to journals or edit historical journals to change ownership.
- **Accounting is derived, never stored.** Every economic event posts one balanced, source-linked journal (`lib/accounting.js`). Key accounts: 1210 Retail Inventory, 1300 AR, 2020 VAT, 2030 Store credit liability, 4010 Sales, 5080 COGS, 5043 Warranty.
- **Inventory money is in integer cents.** `carrying_value` is the valuation authority; average cost is informational. Allocate remainders deterministically; the final issue/return takes the remaining cents. Follow `docs/INVENTORY_MONETARY_POLICY.md`.
- **Server is the price authority.** `resolveRetailPrices` / checkout re-evaluate prices and promotions; client totals are previews. Never trust client prices, totals, roles or stock effects.
- **Multi-write operations run in one DB transaction** and are idempotent on retry (retries return the original sale/order/return).
- **Corrections append or reverse.** Never edit historical journals or movements, and never "repair" by forcing GL to match.
- **Authorization runs on the server** (`lib/api-guard.js`, `lib/permissions.js`, `lib/csrf.js`, `lib/rate-limit.js`). Hiding UI is not authorization. Roles: admin, cashier, inventory staff, purchasing staff, accountant, manager.
- **Both databases must work.** Postgres schema changes need a new numbered, idempotent migration (`ADD COLUMN IF NOT EXISTS` …). SQLite gets the same change via `sqlite-seed.js` and/or the module's `ensure…Schema(db)` helper (`ensureColumn`). Schema ensure helpers must be safe under concurrent callers.
- Parameterized SQL only. Never log PINs, passwords, tokens, cookies or DB URLs.
- **Transaction notifications are an observer.** Services call the `notify…` builders in `lib/transaction-notifications.js` inside their own transaction. The write is savepoint-guarded, never throws, and never changes money. A new money-moving flow must emit exactly one event with a unique `event_key`. Use `opts.notify: false` when a wrapping flow (void, exchange) emits the net event itself.
- **Sync outbox (hybrid mode).** With `SYNC_NODE_ROLE=local|cloud`, every stock movement and journal is recorded to `sync_outbox` by `postMovement` / `postJournal` inside the same transaction. Document services call `captureDocument(tx, …)`. Recording fails closed and rolls the business operation back. New money or stock writers must go through those single writers. A new document type needs a `DOCUMENTS` entry in `lib/sync/outbox.js` and an `EVENT_TYPES` entry in `lib/sync/envelope.js`. Never call `recordSyncEvent` outside `db.transaction`. Ownership and offline rules are in `lib/sync/policy.js`.
- Storefront copy lives in `site_content` (edited at `/admin/website`); `lib/site-content.js` holds the defaults, so an empty field falls back instead of rendering blank.

### Documentation rules (from docs/README.md)

Update the relevant doc in the same change as code/schema/config changes. Use ISO dates. No secrets, production URLs or customer data in docs.

### Release notes maintenance

Whenever a user-facing feature, improvement, bug fix or security update is successfully implemented and verified, update **`release.md`** (root) in the same change, using the standard format (`## [x.y.z] - YYYY-MM-DD`, sections Added / Changed / Fixed / Deprecated / Removed / Security; see `docs/RELEASE_NOTES_ARCHIVE.md`).
- Use accurate dates, the next appropriate semantic version, and concise wording shop owners and employees can understand.
- Never add incomplete, planned or unverified work to a published release; keep it under `## [Unreleased]`, which is never imported.
- Distinguish development completion from a production release: add `Status: production` only for a confirmed deployment.
- Releases are archived in the database automatically (startup and the Release Notes API). Before removing or replacing a release in `release.md`, confirm it shows on `/admin/release-notes`; the archive keeps it afterwards, and an edited release becomes a new revision.
- `data/release-notes.json` is frozen legacy history (imported once, no versions). Do not add to it.
- Exclude credentials, sensitive security details and private customer information.

## History: work completed to date

The repository has a single git commit (`3785882 Update modified code`, 2026-12-06), so the history below is reconstructed from the build records in `docs/` and recent file changes.

### Foundation (before Phase 1D)
- Restaurant/POS codebase reworked into a retail ERP: products with variants (SKUs), barcodes, categories and brands; billing with split payment, held sales, receipts (print and WhatsApp); double-entry accounting; business days and registers; expenses, funding, savings, banking; HRM and payroll; reports.
- Phase 1C: retail inventory (movements, batches, serials, counts, transfers, adjustments, replenishment) and purchasing (POs, GRNs, purchase returns, payables).

### Phase 1D (2026-09-26): customers and finance. Partial.
Customer workspace and timeline, receivables and multi-sale collections, credit limits with audited manager override, customer statements, store credit and loyalty ledgers, customer attention worklists, Registers & Cash workspace, Retail Finance overview, accountant persona.

### Phase 1E (2026-09-26): Overview. Incomplete.
Source-backed owner/manager dashboard (`/admin/dashboard`, `lib/retail-overview.js`), `/admin/retail-attention`, role-limited overview API.

### Phase 1F / 1G (2026-09-26). Phase 1 acceptance not met.
Isolated Postgres verification environment restored. Transaction Explorer (one server-side UNION over documents), Business Audit, cash variance review lifecycle (Unreviewed → Escalated/Accepted), customer master audit, financial response filtering by role. Still outstanding at that time: Settings Center, Team & Role Center, modern Expenses/Banking workspaces, full six-persona browser acceptance.

### Phase 2 integrity gate → 2.0B monetary closure (2026-09-26). PASS.
- Serial return event identity fixed (one event row per return line × serial; replay after resale is safe).
- A Rs 0.01 moving-average drift was found, then fixed by introducing cent-based `carrying_value` with an explicit migration baseline, signed movement deltas and immutable return COGS. Policy: `docs/INVENTORY_MONETARY_POLICY.md`.

### Phase 2A (2026-09-26): catalog and pricing. PASS.
Price lists, customer groups, wholesale tiers, channel pricing, per-line overrides, margin policy, variant matrix generation, CSV catalog import with preview and atomic apply, internal `INT-` CODE128 barcodes, shared barcode lock. Policy: `docs/PHASE_2A_PRICING_POLICY.md`.

### Phase 2B (2026-09-27): online commerce. Verified.
Public storefront APIs (`/api/storefront/*`), online publishing, cart and server quotes with fingerprints, stock reservations (default 120 min, no background worker), guest orders behind an opaque cookie, staff-activated customer accounts, pickup/delivery, manual QR/bank payment verification, and fulfillment through canonical checkout. Policy: `docs/PHASE_2B_COMMERCE_POLICY.md`.

### Phase 2D (2026-09-27): after-sales. Verified.
Versioned warranty policies, warranty snapshots frozen at sale, eligibility engine, claims lifecycle, inspection, repair jobs and parts, replacements, supplier RMA, and the customer self-service claim at `/store/account/warranty`. Warranty economics post to 5043/1210.

### Consolidation and production fixes (2026-10 → 2026-12)
- **Migrations squashed.** The ~104 historical migrations were replaced by `001_retail_schema.sql` (full schema and starting data). Later changes go in new numbered files.
- `002`: `promotion_redemptions.retail_sale_id`. Sales with an active offer failed on Postgres when the non-owner DB user could not `ALTER` at runtime.
- `003`: widened the `retail_sale_audit` event check (`VOIDED`, `RETURN_APPROVED`, `DISCOUNT_APPROVED`). Voids, returns and approved discounts previously rolled back on Postgres.
- Docs cleaned up (README, SYSTEM_OVERVIEW, docs/README last reviewed 2026-10-11), SEO guides, cPanel deployment guide, `.env.example` including optional SMTP order email.

### Latest updates (2026-12-06)
- **Customer profile recovery.** Migrations `004`–`006`: recovery code, recovery phone, hashed password-reset tokens with expiry. Admin settings for which recovery channels (SMS, WhatsApp, email, phone, in store) are offered (`lib/customer-profile-settings.js`, `/admin/retail-customers` → profile recovery, `/api/admin/retail-customers/profile-settings[/recovery]`).
- **Product reviews.** Migrations `007`–`008`: `product_reviews` (one review per product per reviewer hash, rating 1–5) and `verified_sale_id` linking a review to a completed purchase (`lib/product-reviews.js`, `components/storefront/product-reviews.jsx`).
- **Storefront look (superseded 2026-12-07).** Six homepage layouts and colour palettes (`lib/website-layouts.js`, `lib/website-themes.js`). Replaced by the redesign below.
- **Dashboard / overview.** Cold SQLite databases now upgrade online-order columns before concurrent dashboard readers, and concurrent `ensureColumn` upgrades are idempotent and silent (`tests/unit/retail-overview-sqlite.test.js`).
- **Demo database.** `npm run demo:seed` builds a fully reconciled synthetic SQLite DB through the real domain services, with sample logins, orders `WEB-001`…`WEB-004`, coupon `DEMO10` and customer `maya.demo`. A showcase copy lives in `databases/` (git-ignored).
- Public security, order tracking and storefront API hardening (`lib/retail-public-security.js`, `lib/retail-public-orders.js`, `app/api/storefront/[action]/route.js`).

### Requirement 1: UI/UX redesign and new theme system (2026-12-07)
- **Removed:** old layouts, palettes, the kitty/bunny artwork, `layout-presets.css`, both old storefront stylesheets, the kawaii staff theme and the dead `.dsp-*` CSS.
- **Four storefront templates:** Modern Fashion, Premium Fashion, Luxury Minimalist and Everyday Fashion.
  - One component set; the `.sf` design system lives in `components/storefront/storefront.css`.
  - Theme stored as draft/published JSON in `site_content` (`lib/storefront-templates.js`, `lib/storefront-theme.js`, `/api/admin/storefront-theme`).
  - The old `appearance.*` settings migrate lazily and are deleted on first publish.
- **New storefront pages:** `/search` and `/wishlist`, with the wishlist stored in localStorage (`lib/store-wishlist.js`). Every customer page was restyled.
- **`/admin/website` rebuilt:**
  - Tabs: Templates, Brand, Homepage, Banners and Wording.
  - Draft autosave, desktop/tablet/phone preview via `/website-preview`, publish, discard and restore defaults.
- **Staff UI:**
  - Professional neutral theme with Inter, a monochrome collapsible sidebar and a light/dark toggle (staff routes only).
  - Dark mode works by remapping the Tailwind palette, so pages need no `dark:` classes.
  - Pink brand accents became indigo.
  - Permissions and navigation logic are unchanged.
- **Policy:** `docs/STOREFRONT_THEMES.md`. **Tests:** `tests/unit/storefront-theme.test.js`.

### Requirement 2: Real-time transaction notifications and voice announcements (2026-12-07)
- **Outbox events.**
  - Migration `009` adds `transaction_notifications`, `notification_reads` and `notification_read_marks`; SQLite uses `ensureNotificationSchema`.
  - Events are written in the same transaction as the sale, return, void, exchange, collection, supplier payment, expense, store-credit adjustment or online order, under a savepoint, so a notification failure never blocks billing.
  - Writes are idempotent per `event_key`.
  - Amounts come from posted records: applied allocations, so split payments count once and change is excluded.
  - Credit, store credit and pending online payments are neutral and never "received".
- **Delivery.**
  - `/api/notifications` handles history, filters and read state.
  - `/api/notifications/stream` is an SSE-over-fetch stream that polls the DB, so it works across cPanel workers. The client reconnects and falls back to polling.
  - Visibility is checked in SQL: the kind must be enabled, the role must be a recipient, and the role must hold the permission.
- **UI.**
  - Header bell with unread badge and dropdown, plus a mute or "Enable voice announcements" toggle.
  - Toasts, and history at `/admin/notifications` and `/cashier/notifications`.
  - Admin settings at `/admin/notification-settings`: voice, sound and visual; volume, speed, language and voice; per-type and per-method controls; recipient roles; quiet hours; custom wording in en/ne/hi; device overrides; test voice and test notification.
- **Speech.** `lib/notification-speech.js` renders phrases with spoken amounts (lakh/crore, paisa). `components/notifications/speech-engine.js` queues `speechSynthesis` with no overlap, unlock and blocked detection, and an ne→hi→en voice fallback.
- **No duplicate announcements.** No replay of history, a per-device announced-id list, and one speaking tab per device (Web Locks).
- **Policy:** `docs/NOTIFICATIONS.md`. **Tests:** `tests/unit/transaction-notifications.test.js` (11 tests).

### Requirement 3: Hybrid offline-first ERP, Phase 1 of 6 (2026-12-07)

- **Baseline.** The 5 failing SQLite tests were fixed:
  - `purchase_cost` is now ensured by `ensureRetailPurchasingSchema`.
  - The SQLite `product_reviews.verified_sale_id` is a plain integer, because a foreign key to a missing `retail_sales` table broke cascading product deletes.
- **Foundation in `lib/sync/`.**
  - `policy.js`: the data-ownership matrix for every module, document-series issuers, and the offline capability matrix.
  - `ids.js`: UUIDv7 ids.
  - `envelope.js`: canonical JSON, SHA-256 integrity, versioned event types.
  - `store.js`: schema, node identity with a role-mismatch guard, gap-free per-origin sequences and the global-id map.
  - `outbox.js`: capture of ledger facts and document snapshots, and a send queue that keeps transactions whole and backs off.
  - `inbox.js`: atomic per-origin-transaction apply, duplicate detection, deferral for gaps, dependencies and versions, quarantine and an incident log.
- **Plumbing.**
  - `lib/db/tx-context.js` gives every `db.transaction` a transaction id, used on both drivers.
  - Migration `010_sync_foundation.sql`.
- **Status.** Off by default: standalone installs are unchanged.
  - No transport, inbound business handlers, Continuity or Conflict UI, backups or PWA yet. Those are Phases 2–5.
  - Audit findings that later phases must fix (journal metadata updated in place, non-atomic exchanges, single-counter document numbers, lazy reservation expiry, SQLite connection sharing) are in `docs/HYBRID_OFFLINE_ARCHITECTURE.md` §3.
- **Tests:** `tests/unit/sync-foundation.test.js` (20 tests).

### Requirement 4: Dynamic QR payment in online checkout (2026-12-07)

- **Root cause.** The storefront never had a dynamic QR:
  - The merchant QR settings were staff-only.
  - The amount was written into the QR only by the POS React hook.
  - The online "Bank / QR" method was text only, with no payment entity.
  - Customers could not send proof.
- **Payment requests.** `lib/retail-online-qr-payments.js` and table `retail_online_payment_requests` (migration `011`; SQLite via `ensureOnlinePaymentSchema`).
  - Statuses: Awaiting Payment, Awaiting Verification, Verified, Rejected, Expired and Superseded.
  - The QR is built on the server from the merchant EMVCo text, with the exact stored order total and a recomputed CRC.
  - It appears only after the order is placed and its stock reserved, never while the order awaits stock confirmation, after expiry, or before the delivery fee is final.
  - A total change supersedes the QR.
- **Customer.** QR panel on the order page (`components/store/qr-payment-panel.jsx`) shows the merchant, amount, reference and a download link. The customer sends a transaction ID and/or screenshot through `POST /api/storefront/payment-proof`, which extends the stock hold to 24 hours.
- **Staff.** Verify or reject on the online order page (`components/commerce/online-payment-review.jsx`, `/api/admin/retail-online-orders/<id>/payment`, permission `retail_online_orders.verify_payment`). The delivery fee can be set before payment (`…/delivery-fee`).
- **Money.**
  - Verification posts nothing. The canonical sale at fulfilment, carrying the verified reference, is the one financial effect.
  - Verification emits the single `online_payment` "in" announcement, and prepaid fulfilment passes `notify: false`.
  - Unique indexes allow one verified payment per order and per bank reference.
  - Customer cancel, reprice and delivery-fee changes return 409 while a payment is in flight.
- **Settings.** `payment_qr_pos_enabled` (default on) and `payment_qr_online_enabled` (default on since the 2026-12-07 fix; see Release Notes) under Integration › Dynamic QR. The EMVCo helpers moved to the React-free `lib/payment-qr-core.js`.
- **Sync.** Submit, verify and reject capture an `online_payment.changed` document.
- **Policy:** `docs/ONLINE_QR_PAYMENTS.md`. **Tests:** `tests/unit/online-qr-payments.test.js` (12 tests).

### Requirement 5: Integration menu and automatic QR verification framework, Step 1 of 3 (2026-12-07)

- **Integration menu.** `/admin/integrations` (admin only) groups external services into Payment, Delivery, Communication, Hardware and External Services. Only Payment is implemented, and the other categories are empty: no fake integrations.
- **Providers** (adapter contract in `lib/integrations/providers/contract.js`, registry in `lib/integrations/registry.js`):
  - **Built-in Dynamic QR** is the default and the fallback. It is staff-verified and needs no credentials.
  - **Fonepay** and **NEPALPAY QR** are **configuration only** (`implementation: 'awaiting_specification'`). They make no network calls and cannot be turned on. There is no official public Fonepay specification, and the NCHL public document is incomplete. Step 2 needs the official kits and sandbox access.
- **Vault.** `lib/integrations/vault.js` uses AES-256-GCM, with each value bound to its provider, environment and field.
  - The key is `INTEGRATION_ENCRYPTION_KEY`, from the environment only; rotation uses `…_PREVIOUS` plus Re-encrypt.
  - Secrets are stored only in `integration_credentials`, and the API returns them masked.
  - The audit history records no values.
  - General Settings no longer accepts `payment_qr_*` or `integration_*` keys.
- **Routing.** Provider priority is set separately for POS and online, with fallback to Dynamic QR. Sandbox and production are stored separately. An issued request keeps its provider and `config_version`.
- **Counter QR requests.** `lib/retail-pos-qr-payments.js` and table `retail_pos_payment_requests`.
  - The POS asks the server for the QR (`components/pos/use-pos-qr.js`). The sale settles the request exactly once inside `checkoutSale`, with the amount checked to the cent, the reference unique across channels, and the journal debiting the provider's bank account.
  - Offline, the POS falls back to the local QR.
- **Automatic pipeline.** `lib/integrations/payments.js` is provider-neutral.
  - It checks for duplicate callbacks, merchant, currency and amount, duplicate payments, and the order total. The outcomes are MATCHED, AMOUNT_MISMATCH, RECONCILIATION_REQUIRED and the others listed in `docs/INTEGRATIONS.md`.
  - Nothing is paid until a MATCHED result; an outage leaves the payment pending.
  - One announcement is made, with the phrase `provider_paid`.
  - Provider messages are redacted before they are stored.
  - Callbacks arrive at `/api/integrations/callback/<provider>`, which returns 404 for every real provider today.
  - Before replacing an online QR, the old request is reconciled with the provider, so a customer who paid the old total is never asked to pay again.
- **Payment Transactions.** `/admin/integrations/transactions` is read-only. It offers search, filters, a detail timeline, retry, an unmatched list and CSV export.
- **Schema.** Migration `012_integrations.sql`; SQLite uses `ensureIntegrationSchema`. The sync policy adds the domains `pos_qr_payments`, `integration_credentials` (node, never synced) and `payment_provider_events` (node).
- **Not built.** Live Fonepay and NEPALPAY adapters (Step 2), and offline provider reconciliation (Step 3, after Hybrid Phase 2).
- **Policy:** `docs/INTEGRATIONS.md`. **Tests:**
  - `tests/unit/integrations.test.js` (13 tests; automatic verification uses a **mock provider**, `tests/unit/fixtures/mock-payment-provider.js`, test only).
  - `tests/unit/integrations-routes.test.js` (4 tests).

### Requirement 6: POS Bill Payment redesign (2026-12-07)

- **Layout.** The checkout dialog in `components/pos/retail-pos.jsx` is now a near-full-screen Bill Payment layout.
  - Left: the item table (tick, name with size/colour, SKU, rate, quantity, line discount in Rs or %, amount) with a green Total bar.
  - Right: Customer, Adjustments, and Cash/Online/Credit/Split cards.
  - A fixed footer with the status and "Complete payment · Rs X".
- **Same logic as before.** The checkout logic, quote, permissions and payloads are unchanged.
  - Ticks only choose which lines a bulk discount applies to: the whole cart is always billed, so there is no partial checkout.
- **QR safety.** `confirmUnpaid` in `lib/retail-pos-qr-payments.js` runs before a counter QR is replaced or cancelled.
  - It asks an automatic provider whether the QR was paid, and refuses with 409 `qr_already_paid` or `qr_check_pending`.
  - `use-pos-qr.js` then keeps the QR and blocks completion. It also reuses a QR already issued for the same amount.
  - Completion is disabled while a QR is loading, expired, cancelled, blocked, or awaiting an automatic provider's confirmation.

### Requirement 7: Category-driven POS workspace (2026-12-07)

- **Nested categories.** `product_categories.parent_id` supports any depth: migration `013`, or `ensureCategoryHierarchy` on SQLite.
  - Tree helpers live in `lib/category-tree.js`.
  - `/admin/categories` manages the tree, and the categories API rejects loops and deleting a parent.
  - Names are still unique shop-wide (a database constraint), so sibling names need to differ, e.g. "Casual Plain".
- **POS browser.** `components/pos/pos-catalog.jsx` walks Category → … → Product → Size/Colour, reading from `GET /api/admin/pos/catalog` (`lib/pos-catalog.js`, read-only, `retail_pos.use`).
  - Tapping a size adds that exact SKU through the existing `addToCart` path, capped at the stock known on screen.
  - Back goes up one step; Next returns to the top level.
  - A barcode or SKU scan still adds directly. A name search for a product with options opens its size screen.
- **Current Bill panel.** The cart moved into the right-hand panel, which holds the lines, totals, sale tools, Hold sale and the green Proceed to Checkout. The Bill Payment dialog is unchanged.
- **Limits.** Images are product-level only (no per-variant images). The Items (F5) browser is kept as a secondary view.
- **Collection filters (2026-12-09).** Top categories that hold sub-categories (Women, Men…) are pill filters above the grid. `GET /api/admin/pos/catalog?view=collections` ("All") lists their sub-categories directly, and a filter reads `?category=<id>`. The root response carries `filters`. This is presentation only: the hierarchy is unchanged, and the path is kept relative to the filter. Release 1.4.0.
- **Tests:** `tests/unit/pos-catalog.test.js`.

### Requirement 8: Hardware integration and printer control panel (2026-12-07)

- **Where.** Hardware cards on `/admin/integrations` (Printer via QZ Tray, Barcode scanner, Cash drawer; Customer display and Payment terminal marked not available, with the dependency stated). `/admin/printer` links to the printer panel and keeps the templates.
- **Printer panel** (`components/hardware/printer-panel.jsx`): Setup guide (13 steps, OS detect and override, progress, troubleshooting, official qz.io links only), Configure, Testing (connection, discovery, receipt, label, A4, cut, drawer; prints samples only) and Advanced (signing status, rotation, diagnostics, job log, retry failed, reprint, change and drawer history).
- **Settings.** Shared `hardware_*` keys in `system_settings`, admin-only `PUT /api/admin/hardware`, validated (`lib/hardware/config.js`) and audited in `integration_config_history`. The general Settings PUT drops `hardware_*`. Printer names and types are per computer in localStorage (`lib/hardware/workstation.js`). No migration.
- **Printing.** `printDocument` takes a kind. `lib/hardware/print-router.js` sends the same HTML through QZ Tray (`lib/hardware/qz-client.js`, package `qz-tray@2.3.0`) when this computer has a printer assigned, otherwise the browser dialog; fallback on failure. Raw ESC/POS (cut, drawer) only to printers marked ESC/POS. Jobs are "submitted", never auto-resent; only failed jobs can be retried. Auto-print and drawer run after checkout (`lib/hardware/after-sale.js`) and cannot affect the sale.
- **Signing.** `/api/admin/hardware/qz`: the browser sends the original QZ message; the server allow-lists the call, checks freshness, hashes it itself and signs with SHA-512 using `QZ_PRIVATE_KEY_FILE` (env only). No certificate means QZ Tray keeps prompting.
- **Drawer.** `POST /api/admin/hardware/drawer` (`cash_drawer.manage`): once per completed cash sale, manual with a reason (POS bill tools button), test admin only; all audited.
- **CSP.** `connect-src` allows QZ Tray's localhost ports. `next.config.mjs` aliases qz-tray's optional `lna` require to `lib/hardware/lna-stub.cjs`.
- **Policy:** `docs/HARDWARE.md`. **Tests (mocked hardware only):** `tests/unit/hardware.test.js` (14), `tests/unit/hardware-routes.test.js` (4). No physical printer, drawer, scanner or real QZ certificate has been tested.

### Fix: Dynamic QR missing from customer checkout (2026-12-07)

- **Root cause.** Two default-off gates: `payment_qr_online_enabled` was seeded `false`, and QR was also tied to the online store's `manual_payment_enabled` (default 0), which removed the `online` method from checkout entirely. With a valid merchant QR, customers still saw only cash.
- **Fix.** Online Dynamic QR defaults on (`qrPaymentConfig`, `dynamicQrState`, settings seed); `adoptOnlineQrDefault` turns a seeded `false` on once, audited, unless an admin switched it in Integration. QR availability no longer depends on `manual_payment_enabled` (`onlineQrAvailable`, `onlineQrSummary`, `quoteOnlineCart`). Checkout shows a QR preview (merchant, exact amount) and "Place order & show QR"; the order page panel gained Enlarge QR. Payment is still requested only after stock is reserved.
- **Verified** in a browser on a throwaway demo DB put into the old broken state: decoded QR has merchant `Shahana Store`, amount `149.00` = order total, valid CRC; proof → Awaiting verification (order not paid); staff verify → Verified, no sale or journal until fulfilment. See `docs/RELEASE_NOTES.md`.

### Accounting and finance UI redesign, presentation only (2026-12-07)

- **Shared kit.** `components/accounting/report-kit.jsx` provides statement sheet, grouped rows, result rows, toolbar, breadcrumb, Owner/Accountant view and expand/collapse. It formats only.
- **Pages restyled:** `app/admin/financial-reports/page.jsx` (P&L, BS, TB, cash flow), `app/admin/general-ledger/page.jsx`, `app/admin/finance-dashboard/page.jsx` and `components/accounting/ledger-table.jsx` (cash and bank books use it).
- **Rule.** No accounting API, query, schema or calculation changed. P&L comparison calls the same report API for the previous period. Running balances and totals in `LedgerTable`, and "Total liabilities and equity" on the BS, are pre-existing client sums, kept as they were.
- **Verified.** 53 finance API responses identical before and after on a demo DB, and every on-screen figure matched the API.

### Customer order tracking and My orders (2026-12-07)

- **Two ways to track, one order system.** Track order (number + phone) always works. With profiles on, Profile › My orders (`/store/account/orders`) lists owned orders (owner hash or staff-set `customer_id`, never phone or email). `/store/orders/<id>` opens them without a tracking ID.
- **Tracking view.** `lib/retail-order-tracking.js` builds it: timeline from status + recorded events (no invented stages or times), separate payment state, delivery details, and `notifyCustomerOfOrderEvents` (SMTP, claimed once per event).
- **Staff.** The delivery panel on the online order page, through `PATCH /api/admin/retail-online-orders/<id>/delivery`. It writes details and event-only milestones (out for delivery, delayed). No stock, payment or journal effect.
- **Order events** (`retail_online_events`) are now written on SQLite too, not only Postgres.
- **Schema.** Migration `014`; SQLite uses `ensureOrderTrackingSchema`. Sync event `online_order.delivery_updated`.
- **UI.** `components/store/order-tracking.jsx` (replaces the old `Orders`), profile menu in `site-header.jsx`, `components/commerce/order-delivery-panel.jsx`. Policy: `docs/ORDER_TRACKING.md`. Tests: `tests/unit/order-tracking.test.js` (9).

### Multi-location and franchise foundation, Phases 1–2 of 7 (2026-12-07)

- **Model.** Migration `015` (SQLite: `lib/locations/schema.js`) adds `organizations`, `legal_entities`, `brands`, `regions`, `franchise_operators`, `business_locations`, `location_access`, `location_preferences` and `location_audit_log`. It also adds `business_location_id` on `inventory_locations` and `cash_drawers`, and `users.organization_id`.
  - The migration is additive. Existing data becomes the default organization, with one main location `MAIN` that the existing stock places, registers and users are linked to.
  - `business_locations` sit *above* `inventory_locations`, which remain stock places inside a location.
- **Scope.** `lib/locations/scope.js` resolves access from grants in the user's own organization. Users with no grants keep the old behaviour: admins cover the whole organization, everyone else works at the main location.
  - The switcher and the `X-Location-Scope` header are validated on every request.
  - `locationsInScope` includes sub-regions.
- **Legacy gate.** `requireAuth` refuses routes that are not location-aware with 403 `location_scope_unsupported` to anyone whose access excludes the main location. New location-aware routes pass `locationAware: true` and must scope their own data.
  - `/api/auth/capabilities` is location-aware.
  - If the tables are missing, the gate allows the request and logs `location_schema_missing`.
- **Service.** `lib/locations/service.js` holds the business rules (entity, operator and ownership consistency, warehouse types, region loops, register moves, grant rules). Every write is audited, nothing is deleted, and only a headquarters admin can write.
  - Unlinked registers and stock places belong to the *default organization's* main location (`ensureLinkedRows`), never to the caller's own default.
- **UI.** The sidebar group *Locations & franchises* (`/admin/locations/*`, `components/locations/locations-workspace.jsx`) is shown by role (`roleGate`) to admins and managers.
  - `components/locations/location-switcher.jsx` provides the header switcher and the "not split by location" notice.
  - For staff without main-store access, the menu shows only the locations pages.
- **Not built.** Phases 3–7: per-location POS and stock, finance and journal dimension, franchise fees (blocked on policy), multi-location e-commerce, and sync. A cashier assigned only to a branch cannot bill yet.
- **Policy:** `docs/MULTI_LOCATION.md`. **Tests:** `tests/unit/multi-location.test.js` (8).
- **Also fixed.** The staff dark-mode boot script in `app/layout.js` had an invalid regex: `\/` inside a template string reached the browser as `/`, so it threw on every page.

### Branch switcher and branch billing, Phase 3 partial (2026-12-08)

- **Approved money policy:** "shared day, branch registers" (2026-12-08). One business day for the company. A branch sale's cash goes to an open register of the selected branch. Day close still waits for every register to close.
- **Sidebar branch switcher** under the branding (`components/locations/location-switcher.jsx`, replaces the header switcher).
  - Searchable, with "All locations" for HQ. Works in rail, mobile and dark mode.
  - Each tab sends `X-Location-Scope` (`setLocationScopeHeader` in `lib/authed-fetch.js`).
  - The page remounts after a switch. `registerBranchGuard` lets the POS refuse a switch while the bill has items.
- **Server.** `lib/locations/branch.js`: `branchScope`, `sellingBranch`, `saleRegisterId`, `assertSaleInScope`, `scopePlaceIds`/`scopeRegisterIds`, `assertWholeCompany`.
  - New guard mode `locationAware: 'company'` for the POS routes, Registers & cash, the business-day status and shared master data.
  - A one-location selection is a branch; anything else is view-only (409 `branch_required`).
  - Only the main store and company stores/outlets of the main legal entity bill (`branch_not_sellable`).
- **Stock.** A branch's sales floor is added via `addStockPlace` (Locations › Manage › Registers & stock, action `add_stock_place`). The sale's `location_id` is set by the server.
- **Cash.**
  - `checkoutSale` takes `drawerId`. `currentDrawerId` and `mainRegisterId` prefer the main store's registers, so flows without a branch never tag a branch till.
  - Day-close expected cash excludes branch registers' 1010 lines (`branchRegisterIds` in `lib/business-days.js`). With no branch registers the SQL adds nothing.
  - These two are the only changes in money code. No formula, account or journal shape changed.
- **Legacy gate tightened.** `legacyModulesAllowed` now requires coverage of every *operating* location (holding a register or stock place: `tree.operationalIds`). Single-store shops are unaffected; once a branch operates, staff limited to some branches lose unsplit modules.
- **Not built.** Branch transfers, purchasing, receiving, counts and adjustments, returns, voids and exchanges by branch (HQ only), finance by branch (Phase 4, needs approval), franchise (Phase 5).
- **Tests:** `tests/unit/branch-selling.test.js` (10). Browser-checked on a copy DB: switcher, rail, mobile, dark mode, the bill guard and the cashier view.

### Branch finance, Phase 4 stage 1 (2026-12-09)

- **Approved policy** (owner, 2026-12-09):
  - Branch tag table: journals are never edited.
  - Per branch: P&L, ledger, journals and books. BS, TB and CF stay company-wide.
  - Records with no branch belong to the branch selected at entry, else the main store. Nothing is split.
- **Tagging.** `journal_entry_locations` (migration `017`). `postJournal` plans the tag before writing and stores it in the same transaction (`lib/locations/journal-branch.js`). `requireAuth` records the branch header in `lib/request-context.js`.
- **Scoped routes.** Reports filter with `journalScopeSql` / `documentScopeSql`, so no formula changed. Scoped: financial-reports (P&L only), ledger, single journal, expenses (and CSV), receivables, cash variances. Every response carries a `scope` heading shown on the page and in print.
- **Not built (stage 2).** Payables, purchases, payroll, VAT, bank reconciliation, dashboards, summary/day book, reports, transaction explorer. Branch COGS uses the company-wide average cost.
- **Details:** `docs/MULTI_LOCATION.md`. **Tests:** `tests/unit/branch-finance.test.js` (11).

### Branch switcher default (2026-12-09)

- The sidebar switcher is shown for every signed-in user, including in single-location shops, where it shows a fixed "Current branch".
- With no saved choice, `requestSelection` starts at the main location if the user covers it, else at their only location, else "all". A saved choice still wins.
- Modules other than POS, sales history and registers are still not split by branch. Their pages show the existing "not split by branch yet" notice. Test: `branch-selling.test.js` (11).

### Clubbing: multi-branch online fulfilment, stage 1 (2026-12-09)

- **Approved policy (2026-12-09):** a multi-branch order is consolidated through Transfers into the dispatch branch, which records the one sale. Delivery is staged.
- **`lib/clubbing.js`** is the only authority for online branch eligibility and compatibility. Several branches are compatible only when one active group contains all of them; compatibility is never transitive. The main store sells online by default, and other branches are off until switched on. Franchise branches and branches with unconfirmed (hybrid) stock cannot be chosen.
- **Storefront:**
  - an "Available branches" picker (`components/storefront/branch-picker.jsx`) and `POST /api/storefront/branches`;
  - bag lines carry `branch_id`, and lines without one are the main store's;
  - the quote checks stock per line at its branch;
  - the order freezes `fulfillment_snapshot` and line `location_id`.
- **Fulfilment:** a branch order uses that branch's open register.
- **Stage 1 limits:** each order comes from one branch (`MULTI_BRANCH_CHECKOUT = false`). Consolidation is stage 2.
- **Admin:** `/admin/retail-clubbing` (Inventory › Clubbing) and `/api/admin/clubbing`. Writes need a headquarters admin, and every change is audited in `location_audit_log`.
- **Schema:** migration `018` (not yet run on PostgreSQL). Release 1.5.0. Details: `docs/MULTI_LOCATION.md`. Tests: `clubbing.test.js` (10).

### Clubbing: store pickup / Click & Collect (2026-12-09)

- **Approved policy (2026-12-09):** the pickup branch is the consolidation point and records the one sale at collection, on its register. Supplying branches transfer the items at cost. Pay at pickup is allowed.
- **Pickup rules:** `pickupOptions` (in `lib/clubbing.js`) decides who can collect a whole bag. Group `pickup_mode` is ANY, LISTED or OFF, and each branch has its own pickup switch. The customer must choose the branch.
- **`lib/clubbing-pickup.js`** runs the lifecycle: auto DRAFT transfers, holds that follow dispatch and receipt (hooks in `lib/retail-transfers.js`), READY only when complete, and collection with a pickup code through the canonical `fulfillOrder`.
- **Desk:** Clubbing › Store pickup orders (`/api/admin/clubbing/pickup`).
- **Not supported:** pickup fees, multi-branch home delivery.
- **Schema:** migration `019`. Release 1.6.0. Details: `docs/MULTI_LOCATION.md`. Tests: `clubbing-pickup.test.js` (10).

### Clubbing: global switch (2026-12-10)

- **Setting:** `clubbing_settings.clubbing_enabled` (migration `020`). It is off for new installs and on where groups already exist. Only a headquarters admin can change it, every change is audited, and the toggle is at the top of `/admin/retail-clubbing`.
- **When off:** `activeGroups` returns no groups, so every clubbing check (compatibility, pickup options, branch picker and checkout) allows a single branch only.
- **Nothing is lost:** groups and settings are kept, and placed orders finish under their own snapshot.
- **Release and tests:** release 1.7.0. Tests: `clubbing-pickup.test.js` (11).

### Aayatra brand tokens, Branch Management (2026-12-10)

- **Tokens.** Reusable tokens in `app/globals.css` (`--brand-*`, exposed to Tailwind as `bg-brand-charcoal`, `bg-brand-mint`, `text-brand-teal`, `bg-brand-mint-light`, `bg-brand-gold`, `bg-brand-cloud` and the `*-on-*` text colours). They have staff dark-mode values under `html.dark:has(.erp-app)`.
- **Scope.** Only the Locations overview uses them so far (`components/locations/locations-workspace.jsx`), as a charcoal summary band, branch cards and Open Branch, which switches scope and opens the dashboard. This is presentation only.
- **Release:** 1.8.0.
- **Sidebar (2026-12-10, release 1.10.0):** `.erp-sidebar` and `.erp-mobile-nav` remap their own `--erp-*` tokens to `--sb-*` brand values at the end of `app/globals.css`, with a dark-mode variant. The class hooks in `app-shell.jsx` are `erp-sidebar__head`, `__foot`, `erp-nav-group.is-open`, `.has-active`, `erp-nav-sub`, `erp-nav-badge`, `erp-tools-switch` and `erp-logout`. Navigation logic is unchanged.
- **Department colours (release 1.12.0):** the sidebar is always dark. Group headings carry `data-dept` (`navSlug(name)`) and items carry `data-nav`/`data-dept`. The one colour map is the "Department colours" block at the end of `app/globals.css`, and heading icons are in `DEPT_ICONS` in `app-shell.jsx`.

### Inter-Branch Transactions (2026-12-10)

- **Approved policy (2026-12-10):** a memo ledger only; it posts no journals.
- **Where:** Locations & franchises › Inter-Branch Transactions (`/admin/locations/inter-branch`, `lib/inter-branch.js`, `/api/admin/inter-branch`).
- **What it covers:** stock requests, transfers and returns create ordinary DRAFT Transfers when approved. Fund transfers, expense reimbursements and credit go into the memo ledger, with settlements allocated oldest-first, credit limits, statements (print and CSV), approvals and audit.
- **Who takes part:** company branches of the main entity only; franchise branches are refused.
- **Schema, release and tests:** migration `021`. Release 1.9.0. Tests: `inter-branch.test.js` (6).

### System Switch, PAN → VAT / IRD control plane (2026-12-10)

- Settings › System Switch (`lib/tax-switch.js`, `/api/admin/system-switch`, migration `022`; SQLite uses `ensureTaxSwitchSchema`). HQ admins request the switch, accept the legal warning (statements plus `CONFIRM VAT SWITCH`), submit the application and upload documents. Documents are vault-encrypted in the database.
- Tax registration, IRD authorization, CBMS, listing, readiness and activation are separate states. They change only through Ed25519-signed Aayatra decisions (`scripts/aayatra-decision.mjs`, `AAYATRA_DECISION_PUBLIC_KEYS`), bound to installation, entity and application, with an expiry and a single-use nonce.
- **Activation is impossible in this version** (`FISCAL_ENGINE.ready = false`): the IRD 2082 procedure and CBMS spec could not be verified, so no fiscal numbering, format, QR or CBMS rule was invented. Billing stays PAN.
- Legal safeguard: `checkoutSale` calls `assertBillingAllowed`, which refuses invoices (409 `vat_activation_required`) once verified VAT registration is in force and VAT billing is not active.
- Events, acknowledgements, documents and decisions are append-only (DB triggers), and events are hash-chained. Matrix and gaps: `docs/IRD_COMPLIANCE.md`. Release 1.15.0. Tests: `tax-switch.test.js` (7).

### Staff primary branch (2026-12-10)

- People › Staff (`/admin/employees`): a required Assigned branch on create and an optional move on edit (`lib/locations/staff-branch.js`). No migration: the primary branch is the staff member's `location_access` location grant with `is_primary = 1`, and moves are logged in `location_audit_log` (`entity_type 'staff_primary_branch'`, with from, to, effective date and reason).
- Existing staff are derived on read, never written: a flagged grant, else one location grant, else main store for a non-admin with no grants, else "needs review".
- Only a HQ admin assigns other branches or moves staff. Others may only confirm the main store, which writes no grant. A move ends the old primary grant and keeps extra grants. An admin with implicit HQ access gets an explicit `hq_admin` grant first, so access never shrinks.
- Payroll, attendance and salary payments carry no branch. Payroll journals are tagged by the selection at entry (approved finance policy), not by the employee's branch. Release 1.14.0. Tests: `staff-branch.test.js` (6).

### Finance › Compare (2026-12-10)

- `/admin/finance-compare` (`lib/branch-compare.js`, `GET /api/admin/finance-compare`): up to 12 branches side by side, chosen on the page without changing the sidebar branch. Admins and accountants with `financial_reports.access`; out-of-access branches return 403.
- Reuses the executive dashboard (with `placeIds`) and branch-tagged `profitAndLoss`; no new formula and nothing posted. Company-only figures (cash, bank, payables, loans, BS, TB, CF) are `null` and shown as "Company-wide only".
- Views: table (best/worst, reference difference, drilldowns), charts, period vs previous, ranking, side-by-side P&L. CSV (Excel) and print/PDF. No target system, so no Actual vs Target. Release 1.13.0. Details: `docs/MULTI_LOCATION.md`. Tests: `branch-compare.test.js` (5).

### Branch executive dashboard (2026-12-09)

- `/admin/dashboard` now reads `GET /api/admin/branch-dashboard` (`lib/branch-dashboard.js`), with ranges today, yesterday, 7d, 14d, 30d, month and custom. The scope comes from `branchFinanceScope`, on the server.
- **Branch mode:** canonical `getExecutiveDashboard` / `getSalesByDimension` with a new optional `placeIds` filter (null leaves the SQL unchanged).
- **Network mode:** ranking, leaders, branch share and a click-through that switches branch.
- New dimensions: branch, hour, channel, size, colour. `DonutChart` was added to `components/admin/report-kit.jsx`.
- No money formula changed. Release 1.3.0. Details: `docs/MULTI_LOCATION.md`. Tests: `branch-finance.test.js` (14).

### Settings menu and release notes archive (2026-12-09)

- **Settings group.** The sidebar Settings entry is a group (General settings, Integration, Notification settings), with the same routes and access rules.
- **Release notes archive.** `release.md` is the source for new releases. `lib/release-notes/parse.js` validates and parses it, and `lib/release-notes/archive.js` imports it.
  - Imports run at `server.js` startup and in `GET /api/admin/release-notes` when the file changes. Each import is one transaction, checksum-idempotent, and adds revisions without ever deleting.
  - Migration `016` (SQLite: `ensureReleaseNotesSchema`) adds `release_notes` and `release_note_revisions`.
  - The legacy JSON history was migrated with its dates and wording, and no versions were made up. The page and the sidebar "New" dot now read the API.
  - Policy: `docs/RELEASE_NOTES_ARCHIVE.md`. Tests: `tests/unit/release-notes.test.js` (7).

### Customer sign-in at checkout and saved bag (2026-12-10)

- **Bag on the server.** `retail_customer_carts` (migration `023`; SQLite via `ensureCustomerCartSchema`), one row per customer with lines, coupon and a `version`. `lib/store-customer-cart.js`: `mergeCustomerCart` (max quantity per variant+branch, so repeat merges never double; guest coupon wins; one transaction, row locked) and `saveCustomerCart` (optimistic version, 409 returns the current cart). Lines go through the same validation as the bag; prices and stock are still only quoted by `quoteOnlineCart`.
- **API.** `/api/storefront/cart` (GET/POST) and `cart-merge` need a customer session (401 otherwise, the device bag is kept). The saved cart is cleared only after `orders` succeeds. `session` returns `profiles_enabled`. On Postgres without `023` the cart routes return 503 and the bag stays on the device.
- **Return path.** `lib/store-return-path.js` `safeReturnPath` allows same-origin storefront paths only (no `//`, backslash, control chars, or `/store/account` loop); `signInHref(next, mode)`.
- **Client.** `lib/store-account-cart.js` (merge/save with retry, checkout draft in `shop99_checkout_draft`). The cart page shows a loading state instead of an empty-bag flash, a sign-in box for guests, and sync error/expired notices. Sign-out keeps the device bag unless it was saved first. Password reset is still staff-assisted (existing recovery channels).
- **Release 1.16.0. Tests:** `store-customer-cart.test.js` (8); browser-checked on a copy DB (register/login return to `/store/cart`, refresh, wrong password keeps bag, second device merge, `//` redirect refused).
- **Profiles off = guest mode (2026-12-10, release 1.17.0).** `customer_profiles_enabled` is the one switch. Off: `placePublicOrder` accepts guest orders even when `retail_online_settings.guest_enabled = 0`, `isOnlineOrderingEnabled` shows ordering, `cart`/`cart-merge` return 404 like the other profile actions, and `storeIdentity` already ignores customer cookies. `session` now sets a guest cookie for every visitor (not only when no owner), so an order placed after a mid-session switch is a normal guest order. The cart page re-reads the session when a sync is refused and continues as a guest with the bag kept. Accounts, saved bags and history are never deleted; guest orders are never linked to accounts. Tests: `store-customer-cart.test.js` (11), including staff confirm and fulfil of a guest order (stock, sale, balanced journal).

## Current status (2026-12-08)

- `npm run test:unit`: **492 / 492 pass** (2026-12-10). `retail-public-security.test.js` was updated: a lapsed online-order hold no longer shows `EXPIRED`, because confirm, fulfil and payment renew it (`renewOrderReservation`).
- 2026-12-08 full-system check on a copy of the dev DB:
  - business flow through the APIs (stale day close, next day, cash, split, retry, hold/cancel, return, void, expense, reports, day close), with journals balanced, stock = movement ledger and carrying value = GL 1210;
  - browser crawl of every storefront, admin and cashier page.
  - Fixed: cashier Goods receipts menu permission, preview without an id, reviews hydration id.
  - Expected 403s: cashier finance pages by permission, and cash book/bank book before the 20:30 cash-closing time.
- `tests/unit/retail-sales-chart-sqlite.test.js` is untracked and **empty**. A sales-chart SQLite test was started but not written.
- Integration (Postgres) and E2E suites were not run in this pass. `tests/e2e/phase2b-store.spec.js` looks for `.store-order-status`, which no component renders (already stale before the redesign).
- `npm run build` passes, and `npm run lint` reports 0 errors.
- Notifications: API, stream and permission checks were smoke-tested on SQLite. Migrations `009`–`013` have not been run against Postgres yet, and spoken output has not been checked in a real browser or on real hardware.
- Migrations `015`–`023` have not been run against PostgreSQL yet.
- Open items carried over from the phase records: the full Settings Center and Team & Role Center, modern Expenses and Banking workspaces, and six-persona browser acceptance. XLSX import is not enabled. No live payment provider is connected: QR payments are verified by staff (Dynamic QR). Fonepay and NEPALPAY are configuration only, and automatic verification has been tested only with a mock provider. Generated QRs have not been scanned with real banking or wallet apps. Multi-location: Phases 1–2 and part of Phase 3 (branch billing, registers and POS stock). Other modules are not split by branch.
