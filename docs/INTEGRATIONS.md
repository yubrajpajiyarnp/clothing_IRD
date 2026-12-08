# Integrations and payment providers

Last reviewed: 2026-12-07.

The **Integration** menu (`/admin/integrations`, admin only) is where external services are configured. Only the **Payment** category is implemented. Delivery, Communication, Hardware and External Services appear as empty categories, with no placeholder integrations.

## 1. Status at a glance

| Provider | What works | Status |
| --- | --- | --- |
| **Dynamic QR** (built-in, default) | Merchant QR with the exact amount written in. Staff verify payments by hand. POS and online. | Working. Uses the existing merchant QR; needs no credentials. |
| **Fonepay** | Configuration only: fields are saved, secrets encrypted, sandbox and production kept apart. | **Not connected.** There is no official public API specification, so no requests are sent and it cannot be turned on. |
| **NEPALPAY QR (NCHL)** | Configuration only, as for Fonepay. Fields are validated against the published NCHL limits. | **Not connected.** The public NCHL document is incomplete (see §11), so it cannot be turned on. |
| Mock provider (`mock_pay`) | Full automatic flow: create, status check, signed callback. | **Tests only** (`tests/unit/fixtures/mock-payment-provider.js`). It is never registered in the app and never shown in the UI. |

Automatic verification has been tested **only with the mock provider**. No real Fonepay or NEPALPAY payment has been created, checked or verified by this system.

## 2. Code map

| Path | Role |
| --- | --- |
| `lib/integrations/registry.js` | Categories and the provider registry (`getProvider`, `listProviders`, `registerProvider`). |
| `lib/integrations/providers/contract.js` | The adapter contract and shared validation. |
| `lib/integrations/providers/dynamic-qr.js`, `fonepay.js`, `nepalpay.js` | Adapters. |
| `lib/integrations/vault.js` | Credential encryption (AES-256-GCM). |
| `lib/integrations/service.js` | Cards, configuration, test, state, routing and provider selection. |
| `lib/integrations/payments.js` | Provider-neutral handling of provider results and callbacks, plus redaction. |
| `lib/integrations/transactions.js` | Payment Transactions workspace (read-only) and CSV export. |
| `lib/integrations/schema.js` | SQLite schema. PostgreSQL: `migrations/012_integrations.sql`. |
| `lib/retail-pos-qr-payments.js` | Counter QR payment requests. |
| `lib/retail-online-qr-payments.js` | Online QR payment requests (now provider-aware). See [ONLINE_QR_PAYMENTS.md](ONLINE_QR_PAYMENTS.md). |
| `app/admin/integrations/page.jsx`, `components/integrations/integration-dialog.jsx` | Integration page and configuration dialog. |
| `app/admin/integrations/transactions/page.jsx` | Payment Transactions workspace. |
| `components/pos/use-pos-qr.js` | POS hook that asks the server for a QR request. |

## 3. Adapter contract

An adapter is a plain object (see `providers/contract.js`):

- **Identity and display:** `id`, `name`, `short`, `category`, `description`, `builtIn`.
- **Verification:** `verification` (`manual` | `automatic`) and `verificationLabel`.
- **`implementation`:** one of:
  - `native`: Dynamic QR;
  - `awaiting_specification`: Fonepay and NEPALPAY;
  - `test_only`: the mock, excluded from `listProviders`.
- **`environments`:** `['sandbox', 'production']`, or `['default']` for Dynamic QR.
- **`fields`:** setting and secret fields (`secret: true`), with a type, a label, help text, and either a pattern or a custom check.
- **`validate(settings, secretsSet)`:** returns field errors.
- **`capabilities`:** `{ createPayment, checkStatus, callback }`.
- **`createPayment(ctx, request)`:** returns the QR payload and the provider reference.
- **`checkStatus(ctx, request)`:** returns a `ProviderResult`.
- **`parseCallback(ctx, { headers, body })`:** authenticates the callback, or throws a 401.
- **`testConnection(ctx)`.**
- **Optional:** `merchantIdOf(settings)` and `callbackResponse(outcome, result)`.

A `ProviderResult` is `{ status: PAID | PENDING | FAILED, providerTxnId, providerRequestRef, amount, currency, merchantId, raw }`. Adapters only translate provider messages into this shape. **Every money rule lives in `lib/integrations/payments.js`**, so a new adapter cannot weaken them.

`ctx` gives the adapter its active environment, its `configVersion`, its settings and `secret(field)`. Secrets are decrypted on the server, only when an adapter asks for them.

Fonepay and NEPALPAY set all capabilities to `false`, and `testConnection` returns `specification_required`. **No endpoint, authentication scheme or request parameter has been invented for them.**

## 4. Credential vault

- **Key.** `INTEGRATION_ENCRYPTION_KEY` holds 32 random bytes, written as 64 hex characters or base64. Generate one with `openssl rand -hex 32`.
  - The key lives only in the server environment, never in the database or in backups of it.
  - The key is read on every call, so no restart is needed.
- **Format.** Values are encrypted with AES-256-GCM and stored as `v1:<keyId>:<iv>:<tag>:<body>`.
  - The GCM additional data is `provider:environment:field`, so a ciphertext copied into another slot fails to decrypt.
  - `keyId` is the first 12 hex characters of the key's SHA-256 hash.
- **Without a key:**
  - Non-secret settings can still be saved.
  - Saving a secret returns 409 `vault_not_configured`.
  - The page shows a banner.
- **What clients see.** The API returns only `{ set, keyId }` for each secret. Plaintext is never returned or logged.
  - A blank secret field in the dialog keeps the stored value.
  - **Remove** clears it.
- **Audit.** `integration_config_history` records who changed which fields and when (`credentials_rotated` for secrets), never the values.
- **Rotation:**
  1. Put the new key in `INTEGRATION_ENCRYPTION_KEY` and the old key in `INTEGRATION_ENCRYPTION_KEY_PREVIOUS`.
  2. Click **Re-encrypt** on the Integration page (`POST /api/admin/integrations/reencrypt`).
  3. Remove the previous key.
- **If the key is lost**, stored secrets cannot be recovered. Enter them again.
- **Settings isolation.** Secrets are kept in `integration_credentials`, never in `system_settings`, because cashiers can read the general Settings API.
  - `PUT /api/admin/settings` ignores these keys: `payment_qr_*`, `integration_*`, `bank_qr_image`, `esewa_qr_image` and `payment_fallback_dynamic_qr`.
  - The payment QR is managed only from Integration.

## 5. Cards, statuses and turning a provider on

Each card shows:

- name and description;
- verification method;
- environment;
- POS and online availability;
- connection health;
- last successful connection;
- last configuration change.

| Status | Meaning |
| --- | --- |
| Default | Dynamic QR configured and on. |
| Not Configured | Nothing saved for the active environment. |
| Configuration Required | Saved but incomplete, or (Fonepay/NEPALPAY) awaiting the official specification. |
| Inactive | Valid and tested, but turned off. |
| Active | On, and the last connection test passed. |
| Connection Failed | On, but the last connection test failed. |

A provider can be turned on only if it can create payments, its configuration is valid, and its last connection test passed. Otherwise the request returns 409. Changing the active environment clears the last test result, so the provider must be tested again.

`config_version` increases on every change. Each issued payment request stores the provider, environment and `config_version` it was issued under. **An issued request is never moved to another provider or merchant account.**

## 6. Routing and fallback

**Routing** (on the Integration page) sets the provider priority separately for the POS and for the online store. For each channel, `selectPaymentProvider` picks the first provider that is on for that channel.

If an automatic provider cannot create a payment, the system falls back to Dynamic QR, as long as **Fall back to Dynamic QR** is on (`payment_fallback_dynamic_qr`, default on). With fallback off, the request returns 503 and no QR is shown. The fallback applies only to new requests.

## 7. Counter (POS) QR flow

1. When the cashier enters an online/QR amount, the POS posts `POST /api/admin/payment-qr/pos-requests` with `{ amount, replaces }`. The request is debounced, and the replaced request is cancelled.
   - The server creates a `retail_pos_payment_requests` row with reference `POS-…`.
   - The row expires after 30 minutes.
   - The amount is written into the QR only when the merchant QR allows it. `inspectMerchantQr` requires a static, CRC-valid NPR QR that has a merchant account template and no existing amount.
2. With Dynamic QR, the cashier confirms the payment and completes the sale.
   - With an automatic provider, the POS polls `GET …/pos-requests/<id>` every 3 seconds until the request is VERIFIED.
3. At checkout, the online payment row carries `qr_request_id`. This only happens when there is exactly one online row and its amount matches. Inside the sale transaction, `settlePosPaymentRequest` checks the following:
   - the amount matches to the cent;
   - an automatic request is already VERIFIED;
   - a manual request is still awaiting payment and has not expired;
   - the reference has not been used by any POS or online payment.

   It then links the request to the sale. The journal debits the bank account linked to the provider.
4. Leaving the payment screen cancels the unused request (`DELETE`).
5. If the server cannot issue a request (offline, or QR turned off for the counter), the POS draws the merchant QR locally. That payment has no request record and is confirmed by the cashier only.

Automatic POS payments raise no separate announcement: the sale announces itself, once.

## 8. Automatic verification pipeline

Status checks and callbacks both go through `recordProviderResult`, in one transaction:

| Outcome | When | Effect |
| --- | --- | --- |
| `INVALID_RESPONSE` | Unknown status, or PAID without a transaction id | Logged only |
| `PENDING` / `FAILED` | Provider says so | Logged only |
| `DUPLICATE_CALLBACK` | Same provider transaction already matched | Logged only |
| `MERCHANT_MISMATCH` / `CURRENCY_MISMATCH` | Merchant is not the configured one, or the currency is not NPR/524 | Logged; needs reconciliation |
| `UNMATCHED` | No request with that reference | Logged; shown under Unmatched |
| `AMOUNT_MISMATCH` | Paid amount ≠ request amount | Logged; needs reconciliation |
| `DUPLICATE_PAYMENT` | Request already verified by another transaction, or the reference is used elsewhere | Logged; needs reconciliation |
| `RECONCILIATION_REQUIRED` | Online: order total changed, order cancelled or fulfilled, or hold expired. POS: request no longer awaiting payment | Logged; needs reconciliation |
| `ALREADY_APPLIED` | Same transaction seen again | No effect |
| `MATCHED` | Everything agrees | Request VERIFIED (`verification_method = 'automatic'`) |

Rules:

- **Nothing is paid until a MATCHED result.** A generated QR, an uploaded screenshot or an unreachable provider never marks a payment as paid. An outage during a status check returns 503, and the payment stays pending.
- **Exactly one financial effect.** Verification posts no journal and no stock movement.
  - Online: the sale at fulfilment is the only effect. It is posted to the provider's bank account.
  - POS: the sale at checkout is the only effect.
- **One announcement.** An online MATCHED result emits one `online_payment` event. Its phrase is `provider_paid`: "Payment successful. Rs … credited through Fonepay/NepalPay". The event key is `online_payment:<request id>`. Prepaid fulfilment passes `notify: false`.
- **Replacing a QR safely.** Before an online QR is replaced (for example, when the delivery fee changes), `reconcileBeforeReplace` asks the provider whether the old request was already paid.
  - If the provider can't be asked, or a payment was already recorded, the order shows "being checked — do not pay again" and no new QR is issued.
  - This protects a customer who paid the old total: that payment is not lost, and the customer is not asked to pay twice.
- **Callbacks** arrive at `POST /api/integrations/callback/<provider>`. That route:
  - returns 404 unless the provider supports callbacks and is on;
  - is rate-limited (300 requests a minute per provider);
  - accepts bodies up to 64 KB.

  The adapter authenticates each callback. A failure is logged as `INVALID_AUTHENTICATION` and returns 401. No real provider has callbacks enabled.
- **Redaction.** Stored provider messages (`payment_provider_events.detail_json`) have these keys replaced by `[redacted]`: password, secret, token, key, signature, PIN, OTP, auth, cookie, session and private. Mobile numbers are masked.

## 9. Payment Transactions workspace

`/admin/integrations/transactions` (admin) combines online and POS QR payments in one view.

- **Search and filters:** channel, provider, status and date.
- **Status counts.**
- **Detail view:** a timeline, plus redacted provider events.
- **Retry verification:** automatic providers only (`POST /api/admin/payment-transactions/<kind>/<id>` with `{action: 'retry'}`).
- **Unmatched provider reports.**
- **CSV export:** `GET /api/admin/payment-transactions?format=csv`.

Reconciliation shows "Posted to books" (linked sale), "Awaiting fulfilment" or "Reconciliation required".

The workspace is **read-only**. Completed transactions cannot be edited. Corrections use the existing flows: verify or reject on the online order, returns, voids and refunds. Manual verification of online payments stays on the online order page (`retail_online_orders.verify_payment`).

## 10. Data, hybrid mode and permissions

- **Tables (migration `012`; SQLite through `ensureIntegrationSchema`):**
  - `integration_providers`
  - `integration_credentials`
  - `integration_config_history`
  - `payment_provider_events`
  - `retail_pos_payment_requests`
- **New columns on `retail_online_payment_requests`:**
  - `provider`, `config_version`, `environment`
  - `provider_request_ref`, `provider_txn_id`
  - `verification_method`, `received_amount`
  - `bank_account_id`, `last_checked_at`
- **Sync policy** (`lib/sync/policy.js`):
  - `integration_credentials` and `payment_provider_events` are `node` domains, so credentials and provider logs are **never synchronised**.
  - `pos_qr_payments` is owned by the shop server.
  - Online payment approval stays cloud-only and is never approved offline.
  - Notification events never carry credentials.
- **Permissions:**
  - Integration, Routing, Re-encrypt and Payment Transactions: **admin only**.
  - POS QR requests: admin and cashier with `retail_pos.use`.
  - Everything is enforced on the server (`requireAuth`).
- **Offline reconciliation** of provider payments made while the shop server was offline is **not built**. It depends on Hybrid Phase 2 (transport).

## 11. What Step 2 (live providers) needs

Before Fonepay or NEPALPAY can be connected:

- The **official merchant API specification** from the provider or the acquiring bank:
  - endpoints for sandbox and production;
  - authentication and signing;
  - the create-QR, status-check and callback message formats;
  - error codes.
- **Sandbox credentials** and a test merchant.
- An **authorised end-to-end test**: pay a sandbox QR with a real wallet or bank app, then confirm the status check and the callback.

Until then neither provider is described as connected or verified.

Findings from the public NCHL document (doc.connectips.com), reviewed in 2026-12:

- It gives no host addresses.
- It states the token lifetime as both 30 s and 300 s.
- Field names in its tables do not match its examples.
- It does not name the signing algorithm.

The NEPALPAY field limits used here (merchant id ≤ 20 characters, 4-digit MCC, name ≤ 25 characters, 8-character acquirer id, city ≤ 15 characters, postal code ≤ 10 characters) come from that document. They should be checked against the official kit.

No official public Fonepay merchant API specification was found. Community sources disagree with each other, so none was used.

## 12. Tests

- **`tests/unit/integrations.test.js`** (13 tests, SQLite):
  - Vault: tamper and slot binding.
  - Dynamic QR: default behaviour and amount-rewrite rules.
  - Fonepay and NEPALPAY:
    - validation and encryption;
    - environment separation;
    - cannot be turned on.
  - Key rotation.
  - POS settlement:
    - bank account;
    - reuse, amount and reference checks;
    - split payment, cancel and expiry.
  - **Mock provider (clearly labelled TEST ONLY):**
    - forged signature;
    - merchant and amount mismatch;
    - match, duplicate callback and duplicate payment;
    - prepaid fulfilment with one sale and one announcement;
    - reconciliation before replacing a QR;
    - retry, outage, and fallback on or off;
    - the automatic POS flow.
  - Manual verification across channels.
  - Redaction.
- **`tests/unit/integrations-routes.test.js`** (4 tests):
  - Cashiers get 403 on every integration and transactions route.
  - Secrets never appear in API responses.
  - Fonepay cannot be turned on.
  - The mock provider is not reachable through the API.
  - General Settings cannot change payment QR keys.
  - Callbacks return 404 for every real provider.

**Not yet run:**

- migration `012` on PostgreSQL;
- the integration and E2E suites;
- scanning generated QRs with real wallet or bank apps;
- any real provider.
