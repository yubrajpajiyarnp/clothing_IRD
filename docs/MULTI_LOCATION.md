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

- **Branch selection.** The sidebar branch switcher sits under the branding. It lists only the user's authorized locations, plus "All locations" (headquarters) or "All my locations". Each tab sends its choice as `X-Location-Scope` on every request, and the server validates it every time. The choice is remembered per user (`location_preferences`). Switching remounts the page so it reloads for the new branch.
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
| 6 | Multi-location e-commerce: stock by location, fulfilment location, pickup store | Not built. The online store sells the main store's stock. |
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
- **Tests:** `tests/unit/branch-selling.test.js` (10 tests) covers Phase 3 through the real routes: single-store compatibility, branch stock and register, isolation, forged scopes, "All locations", main-store cash and day close, retry idempotency and franchise refusal. `tests/unit/multi-location.test.js` (8 tests) covers:
  - bootstrap;
  - single-location compatibility;
  - the business rules;
  - franchise, tenant and cashier isolation;
  - forged scope headers;
  - history and audit;
  - registers.
