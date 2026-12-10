# IRD compliance and the System Switch

Last reviewed: 2026-12-10. Internal working document; not legal advice.

## Status in one line

99 Shop is **not IRD-listed or IRD-certified**. This version adds the controlled
request and approval workflow (Settings › System Switch). It does **not** issue
VAT / IRD fiscal invoices, and VAT billing **cannot be activated**.

## Official sources checked (2026-12-10)

| Source | Result |
| --- | --- |
| ird.gov.np › कार्यविधि › विद्युतीय विजक | Lists one item: *विद्युतीय बीजक सम्बन्धी कार्यविधि, २०७४ (चौथौ संसोधन सहित)*, dated 2 Bhadau 2077. The page has no readable body text or PDF. |
| Electronic Billing Procedure 2082 | Not found on ird.gov.np. Secondary sources say it took effect on 1 Chaitra 2082 and replaced the 2074 procedure. **Not verified.** |
| IRD CBMS API documentation PDFs (ird.gov.np/public/pdf/…) | All three known links return HTTP 404. **Not read.** |
| CBMS endpoints and fields | Known only from third parties (`/api/bill`, `/api/billreturn`, JSON with username/password). **Not verified; not used.** |
| Thresholds, retention, offline deadline, hosting | Secondary sources conflict: CBMS turnover of Rs 10 or 20 crore, six-year retention, Nepal-hosted cloud. **Not verified.** |

Every fiscal rule below that depends on these sources is marked **Requires
official IRD clarification**. The official texts must be obtained (from the IRD,
or supplied by the owner or Aayatra) before the fiscal engine is built.

## Compliance matrix

| Requirement | Classification | Where / note |
| --- | --- | --- |
| PAN billing (existing) | Implemented and verified | Unchanged; regression tests pass |
| VAT rate on sales | Partially implemented | One global `vatPercent` setting. No per-item exempt or zero-rated treatment, no inclusive/exclusive choice. VAT posts to account 2020 |
| Legal entity PAN/VAT fields | Partially implemented | `legal_entities.pan_vat_number`, `vat_registered` (informational only) |
| Invoice numbering | Implemented but requiring correction (for VAT) | `INV-001` is one counter across the company, with no fiscal-year reset, no outlet identification and no separate credit-note series under fiscal rules. The format **requires official IRD clarification** |
| Immutability of issued invoices | Partially implemented | Completed sales are not edited by the app, and voids and returns append. There is no database-level lock on sale rows |
| Credit and debit notes | Partially implemented | Returns create credit documents (`CN-`). No debit notes. Fiscal format requires clarification |
| Cancellation with reason | Partially implemented | Void with reason and audit (`retail_sale_audit`) |
| Reprint control | Partially implemented | Reprints are audited (`REPRINT_REQUESTED`) and printed "DUPLICATE COPY". There is no reprint counter on the invoice. The marking text ("Copy of Original") requires clarification |
| Mandatory invoice fields, Nepali miti, fiscal year | Partially implemented | Receipts can show PAN/VAT. Prescribed layout requires clarification |
| Abbreviated tax invoice | Missing | Threshold requires official clarification |
| Fiscal QR | Missing | Payload requires official clarification. The payment QR is separate and unaffected |
| CBMS integration | Missing | Specification not verified. No endpoints are invented |
| Offline fiscal issuance | Missing | Hybrid sync exists (Phase 1), but numbering cannot yet be guaranteed across offline nodes, so fiscal issuance must stay online-only |
| Sales/purchase registers, IRD Standard View | Missing | Prescribed layouts require clarification |
| Audit trail | Partially implemented | Business audit, sale audit and location audit exist. The System Switch log is append-only and hash-chained. Login/logout and clock-anomaly logging are not complete |
| Data retention / Nepal hosting | Requires official IRD clarification | A technical-readiness item recorded by Aayatra |
| Request / acknowledgement / approval workflow | Implemented and verified | This release |
| Activation gate | Implemented and verified | Refuses activation; billing stays PAN |
| Legal safeguard (VAT in force, not activated) | Implemented and verified | `assertBillingAllowed` in `checkoutSale` |

## How the System Switch works

- **Code:** `lib/tax-switch.js`, `app/api/admin/system-switch/*` and `app/admin/system-switch/page.jsx`. Schema: migration `022_tax_switch.sql`; SQLite uses `ensureTaxSwitchSchema`.
- **Who:** headquarters administrators only (admin role with organization-wide access).
- **Separate states**, held per legal entity in `tax_compliance_state`: billing mode, tax registration, IRD authorization (with its basis, always `manual_document`; there is no live IRD check), CBMS, software listing, technical readiness and activation date. Application status is held separately in `tax_switch_applications`.
- **Customer steps:**
  1. Request the switch.
  2. Accept the legal warning: every statement plus the phrase `CONFIRM VAT SWITCH`. The warning version, legal references, user and legal entity are stored.
  3. Submit the application details. No credentials are collected.
  4. Upload documents: PDF, JPEG or PNG up to 5 MB. They are AES-256-GCM encrypted with `INTEGRATION_ENCRYPTION_KEY`, stored in the database, and downloadable by HQ admins only.
- **Aayatra decisions** are Ed25519-signed records made with `scripts/aayatra-decision.mjs` on an Aayatra machine. The server verifies them against `AAYATRA_DECISION_PUBLIC_KEYS` (environment only) and refuses a record that:
  - is forged or modified;
  - names another installation (`installation_identity`), legal entity or application;
  - has expired;
  - was already used (single-use nonce).

  There is no shared password, no backdoor and no remote database access. A customer admin cannot approve their own request: they hold no private key.
- **Decision order:** `approve_activation` is refused until documents, tax registration, IRD authorization, listing and technical readiness are all recorded. It is also refused while the fiscal engine is missing.
- **`activate()`** checks every prerequisite and refuses, with code `fiscal_engine_unavailable`. Refusals are logged.
- **Legal safeguard:** once Aayatra has verified VAT registration and its effective date has passed, `checkoutSale` refuses (409 `vat_activation_required`) until VAT billing is active. Without a verified registration it is one read, and PAN billing is unchanged.
- **Tamper evidence:** events, acknowledgements, documents and decisions are append-only (database triggers on both databases). Events form a SHA-256 chain per legal entity, and the page shows whether the chain is intact. This is tamper-evident, not tamper-proof against database owners.

## Not built (next phases; each needs the official texts first)

- Fiscal engine:
  - VAT invoice format;
  - fiscal numbering per verified rules, with fiscal-year rollover and outlet series;
  - immutability triggers on fiscal invoices;
  - debit notes;
  - reprint counter and marking;
  - fiscal QR;
  - abbreviated invoices;
  - per-item exempt and zero-rated VAT.
- Activation boundary checks: open bills, held sales, online orders, registers, pending sync and backup.
- IRD / CBMS integration card under Integration, the sync queue, retry and reconciliation.
- Accounting › IRD Compliance workspace and the statutory registers.
- The Aayatra central portal (a web UI over the decision signer), Request Compliance Review after activation, and Nepali translation of the warning.
- Branch and franchise: franchise entities have no switch of their own. Only the main legal entity bills today.
