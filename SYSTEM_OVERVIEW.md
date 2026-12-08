# 99 Shop by Shahana — system overview

Retail ERP for a cosmetics and accessories shop in Surkhet: counter billing,
online store, catalog, stock, purchasing, customers, finance, accounting,
reports and staff. Next.js 16 (App Router) with PostgreSQL in production and
SQLite for local development. Every accounting figure is derived from one
double-entry journal; no balance is stored.

Staff roles: admin, cashier, inventory staff, purchasing staff, accountant
and manager. Admins configure what each role can do at `/admin/permissions`.

---

## Sell
- **Billing** `/admin/billing`, `/cashier/billing` — scan or search, cart, discounts, offers, split payment (cash, online, credit, store credit), held sales, receipt print and WhatsApp receipt.
- **Sales** `/admin/retail-sales-history` — completed sales, reprint, void and return.
- **Returns** `/admin/retail-returns` — customer returns, refunds and exchanges.
- **Online orders** `/admin/retail-online-orders` — storefront orders: confirm, review QR payment proof (verify or reject), set the final delivery fee, fulfil. Customers pay by a dynamic QR carrying the exact order total and send the transaction ID or a screenshot from the order page (`lib/retail-online-qr-payments.js`, table `retail_online_payment_requests` from migration `011`). See `docs/ONLINE_QR_PAYMENTS.md`.
- **Transactions** `/admin/retail-transactions` — every sales and stock document in one search.
- Libraries: `lib/retail-sales.js`, `lib/retail-returns.js`, `lib/retail-void.js`, `lib/retail-exchanges.js`, `lib/retail-online-orders.js`.

## Catalog
- **Products** `/admin/products` — products, variants (SKUs), barcodes, images; add by camera scan, USB scanner or by hand.
- **Categories & brands** `/admin/products/setup`; **Special prices** `/admin/products/pricing`; **Offers & bundles** `/admin/retail-promotions`.
- Tables: `products`, `product_variants`, `product_categories`, `product_barcodes`, price lists, promotions.

## Inventory
- **Stock**, **Movements**, **Counts**, **Transfers**, **Tracking** (batches and serials), **Adjustments** (damage, expiry, shrinkage, tester, sample, internal use), **Replenishment** and **Stock reports** under `/admin/retail-inventory*`, `/admin/retail-stock-counts`, `/admin/retail-transfers`, `/admin/retail-replenishment`.
- Moving-average cost per variant; tables `inventory_locations`, `inventory_batches`, `inventory_balances`, `inventory_movements`, `inventory_costs`.

## Purchasing
- **Suppliers** `/admin/retail-suppliers`, **Purchase orders** `/admin/retail-purchase-orders`, **Purchases** (goods receipts) `/admin/retail-goods-receipts`, **Purchase returns** `/admin/retail-purchase-returns`, **Payables** `/admin/accounts-payable`.
- A goods receipt debits Retail Inventory (1210) and credits cash, bank or Accounts Payable; supplier payments settle the oldest open invoice first.

## Customers
- **Customers** `/admin/retail-customers`, **Receivables** `/admin/retail-receivables`, **Payment reminders** `/admin/retail-reminders`, **Loyalty rules** `/admin/retail-loyalty`, **After-sales** (warranty, repairs, RMA) `/admin/retail-after-sales`.

## Finance
- **Registers & cash** `/admin/retail-registers` — business-day open and close with counted cash and note counts.
- **Expenses**, **Expense categories**, **Business funding**, **Savings & deposits**, **Cash exchange**, **Cash variance review**, **Finance overview**.

## Accounting
- **Chart of accounts**, **General ledger**, **Cash book**, **Bank book**, **Banking**, **Bank reconciliation**, **Statements** (P&L, balance sheet, trial balance), **Retail reconciliation**.
- Each sale, return, goods receipt, supplier payment, expense, payroll payment and cash movement posts one balanced journal (`lib/accounting.js`). Sales credit 4010 and VAT 2020; cost of goods debits 5080 against Retail Inventory 1210.

## Insights
- **Reports** `/admin/reports` — sales, finance, expenses, purchases, products, categories, inventory, customers, staff, suppliers, returns.
- **Retail analytics**, **Operations intelligence** (demand and replenishment evidence) and the **Daily summary** `/admin/summary-report`.

## People
- **Staff**, **Departments**, **Designations**, **Attendance**, **Holidays**, **Payroll** and **Staff performance** under `/admin/employees`, `/admin/hrm/*`, `/admin/payroll`, `/admin/employee-performance`.

## Website and administration
- **Product categories** `/admin/categories`: a category tree of any depth (`product_categories.parent_id`, migration `013`). The billing screen browses it level by level, down to a product and its sizes and colours (`components/pos/pos-catalog.jsx`, `GET /api/admin/pos/catalog`).
- **Integration** `/admin/integrations` (admin) — external services by category; only Payment is implemented. Built-in Dynamic QR (default and fallback), Fonepay and NEPALPAY QR (configuration only until the official API specifications and sandbox access are available). Credentials are encrypted with `INTEGRATION_ENCRYPTION_KEY` (`lib/integrations/vault.js`); routing sets POS and online priority. **Payment Transactions** `/admin/integrations/transactions` lists counter and online QR payments, provider reports and reconciliation, with CSV export. Counter QR requests live in `retail_pos_payment_requests` (`lib/retail-pos-qr-payments.js`) and are settled once by the sale. Tables from migration `012`. See `docs/INTEGRATIONS.md`. **Hardware Integrations** (same page): printer through QZ Tray, barcode scanner, cash drawer; customer display and payment terminal not available. See `docs/HARDWARE.md`.
- **Notifications** `/admin/notifications` (and `/cashier/notifications`) — the live history of sales, refunds, voids, exchanges, collections, supplier payments, expenses, store credit and pending online orders. The header bell shows unread items, and a header toggle mutes or enables the spoken soundbox. **Notification settings** `/admin/notification-settings` (admin) controls voice, sound, language, wording, types, payment methods, recipient roles and quiet hours. Events are written inside the business transaction as an idempotent outbox (`lib/transaction-notifications.js`; phrasing in `lib/notification-speech.js`; tables `transaction_notifications`, `notification_reads` and `notification_read_marks` from migration `009`) and streamed by `/api/notifications/stream`. See `docs/NOTIFICATIONS.md`.
- **Website** `/admin/website` — storefront template manager (Modern Fashion, Premium Fashion, Luxury Minimalist, Everyday Fashion): brand colours, fonts, logo, hero banners and homepage section order/visibility, saved as a draft and previewed at `/website-preview` before publishing (`lib/storefront-templates.js`, `lib/storefront-theme.js`, `/api/admin/storefront-theme`). The Wording tab edits every word on the storefront, stored in `site_content`. See `docs/STOREFRONT_THEMES.md`.
- **Online store** `/admin/products/storefront`, **Audit** `/admin/retail-audit`, **Staff permissions** `/admin/permissions`, **Settings** `/admin/settings` (shop identity, tax, receipts, payment QR with separate POS and online-checkout switches), **Printer** `/admin/printer` (receipt and statement templates).

## Locations and franchises

`/admin/locations` (overview, manage, franchises, regions, warehouses, access, companies, history) with `/api/admin/locations`, `/api/admin/locations/access` and `/api/admin/locations/scope`. Tables: `organizations`, `legal_entities`, `brands`, `regions`, `franchise_operators`, `business_locations`, `location_access`, `location_preferences` and `location_audit_log` (migration 015). Sidebar branch switcher (`components/locations/location-switcher.jsx`). Branch billing, held sales, sales history, registers and POS stock follow the selected branch (`lib/locations/branch.js`). Other modules are not split by branch and are limited to staff who cover every branch. See [docs/MULTI_LOCATION.md](docs/MULTI_LOCATION.md).

## Storefront
- Public site in `app/(store)`: home, `/shop/<category>`, `/products/<slug>`, `/categories`, `/about`, `/contact`, and the online shop under `/store`. It reads the live catalog, so a product added in the back office appears on the next request.

## Platform
- `server.js` — production entrypoint for cPanel/Node.
- `middleware.js` — security headers and canonical redirects.
- `lib/db/` — PostgreSQL in production, SQLite (`shop99.db`) for local development.
- `lib/sync/` — hybrid offline-first foundation: ownership and offline policy (`policy.js`), event envelope, transactional outbox (captured at the stock-movement and journal writers and by each document service) and inbox. Off unless `SYNC_NODE_ROLE` is `local` or `cloud`; tables from migration `010`. See `docs/HYBRID_OFFLINE_ARCHITECTURE.md`.
- `migrations/` — ordered SQL, applied by `npm run db:migrate`; the schema source of truth.
- Uploads go to `UPLOADS_DIR` and are served through `/api/media`.
