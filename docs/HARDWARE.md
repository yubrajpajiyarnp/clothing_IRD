# Hardware integration

Last reviewed: 2026-12-07

Counter hardware lives under **Integration › Hardware Integrations**
(`/admin/integrations`, admin only). **Printer & documents** (`/admin/printer`)
still edits what receipts, statements and labels say. It links to the
printer panel. Both screens use the same templates and the same print path.

| Device | State | How it works |
| --- | --- | --- |
| Printer (QZ Tray) | Implemented | Prints through [QZ Tray](https://qz.io), a free desktop app on each computer. Without it, the browser print dialog is used as before. |
| Barcode scanner | Implemented | USB scanner in HID keyboard mode with an Enter suffix. No driver or QZ Tray is needed. |
| Cash drawer | Implemented | Wired to the receipt printer's DK port. Opened with an ESC/POS pulse sent through QZ Tray. |
| Customer display | Not available | Needs a customer-facing page that follows the live bill (for example over the notification stream), or a serial pole display through QZ Tray. Neither is built. |
| Payment terminal | Not available | No terminal protocol is implemented. A terminal can be added later as a payment provider (`lib/integrations/providers/contract.js`), once its official specification is available. |

The browser cannot install QZ Tray or printer drivers. The shop installs them on
every computer that prints. The 13-step setup guide, with OS detection,
progress tracking and troubleshooting, is in the printer panel. Its text lives in
`components/hardware/setup-guides.js`.

## Where settings live

- **Shared preferences**, the same on every counter. They are stored as the
  `hardware_*` keys in `system_settings` and cover:
  - QZ printing on/off and auto-print
  - copies, roll width (58, 80 or custom), A4 orientation, margin and DPI
  - auto-cut and browser fallback
  - the drawer settings

  Only an admin can change them, through `PUT /api/admin/hardware`, which
  validates every key (`lib/hardware/config.js`). Each change is audited in
  `integration_config_history` (provider `hardware`) by key name. The general
  Settings API drops `hardware_*` keys.
- **This computer's profile** is kept in localStorage (`lib/hardware/workstation.js`):
  - the computer or register name
  - the receipt, label and A4 printer names
  - each printer's type (driver, ESC/POS or ZPL)
  - auto-reconnect

  It lives on the computer because printer names differ between computers.
  The last shared settings are cached there too, so printing keeps working offline.
- No new table or migration was needed. Works the same on Postgres and SQLite.

## Printing path

1. `printDocument` in `lib/print-receipt.js` is given a kind: receipt, label or a4.
2. If QZ printing is on and this computer has a printer assigned for that kind,
   `lib/hardware/print-router.js` sends the **same HTML** through QZ Tray as
   `pixel/html` to the driver. Otherwise the browser dialog opens.
3. If QZ Tray fails and browser fallback is on, the browser dialog opens. If
   fallback is off, the job is logged as failed.

Rules that always hold:

- Raw bytes go only to a printer this computer marked as **ESC/POS**:
  - Cut: `GS V 65 3`
  - Drawer: `ESC p m t1 t2`
- Labels always print through the driver. This system does not generate ZPL.
- A job QZ Tray accepted is **"Sent to queue"**. QZ Tray cannot confirm that paper
  came out, so jobs are never re-sent automatically.
- Only **failed** jobs can be retried, and only by a person.
- **Reprint** uses the existing `/api/admin/retail-sales/<id>/reprint` record. It
  never recreates the sale.
- Printing runs after checkout has returned (`lib/hardware/after-sale.js`). A
  printer or drawer failure never rolls back or changes a sale.

## Trusted signing

Without signing, QZ Tray asks the cashier to **Allow** each time. This is QZ
Tray's own protection and it is never disabled.

To sign, put a QZ certificate and its private key on the server:

```
QZ_CERTIFICATE_FILE=/path/outside/webroot/qz-cert.pem
QZ_PRIVATE_KEY_FILE=/path/outside/webroot/qz-private-key.pem
```

You can use `QZ_CERTIFICATE` and `QZ_PRIVATE_KEY` with inline PEM instead.

How signing works:

- `GET /api/admin/hardware/qz` returns the public certificate, or 204 when
  signing is not set up.
- `POST /api/admin/hardware/qz` signs one request. It needs a signed-in user with
  `retail_pos.use` and is rate-limited.
- The browser sends the **original QZ message**, never a hash. The server
  (`lib/hardware/qz-signing.js`) then:
  1. parses the message;
  2. accepts only allow-listed printing calls (`printers.*`, `print`);
  3. rejects timestamps more than 5 minutes off;
  4. computes the SHA-256 itself;
  5. signs with SHA-512.

  So there is no endpoint that signs arbitrary data.
- The private key never reaches a browser, localStorage or the database.
- The Advanced tab shows validity, expiry and whether the key matches the
  certificate, and has a **Test signing** button.
- **Rotation:** replace both files with the new pair and restart.

QZ Tray listens only on localhost. `middleware.js` allows its default ports
(`wss` 8181/8282/8383/8484, `ws` 8182/8283/8384/8485) on `localhost` and
`localhost.qz.io` in `connect-src`. Never expose QZ Tray, or a QZ print
server, to the internet.

Chrome may ask for "local network access" when a public site connects to
localhost. Allow it on shop computers.

## Cash drawer

- `POST /api/admin/hardware/drawer` needs the `cash_drawer.manage` permission.
  The browser sends the pulse only after the server allows it.
  - `kind: 'sale'`: the drawer must be on, auto-open on, and the sale
    `COMPLETED` with a **cash** payment. It opens **once per sale**. Online,
    QR and credit-only sales never open it.
  - `kind: 'manual'`: needs a reason. This is the **Open cash drawer** button
    in the POS bill tools.
  - `kind: 'test'`: admin only.
- Every opening is audited under `integration_config_history` (provider
  `hardware_cash_drawer`).

## Barcode scanner

The POS already treats a fast burst of keys ending in Enter as a scan
(`components/erp/keyboard.jsx`). The scan adds the exact variant directly, with
no category or size screens. The scanner panel:

- shows the setup steps;
- reads a test scan and reports the code, the ending key (Enter or Tab) and the
  typing speed (`lib/hardware/scanner.js`);
- looks up the matching variant.

The test adds nothing to a bill.

## Testing

**Automated tests use mocked hardware only.**

- `tests/unit/hardware.test.js` uses a mock QZ Tray module, a fake
  localStorage and fetch, and a throwaway openssl certificate.
- `tests/unit/hardware-routes.test.js` uses a throwaway SQLite DB.

They prove the settings validation, the signing rules, the routing, the job
log, the drawer gate and the audit. They do **not** prove that any real device works.

**Physical checks still to do** on a shop computer with QZ Tray installed:

- connect and find printers;
- print a test receipt, label and A4 page;
- cut paper;
- open the drawer;
- complete a cash sale with auto-print and drawer on;
- complete a QR sale, and check the drawer stays shut;
- unplug the printer mid-job and check the sale stays saved, the job is logged
  as failed and the fallback works;
- check trusted signing with a real QZ certificate;
- check a scanner in HID mode.

None of these has been done yet.
