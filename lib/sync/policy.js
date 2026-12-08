/**
 * Hybrid deployment policy: who owns each kind of data, which document-number
 * series each server may issue, and what may happen while servers cannot reach
 * each other. Pure module; docs/HYBRID_OFFLINE_ARCHITECTURE.md explains it.
 *
 * Node roles:
 *   standalone  one server, today's deployment. Owns everything; no sync.
 *   local       the shop server: physical stock, POS, cash, the shop's books.
 *   cloud       the hosted server: storefront, online orders, central master data.
 *
 * Owners:
 *   local / cloud  only that server writes; the other receives events.
 *   central        master data edited on the cloud (the central authority).
 *                  The shop reads a synchronised copy; edits need a connection.
 *   versioned      either server may edit; every update carries the expected
 *                  version and a mismatch becomes a conflict for review.
 *   derived        never synchronised; each server rebuilds it from facts.
 *   node           per-server state (sessions, device settings, sync metadata).
 */

export const NODE_ROLES = ['standalone', 'local', 'cloud'];
export const OWNERS = ['local', 'cloud', 'central', 'versioned', 'derived', 'node'];

/** Offline policy: allowed, safeguarded (allowed within locally provable limits), restricted. */
export const OFFLINE_POLICIES = ['allowed', 'safeguarded', 'restricted'];

export const DATA_OWNERSHIP = [
  // Stock and selling
  { domain: 'inventory_movements', module: 'Inventory', owner: 'local', sync: 'ledger', tables: ['inventory_movements'], note: 'Immutable signed ledger; every stock change is a movement event.' },
  { domain: 'inventory_projections', module: 'Inventory', owner: 'derived', sync: 'none', tables: ['inventory_balances', 'inventory_costs'], note: 'Rebuilt from applied movements; never sent as balances.' },
  { domain: 'inventory_operations', module: 'Inventory', owner: 'local', sync: 'document', tables: ['inventory_batches', 'inventory_serials', 'retail_stock_counts', 'retail_transfers', 'retail_inventory_adjustments'], note: 'Counts, transfers, adjustments, batches and serials happen where the stock is.' },
  { domain: 'online_reservations', module: 'Online store', owner: 'local', sync: 'request', tables: ['inventory_reservations'], note: 'The cloud asks the inventory authority; only the authority creates, expires, releases or consumes a reservation.' },
  { domain: 'pos_sales', module: 'Billing', owner: 'local', sync: 'document', tables: ['retail_sales', 'retail_sale_lines', 'retail_sale_payments'], note: 'Includes online orders fulfilled through checkout, which consume stock at the authority.' },
  { domain: 'pos_returns', module: 'Returns', owner: 'local', sync: 'document', tables: ['retail_returns', 'retail_return_lines', 'retail_exchanges'], note: 'Returns against online purchases are safeguarded.' },
  { domain: 'registers', module: 'Registers & cash', owner: 'local', sync: 'document', tables: ['business_days', 'business_day_sessions', 'cash_drawers', 'drawer_sessions', 'scheduled_cash_counts', 'cash_variance_reviews'], note: 'Physical cash never moves on the cloud.' },
  { domain: 'purchasing', module: 'Purchasing', owner: 'local', sync: 'document', tables: ['purchase_orders', 'goods_receipts', 'purchase_returns'], note: 'Goods are received where they arrive.' },
  { domain: 'suppliers', module: 'Suppliers', owner: 'versioned', sync: 'versioned', tables: ['suppliers'], note: 'Contact details merge field by field; balances come from journals.' },
  { domain: 'supplier_payments', module: 'Suppliers', owner: 'local', sync: 'ledger', tables: ['journal_entries'], note: 'Spends shared money: safeguarded.' },
  // Customers and money owed
  { domain: 'customer_profiles', module: 'Customers', owner: 'versioned', sync: 'versioned', tables: ['customers'], note: 'Name, phone, address merge by field; balances are never part of a profile update.' },
  { domain: 'customer_accounts', module: 'Online accounts', owner: 'cloud', sync: 'document', tables: ['retail_customer_accounts', 'retail_customer_sessions', 'retail_customer_invites'], note: 'Logins, passwords and recovery are security-sensitive and live on the cloud.' },
  { domain: 'customer_collections', module: 'Receivables', owner: 'local', sync: 'document', tables: ['retail_credit_collections', 'retail_credit_collection_allocations'], note: 'Collected at the counter against balances the shop holds.' },
  { domain: 'store_credit', module: 'Store credit', owner: 'local', sync: 'ledger', tables: ['store_credit_transactions'], note: 'One authority redeems, so two servers cannot spend the same credit.' },
  { domain: 'loyalty', module: 'Loyalty', owner: 'local', sync: 'ledger', tables: ['loyalty_transactions'], note: 'Same single-authority rule as store credit.' },
  { domain: 'warranty', module: 'After-sales', owner: 'local', sync: 'document', tables: ['warranty_claims', 'warranty_snapshots', 'warranty_events', 'warranty_inspections', 'warranty_repairs', 'warranty_economics', 'warranty_rmas'], note: 'Claims submitted online arrive as requests; inspection, repair and replacement happen in the shop.' },
  // Online commerce
  { domain: 'online_orders', module: 'Online store', owner: 'cloud', sync: 'document', tables: ['retail_online_orders', 'retail_online_order_lines', 'retail_online_events'], note: 'Stock for an order is reserved and consumed only by the inventory authority.' },
  { domain: 'online_payment_verification', module: 'Online store', owner: 'cloud', sync: 'document', tables: ['retail_online_payment_requests'], note: 'QR payment proof and its verification. Verified by an authorised user on the cloud; never approved offline.' },
  { domain: 'pos_qr_payments', module: 'Billing', owner: 'local', sync: 'document', tables: ['retail_pos_payment_requests'], note: 'Counter QR requests, settled with the sale they belong to. The shop server is the verification authority for counter payments.' },
  { domain: 'payment_provider_events', module: 'Integration', owner: 'node', sync: 'none', tables: ['payment_provider_events'], note: 'Provider callbacks and status answers are handled by the server that received them; only the resulting payment request change is synchronised.' },
  { domain: 'integration_credentials', module: 'Integration', owner: 'node', sync: 'none', tables: ['integration_providers', 'integration_credentials', 'integration_config_history'], note: 'Provider credentials are sealed with a key held by each server and are never synchronised to another device.' },
  { domain: 'website', module: 'Website', owner: 'cloud', sync: 'versioned', tables: ['site_content', 'product_reviews'], note: 'Themes, copy and reviews.' },
  // Master data
  { domain: 'catalog', module: 'Catalog', owner: 'central', sync: 'versioned', tables: ['products', 'product_variants', 'product_categories', 'retail_brands', 'product_barcodes', 'product_attributes', 'product_attribute_values'], note: 'Edited on the central authority; the shop keeps a read copy for billing and barcode lookup.' },
  { domain: 'pricing', module: 'Pricing', owner: 'central', sync: 'versioned', tables: ['retail_price_lists', 'retail_price_list_items', 'promotions', 'retail_customer_groups'], note: 'Historical sales keep the price they were sold at; a later price change never rewrites them.' },
  { domain: 'promotion_redemptions', module: 'Pricing', owner: 'local', sync: 'document', tables: ['promotion_redemptions'], note: 'Recorded with the sale that used them.' },
  { domain: 'financial_configuration', module: 'Accounting', owner: 'central', sync: 'versioned', tables: ['accounts', 'expense_categories', 'system_settings'], note: 'Chart of accounts, tax, payment methods.' },
  { domain: 'accounting_journals', module: 'Accounting', owner: 'local', sync: 'ledger', tables: ['journal_entries', 'journal_lines'], note: 'Each journal is posted once, by the server that owns its source event; the other server imports that copy and never re-posts it. Online-order journals are posted by the cloud.' },
  { domain: 'expenses', module: 'Expenses', owner: 'local', sync: 'document', tables: ['expenses'], note: 'Cash expenses come out of the drawer.' },
  { domain: 'banking', module: 'Banking', owner: 'local', sync: 'ledger', tables: ['bank_accounts', 'bank_reconciliations'], note: 'Safeguarded: spending against bank balances needs a connection or an assigned allowance.' },
  { domain: 'funding', module: 'Funding & savings', owner: 'local', sync: 'ledger', tables: ['business_funding_transactions', 'savings_deposits'], note: 'Owner money in and out.' },
  // People
  { domain: 'users_and_roles', module: 'Team & roles', owner: 'central', sync: 'versioned', tables: ['role_permissions'], note: 'Never changed offline. A revocation reaches a disconnected server only when it reconnects.' },
  { domain: 'employees', module: 'HR', owner: 'central', sync: 'versioned', tables: ['users', 'departments', 'designations', 'holidays'], note: 'Employee details are stored on users rows (department, designation, salary); versioned master data.' },
  { domain: 'attendance', module: 'HR', owner: 'local', sync: 'document', tables: ['attendance'], note: 'Recorded where staff work.' },
  { domain: 'payroll', module: 'Payroll', owner: 'central', sync: 'document', tables: ['salary_payments', 'salary_advances'], note: 'Posted with a connection; salary advances paid from the drawer are local and safeguarded.' },
  // Per server
  { domain: 'sessions', module: 'Security', owner: 'node', sync: 'none', tables: ['sessions'], note: 'Each server signs in its own users; offline validity is bounded.' },
  { domain: 'notifications', module: 'Notifications', owner: 'node', sync: 'none', tables: ['transaction_notifications'], note: 'Raised where the event happened. Imported events are never announced again.' },
  { domain: 'reports', module: 'Reports', owner: 'derived', sync: 'none', tables: [], note: 'Computed from synchronised facts on each server.' },
  { domain: 'sync_metadata', module: 'Continuity', owner: 'node', sync: 'none', tables: ['sync_node_identity', 'sync_origin_sequences', 'sync_outbox', 'sync_inbox', 'sync_checkpoints', 'sync_entity_map', 'sync_incidents'], note: 'Each server keeps its own queues and checkpoints.' },
  { domain: 'audit', module: 'Audit', owner: 'local', sync: 'ledger', tables: ['retail_sale_audit', 'business_day_audit', 'customer_master_audit', 'expense_change_audit', 'permission_audit'], note: 'Append-only, kept by the server where it happened and copied to the other.' },
  { domain: 'diagnostics', module: 'Continuity', owner: 'node', sync: 'none', tables: [], note: 'Test events.' },
];

/**
 * Document-number series. Each series is issued by exactly one server, so two
 * servers can never print the same number. Emergency devices get their own
 * per-device series (Phase 4) instead of sharing these counters.
 */
export const DOCUMENT_SERIES = {
  retail_sale: { prefix: 'INV', owner: 'local' },
  retail_return: { prefix: 'CN', owner: 'local' },
  retail_exchange: { prefix: 'EX', owner: 'local' },
  retail_credit_collection: { prefix: 'COL', owner: 'local' },
  retail_inventory_adjustment: { prefix: 'ADJ', owner: 'local' },
  retail_stock_count: { prefix: 'SC', owner: 'local' },
  retail_transfer: { prefix: 'TR', owner: 'local' },
  purchase_order: { prefix: 'PO', owner: 'local' },
  goods_receipt: { prefix: 'GRN', owner: 'local' },
  purchase_return: { prefix: 'PR', owner: 'local' },
  warranty_claim: { prefix: 'WC', owner: 'local' },
  warranty_rma: { prefix: 'RMA', owner: 'local' },
  retail_online_order: { prefix: 'WEB', owner: 'cloud' },
};

/**
 * What staff may do when the shop server cannot reach the cloud.
 * `requires` names what makes a safeguarded operation safe.
 */
export const OFFLINE_CAPABILITIES = [
  { id: 'pos_sale', label: 'Sell at the counter (within stock on hand)', policy: 'allowed', requires: 'Stock checked by the local inventory authority.' },
  { id: 'cash_payment', label: 'Take cash, QR or card payments at the counter', policy: 'allowed' },
  { id: 'barcode_scan', label: 'Scan barcodes and look up products', policy: 'allowed', requires: 'The synchronised catalog copy.' },
  { id: 'receipt_print', label: 'Print or share receipts', policy: 'allowed' },
  { id: 'held_sale', label: 'Hold and resume sales', policy: 'allowed' },
  { id: 'local_return', label: 'Return items bought in the shop', policy: 'allowed', requires: 'The original sale is on this server.' },
  { id: 'customer_create', label: 'Add a customer', policy: 'allowed', requires: 'Created with a global id; duplicates are reviewed after sync.' },
  { id: 'local_expense', label: 'Record cash expenses from the drawer', policy: 'allowed' },
  { id: 'register_ops', label: 'Open and close the day and the cash drawer', policy: 'allowed' },
  { id: 'notifications', label: 'Notifications and voice announcements', policy: 'allowed' },
  { id: 'local_reports', label: 'Reports from this server\'s data', policy: 'allowed', requires: 'Marked with when the server last synchronised.' },
  { id: 'online_purchase_return', label: 'Return an online purchase', policy: 'safeguarded', requires: 'The online sale has already synchronised to the shop.' },
  { id: 'credit_sale', label: 'Sell on credit', policy: 'safeguarded', requires: 'The customer\'s credit limit and balance on this server.' },
  { id: 'store_credit_redeem', label: 'Pay with store credit', policy: 'safeguarded', requires: 'Store credit is redeemed only by the shop server, the single authority.' },
  { id: 'loyalty_redeem', label: 'Redeem loyalty points', policy: 'safeguarded', requires: 'Points are redeemed only by the shop server.' },
  { id: 'supplier_payment', label: 'Pay a supplier', policy: 'safeguarded', requires: 'Cash from the drawer, or a bank allowance assigned while online.' },
  { id: 'customer_collection', label: 'Collect money a customer owes', policy: 'safeguarded', requires: 'The customer\'s balance on this server.' },
  { id: 'goods_receiving', label: 'Purchase orders and goods receiving', policy: 'safeguarded', requires: 'Recorded locally; supplier balances reconcile after sync.' },
  { id: 'bank_transaction', label: 'Bank deposits and transfers', policy: 'safeguarded', requires: 'An allowance assigned while online.' },
  { id: 'permission_change', label: 'Change staff roles or permissions', policy: 'restricted', reason: 'Roles are central: a change made offline could conflict with one made online.' },
  { id: 'account_recovery', label: 'Customer account recovery', policy: 'restricted', reason: 'Security-sensitive and owned by the cloud.' },
  { id: 'online_payment_approval', label: 'Approve an online payment', policy: 'restricted', reason: 'Payment verification is done on the cloud.' },
  { id: 'price_change', label: 'Change prices', policy: 'restricted', reason: 'Prices are central master data. Drafts are allowed.' },
  { id: 'product_delete', label: 'Delete products permanently', policy: 'restricted', reason: 'The catalog is central.' },
  { id: 'financial_config', label: 'Change accounts, tax or payment settings', policy: 'restricted', reason: 'Shared financial configuration is central.' },
  { id: 'authority_transfer', label: 'Move inventory authority to another server', policy: 'restricted', reason: 'Needs both servers, or a fenced and verified failover.' },
  { id: 'destructive_db', label: 'Restore, reset or delete the database', policy: 'restricted', reason: 'Would break synchronisation checkpoints.' },
];

const byDomain = new Map(DATA_OWNERSHIP.map((row) => [row.domain, row]));
const byCapability = new Map(OFFLINE_CAPABILITIES.map((row) => [row.id, row]));

export const ownershipOf = (domain) => byDomain.get(domain) || null;
export const offlineCapability = (id) => byCapability.get(id) || null;

/**
 * May a server with this role write records of this domain?
 * standalone owns everything. central and versioned data are writable on both
 * (central edits made on the shop are routed to the cloud when it is reachable).
 */
export function mayWrite(role, domain) {
  if (role === 'standalone') return true;
  const row = byDomain.get(domain);
  if (!row) return false;
  if (row.owner === 'versioned' || row.owner === 'node' || row.owner === 'derived') return true;
  if (row.owner === 'central') return role === 'cloud';
  return row.owner === role;
}

/** May a server with this role issue numbers from this series? */
export function mayIssueDocumentNumber(role, type) {
  if (role === 'standalone') return true;
  const series = DOCUMENT_SERIES[type];
  return Boolean(series) && series.owner === role;
}

/** Can the operation run while the servers are disconnected? */
export function offlineDecision(id) {
  const row = byCapability.get(id);
  if (!row) return { allowed: false, policy: 'restricted', reason: 'Unknown operation.' };
  if (row.policy === 'restricted') return { allowed: false, policy: row.policy, reason: row.reason };
  return { allowed: true, policy: row.policy, requires: row.requires || null };
}
