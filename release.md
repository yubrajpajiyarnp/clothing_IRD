# Release Notes

All user-facing changes to 99 Shop. Newest first, in the
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format, with
[semantic versions](https://semver.org/).

How to write a release (see docs/RELEASE_NOTES_ARCHIVE.md):

- One heading per version: `## [1.2.0] - YYYY-MM-DD`, optionally followed by ` - Title`.
- An optional summary line, and `Status: production` once the release is deployed.
- Sections: Added, Changed, Fixed, Deprecated, Removed, Security. One change per bullet.
- Work in progress goes under `## [Unreleased]`, which is never published.
- Releases are saved to the database automatically. Open Release Notes in the
  admin panel and confirm a release shows before removing it from this file.

## [Unreleased]

## [1.17.0] - 2026-12-10 - Guest checkout when customer profiles are off

### Changed
- When customer profiles are switched off (Customers › Profile settings), the online shop works in guest checkout mode: customers browse, fill the bag and order without an account, and the sign-in, register and profile links are hidden. This now applies even if "Allow guest checkout" is off, so the shop never shows "Checkout is currently unavailable" just because profiles are off.
- Switching profiles off while a customer is signed in or checking out lets them carry on as a guest with the same bag. Their saved account bag, account and order history are kept, and no account details are shown while profiles are off.
- Switching profiles back on restores sign-in, registration and saved bags. Guest orders stay guest orders and are never turned into customer profiles.

### Security
- Saved-bag, sign-in, registration and profile requests are refused by the server while customer profiles are off, not only hidden on screen.

## [1.16.0] - 2026-12-10 - Sign in at checkout without losing the bag

### Added
- Bag & checkout offers "Sign in" and "Create a profile" to shoppers who are not signed in. After signing in or registering, the customer comes straight back to checkout with the same bag.
- A signed-in customer's bag is saved to their profile, so it is still there after a refresh, on another device, or after signing in again. A guest bag is combined with the saved one without doubling quantities.
- The coupon, delivery or pickup choice and pickup branch are remembered while the customer signs in.

### Changed
- The bag shows "Loading your bag…" while it loads instead of briefly showing an empty bag.
- If saving the bag to the profile fails, or the sign-in has expired, the bag stays on the device and a clear message offers "Try again" or "Sign in again".
- Signing out keeps the bag on the device unless it was first saved to the profile.

### Fixed
- The saved bag is emptied only after an order is confirmed. A failed or refused order leaves it as it was.

## [1.15.0] - 2026-12-10 - System Switch (VAT / IRD request)

### Added
- Settings › System Switch shows your billing setup: billing mode, registered business, tax registration, IRD electronic billing authorization, CBMS connection, Aayatra activation, activation date, software version and IRD listing. Each is shown separately.
- Headquarters administrators can request a switch from PAN billing to VAT / IRD billing. A full legal warning page comes first. You must tick every statement and type CONFIRM VAT SWITCH, and your acknowledgement is kept permanently.
- An activation application with secure document upload. Documents are encrypted and can be opened only by headquarters administrators. Status timeline, prerequisite checklist and full status history.
- Aayatra decisions arrive as signed records. The system checks that each one is genuine, meant for this installation and business, not expired and never used before.

### Changed
- Nothing about billing changes. Requesting, accepting the warning, uploading documents or receiving decisions does not switch on VAT. VAT / IRD invoicing (fiscal numbering, invoice format, fiscal QR, CBMS) is not built yet, so VAT billing cannot be activated in this version. This software is not IRD-listed or IRD-certified.
- If Aayatra has verified that your business is VAT registered and the registration date has passed, the system stops issuing non-VAT bills, as the law requires. Use an authorized billing method until VAT billing is activated.

## [1.14.0] - 2026-12-10 - Branch for each employee

### Added
- People › Staff: every new employee needs an Assigned branch, their main workplace. It starts at the branch selected in the sidebar. Headquarters administrators can choose any active branch, and a search appears when there are many branches.
- Editing an employee can move them to another branch, with an optional reason. Each move records the old and new branch, the date and who made it, and is shown under Branch history.
- The staff list has a Branch column and a branch filter with the number of employees at each branch. When a branch is selected in the sidebar, the list opens on that branch. "All branches" shows everyone, and staff without a branch are listed under "Needs review".

### Changed
- The assigned branch is the same branch access used by Locations › Staff location access, so a cashier assigned to a branch bills there. Other branches someone may use are still added in Staff location access, and a move keeps them.
- Assigning a branch never gives anyone access to the whole company. An administrator keeps their headquarters access when given a branch.
- Only headquarters administrators can assign staff to other branches or move them. Other staff managers can add employees to the main store only.
- Past sales, attendance, payroll and accounts stay as they were recorded. Existing staff were not changed: their branch is shown from the access they already had, and anyone without a clear branch is marked for review.

## [1.13.0] - 2026-12-10 - Compare branches

### Added
- Finance › Compare: compare up to 12 branches side by side for today, yesterday, the last 7 or 30 days, this or last month, this quarter, this fiscal year (from Shrawan) or your own dates. Choosing branches here does not change your selected branch, register or bill.
- A summary of combined sales, expenses and profit, the branch with the highest sales, profit, margin and expenses, the fastest growing branch, and branches that need attention (a loss or a register cash shortage).
- A table of sales, profit, expenses by account, cash and collections, receivables, stock, staff and inter-branch figures, with the best and weakest branch highlighted, a search, collapsible sections, links to the full reports and the difference from a branch you choose.
- Charts, a period-against-previous-period view, a ranking by any measure, and each branch's profit & loss side by side. Export to CSV (opens in Excel) or print and save as PDF.

### Changed
- Every figure comes from the same sales records and branch profit & loss as the rest of the system. Nothing new is calculated or posted.
- Cash and bank balances, supplier payables, loans, the balance sheet, trial balance and cash flow are kept for the whole company, so they show "Company-wide only", never zero. Stock value uses the company average cost.
- Open to admins and accountants who can view financial reports. Others see only the branches their access covers.

## [1.12.0] - 2026-12-10 - Colour-coded sidebar departments

### Changed
- The admin sidebar is now always dark charcoal, in light and dark mode. Each department (Sell, Catalog, Inventory, Purchasing, Customers, Finance, Accounting, Insights, People, Locations & franchises) has its own coloured heading strip and icon, so you can find it at a glance. Settings stays neutral grey.
- The page you are on is highlighted in its department's colour, with a bar on the left and bold text. An open department has an outlined heading, and the department holding the current page shows a dot.
- Dashboard, Billing, Needs attention, Notifications, Website, Printer and the other single links keep their colour as icon accents only. When the sidebar is collapsed to icons, each icon keeps its department colour, and hovering shows the page name.
- Menus, links and permissions are unchanged.

## [1.11.0] - 2026-12-10 - Clearer bill buttons

### Changed
- Billing: the small round icon buttons above Proceed to Checkout are now labelled buttons, two per row: Discount and Price Change, Scan / Lookup and Print Bill, Clear Bill and Hold Sale. They are larger and easier to tap. Clear Bill is red and Hold Sale is amber. When the cash drawer is set up, Open Drawer appears full-width below them.
- The buttons work exactly as before, with the same shortcuts (F6 discount, F7 price change, F8 hold, F10 reprint the last receipt), permissions and confirmations. Print Bill reprints the last receipt, as the printer button did before.

## [1.10.0] - 2026-12-10 - Sidebar in Aayatra colours

### Changed
- The admin sidebar uses the Aayatra colours in light and dark mode. The page you are on is shown with a light-mint highlight, deep-teal bold text and a teal bar on the left. The section containing it is marked with a teal dot.
- Sections are separated by thin dividers and have small, muted labels. Sub-pages are indented under a guide line, and long names wrap instead of being cut off.
- The branch selector, the "Show all tools" switch, your name and Logout match the new sidebar. Logout is a calmer red. The Release Notes "New" badge is gold.
- Menus, links and permissions are unchanged.

## [1.9.0] - 2026-12-10 - Inter-Branch Transactions

### Added
- Locations & franchises › Inter-Branch Transactions, with tabs for Overview, Transactions, Stock Requests, Branch Ledger, Settlements and Settings.
- Stock requests, stock transfers and returns between branches, chosen by SKU, size and colour. Once headquarters approves one, it becomes a normal draft transfer in Inventory › Transfers, and stock moves only when that transfer is dispatched and received. A return can only send back items that were received.
- A ledger of what branches owe each other, covering fund transfers, expense reimbursements and inter-branch credit. Settlements can be partial or full and clear the oldest amounts first. You can set a credit limit per branch and link an entry to the cash or bank journal that moved the money. This ledger is for tracking only: it does not change company accounts, branch profit and loss, or cash books.
- Branch statements with opening and closing balances, which you can print or download as CSV. Every transaction keeps a history of who recorded, approved, rejected or cancelled it.
- Headquarters approves transactions and chooses which branches take part. Branch managers see and record only for their own branches.

### Changed
- Franchise branches and other companies cannot use inter-branch transactions until an accounting policy for trade between companies is approved.

## [1.8.0] - 2026-12-10 - Branch Management look

### Changed
- Locations overview has a new look in the Aayatra brand colours. A dark Branches summary shows store, franchise, warehouse and suspended counts, with a Create Branch button. Each branch now has its own card showing type, owner, registers and stock places, plus an Open Branch button that switches to that branch and opens its dashboard. Light and dark mode are both supported. Other modules keep their current colours.

## [1.7.0] - 2026-12-10 - Turn Clubbing on or off

### Added
- An "Enable Clubbing" switch at the top of Inventory › Clubbing, for the headquarters administrator. Every change is recorded in Clubbing activity history with who changed it, when, and the setting before and after.

### Changed
- With Clubbing off, each online order comes from one branch: customers can still choose any branch with stock, have it delivered, or collect it at that branch. Bags with items from several branches are asked to keep one branch or order separately. Nothing is removed from the bag.
- Turning Clubbing off asks for confirmation first. Groups, members and pickup settings are kept and work again when Clubbing is turned back on. Orders already placed finish as placed: their held stock, transfers, pickup branch and messages stay the same.
- Clubbing starts off on new installations. Shops that already have clubbing groups keep it on.

## [1.6.0] - 2026-12-09 - Store pickup from any branch (Click & Collect)

Customers can collect their whole order at a branch they choose, even when the items come from other branches.

### Added
- At checkout, choose Home Delivery or Pickup from Store, then pick the branch to collect from. The list shows only branches allowed for the whole bag, with address, opening hours and instructions.
- Items from clubbed branches can be ordered together for store pickup. The shop creates the stock transfers to the pickup branch automatically, and the items stay held for the customer until they are collected.
- Clubbing › Store pickup orders: follow each order from awaiting transfer, in transit and partly received to ready, collected or exception. Hand an order over with the customer's pickup code, or move it to another pickup branch with a reason before anything is sent.
- Pickup settings: turn store pickup on or off for the whole shop, each group and each branch; choose which branches collect (any branch in the group, chosen branches only, or one fixed branch); set opening hours, instructions and a usual preparation time; decide whether a pickup code is required.
- Customers see their pickup branch and a private 6-digit pickup code on their order page, and are told when items are on their way, when the order is ready and when it was collected.

### Changed
- A pickup order is sold by its pickup branch at collection, on that branch's open register: cash or QR at the counter, or the verified online payment. Supplying branches only send stock. Handing over an order never marks it paid without payment.
- An order is ready only when every item has arrived at the pickup branch. A customer can cancel only until items have been sent.
- Home delivery still comes from one branch per order.

## [1.5.0] - 2026-12-09 - Clubbing: online orders from any branch (first stage)

Customers can choose which branch supplies their item, and admins decide which branches sell online and which can be combined.

### Added
- Inventory › Clubbing: create groups of branches (any branches, anywhere), with a dispatch branch, combined or separate shipments, a branch limit per order and delivery coverage. Groups can be edited, deactivated, activated and archived, and every change is kept in the activity history with who made it and what changed.
- Clubbing shows stock by item and branch (on hand, held for orders, available), orders placed with a branch, and an on/off switch for online orders per branch.
- On the product page, an "Available branches" list appears after the size, colour and other options are chosen. It shows only branches that can supply that exact item and quantity, and explains when a branch cannot be combined with your bag.
- Your bag shows the branch of every item and lets you switch to another branch that has it. Your order page shows the branch it comes from.

### Changed
- Only the main store sells online until other branches are switched on in Clubbing, so nothing changes until you set it up.
- Branches are combined only when one active group contains all of them; overlapping groups are not chained. Franchise branches and branches whose stock is not yet confirmed cannot be chosen.
- An online order from a branch reserves and sells that branch's stock, and is completed on that branch's open register.
- Each order comes from one branch for now. Orders combining several clubbed branches are the next stage.

## [1.4.0] - 2026-12-09 - Faster category browsing in Billing

### Changed
- In Billing, the main collections (such as Women, Men, Kids and Winterwear) are now filter buttons under the search bar. "All" is selected by default.
- The product area opens straight on the clothing categories inside those collections, so cashiers skip one tap. A filter shows only its own categories.
- The selected filter stays visible while browsing. Changing it starts browsing again from the top but keeps the bill. Back goes up one step, and Next returns to the category grid with the same filter.
- Opening a product from search shows it under its own collection.

## [1.3.0] - 2026-12-09 - Branch dashboard

The admin dashboard now shows the branch selected in the sidebar, or every branch side by side.

### Added
- A date range on the dashboard: today, yesterday, 7, 14 or 30 days, this month, or your own dates (up to one year). The page always shows which branch and dates it covers.
- For one branch: net sales, gross profit, bills, average bill, digital and cash payments, returns and items sold, with the sales trend, payment mix, category mix, sales by hour and returns trend.
- For all branches: network totals, branch leaders (top and lowest sales, top profit, most bills, highest returns), active branches, each branch's share of sales and a sortable branch ranking. Click a branch to open its own dashboard.
- Product insights: top products, sizes and colours sold, most returned products, low and out-of-stock items, and items with no sale in 90 days.
- A "Needs attention" list built from existing records: online orders waiting, QR payments to verify, stock transfers in transit, low and out-of-stock items, an old business day, cash differences to review and branches with no sales.
- A finance snapshot (expenses and customer balances for the branch; supplier balances company-wide only), shown only to roles that may see those figures.

### Changed
- Profit figures stay hidden for roles without profit access, and branch managers see only their own branches. Billing shortcuts appear only when one branch is selected.

## [1.2.0] - 2026-12-09 - Finance by branch (first stage)

The selected branch now controls the Profit & Loss, ledgers and books, expenses and receivables.

### Added
- Every accounting entry now belongs to one branch: the branch of its sale, return, purchase or register, or the branch selected when it was recorded. Older entries are assigned the same way, and the original records are never changed.
- Financial reports, ledgers, cash book, bank book and receivables show which branch they cover, the currency and when they were made, on screen and when printed.

### Changed
- Profit & Loss, the general ledger, journals, cash book, bank book, the expense list (with its CSV and print) and receivables follow the branch selected in the sidebar. "All locations" shows the whole company.
- Balance Sheet, Trial Balance and Cash Flow stay company-wide and say so when a branch is selected.
- Cash differences from closing the day belong to the main store. A branch's own register counts are in Registers & cash.

### Security
- A report or journal from another branch cannot be opened by changing the link or the request.

## [1.1.0] - 2026-12-09 - Branch shown in the sidebar

### Changed
- The current branch is always shown under the Admin Panel name, including in a single-store shop.
- When you have not chosen a branch yet, the main store is selected. Staff who work at one branch only start at that branch.

## [1.0.0] - 2026-12-09 - Release notes history

Release notes now show version numbers and keep their full history.

### Added
- Release Notes shows the current version, a Latest badge, and each release's changes grouped as Added, Changed, Fixed, Deprecated, Removed and Security.
- Search release notes by version number, feature or keyword, and expand or collapse all releases at once.
- When a release's notes are corrected, the earlier wording stays available under the release.

### Changed
- Release notes are saved in the shop's database, so past releases stay available after updates and restarts.
