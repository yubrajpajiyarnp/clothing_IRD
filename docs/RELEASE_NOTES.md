# Release notes

Newest first. Dates are ISO (Asia/Kathmandu).

## 2026-12-09: Release notes history and Settings menu (v1.0.0)

**Added.**

- Release Notes shows the current version and a Latest badge. Changes are grouped as Added, Changed, Fixed, Deprecated, Removed and Security.
- Search by version, feature or keyword, and expand or collapse all releases.
- Corrected notes keep their earlier wording as revisions.

**Changed.**

- Release notes are written in `release.md` and saved to the database automatically. Removing a release from the file does not remove it from the page. See [RELEASE_NOTES_ARCHIVE.md](RELEASE_NOTES_ARCHIVE.md).
- Settings in the sidebar is a group: General settings, Integration and Notification settings.

## 2026-12-08: Branch switcher and branch billing

**Added.**

- **Branch switcher in the sidebar,** under the Admin Panel name.
  - It shows the current branch and lists only your authorized branches, with their type and owner. It is searchable and has a selected tick.
  - Headquarters also gets **All locations** for viewing, which cannot bill.
  - It works in the collapsed sidebar, on mobile, and in light and dark mode.
- **Branch billing.** A company store bills from its own sales floor and takes cash on its own open register. Franchise stores and warehouses cannot bill.
- **Registers & stock** in Locations › Manage adds a branch's sales floor. Registers added while a branch is selected belong to it.

**Changed.**

- Sales history, held sales and Registers & cash show only the selected branch.
- Each branch counts and closes its own register. The day's closing count covers the main store's registers.
- Once a second branch has stock or a register, pages not split by branch yet (reports, dashboard, finance, inventory, purchasing, returns and others) are open only to staff who cover every branch.
- A single-store shop sees no change.

**Fixed.**

- The cashier menu shows Goods receipts only to cashiers allowed to record one. It used to check a different permission than the page, so cashiers opened a page that refused them.
- The staff product preview, opened without a product, now explains what to do instead of showing a server error.
- Product pages no longer log a hydration warning from the Customer reviews section.

**Not built yet:** branch transfers, purchasing, receiving, stock counts, returns and voids by branch, and finance by branch. See `docs/MULTI_LOCATION.md`.

**Verified.**

- 10 route-level tests:
  - stock and cash land at the selected branch;
  - branches cannot see or complete each other's sales;
  - forged branch headers are refused, and All locations cannot bill;
  - the day close counts only the main store's cash;
  - a retry returns the original sale;
  - franchise stores are refused.
- A browser check on a copy of the shop database covered the expanded and collapsed sidebar, mobile, dark mode, the bill-in-progress guard and the main-store cashier's view.

## 2026-12-07: Locations and franchises (foundation)

**Added.**

- **Locations & franchises** in the admin sidebar: an overview, location management, franchise operators, regions, warehouses, companies and brands, staff location access and a change history.
- **Location types:** company stores, franchise stores, warehouses, distribution centres, fulfilment centres and temporary outlets. Each has an address, contacts, a manager, business hours, PAN/VAT, timezone and currency.
- **Suspend or archive.** Locations are suspended or archived with a reason and are never deleted.
- **Staff location access** by organization, company, franchise operator, region or single location. Revoked access stays in history.
- **Header location switcher.** It appears once a second location exists and offers only the locations you may use.

**Unchanged.** Sales, stock, purchasing, finance and reports still belong to the main store. Staff whose access does not include the main store are refused those pages by the server. Per-location billing, stock, finance, franchise fees and online fulfilment are not built yet. See `docs/MULTI_LOCATION.md`.

**Verified** on a throwaway demo database:

- created a warehouse, a company branch and two franchise stores;
- the franchise owner saw only their own store, and other stores, main-store data, structure changes and a forged location header were all refused;
- the branch cashier was fixed to their store;
- the main store cannot be archived, and the archived store kept its record;
- journals, ledger balances, stock movements, carrying values and sales were identical before and after.

## 2026-12-07: Order tracking and My orders

**Added.**

- **Profile menu.** My profile, My orders, Track orders, Wishlist, Returns and refunds, Customer support and Log out.
- **My orders.** Order cards with product photos, payment and delivery status, the estimated delivery date and filters (all, active, awaiting payment, shipped, delivered, cancelled, returned).
- **Order tracking page.** A delivery timeline dated from recorded events only, courier details, store updates, delay notices and a help box that sends the order number to the store on WhatsApp.
- **Track order** by order number and phone works as before, with or without customer profiles.
- **Staff delivery panel.** Partner, tracking number and link, estimated date, remarks, out for delivery, delay and customer messages, plus a status history showing the employee for each change.
- **Customer emails** for order progress, through the existing SMTP, sent at most once per event.

**Unchanged.** Delivery updates move no stock, take no payment and post no journal. Delivered is still the existing fulfilment, which posts the sale once.

**Verified** on a throwaway demo database:

- a signed-in customer used My orders and tracking;
- staff marked the order shipped and out for delivery with courier details, and the customer saw it;
- guest tracking by number and phone works;
- another customer's order returns 404;
- profiles off and on again;
- all four storefront templates;
- phone layout.

Stock movement, journal and sale counts were unchanged by delivery updates. See `docs/ORDER_TRACKING.md`.

## 2026-12-07: Accounting and finance screens (UI only)

**Improved.** A presentation-only redesign. No calculation, query, API response, schema or migration changed.

- **Financial reports** (`/admin/financial-reports`):
  - statement headings with "As at" and "For the period" wording;
  - Owner and Accountant views over the same data;
  - account groups that expand and collapse, with indented rows and sticky column headers;
  - account search, full screen and print/PDF;
  - drill-down from an account to the general ledger.
- **Profit and loss:** optional comparison with the previous period. This calls the same report again for the earlier dates; no variance is computed.
- **Balance sheet:** a side-by-side layout. The balanced or out-of-balance banner still comes from the report's `balanced` flag.
- **Trial balance:** grouped by account type, with debit, credit and totals as returned.
- **Cash flow:** outflows are shown in brackets.
- **General ledger, cash book and bank book:**
  - voucher numbers (`JV-…`) and source badges;
  - neutral debit and credit columns;
  - negative balances in brackets;
  - display paging of 100 rows, with totals still covering every line;
  - journal search.
- **Finance dashboard:** the same figures, grouped into sales and profit, cash and bank, and owed and held.

**Verified** on a throwaway demo database. All 53 accounting and finance API responses (four reports with three filters each, every account ledger, journal, cash book, bank book, dashboard and retail finance) were byte-identical before and after. Every figure on screen matched the API.

## 2026-12-07: Dynamic QR in customer checkout

**Fixed.** Customers could not pay by QR on the website, although QR worked at the POS.

**Cause.** Two settings were off by default and both had to be on:

- `payment_qr_online_enabled` was seeded as `false`;
- QR was also tied to the online store's "manual payment" switch (`manual_payment_enabled`, default off). With that switch off, checkout offered only cash.

**What changed**

- Dynamic QR is built in and on for online checkout by default whenever a merchant QR is saved. No Fonepay or NEPALPAY credentials are needed.
- Existing databases that still hold the seeded `false` are switched on once, with an entry in the Dynamic QR history. An administrator who had switched online QR off in Integration keeps that choice.
- POS and online availability are still switched separately under Integration › Dynamic QR.
- QR payment no longer depends on the "manual payment" switch, which now covers bank-transfer instructions only.
- Checkout: choosing **Pay by QR** shows the merchant and the exact amount to pay. The button reads **Place order & show QR**.
- Order page: the QR, built on the server with the exact order total, now has **Download QR** and **Enlarge QR**, along with the merchant, the amount and the order reference.

**Unchanged**

- The QR is issued only after the order is placed and its stock reserved.
- Amounts come from the server.
- Proof or a transaction ID moves the payment to Awaiting verification; it never marks the order paid.
- Staff verification, automatic providers, fulfilment and accounting work as before.

**Verified** on a throwaway demo database set to the old defaults:

- full customer journey;
- decoded QR: merchant, amount equal to the order total, valid CRC;
- proof, then staff verification.

The unit suite passes (383/383). Fonepay and NEPALPAY still cannot be turned on (configuration only), so automatic verification is covered only by mock-provider unit tests. Generated QRs have not been scanned with a real banking app.
