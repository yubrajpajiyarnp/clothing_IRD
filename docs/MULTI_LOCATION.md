# Multi-location and franchise foundation

Status: **Phases 1 and 2 of 7 built and verified (2026-12-07). Phase 3 partly
built (2026-12-08): branch selection, branch billing, branch registers and
branch stock for the POS.** The rest of Phase 3 and Phases 4–7 are not built.
This document is the policy for locations, franchises and staff location
access, and records what is and is not available.

## What exists

### Hierarchy

```
organization (tenant)
├── legal entities   company-owned, or a franchisee's own company (PAN/VAT, VAT registered)
├── brands
├── regions          nested (a region may sit inside another)
├── franchise operators   agreement dates, territory, contacts; use a franchise legal entity
└── business locations    retail store, franchise store, warehouse, distribution centre,
                          online fulfillment centre, temporary outlet
    ├── stock places      the existing inventory_locations (shop floor, store room …)
    └── registers         the existing cash_drawers
```

- Tables: `organizations`, `legal_entities`, `brands`, `regions`,
  `franchise_operators`, `business_locations`, `location_access`,
  `location_preferences`, `location_audit_log`.
- Link columns: `inventory_locations.business_location_id`,
  `cash_drawers.business_location_id` and `users.organization_id`.
- PostgreSQL gets these from `migrations/015_multi_location_foundation.sql`. SQLite uses `lib/locations/schema.js` (`ensureLocationSchema`, `ensureLinkedRows`).
- The migration is additive and idempotent. It deletes and rewrites nothing:
  - the business as it is today becomes one organization (`DEFAULT`), one company legal entity (`MAIN-ENTITY`), one brand (`MAIN-BRAND`) and one location (`MAIN`, "Main store");
  - every existing stock place, register and user is linked to these defaults;
  - sales, journals and stock movements are not touched.

### Rules enforced on the server (`lib/locations/service.js`)

- Codes are unique per organization and never change.
- A franchise store needs a franchise operator. Its legal entity must be franchise-owned and must be the operator's registered entity. A company location cannot have an operator.
- An operator's legal entity must be franchise-owned. Terminated or archived operators cannot receive new stores.
- A supplying warehouse must be a warehouse-type location, and a location cannot supply itself. This is recorded for planning only.
- Regions cannot form loops.
- Locations are never deleted:
  - they are **suspended** or **archived**, and a reason is required;
  - the main location cannot be suspended or archived;
  - archived locations keep all their history.
- A register moves between locations only inside the organization, and never while it has an open session. Its past sessions stay where they were recorded.
- Every write runs in one transaction and writes `location_audit_log`. The log records field names, never values.

### Staff location access (`location_access`)

- **What a grant is.** A grant gives a user an access role over a scope: the whole organization, a legal entity, a franchise operator, a region (including its sub-regions) or one location.
- **Access roles:** organization owner, headquarters administrator, regional manager, franchise owner, franchise manager, store manager, accountant, warehouse manager, purchasing staff, inventory staff and cashier.
- **Login role is unchanged.** The login role (`users.role`) still decides which modules and actions a user has. The access role and scope decide *where*.
- **Grant rules:**
  - headquarters roles need the organization scope;
  - organization scope needs an admin login;
  - a cashier gets exactly one location, optionally with a register at that location.
- **Revoking** keeps the row (`revoked_at`, `revoked_by`) as history. An administrator cannot remove their own last organization-wide access.
- **Backward compatibility.** A user with no grants keeps today's behaviour: an admin covers the whole organization, and everyone else works at the main location.

### Scope resolution (`lib/locations/scope.js`)

- `getLocationAccess(db, user)` reads the user's grants from the database, inside the user's own organization only. That gives the set of location ids the user may reach.
- **The header switcher is a request, never authority:**
  - `PUT /api/admin/locations/scope` validates the choice and stores it in `location_preferences`;
  - every location-aware call validates the stored choice or the `X-Location-Scope` header again;
  - a scope is accepted only when every location in it is inside the user's access, and anything else is refused with 403;
  - a stored choice that is no longer valid falls back to all authorized locations.
- **Cache.** The organization tree is cached per process for 10 seconds and cleared on every write.

### Branch operations (Phase 3, partial; `lib/locations/branch.js`)

- **Branch selection.** The sidebar branch switcher sits under the branding. It lists only the user's authorized locations, plus "All locations" (headquarters) or "All my locations". Each tab sends its choice as `X-Location-Scope` on every request, and the server validates it every time. The choice is remembered per user (`location_preferences`). With no saved choice it starts at the main store if the user covers it, else at the user's only location, else "All my locations" (2026-12-09). The switcher is shown in single-location shops too, as a fixed "Current branch". Switching remounts the page so it reloads for the new branch.
- **One branch to act.** A selection that covers exactly one location is a branch. "All locations" and multi-location selections are for viewing: billing, holding a sale and unnamed register actions return 409 `branch_required`.
- **Who can bill.** The main store, and company-owned stores and temporary outlets of the main legal entity. Franchise stores, other legal entities and warehouses return 409 `branch_not_sellable`. Franchise stock cannot be added here (Phase 5).
- **Stock.** A branch sells from its own sales floor: an `inventory_locations` row linked by `business_location_id`, added in Locations › Manage › Registers & stock. Stock reaches it through the existing transfers, done by headquarters. The POS catalog, product lookup and quote show the selected branch's stock, and checkout issues it there.
  - The server sets a sale's stock place; a `location_id` sent by the browser is ignored.
- **Money (approved 2026-12-08: "shared day, branch registers").**
  - One business day for the company.
  - A branch sale needs an open register at that branch (409 `register_required`), and its cash is tagged to that register.
  - The main store keeps the original rule.
  - Flows without a branch context (returns, expenses, supplier payments, online orders) always use the main store's register (`currentDrawerId`, `mainRegisterId`).
  - Each branch counts and closes its own register (the existing per-register close). The day's expected cash at close is the main store's registers only. Day close still waits until every other register is closed (the existing `multiple_drawers` blocker).
  - No accounting formula, account or journal shape changed. In a single store, every figure is identical to before.
- **Isolation.**
  - Sales history and held sales list only the selected branches' sales.
  - Opening another branch's sale returns 404.
  - A held sale is completed or changed only at its own branch (409 `sale_other_branch`).
  - Registers & cash lists, opens and records only the selected branch's registers.
  - A checkout retry returns the original sale, even after the register has closed.
- **Unsaved work.** The POS refuses a branch switch while the bill has items. Other pages ask before a switch would discard typed input.

### Existing modules and the location gate (`lib/api-guard.js`)

- **Where data stands.** Reports, dashboard, finance, accounting, purchasing, inventory pages, customers' pages, returns, voids, HR and settings are not split by branch. They show the whole company's records.
- **The gate.** `requireAuth` refuses those modules with 403 `location_scope_unsupported` unless the user covers every *operating* location, meaning one that holds a register or stock place (`legacyModulesAllowed`). For example, it refuses:
  - a franchise owner;
  - a user of another organization;
  - once a branch operates, staff limited to some branches, including main-store staff limited to the main store.
  In a single-store business only the main store operates, so nobody is affected.
- **`locationAware: 'company'` routes** are open to staff of the company's own branches and scope by branch themselves:
  - the POS: sales, held sales, checkout, POS catalog, quote, product lookup (`group=products` only), counter QR;
  - Registers & cash;
  - the business-day status (history and closing figures need full coverage).
  They also serve shared company records: settings, categories, the customer lookup, customer creation, promotion preview and loyalty quote. Customers, loyalty and store credit are company-wide.
- **Location-aware routes** pass `locationAware: true` and scope their own data:
  - the locations APIs;
  - `/api/auth/capabilities`, which returns role permissions only.
- **Migration not run.** If migration 015 has not run on PostgreSQL, the gate allows the request and logs `location_schema_missing`, so an update without the migration does not lock anyone out. The locations APIs return 503 until it is run.

### Admin

- **Sidebar.** The *Locations & franchises* group is shown to admins and managers. Managers can view their own scope; only a headquarters admin can change anything. Its pages:

  | Page | Path |
  | --- | --- |
  | Locations overview | `/admin/locations` |
  | Manage locations | `/admin/locations/manage` |
  | Franchise operators | `/admin/locations/franchises` |
  | Regions | `/admin/locations/regions` |
  | Warehouses | `/admin/locations/warehouses` |
  | Staff location access | `/admin/locations/access` |
  | Companies & brands | `/admin/locations/companies` |
  | Location history | `/admin/locations/history` |

- **APIs:**
  - `GET` and `POST` `/api/admin/locations`. `GET ?view=audit` returns the change history. `POST` takes an `action`: `save_location`, `location_status`, `save_operator`, `operator_status`, `save_region`, `save_entity`, `save_brand` or `assign_register`.
  - `GET`, `POST` and `DELETE` `/api/admin/locations/access`.
  - `GET` and `PUT` `/api/admin/locations/scope`.
- **Sidebar branch switcher.** It appears only once a second location exists. Staff with one location see a fixed "Current branch" label, and cashiers cannot switch. It works in the collapsed sidebar, the mobile menu, and light and dark mode.
- **Notices:**
  - on pages that are not split by branch, a notice says they show every branch's records;
  - for staff who do not cover every operating branch, the notice says the page is unavailable. Their menu then lists Billing, Sales history, Registers & cash and Locations; the server refuses the rest anyway;
  - on Billing and Registers & cash with "All locations" selected, a notice asks for a branch.

## What does not exist yet

| Phase | Scope | Status |
| --- | --- | --- |
| 3 | Per-location POS, registers, stock, transfers, purchasing, receiving | **Partly built (2026-12-08).** Built: branch selection, billing, held sales, sales history, registers and stock shown at the POS. Not built, and kept to staff who cover every branch: transfers, purchasing, receiving, stock counts and adjustments, returns, voids and exchanges by branch. |
| 4 | Per-location finance, location dimension on journals, consolidated and per-entity reports, per-location payment and hardware settings | Not built. The accounting engine is unchanged. A location dimension on journals needs an approved design first. |
| 5 | Franchise management: royalties, fees, inter-company billing, franchise accounting | Not built. **Blocked**: needs an approved commercial policy and accounting treatment. No royalty or franchise journal is posted. |
| 6 | Multi-location e-commerce: stock by location, fulfilment location, pickup store | **Stage 1 built (2026-12-09), see Clubbing below.** Customers choose the supplying branch; one branch per order. Multi-branch orders (consolidation through Transfers) are stage 2. |
| 7 | Offline sync and scale per location | Not built. The sync policy does not yet cover location tables. |

## Operating notes

- **PostgreSQL:** run `npm run db:migrate` to apply 015, and check with `npm run db:plan`. The migration adds tables, columns and default rows only.
- **Granting access changes the default.** Giving an admin a grant that is not organization-wide removes their whole-organization access, because explicit grants replace the default.
- **Setting up a branch to bill:**
  1. Create it as a store in Locations › Manage.
  2. Add its sales floor in Registers & stock.
  3. Transfer stock to the sales floor.
  4. Select the branch in the sidebar and add a register in Registers & cash.
  5. Give its staff location access.
- **When a branch starts operating.** Staff limited to some branches lose the modules not split by branch, including main-store-only staff. Headquarters admins keep everything.
- **Tests:** `tests/unit/branch-selling.test.js` (11 tests) covers Phase 3 through the real routes: single-store compatibility, branch stock and register, isolation, forged scopes, "All locations", main-store cash and day close, retry idempotency and franchise refusal. `tests/unit/multi-location.test.js` (8 tests) covers:
  - bootstrap;
  - single-location compatibility;
  - the business rules;
  - franchise, tenant and cashier isolation;
  - forged scope headers;
  - history and audit;
  - registers.


## Phase 4, stage 1: branch finance (2026-12-09)

Policy approved by the owner on 2026-12-09:

- Journals get a branch tag in a separate table. Historical journals are never edited.
- Per-branch statements: P&L, ledger, journals, cash book, bank book, expenses and receivables. Balance Sheet, Trial Balance, Cash Flow and account balances stay company-wide.
- Records with no natural branch belong to the branch selected when they are recorded, otherwise to the main store. Nothing is split or allocated across branches.

**Ownership.** `journal_entry_locations` (migration `017`; SQLite: `ensureJournalBranchSchema`) holds one row per journal. `postJournal` decides the owner before it writes anything and records it in the same transaction (`lib/locations/journal-branch.js`). The first match wins:

1. **Same source.** A re-posted source keeps its first owner, and a reversal keeps the owner of the journal it reverses.
2. **Document.** The source document's stock place (sale, return, exchange, online order, goods receipt, purchase return, adjustment, count, warranty).
3. **Stock movement.** A stock movement for the same source.
4. **Register.** A register line, but only when all its registers belong to one branch.
5. **Selected branch.** The branch selected in the sidebar, checked against the recording user's access. An invalid selection returns 403 before anything is written.
6. **Fallback.** Otherwise the main store (`main_default`). Historical journals use `assumed_main`, because the selection at the time is unknown.

The selection reaches `postJournal` through `lib/request-context.js`. `requireAuth` records the raw header synchronously, and it is validated at use. Existing journals are tagged on the first branch-scoped read (`tagUntaggedJournals`).

**Reading.** `branchFinanceScope` (in `branch.js`) gives the journal filter and the report heading:

- **Company-wide (no filter):** only when an organization-wide user's selection covers every location.
- **Otherwise:** the selected locations' journals.

The filter is added to the existing queries (`accountSums`, `generalLedger`, `cashBook`, `bankBook`, `journalList`), so no formula changed. When the tag table is missing on PostgreSQL, a branch-scoped request fails closed with 503 `branch_finance_missing`.

**Scoped in stage 1:**

| Area | Scope |
| --- | --- |
| P&L | Selected branch |
| Ledger: journal, account ledger, cash book, bank book | Selected branch; registers list shows the branch's own |
| Single journal | Another branch's journal returns 404 |
| Expenses list and CSV | Owner of the expense's journal |
| Receivables and collection detail | Sale's stock place |
| Cash variances | Store sessions are the main store's |
| Balance Sheet, Trial Balance, Cash Flow, account balances | Company-wide, labelled, with a notice when a branch is selected |

Every response carries a `scope` heading: entity, branch and code, currency and generation time. Statements, ledger print, cash and bank books, receivables and the expenses print title and CSV name all show it.

**Limitations and not yet scoped (stage 2):**

- **Inventory and COGS.** Inventory carrying value and COGS use the existing company-wide valuation (one average cost per product). So branch COGS uses the company average, and stock transfers between branches post no journal. Branch balance sheets would need inter-branch accounting, which is not approved.
- **Modules not yet scoped:** payables and supplier payments, purchases and purchase-return lists, payroll (employees have no branch), VAT and tax reports, bank reconciliation, finance dashboard and retail finance overview, summary report and day book, reports and analytics, retail reconciliation, transaction explorer. These remain company-wide and are refused to staff who do not cover every branch.
- **Branch-only staff** still cannot open finance modules (unchanged gate). Opening them is a separate decision.
- **Hybrid sync** does not carry branch tags yet.

**Tests:** `tests/unit/branch-finance.test.js` (11). They use three company branches and one franchise store, and derive expected figures from documents. They also cover partition and company-wide equality, forged and unknown scopes, direct journal links, concurrent requests, reversals and backfill. Browser-checked on a copy database: switching, refresh, direct URL, print heading, empty branch, and no flash of another branch's figures.

## Branch executive dashboard (2026-12-09)

`/admin/dashboard` reads `GET /api/admin/branch-dashboard?range=today|yesterday|7d|14d|30d|month|custom(&from&to)`
(`lib/branch-dashboard.js`). The guard is `requireAuth({ roles: admin, manager, accountant; permission: dashboard.view; locationAware: 'company' })`.
The scope comes from `branchFinanceScope`, never from the client:

- **Branch mode** (one selling location): KPIs and charts come from the canonical `getExecutiveDashboard` / `getSalesByDimension`, filtered by
  the branch's stock places (`placeIds`). Returns follow the original sale's place. With no filter (`placeIds` null) the SQL is unchanged.
- **Network mode** (several locations, or "All locations" for company-wide users): the same canonical figures per company-owned selling
  location, plus ranking, leaders and branch share. Franchise stores are excluded. Billing actions are hidden (`can_bill` false).
- New analytics dimensions: `branch`, `hour`, `channel`, `size`, `colour` (attribute names `size`/`colour`/`color`; missing values show as "Not set").
- Gross profit is null without `retail_sale.view_profit`. Finance snapshot: expenses and receivables follow the branch scope, and payables only
  appear company-wide. Non-critical widgets fail independently (listed in `unavailable`).
- Not provided: stock value by branch (no per-place carrying value), "unusually high returns" and "offline branch" alerts (no existing rule),
  and a cashier variant (cashiers keep their own dashboard). Branch COGS uses the company-wide average cost (see stage 1).
- Tests: `tests/unit/branch-finance.test.js` (14 tests, 3 for the dashboard).

## Clubbing: multi-branch online fulfilment, stage 1 (2026-12-09)

Approved policy (owner, 2026-12-09):
- A multi-branch order is consolidated through Transfers into the group's dispatch branch, which records the one canonical sale (revenue, COGS, delivery fee, payment). No order is ever split into several sales.
- Delivery is staged: stage 1 here; stage 2 (multi-branch orders, consolidation, per-shipment tracking) is next.

**Authority.** `lib/clubbing.js` is the single source of online branch eligibility and compatibility.
- **Eligible branch:** active, company-owned by the default legal entity, the main store or a selling type, with a sales floor, and online on. The main store is on by default; every other branch is off until switched on.
- **Hybrid mode:** with `SYNC_NODE_ROLE` set, non-main branches are "being confirmed" and cannot be chosen.
- **Compatible:** one branch always. Several branches only when one ACTIVE group contains all of them, within its `max_branches` limit, and all belong to the same legal entity. Compatibility is never transitive.
- **Stock:** `availableOnline` at the branch's sales floor, which is sellable stock less live reservations.

**Storefront.**
- `POST /api/storefront/branches` takes `{ variant_id, quantity, lines }`. It returns the branches with `selectable` / `status` / `message` and never returns quantities.
- `components/storefront/branch-picker.jsx` is used by both purchase panels. It is disabled until the exact SKU is chosen, never auto-selects, resets when the SKU, quantity or bag changes, and ignores stale responses.
- **Bag lines:** `{ variant_id, quantity, branch_id? }`. A line with no branch is the main store's, as in bags saved before this change.
- **Quote:** prices one line per variant, checks stock per line at that line's branch, and adds the Clubbing conflicts. In stage 1, multi-branch bags get a conflict (`MULTI_BRANCH_CHECKOUT = false`).
- **Order:** `location_id` is the branch's sales floor. `fulfillment_snapshot` (branches and group revision) and `retail_online_order_lines.location_id` are frozen when the order is placed, and later group changes never rewrite them. Customers see only branch names (`supplying_branches`).

**Fulfilment.** A branch order's sale uses that branch's open register (409 if none is open), the same as branch billing. The journal is tagged to the branch by its document (the sale's stock place). Main-store orders are unchanged.

**Admin.**
- Page: `/admin/retail-clubbing` (Inventory › Clubbing).
- API: `GET /api/admin/clubbing?view=overview|availability|orders|activity` and `POST` with `save_group|set_status|set_branch_online`.
- **Reads:** admins and managers with `retail_inventory.view`, in the storefront's organization.
- **Writes:** a headquarters administrator (`assertOrgAdmin`).
- **Audit:** recorded in `location_audit_log` (entity types `clubbing_group` and `branch_online`) with before and after values.

**Schema.** Migration `018_clubbing.sql` (SQLite: `ensureClubbingSchema`) adds:
- tables `clubbing_groups`, `clubbing_group_members` and `branch_online_settings`;
- columns `retail_online_orders.fulfillment_snapshot` and `retail_online_order_lines.location_id`.

It has not yet been run against PostgreSQL.

**Not built (stage 2).**
- Multi-branch checkout.
- Transfer-based consolidation into the dispatch branch.
- Separate-shipment tracking under one order.
- Branch-level delivery charges (the existing online delivery settings apply).
- Per-branch fulfilment worklists.

Group shipment mode, dispatch branch and coverage are stored for stage 2. In stage 1 they do not change checkout.

**Tests.** `tests/unit/clubbing.test.js` (10).

## Clubbing: store pickup (Click & Collect) (2026-12-09)

Approved policy (owner, 2026-12-09):
- **Who sells:** the customer's pickup branch is the consolidation point. Supplying branches transfer the items at cost through Transfers, with no revenue. The pickup branch completes the one canonical sale at collection, on its own open register, so revenue, COGS and payment belong to it.
- **Payment:** customers may pay at pickup (cash or QR), or the verified online payment is used. Collection never marks an order paid by itself.

**Roles kept apart.**
- **Supplying branch:** `retail_online_order_lines.location_id`.
- **Pickup branch:** `retail_online_orders.pickup_location_id`. The order's `location_id` is the pickup branch's sales floor, where it is sold.
- **Dispatch branch:** group setting, used for home delivery (stage 2, not built).
- **Selling entity:** the pickup branch's legal entity. All branches in a pickup order must share it, so cross-entity orders are blocked.

**Who may collect** (`pickupOptions` in `lib/clubbing.js`). It is computed for the whole bag; the pickup branch need not hold stock.
- The only supplying branch can always collect, with no transfer.
- Any other branch needs one ACTIVE group with `pickup_mode` other than OFF that contains every supplying branch.
  - `ANY`: group members plus listed collection points.
  - `LISTED`: only the listed points. A single listed point is a fixed collection branch.
- **Conditions:** global `clubbing_settings.pickup_enabled` must be on. The branch's pickup switch defaults to its online switch. The branch must be active, the same entity, have a sales floor, and not be unconfirmed in hybrid mode.
- **Customer choice:** the customer always chooses. An invalid choice is reported and never replaced. A bag from a single branch defaults to that branch only for API callers; the checkout UI requires a choice.
- **Bag rules:** each item comes from one branch. Home delivery needs a single branch.

**Lifecycle** (`lib/clubbing-pickup.js`):
1. **Place:** lines are reserved at their supplying branches, and a 6-digit pickup code is issued if required. One DRAFT transfer per supplying branch goes to the pickup branch's sales floor (`online_order_transfers`). Items already at the pickup branch get no transfer. Holds lose their expiry while consolidating, and event `CONSOLIDATING` is recorded.
2. **Dispatch** (existing Transfers): the order's hold at the source shrinks by the dispatched quantity. Stock in transit is not sellable.
3. **Receive:** the arrived units are held for the order at the pickup branch. When every line is held there, the order becomes READY (event `READY`). A short receipt records `PICKUP_EXCEPTION`.
4. **Collect:** `POST /api/admin/clubbing/pickup` with `{ action: 'collect' }` checks the code and runs the canonical `fulfillOrder`. It refuses with 409 `pickup_not_ready` until everything has arrived, and with 409 `already_collected` on a second attempt. It records `collected_by` and `collected_at`.

Stock is deducted once, by the sale. Transfers net to zero.

**Cancelling and amending.**
- **Customer cancel:** only before any transfer is dispatched. Cancelling drops the DRAFT transfers.
- **Staff cancel after dispatch:** the transfers are left for staff to receive or reverse. Stock only moves; money is not affected. A reversal holds the units at the source again.
- **Staff amendment:** `change_pickup` needs `retail_online_orders.manage` and a reason. It re-plans the transfers under the current rules, appends to the snapshot and is audited in `location_audit_log`.

**Desk.** Inventory › Clubbing › Store pickup orders.
- **Scope:** branch staff see the pickups for their selected, authorized branches. Organization-wide staff see every branch.
- **Permissions:** `retail_online_orders.view` to list, `retail_online_orders.fulfill` to hand over.
- **Pickup code:** shown only to the checkout browser or the signed-in owner, never on phone tracking or to staff lists.

**Schema.** Migration `019_clubbing_pickup.sql` (SQLite: `ensureClubbingSchema` and `ensureRetailOnlineOrderSchema`). It has not been run on PostgreSQL.

**Not supported.**
- **Pickup or consolidation fees:** there is no approved pricing or accounting treatment, so pickup is free.
- **Home delivery from several branches:** dispatch-branch consolidation and separate shipments are not built.
- **Transfers for branch-limited staff:** Transfers is still HQ-only (not split by branch), so staff covering every branch dispatch and receive.
- **QR-code verification:** pickup uses a typed code, not a scanned QR.
- **Readiness times:** shown only from a configured preparation time. No exact pickup time is promised.

**Tests.** `tests/unit/clubbing-pickup.test.js` (10).

## Clubbing: global switch (2026-12-10)

`clubbing_settings.clubbing_enabled` holds the shop-wide switch. It is added by migration `020_clubbing_switch.sql`, or `ensureClubbingSchema` on SQLite.
- **Default:** off on new installations. Installations that already have clubbing groups are switched on.
- **Read:** `clubbingSettings`, on every request with no cache, inside the order-placing transaction.
- **Changed by:** a headquarters admin only, through `POST /api/admin/clubbing` with `{ action: 'set_clubbing_enabled', enabled }`, whatever branch is selected. Each change is audited in `location_audit_log` (`clubbing_enabled` / `clubbing_disabled`, with before and after).

**When off,** `activeGroups` returns no groups. The single validation path then refuses any combination of branches:
- `branchesCompatible`;
- `pickupOptions`: only the sole supplying branch can collect;
- `branchAvailability`: combining with the bag is not selectable;
- `resolveBagBranches`: one "temporarily unavailable" conflict; the quote and order placement refuse it.

**Unaffected:** single-branch orders, delivery, the branch picker, POS and ordinary Transfers.

**Kept:** groups, members, pickup and delivery settings stay as they are, so turning the switch on again restores them.

**Placed orders:** they keep their own snapshot, holds, transfers and pickup branch. Receiving and collection do not re-check groups, so they finish as placed.

**Amendments:** changing an order's pickup branch while Clubbing is off allows only the supplying branch.

**Tests:** `clubbing-pickup.test.js` (switch test).

## Inter-Branch Transactions (2026-12-10)

**Approved policy (owner, 2026-12-10):** money between company-owned branches is recorded in a **memo ledger only**.
- **No accounting effect:** no journal is posted and no due-to or due-from account exists. Company accounts, branch P&L, cash books, stock valuation and COGS are unchanged.
- **Real cash** still moves through the existing cash and bank tools. An entry may link to that journal, and each journal can be linked only once.

**Service and route.** `lib/inter-branch.js` and `/api/admin/inter-branch`, used by the page `/admin/locations/inter-branch` (Locations & franchises).
- **Route guard:** `locationAware: true`; the route scopes itself and does not follow the sidebar branch.
- **Schema:** migration `021_interbranch.sql`, or `ensureInterBranchSchema` on SQLite.

**Who takes part.** Only active, participating company branches of the main legal entity. Franchise branches and other companies are refused (`branch_not_eligible`) until an inter-company trade policy is approved.

**Access.**
- A headquarters admin (org-wide `admin`) can work with every branch, approve or reject, and change settings: approval required, which branches take part, and credit limits.
- Other admins and managers see only transactions that involve their own branches. They can record a transaction only if they cover one of its two branches, and it always waits for approval.
- The person who recorded a pending transaction can cancel it.

**Stock (`STOCK_REQUEST`, `STOCK_TRANSFER`, `STOCK_RETURN`).**
- On approval, `createTransfer` creates one DRAFT transfer from branch place to branch place, inside the same database transaction. The transfer is linked by a unique `transfer_id`.
- Dispatch and receipt in Inventory › Transfers are the only stock effects, and they create no revenue or debt.
- A return only covers quantities received and not already returned or pending.
- Batch- and serial-tracked items must be moved in Transfers itself.

**Memo ledger (`FUND_TRANSFER`, `EXPENSE_REIMBURSEMENT`, `CREDIT`).**
- The `from` branch is owed and the `to` branch owes.
- A credit limit caps what a branch owes and is checked at approval.

**Settlements.**
- A `SETTLEMENT` goes from the paying (debtor) branch to the branch that is owed.
- On approval it is allocated oldest-first (`interbranch_settlement_allocations`). It cannot exceed the outstanding amount, and it is approved only once, under a row lock.

**Idempotency, numbering and audit.**
- Entries are idempotent per `idempotency_key` and numbered `IBT-…` through `document_counters`.
- Each step is audited in `location_audit_log` (`entity_type = 'interbranch_txn'`).

**Not supported.**
- Commercial purchases or sales with franchise companies, which need an accounting policy.
- Batch- or serial-tracked lines.
- Automatic cash movement, because the ledger is memo only.
- A "Branch Reports" menu, which does not exist, so the entry sits under Locations overview.

**Tests:** `tests/unit/inter-branch.test.js` (6).

## Finance › Compare (2026-12-10)

Read-only branch comparison at `/admin/finance-compare` (`lib/branch-compare.js`, `GET /api/admin/finance-compare`).

- **Access.** Admins and accountants with `financial_reports.access`. Branches are chosen on the page, never from the sidebar selection: organization-wide staff may compare any company branch with a stock place, others only branches their grants cover (403 `branch_forbidden`). At most 12 branches. Fails closed (503 `branch_finance_missing`) when journal branch tags are not available.
- **Sources (no new formulas).** Sales, discounts, returns, COGS, gross profit, payments by method, trend and channel: `getExecutiveDashboard` / `getSalesByDimension` with the branch's `placeIds`. Income, expenses, net profit and per-account expenses: `profitAndLoss` with the branch tag scope. Receivables: open credit sales at the branch's places. Register difference: closed sessions of the branch's registers. Stock: branch quantity × company average cost (the valuation is per variant, company-wide). Inter-branch: the memo ledger (`branchPosition` in `lib/inter-branch.js`).
- **Not split by branch (approved policy).** Cash and bank balances, payables, loans, working capital, balance sheet, trial balance and cash flow are `null` with a reason and shown as "Company-wide only". No targets or budgets exist, so Actual vs Target is not offered. No due dates, so no overdue ageing.
- **Periods.** `resolveCompareRange` reuses `resolvePeriodRange` (BS calendar); the fiscal year starts at BS month 4 (Shrawan). The previous period is the same number of days just before.
- **Exports.** CSV through `toCsv` (Excel-compatible); PDF through the browser's print.
- **Tests:** `tests/unit/branch-compare.test.js` (5).

## Staff primary branch (2026-12-10)

People › Staff assigns each employee a **primary branch** (`lib/locations/staff-branch.js`, employee routes).

- **Storage (no migration).** The primary branch is the employee's active `location_access` grant with `scope_type = 'location'` and `is_primary = 1`. The access role follows the staff role: cashier → cashier, manager/admin → store_manager, accountant, inventory or purchasing staff → same. Other grants are "authorized branch access", managed in Staff location access.
- **History.** Every assignment or move writes `location_audit_log` (`entity_type 'staff_primary_branch'`, `changed_fields` = `{from_location_id, to_location_id, effective_date, reason}`). The old primary grant is revoked (kept), and other grants stay. Moves take effect on the day they are made; backdating is not supported because access changes immediately.
- **Rules.** Only a headquarters admin (`orgWide` and role admin) assigns non-main branches or moves staff. Other callers with `employees.manage` may only pick the main store for a new non-admin employee, which writes no grant (the implicit default). An admin with implicit HQ access gets an explicit `hq_admin` organization grant before a branch grant, so their access never shrinks. Assignment never grants organization-wide access.
- **Existing staff** are derived on read and never written. The order is: a flagged grant (`assigned`), else exactly one location grant (`single_grant`), else the main store for a non-admin with no grants (`default`, the existing access behaviour), else none and flagged "needs review".
- **History is not moved.** Sales keep their stock place, journals their branch tag. Attendance, holidays, payroll and salary payments have no branch column. **Missing dependency:** payroll expense is not attributed to the employee's branch. Payroll journals follow the approved rule (the branch selected at entry, else the main store). Branch payroll attribution would need an owner-approved rule.
- **Tests:** `tests/unit/staff-branch.test.js` (6).
