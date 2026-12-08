# Hybrid offline-first architecture

Status: **Phase 1 of 6 complete** (2026-12-07). Phases 2–6 are designed here but not built.
Source of truth for ownership and offline rules: `lib/sync/policy.js`. This document explains it.

## 1. Goal and limits

The shop must keep billing when the internet, the cloud server or the cloud database is down. When connectivity returns, the two servers must reconcile without:

- losing or duplicating transactions,
- corrupting journals,
- overselling stock.

This design does **not** promise zero downtime or zero data loss. Section 9 lists what it cannot survive.

## 2. Target topology

| Layer | Runs | Owns |
| --- | --- | --- |
| Cloud server (cPanel, PostgreSQL) | Storefront, online accounts and orders, remote admin, central reports, off-site backups | Online orders, payment verification, website, central master data (catalog, prices, roles, financial configuration) |
| Local shop server (mini PC on the shop LAN) | POS, cashier and admin browsers over LAN/Wi-Fi, receipt printing, notifications | Physical stock (the inventory authority), sales, returns, cash, purchasing, the shop's journals |
| Emergency device (PWA) | One designated device with IndexedDB, only when neither server is reachable | Cash sales within a pre-assigned per-device stock allowance; otherwise drafts only (Phase 4) |

The connection is always opened by the local server:

- It **pushes** its outbox and **pulls** the cloud's.
- The cloud never has to reach into the shop's network, which is behind NAT.
- The cloud only serves authenticated HTTPS endpoints.

This avoids depending on cPanel background workers, which Passenger may idle or kill.

### Local database decision

| | SQLite (current dev adapter) | PostgreSQL |
| --- | --- | --- |
| Concurrency | One connection per process. `db.transaction()` issues `BEGIN` on that shared connection, so a second request's statements can run *inside* another request's open transaction. | Real per-request transactions and row locks (`FOR UPDATE`), which stock and numbering already rely on |
| Multi-device LAN | Unsafe beyond a single till | Designed for it |
| Durability and backup | WAL file copy | WAL archiving, point-in-time recovery, `pg_dump` |
| Parity with the cloud | Different SQL dialect paths | Same engine and migrations as the cloud |

**Decision:** the local shop server runs **PostgreSQL 16**, installed natively next to Node 22. SQLite stays supported for development, tests and a single-till demo only. Phase 2 makes a `local` server refuse SQLite unless it is explicitly overridden for a lab.

## 3. Audit findings (Phase 1)

These are recorded so later phases fix them deliberately.

1. **Journals are not strictly append-only today.**
   - `postJournal` *replaces* the journal for a `(source_type, source_id)` by deleting and re-inserting it. Payroll, funding and expense edits rely on this.
   - Other code updates journals in place: `journal_entries.business_day_id` back-fill (`lib/business-days.js`), `journal_lines.reconciled` (`lib/accounting-reconcile.js`) and bank-ledger remapping (`lib/accounting.js`).
   - Phase 1 captures the replace as `journal.source_cleared` followed by `journal.posted`. The metadata updates are not captured yet. Phase 3 must turn them into events or reversals.
2. **Exchanges commit in three steps:** the return, then the replacement sale, then the exchange row. A failure between steps is reported to the cashier, but the exchange is not atomic. Each step now records its own events, and the exchange row is written in a transaction with its event.
3. **Stock movements and journals can be written outside a transaction.** For example, opening stock in fixtures. With sync on, `postMovement`, `postJournal` and `deleteJournalBySource` now open a transaction when the caller has none, so the fact and its event commit together.
4. **Document numbers are single global counters** (`INV-001`, `CN-001` …). Two servers issuing from the same counter would collide.
   - Phase 1 assigns each series to exactly one issuing server (`DOCUMENT_SERIES`).
   - Emergency devices will get per-device series in Phase 4.
   - Printed formats are unchanged. Confirm Nepal IRD/VAT invoice-sequence requirements with the shop's accountant before any format change.
5. **Online stock reservations expire lazily** (120 minutes, with no background worker). In hybrid mode only the inventory authority may expire, release or consume a reservation (Phase 3).
6. **Notifications are raised by the services themselves.** Phase 3 inbound handlers must not call the `notify…` builders, so an imported sale is never announced again.
7. **The SQLite connection-sharing behaviour above** is why PostgreSQL is required on the local server.

## 4. Data ownership and offline rules

`DATA_OWNERSHIP` in `lib/sync/policy.js` lists every domain, its owner and how it synchronises. The domains cover:

- Inventory, POS, returns, registers, purchasing and suppliers.
- Customers, online accounts, collections, store credit, loyalty and warranty.
- Online orders and payment verification, and the website.
- Catalog, pricing and promotions.
- Financial configuration, journals, expenses, banking and funding.
- Users and roles, employees, attendance and payroll.
- Sessions, notifications, reports, audit, sync metadata and diagnostics.

A unit test checks that every listed table exists in the migrations.

Requirement 5 (2026-12-07) added three domains: `pos_qr_payments` (shop server, document), and `integration_credentials` and `payment_provider_events` (`node`, never synchronised, so payment credentials and provider logs stay on the server that holds them). Offline reconciliation of provider payments waits for Phase 2. See [INTEGRATIONS.md](INTEGRATIONS.md).

Owners:

- `local` / `cloud`: only that server writes.
- `central`: edited on the cloud; the shop holds a read copy.
- `versioned`: either server writes, using optimistic versions (Phase 3).
- `derived`: rebuilt from facts.
- `node`: per-server state.

`mayWrite(role, domain)` and `mayIssueDocumentNumber(role, type)` answer the ownership questions. They are wired into services in Phases 2 and 3.

`OFFLINE_CAPABILITIES` is the offline matrix:

- **Allowed:** counter sales within stock, cash payments, scanning, receipts, held sales, shop returns, customer creation, cash expenses, register operations, notifications and local reports.
- **Safeguarded** (with the limit that makes each safe): online-purchase returns, credit sales, store credit and loyalty redemption, supplier payments, collections, goods receiving and bank transactions. Store credit and loyalty are redeemed only by the shop server, so two systems can never spend the same balance.
- **Restricted** (with the reason): permission changes, account recovery, online payment approval, price changes, product deletion, financial configuration, authority transfer and destructive database operations.

## 5. Synchronisation model (built in Phase 1)

### Events, not balances

| Kind | Captured at | Examples |
| --- | --- | --- |
| Ledger fact (immutable) | The single writers: `postMovement` in `lib/retail-inventory.js`, and `postJournal` / `deleteJournalBySource` in `lib/accounting.js` | `inventory.movement` (exact quantity, `total_cost`, `carrying_value_delta`), `journal.posted` (balanced lines with account codes), `journal.source_cleared` |
| Document snapshot | The owning service, inside its transaction | `retail_sale.completed`, `retail_sale.voided`, `retail_return.posted`, `retail_exchange.completed`, `credit_collection.posted`, `expense.recorded`, `store_credit.adjusted`, `online_order.created`, `online_payment.changed` (QR payment submitted, verified or rejected; see `ONLINE_QR_PAYMENTS.md`) |

Capturing ledger facts at their single writers means no module can forget to synchronise money or stock. Balances (`inventory_balances`, `inventory_costs`, customer and supplier balances) are never sent; each server derives them from the facts. Because a reservation is not a movement and fulfilment is, online reservations followed by fulfilment cannot deduct stock twice.

### Envelope (`lib/sync/envelope.js`)

```
event_id         UUIDv7, globally unique
transaction_id   shared by every event of one business transaction
origin_node      UUID of the server that recorded it
origin_seq       gap-free per-origin sequence number (ordering; clocks are not trusted)
event_type, entity_type, entity_gid, schema_version, envelope_version
depends_on       event ids from other origins this one needs first
device_id, occurred_at (informational)
payload          canonical JSON; foreign keys also carried as global ids (refs)
payload_hash     SHA-256 over all of the above
```

### Outbox (`lib/sync/outbox.js`, table `sync_outbox`)

- Written **inside the business transaction**, so an event exists if and only if its sale or payment committed.
- With sync on, a failure to record **rolls the business operation back**: a committed fact the other server never hears about would be data loss.
- The per-origin sequence is incremented in the same transaction, so a rollback returns its number and the sequence stays gap-free.
- Recording is idempotent per business fact (`idempotency_key`), so a retried checkout records nothing new.
- The send queue returns events in sequence order and never splits an origin transaction.
- Retries use exponential backoff from 5 seconds up to 15 minutes, and later events never jump ahead of a waiting one. After 50 failed sends an event is quarantined.

### Inbox (`lib/sync/inbox.js`, tables `sync_inbox`, `sync_checkpoints`)

- The unit of application is an **origin transaction**, applied in one local transaction (all or nothing).
- Integrity is checked first. A hash mismatch, or a reused event id or sequence number, is rejected and logged in `sync_incidents`.
- Exactly one effect:
  - The event id is the primary key.
  - A per-origin checkpoint only moves forward, using compare-and-set.
  - Redelivery after a lost acknowledgement returns `duplicate`.
- Strict per-origin order.
  - A transaction that arrives early (a refund before its sale) is stored as `DEFERRED` and applied automatically when the gap fills.
  - Cross-origin `depends_on` works the same way.
- Newer formats wait. An unknown event type or a newer schema version is deferred until this server is upgraded, never dropped.
- Failures are retried. After 5 failed attempts the transaction is `QUARANTINED`, raises an incident, and blocks later events from that origin until an administrator acts, because financial history is never skipped.
- The sender may mark events acknowledged only for `applied` or `duplicate` results, after the receiver's transaction has committed.

### Identity

- `sync_node_identity` holds this server's UUID, its role and an authority epoch, which Phase 4 uses for fencing.
- The role comes from `SYNC_NODE_ROLE` (`standalone`, `local` or `cloud`) and must match the database's stored role. Otherwise writes stop, so a cloud deployment can never write as the shop.
- `sync_entity_map` maps local integer ids to global ids. Ids are assigned lazily, the first time a record takes part in synchronisation.

**Standalone (default):** with `SYNC_NODE_ROLE` unset nothing is recorded, these tables are never touched, and migration 010 is not needed to keep billing. Today's single-server installs behave exactly as before.

## 6. Remaining phases

| Phase | Builds |
| --- | --- |
| 2. Hybrid infrastructure | Server registration with per-server keys and signed (HMAC) batches over HTTPS. `/api/sync/push` and `/api/sync/pull`. A supervised sync worker on the local server (systemd or Windows service). Connectivity detection, health endpoints, device registry, local install guide, and refusal of SQLite on a `local` server. |
| 3. Shared inventory | Inbound handlers that import documents and ledger facts through the canonical services' data shapes, rebuilding projections from movements, with no re-pricing and no re-posting. Atomic online reservations requested from the authority. Pending-order queue with the "awaiting stock confirmation" state. Optimistic versions on customers, suppliers, catalog and settings. Event-sourcing the journal metadata updates (finding 1). The reconciliation engine. |
| 4. Failover and emergency | Authority epochs and fencing tokens. Durable ownership-transfer records. Controlled failover and failback, never heartbeat-only. Emergency PWA with per-device stock allowance and per-device numbering. Bounded offline sessions with permission revalidation. |
| 5. Continuity and recovery | Business Continuity Center and Conflict Resolution Center (built on `sync_incidents`). Encrypted scheduled backups off the device. Restore with checkpoint and authority validation. Pre-update backups. Continuity notifications and voice alerts (sync-status events are never announced as money). |
| 6. Verification | The 28 failure scenarios against PostgreSQL and SQLite, multi-device and performance tests, and recovery runbooks. |

## 7. Draft recovery objectives (to be confirmed in Phase 5)

| Failure | RPO (data at risk) | RTO (time to resume) |
| --- | --- | --- |
| Internet or cloud down | 0 for shop sales (committed locally) | 0: billing continues |
| Local server process crash | 0 committed transactions | Under 2 minutes (supervisor restart) |
| Local server hardware loss | Events not yet pushed (target under 5 minutes of activity while online) | Under 4 hours with a spare device and the latest backup |
| Cloud database loss | Since the last off-site backup or WAL archive | Under 4 hours |
| Both servers down | Emergency-device sales within allowance only | Immediate, restricted |

## 8. Security notes for later phases

- Server-to-server traffic will be authenticated per server and signed. The Phase 1 hash detects corruption and tampering in storage, but it is not authentication.
- Revoking a permission cannot reach a disconnected server. Offline sessions will be time-bounded and revalidated on reconnect (Phase 4).

## 9. Residual risks and unsupported scenarios

- Losing the local server's disk before its outbox is pushed loses those events. Backups shorten that window but cannot close it.
- A quarantined transaction blocks later events from its origin until an administrator resolves it. This is deliberate: skipping it would corrupt balances.
- Browser storage on emergency devices can be evicted by the OS or the user. Persistent storage will be requested but is not guaranteed.
- Clock skew affects only displayed times, never ordering.
- Phase 1 records events but no server applies business events yet. Real sale events wait in the receiver's inbox with "cannot apply yet" until Phase 3.

## 10. Phase 1 verification report (2026-12-07)

| Item | Result |
| --- | --- |
| Baseline | The 5 failing SQLite unit tests were fixed: `purchase_cost` is now ensured by the purchasing schema, and `product_reviews.verified_sale_id` is a plain integer on SQLite, because a foreign key to a missing `retail_sales` table broke cascading product deletes. |
| Unit tests | `npm run test:unit`: **329 / 329 pass**, including 20 new tests in `tests/unit/sync-foundation.test.js` |
| Standalone regression | The whole suite runs with sync off and is unchanged |
| Lint / build | 0 errors / production build passes |
| Not run | PostgreSQL integration (no isolated test database on this machine), E2E |

Scenarios covered by the new tests:

- A sale's movements, journal and document form one consecutive, integrity-valid transaction, and foreign keys travel as global ids.
- A retried checkout records nothing.
- A failed checkout and a rolled-back transaction leave no event and no sequence gap.
- Recording outside a transaction is refused, and an untransacted stock receipt is wrapped.
- A void records the return, the voided sale, reversing journals and stock coming back.
- The send queue keeps transactions whole and backs off in order.
- A role mismatch blocks writes, and a standalone server records nothing.
- The inbox applies once; redelivery and lost acknowledgements are harmless.
- A refund that arrives before its sale waits, then applies in order.
- Multi-event transactions are all or nothing.
- Repeated failure quarantines and blocks later events from that origin.
- Tampering and sequence reuse are rejected and logged.
- Newer formats and missing dependencies wait.
- Real sale events are held durably until Phase 3 handlers exist.
- Migration 010 and the SQLite schema match column for column.
- Every ownership table exists, and each document series has one issuer.
