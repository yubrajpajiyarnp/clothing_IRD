/**
 * Setup guide text for counter hardware. Plain data, so it can be reviewed
 * and tested without rendering. Links go only to QZ's official site.
 * Nothing here claims the browser installs software or drivers: the shop
 * installs them on each computer.
 */

export const QZ_LINKS = {
  download: 'https://qz.io/download/',
  gettingStarted: 'https://qz.io/docs/getting-started',
  using: 'https://qz.io/docs/using-qz-tray',
  demo: 'https://demo.qz.io/',
  signing: 'https://qz.io/docs/signing',
  raw: 'https://qz.io/docs/raw',
  printServer: 'https://qz.io/docs/print-server',
};

export const OPERATING_SYSTEMS = [['windows', 'Windows'], ['macos', 'macOS'], ['linux', 'Linux']];

/** Best guess of this computer's OS; the guide lets the user change it. */
export function detectOs(nav = typeof navigator !== 'undefined' ? navigator : null) {
  const text = `${nav?.userAgentData?.platform || ''} ${nav?.platform || ''} ${nav?.userAgent || ''}`.toLowerCase();
  if (text.includes('win')) return 'windows';
  if (text.includes('mac')) return 'macos';
  if (text.includes('linux') || text.includes('x11') || text.includes('cros')) return 'linux';
  return 'windows';
}

const byOs = (windows, macos, linux) => ({ windows, macos, linux });

/** 13 steps; `detail` may be a string or an { windows, macos, linux } map. */
export const QZ_STEPS = [
  { id: 'requirements', title: 'Check the computer', detail: byOs(
    'Windows 10 or 11 (64-bit). You need an administrator account to install software.',
    'macOS 11 Big Sur or newer. You need an administrator password to install software.',
    'A 64-bit desktop Linux (Ubuntu, Debian, Fedora…) with a graphical session and sudo rights.',
  ) },
  { id: 'driver', title: 'Install the printer’s own driver', detail: byOs(
    'Download the driver from the printer maker’s website (for example Epson TM, Xprinter, Zebra) and run its installer. This website cannot install drivers for you.',
    'Use the maker’s macOS driver if they offer one; many thermal printers also work with the built-in Generic driver. This website cannot install drivers for you.',
    'Install the maker’s CUPS driver (often a .deb/.rpm or PPD file), or use a generic driver. This website cannot install drivers for you.',
  ) },
  { id: 'connect', title: 'Connect and switch on the printer', detail: 'Plug in USB (or join it to the shop network), load paper and switch it on. Receipt printers usually come with a self-test: hold FEED while switching on.' },
  { id: 'os-test', title: 'Print a test page from the computer', detail: byOs(
    'Settings › Bluetooth & devices › Printers & scanners › your printer › Print test page. If this fails, fix it before going on; QZ Tray uses the same driver.',
    'System Settings › Printers & Scanners: add the printer, then print any page from TextEdit to it. Fix any problem before going on.',
    'Settings › Printers (or the CUPS page at http://localhost:631 on this computer) › Print Test Page. Fix any problem before going on.',
  ) },
  { id: 'download', title: 'Download QZ Tray', detail: 'Open the official download page (qz.io/download) and get the free QZ Tray for this operating system. Do not download it from any other site.', link: 'download' },
  { id: 'install', title: 'Install QZ Tray', detail: byOs(
    'Run the downloaded .exe and follow the installer. Allow it through Windows Defender Firewall only for private networks if asked.',
    'Open the downloaded .pkg and follow the installer. If macOS blocks it, open System Settings › Privacy & Security and choose Open Anyway.',
    'In a terminal, run the downloaded installer, for example: bash qz-tray-*.run (it asks for your sudo password).',
  ), link: 'gettingStarted' },
  { id: 'start', title: 'Start QZ Tray', detail: byOs(
    'Start QZ Tray from the Start menu. Its icon appears near the clock; right-click it to see Advanced › Diagnostics. Keep “Automatically start” ticked.',
    'Open QZ Tray from Applications. Its icon appears in the menu bar. Keep “Automatically start” ticked.',
    'Start QZ Tray from your applications menu. Its icon appears in the system tray. Keep “Automatically start” ticked.',
  ), link: 'using' },
  { id: 'demo', title: 'Optional: check with the QZ demo page', detail: 'The official demo page lists the printers QZ Tray can see. If your printer is missing there, it will be missing here too.', link: 'demo' },
  { id: 'connect-app', title: 'Connect this shop system to QZ Tray', detail: 'In the Configure tab press Connect. QZ Tray asks whether to allow this site. Choose Allow (tick Remember only on a shop computer). Without trusted signing it will ask again for printing.' },
  { id: 'assign', title: 'Find and assign printers', detail: 'Press Find printers, then choose the receipt, label and A4 printer for this computer. Each counter computer keeps its own choices.' },
  { id: 'paper', title: 'Set paper and printer type', detail: 'Choose 58 mm, 80 mm or custom roll width. Mark the receipt printer as ESC/POS only if its manual says it supports ESC/POS; only then can it cut paper and open the drawer.', link: 'raw' },
  { id: 'test', title: 'Run the tests', detail: 'In the Testing tab print a test receipt, label and A4 page. Tests print samples only: no sale, stock or accounts change.' },
  { id: 'signing', title: 'Optional: stop the Allow prompts', detail: 'Buy or create a QZ signing certificate, put the certificate and private key on the server (not on this computer), and restart. The Advanced tab shows whether it works.', link: 'signing' },
];

export const QZ_TROUBLESHOOTING = [
  ['“QZ Tray is not running”', 'Start QZ Tray on this computer. If it is running, right-click its icon › Advanced › Site Manager and remove a “blocked” entry for this site.'],
  ['The printer is missing from the list', 'Check it prints a test page from the operating system first, then press Find printers again. The name must match the system printer name.'],
  ['Prints blank or tiny', 'Set the paper width to the roll in the printer (58 or 80 mm) and the resolution (203 dpi for most thermal printers).'],
  ['Garbage characters on paper', 'The printer was marked as ESC/POS but is not, or a label printer received receipt commands. Set the printer type to Driver.'],
  ['The drawer does not open', 'The drawer cable must go into the receipt printer’s DK port, the printer must be ESC/POS, and the drawer pin may need to be 5 instead of 2.'],
  ['It asks to Allow every time', 'That is QZ Tray protecting this computer. Set up trusted signing (Advanced) to stop it; do not turn the protection off.'],
  ['Another computer should print to this printer', 'Install QZ Tray on that computer too. A shared print server is possible but must stay on the shop network, never the internet.'],
];

export const SCANNER_STEPS = [
  ['Plug the scanner in', 'USB scanners work as a keyboard (HID mode). No driver, app or QZ Tray is needed.'],
  ['Keep keyboard mode on', 'If the scanner was set to serial/COM or Bluetooth SPP mode, scan the “USB HID keyboard” code in its manual.'],
  ['Set the suffix to Enter', 'The POS treats a fast burst of keys ending in Enter as a scan. Scan the “Add Enter/CR suffix” code in the manual if needed.'],
  ['Match the keyboard layout', 'If letters come out wrong (for example on a non-US keyboard), set the scanner’s keyboard country to match the computer.'],
  ['Test it below', 'Click the test box and scan a product. The test shows the code, the suffix and which item it finds.'],
];
