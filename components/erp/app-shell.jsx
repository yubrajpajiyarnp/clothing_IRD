'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Activity, ArrowLeftRight, ArrowRightLeft, Award, BadgePercent, BarChart3, Banknote, BellRing, Volume2,
  BookOpen, Boxes, Building2, CalendarCheck2, CalendarClock, CalendarHeart, ChevronDown, ClipboardCheck, ClipboardList,
  Coins, Command, Contact, FileSearch, FileText, FolderOpen, Gauge, Globe, Inbox, Landmark, LayoutDashboard, NotebookText, Plug,
  Menu, MessageCircle, Package, PackageCheck, PackagePlus, PiggyBank, Plus, Printer, Receipt, ReceiptText, Scale, ScanBarcode, ScrollText,
  Search, Settings, ShieldCheck, Store, ShoppingCart, SlidersHorizontal, Tag, TrendingUp, Undo2,
  Users, Wallet, WalletCards, Wrench, X, Moon, Sun, PanelLeftClose, PanelLeftOpen, AlertTriangle, BellDot,
  Network, MapPin, Warehouse, History, UserCog, Waypoints,
  Truck, GitCompareArrows,
} from 'lucide-react';
import EntitySearch from '@/components/commerce/entity-search';
import CashCountGate from '@/components/cash-count/cash-count-gate';
import LogoutButton from '@/components/ui/logout-button';
import { useAuth } from '@/lib/auth-context';
import { useCapabilities } from '@/lib/use-capabilities';
import { apiJson } from '@/lib/authed-fetch';
import { releaseNotesPath, useUnreadRelease } from '@/lib/release-notes';
import { permissionForStaffPath } from '@/lib/staff-access-policy';
import { KeyboardProvider, useScan, useShortcut } from './keyboard';
import SupportWidget from '@/components/support/support-widget.jsx';
import { NotificationProvider } from '@/components/notifications/notification-provider.jsx';
import { NotificationBell, SoundboxToggle } from '@/components/notifications/notification-bell.jsx';
import { BranchSwitcher, LocationNotice, useLocationScope } from '@/components/locations/location-switcher.jsx';

/*
 * Monochrome professional navigation: neutral rows, uppercase group labels,
 * one accent for the active page. Colour is reserved for status, not
 * decoration. Collapses to a 5rem icon rail.
 */
const SHOP_LOGO = '/storefront/99-shop-by-shahana-logo.jpg';

// Pages that work per branch for staff who do not cover every branch (lib/locations/branch.js).
const BRANCH_PAGES = /^\/(admin|cashier)\/(billing|pos|retail-sales-history|cash-drawer|retail-registers|locations)(\/|$)/;

// Entries without `items` render as standalone rows, as in the reference.
// `advanced` items stay out of the everyday menu until "Show all tools" is on;
// they are still reachable from Ctrl+K search and stay visible while open.
// Sidebar department strips (presentation only). Colours live in one map in
// app/globals.css keyed by data-dept = navSlug(group name); icons here.
const navSlug = (name) => String(name).toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const DEPT_ICONS = {
  sell: ShoppingCart, catalog: Package, inventory: Boxes, purchasing: Truck, customers: Users, finance: Wallet,
  accounting: BookOpen, insights: BarChart3, people: Contact, 'locations-franchises': Network, settings: Settings,
};

const adminNav = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Billing', href: '/admin/billing', icon: Receipt },
  { name: 'Needs attention', href: '/admin/retail-attention', icon: BellRing },
  { name: 'Notifications', href: '/admin/notifications', icon: BellDot },
  { name: 'Sell', items: [
    { name: 'Sales', href: '/admin/retail-sales-history', icon: ReceiptText },
    { name: 'Returns', href: '/admin/retail-returns', icon: Undo2 },
    { name: 'Online orders', href: '/admin/retail-online-orders', icon: Inbox, permission: 'retail_online_orders.view' },
    { name: 'Transactions', href: '/admin/retail-transactions', icon: ArrowRightLeft, advanced: true },
  ] },
  // Products is the hub: labels, variants and the bulk editor open from there.
  { name: 'Catalog', items: [
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Categories & brands', href: '/admin/products/setup', icon: FolderOpen },
    { name: 'Offers & bundles', href: '/admin/retail-promotions', icon: BadgePercent },
    { name: 'Special prices', href: '/admin/products/pricing', icon: Tag, advanced: true },
  ] },
  { name: 'Inventory', items: [
    { name: 'Stock', href: '/admin/retail-inventory', icon: Boxes },
    { name: 'Movements', href: '/admin/retail-inventory-movements', icon: ClipboardList, advanced: true },
    { name: 'Counts', href: '/admin/retail-stock-counts', icon: ClipboardCheck },
    { name: 'Transfers', href: '/admin/retail-transfers', icon: ArrowLeftRight, advanced: true },
    { name: 'Clubbing', href: '/admin/retail-clubbing', icon: Waypoints, roles: ['admin', 'manager'], advanced: true },
    { name: 'Tracking', href: '/admin/retail-inventory-tracking', icon: ScanBarcode, advanced: true },
    { name: 'Adjustments', href: '/admin/retail-inventory-ops', icon: SlidersHorizontal, advanced: true },
    { name: 'Replenishment', href: '/admin/retail-replenishment', icon: PackagePlus, advanced: true },
    { name: 'Stock reports', href: '/admin/retail-inventory-reports', icon: Gauge },
  ] },
  { name: 'Purchasing', items: [
    { name: 'Suppliers', href: '/admin/retail-suppliers', icon: Building2 },
    { name: 'Purchase orders', href: '/admin/retail-purchase-orders', icon: ShoppingCart, advanced: true },
    { name: 'Purchases', href: '/admin/retail-goods-receipts', icon: PackageCheck },
    { name: 'Purchase returns', href: '/admin/retail-purchase-returns', icon: Undo2, advanced: true },
    { name: 'Payables', href: '/admin/accounts-payable', icon: Receipt, advanced: true },
  ] },
  { name: 'Customers', items: [
    { name: 'Customers', href: '/admin/retail-customers', icon: Users },
    { name: 'Receivables', href: '/admin/retail-receivables', icon: Receipt },
    { name: 'Payment reminders', href: '/admin/retail-reminders', icon: MessageCircle, advanced: true },
    { name: 'Loyalty program', href: '/admin/retail-loyalty', icon: Award, advanced: true },
    { name: 'After-sales', href: '/admin/retail-after-sales', icon: Wrench, advanced: true },
  ] },
  { name: 'Finance', items: [
    { name: 'Finance overview', href: '/admin/retail-finance', icon: Gauge, advanced: true },
    { name: 'Registers & cash', href: '/admin/retail-registers', icon: CalendarClock },
    { name: 'Compare', href: '/admin/finance-compare', icon: GitCompareArrows, roles: ['admin', 'accountant'] },
    { name: 'Cash variance review', href: '/admin/retail-cash-variances', icon: Banknote, roles: ['admin', 'manager'], advanced: true },
    { name: 'Expenses', href: '/admin/expenses', icon: Wallet },
    { name: 'Expense categories', href: '/admin/expense-categories', icon: FolderOpen, advanced: true },
    { name: 'Business funding', href: '/admin/business-funding', icon: PiggyBank, advanced: true },
    { name: 'Savings & deposits', href: '/admin/savings', icon: PiggyBank, advanced: true },
    { name: 'Cash exchange', href: '/admin/cash-exchange', icon: ArrowRightLeft, advanced: true },
  ] },
  { name: 'Accounting', items: [
    { name: 'Chart of accounts', href: '/admin/chart-of-accounts', icon: BookOpen, advanced: true },
    { name: 'General ledger', href: '/admin/general-ledger', icon: ScrollText, advanced: true },
    { name: 'Cash book', href: '/admin/cash-book', icon: Coins, advanced: true },
    { name: 'Bank book', href: '/admin/bank-book', icon: Landmark, advanced: true },
    { name: 'Banking', href: '/admin/bank', icon: Landmark, advanced: true },
    { name: 'Bank reconciliation', href: '/admin/bank-reconciliation', icon: ClipboardCheck, advanced: true },
    { name: 'Statements', href: '/admin/financial-reports', icon: FileText, advanced: true },
    { name: 'Retail reconciliation', href: '/admin/retail-reconciliation', icon: Scale, advanced: true },
  ] },
  { name: 'Insights', items: [
    { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
    { name: 'Retail analytics', href: '/admin/retail-analytics', icon: TrendingUp, advanced: true },
    { name: 'Operations intelligence', href: '/admin/retail-operations', icon: Activity, advanced: true },
    { name: 'Daily summary', href: '/admin/summary-report', icon: ScrollText },
  ] },
  { name: 'People', items: [
    { name: 'Staff', href: '/admin/employees', icon: Users },
    { name: 'Departments', href: '/admin/hrm/departments', icon: Building2, advanced: true },
    { name: 'Designations', href: '/admin/hrm/designations', icon: Contact, advanced: true },
    { name: 'Attendance', href: '/admin/hrm/attendance', icon: CalendarCheck2, advanced: true },
    { name: 'Holidays', href: '/admin/hrm/holidays', icon: CalendarHeart, advanced: true },
    { name: 'Payroll', href: '/admin/payroll', icon: WalletCards },
    { name: 'Staff performance', href: '/admin/employee-performance', icon: TrendingUp, advanced: true },
  ] },
  // Shown by role: the locations API scopes and re-checks every call (roleGate skips the specialist permission map).
  { name: 'Locations & franchises', items: [
    { name: 'Locations overview', href: '/admin/locations', icon: Network, roles: ['admin', 'manager'], roleGate: true },
    { name: 'Inter-Branch Transactions', href: '/admin/locations/inter-branch', icon: ArrowRightLeft, roles: ['admin', 'manager'], roleGate: true },
    { name: 'Manage locations', href: '/admin/locations/manage', icon: Store, roles: ['admin', 'manager'], roleGate: true, advanced: true },
    { name: 'Franchise operators', href: '/admin/locations/franchises', icon: Building2, roles: ['admin', 'manager'], roleGate: true, advanced: true },
    { name: 'Regions', href: '/admin/locations/regions', icon: MapPin, roles: ['admin', 'manager'], roleGate: true, advanced: true },
    { name: 'Warehouses', href: '/admin/locations/warehouses', icon: Warehouse, roles: ['admin', 'manager'], roleGate: true, advanced: true },
    { name: 'Staff location access', href: '/admin/locations/access', icon: UserCog, roles: ['admin', 'manager'], roleGate: true, advanced: true },
    { name: 'Companies & brands', href: '/admin/locations/companies', icon: Building2, roles: ['admin', 'manager'], roleGate: true, advanced: true },
    { name: 'Location history', href: '/admin/locations/history', icon: History, roles: ['admin', 'manager'], roleGate: true, advanced: true },
  ] },
  { name: 'Website', href: '/admin/website', icon: Globe },
  { name: 'Online store', href: '/admin/products/storefront', icon: Store, advanced: true },
  { name: 'Audit', href: '/admin/retail-audit', icon: FileSearch, advanced: true },
  { name: 'Staff permissions', href: '/admin/permissions', icon: ShieldCheck, advanced: true },
  { name: 'Printer', href: '/admin/printer', icon: Printer },
  { name: 'Settings', items: [
    { name: 'General settings', href: '/admin/settings', icon: Settings },
    { name: 'Integration', href: '/admin/integrations', icon: Plug, roles: ['admin'] },
    { name: 'Notification settings', href: '/admin/notification-settings', icon: Volume2, roles: ['admin'], advanced: true },
    { name: 'System Switch', href: '/admin/system-switch', icon: ShieldCheck, roles: ['admin'] },
  ] },
  { name: 'Release Notes', href: releaseNotesPath, icon: NotebookText, roles: ['admin'] },
];

// Cashier entries mirror lib/staff-access-policy.js keys, so a link is shown
// exactly when the page itself would open. The everyday cashier menu is five
// items; anything else the role may open sits behind "Show all tools".
const cashierNav = [
  { name: 'Dashboard', href: '/cashier/dashboard', icon: LayoutDashboard, permission: 'dashboard.view', advanced: true },
  { name: 'Billing', href: '/cashier/billing', icon: Receipt, permission: 'retail_pos.use' },
  { name: 'Notifications', href: '/cashier/notifications', icon: BellDot, permission: 'retail_pos.use' },
  { name: 'Sell', items: [
    { name: 'Sales', href: '/cashier/retail-sales-history', icon: ReceiptText, permission: 'retail_sale.view' },
    { name: 'Online orders', href: '/cashier/retail-online-orders', icon: Inbox, permission: 'retail_online_orders.view', advanced: true },
    { name: 'Transactions', href: '/cashier/retail-transactions', icon: ArrowRightLeft, permission: 'retail_sale.view', advanced: true },
  ] },
  { name: 'Catalog', items: [
    { name: 'Products', href: '/cashier/products', icon: Package, permission: 'catalog.view', advanced: true },
    { name: 'Categories & brands', href: '/cashier/categories', icon: FolderOpen, permission: 'catalog.manage', advanced: true },
  ] },
  { name: 'Inventory', items: [
    { name: 'Stock lookup', href: '/cashier/retail-stock', icon: Boxes, permission: 'catalog.view' },
  ] },
  { name: 'Purchasing', items: [
    { name: 'Goods receipts', href: '/cashier/purchases', icon: PackageCheck, permission: 'retail_purchasing.grn.receive', advanced: true },
  ] },
  { name: 'Customers', href: '/cashier/customers', icon: Users, permission: 'customers.access' },
  { name: 'Finance', items: [
    { name: 'Registers & cash', href: '/cashier/retail-registers', icon: CalendarClock, permission: 'business_days.view' },
    { name: 'Expenses', href: '/cashier/expenses', icon: Wallet, permission: 'expenses.manage', advanced: true },
    { name: 'Expense categories', href: '/cashier/expense-categories', icon: FolderOpen, permission: 'expense_categories.manage', advanced: true },
    { name: 'Business funding', href: '/cashier/business-funding', icon: PiggyBank, permission: 'business_funding.manage', advanced: true },
    { name: 'Savings & deposits', href: '/cashier/savings', icon: PiggyBank, permission: 'savings.manage', advanced: true },
    { name: 'Cash exchange', href: '/cashier/cash-exchange', icon: ArrowRightLeft, permission: 'cash_exchange.manage', advanced: true },
  ] },
  { name: 'Accounting', items: [
    { name: 'Cash book', href: '/cashier/cash-book', icon: Coins, permission: 'general_ledger.view', advanced: true },
    { name: 'Bank book', href: '/cashier/bank-book', icon: Landmark, permission: 'general_ledger.view', advanced: true },
  ] },
  { name: 'Reports', href: '/cashier/reports', icon: BarChart3, permission: 'reports.view', advanced: true },
  { name: 'Website', href: '/cashier/website', icon: Globe, permission: 'cms.manage', advanced: true },
  { name: 'People', items: [
    { name: 'Staff', href: '/cashier/employees', icon: Users, permission: 'employees.manage', advanced: true },
    { name: 'Departments', href: '/cashier/hrm/departments', icon: Building2, permission: 'hrm.departments.manage', advanced: true },
    { name: 'Designations', href: '/cashier/hrm/designations', icon: Contact, permission: 'hrm.designations.manage', advanced: true },
    { name: 'Attendance', href: '/cashier/hrm/attendance', icon: CalendarCheck2, permission: 'hrm.attendance.manage', advanced: true },
    { name: 'Holidays', href: '/cashier/hrm/holidays', icon: CalendarHeart, permission: 'hrm.holidays.manage', advanced: true },
    { name: 'Payroll', href: '/cashier/payroll', icon: WalletCards, permission: 'payroll.view', advanced: true },
    { name: 'Staff performance', href: '/cashier/employee-performance', icon: TrendingUp, permission: 'employee_performance.view', advanced: true },
  ] },
  { name: 'Printer', href: '/cashier/printer', icon: Printer, permission: 'settings.manage' },
];

const specialistPagePermissions = {
  '/admin/retail-transactions': ['retail_sale.view','retail_inventory.view','retail_purchasing.po.create','general_ledger.view'],
  '/admin/dashboard': 'dashboard.view',
  '/admin/retail-attention': 'dashboard.view',
  // Every specialist sees the notifications their own permissions allow.
  '/admin/notifications': ['retail_sale.view', 'customer_ledger.access', 'supplier_ledger.access', 'expenses.manage', 'retail_online_orders.view', 'customers.access'],
  '/admin/billing': 'retail_pos.use',
  '/admin/retail-sales-history': 'retail_sale.view',
  '/admin/retail-online-orders':'retail_online_orders.view',
  '/admin/retail-returns': 'retail_return.create',
  '/admin/retail-inventory': 'retail_inventory.view',
  '/admin/retail-inventory-movements': 'retail_inventory.view',
  '/admin/retail-inventory-tracking': 'retail_inventory.view',
  '/admin/retail-stock-counts': 'retail_inventory.view',
  '/admin/retail-transfers': 'retail_inventory.view',
  '/admin/retail-clubbing': 'retail_inventory.view',
  '/admin/retail-inventory-ops': 'retail_inventory.adjust',
  '/admin/retail-replenishment': 'retail_purchasing.po.create',
  '/admin/retail-purchase-orders': 'retail_purchasing.po.create',
  '/admin/retail-goods-receipts': 'retail_purchasing.grn.receive',
  '/admin/retail-purchase-returns': 'retail_purchasing.return.create',
  '/admin/retail-suppliers': 'retail_purchasing.view_cost',
  '/admin/customers': 'customers.access',
  '/admin/retail-customers': 'customers.access',
  '/admin/retail-after-sales': 'warranty.view',
  '/admin/retail-operations': 'operations.view',
  '/admin/retail-receivables': 'customer_ledger.access',
  '/admin/retail-reminders': 'customer_ledger.access',
  '/admin/accounts-receivable': 'customer_ledger.access',
  '/admin/accounts-payable': 'supplier_ledger.access',
  '/admin/business-days': 'business_days.view',
  '/admin/retail-registers': 'business_days.view',
  '/admin/retail-cash-variances': 'business_days.view',
  '/admin/retail-finance': 'finance_dashboard.access',
  '/admin/cash-drawer': 'cash_drawer.manage',
  '/admin/expenses': 'expenses.manage',
  '/admin/bank': 'bank.access',
  '/admin/bank-reconciliation': 'bank_reconciliation.access',
  '/admin/chart-of-accounts': 'chart_of_accounts.access',
  '/admin/general-ledger': 'general_ledger.view',
  '/admin/cash-book': 'general_ledger.view',
  '/admin/bank-book': 'general_ledger.view',
  '/admin/retail-journals': 'general_ledger.view',
  '/admin/financial-reports': 'financial_reports.access',
  '/admin/finance-compare': 'financial_reports.access',
  '/admin/retail-reconciliation': 'general_ledger.view',
  '/admin/retail-analytics': 'retail_analytics.view',
};
const hasPagePermission = (can, permission) => !!permission && (Array.isArray(permission) ? permission.some(can) : can(permission));
const specialistPermissionForPath = (path) => Object.entries(specialistPagePermissions)
  .sort((a, b) => b[0].length - a[0].length)
  .find(([prefix]) => path === prefix || path?.startsWith(`${prefix}/`))?.[1];

// Header title for routes reached from inside a page rather than the sidebar.
const aliases = [
  ['/admin/pos', 'Billing'], ['/admin/cash-', 'Finance'],
  ['/admin/finance-dashboard', 'Finance'], ['/admin/retail-journals', 'Accounting'],
  ['/cashier/pos', 'Billing'],
];

const pathOf = (href) => href.split('?')[0];
const matches = (pathname, href) => pathname === pathOf(href) || pathname?.startsWith(`${pathOf(href)}/`);

function ShellContent({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { role, capabilities, loading: capabilityLoading, can } = useCapabilities();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [savedExpanded, setSavedExpanded] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  // Billing opens on the icon rail, without touching
  // the saved preference; expanding it there lasts until the page changes.
  const [wideChoice, setWideChoice] = useState(null);
  const wideRoute = /^\/(admin|cashier)\/billing(\/|$)/.test(pathname || '');
  const sidebarExpanded = wideRoute ? wideChoice?.path === pathname && wideChoice.expanded : savedExpanded;
  // Accordion: the user's choice holds on the page where it was made; any
  // other page opens the group that contains it.
  const [groupChoice, setGroupChoice] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [day, setDay] = useState(null);
  const [statusError, setStatusError] = useState(false);
  const desktopNavRef = useRef(null);
  const isCashier = pathname?.startsWith('/cashier');
  const unreadRelease = useUnreadRelease(!isCashier && user?.role === 'admin' ? user.id : null);
  const isSpecialist = ['inventory_staff', 'purchasing_staff', 'accountant', 'manager'].includes(user?.role);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const expanded = localStorage.getItem('shop99_sidebar_expanded');
        if (expanded != null) setSavedExpanded(expanded === 'true');
        setShowAdvanced(localStorage.getItem('shop99_nav_advanced') === 'true');
        const choice = JSON.parse(localStorage.getItem('shop99_sidebar_group') || 'null');
        if (choice && typeof choice === 'object') setGroupChoice(choice);
        if (desktopNavRef.current) desktopNavRef.current.scrollTop = Number(sessionStorage.getItem('shop99_sidebar_scroll') || 0);
      } catch { /* Storage is optional; navigation remains usable. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const toggleSidebar = () => {
    if (wideRoute) return setWideChoice({ path: pathname, expanded: !sidebarExpanded });
    setSavedExpanded((current) => {
      const next = !current;
      try { localStorage.setItem('shop99_sidebar_expanded', String(next)); } catch {}
      return next;
    });
  };

  useEffect(() => {
    if (authLoading) return;
    const allowed = user && (isCashier ? ['admin', 'cashier'].includes(user.role) : user.role === 'admin' || ['inventory_staff', 'purchasing_staff', 'accountant', 'manager'].includes(user.role));
    if (!allowed && (user || !localStorage.getItem('pos_token'))) router.replace('/login');
  }, [authLoading, isCashier, router, user]);

  const refreshDay = useCallback(() => {
    apiJson('/api/admin/business-days?view=context')
      .then((value) => { setDay(value); setStatusError(false); })
      .catch(() => setStatusError(true));
  }, []);
  useEffect(() => {
    if (!user) return undefined;
    refreshDay();
    window.addEventListener('focus', refreshDay);
    return () => window.removeEventListener('focus', refreshDay);
  }, [pathname, refreshDay, user]);

  const locationScope = useLocationScope(!!user);
  // Unsaved typing in the page: switching branch remounts it, so ask first.
  const pageDirtyRef = useRef(false);
  useEffect(() => { pageDirtyRef.current = false; }, [pathname, locationScope.version]);
  // Staff who do not cover every branch cannot use the modules not split by branch yet (the server
  // refuses them); the menu then lists what works for their branch. Hiding is a convenience, not the control.
  const mainStoreModules = locationScope.state?.legacy_modules !== false;
  const navEntries = useMemo(() => {
    const allowed = (item) => (item.roleGate ? item.roles.includes(role) : (!item.roles || item.roles.includes(role)) && (isSpecialist
      ? !!specialistPagePermissions[item.href] && hasPagePermission(can, specialistPagePermissions[item.href])
      : !item.permission || can(item.permission)));
    const usable = (item) => allowed(item) && (mainStoreModules || BRANCH_PAGES.test(item.href));
    return (isCashier ? cashierNav : adminNav).map((entry) => {
      if (!entry.items) return usable(entry) ? entry : null;
      const items = entry.items.filter(usable);
      return items.length ? { ...entry, items } : null;
    }).filter(Boolean);
  }, [can, isCashier, isSpecialist, mainStoreModules, role]);

  const allItems = useMemo(() => navEntries.flatMap((entry) => entry.items || [entry]), [navEntries]);
  // Longest match, so /admin/products does not light up on /admin/products/pricing.
  const activeHref = useMemo(() => allItems.map((item) => item.href).filter((href) => matches(pathname, href))
    .sort((a, b) => b.length - a.length)[0] || null, [allItems, pathname]);
  // Specialist roles already see only their own permitted pages, so the simple menu is for owner and cashier.
  const simpleMenu = !showAdvanced && ['admin', 'cashier'].includes(role);
  const visibleEntries = useMemo(() => {
    const keep = (item) => !simpleMenu || !item.advanced || item.href === activeHref;
    return navEntries.map((entry) => {
      if (!entry.items) return keep(entry) ? entry : null;
      const items = entry.items.filter(keep);
      return items.length ? { ...entry, items } : null;
    }).filter(Boolean);
  }, [activeHref, navEntries, simpleMenu]);
  // Rail mode keeps each item's department so its icon keeps the department colour.
  const flatItems = useMemo(() => visibleEntries.flatMap((entry) => (entry.items ? entry.items.map((item) => ({ ...item, dept: navSlug(entry.name) })) : [entry])), [visibleEntries]);
  const hiddenCount = allItems.length - flatItems.length;
  const toggleAdvanced = () => setShowAdvanced((current) => {
    try { localStorage.setItem('shop99_nav_advanced', String(!current)); } catch {}
    return !current;
  });
  const activeEntry = navEntries.find((entry) => entry.items ? entry.items.some((item) => item.href === activeHref) : entry.href === activeHref);
  const activeItem = allItems.find((item) => item.href === activeHref);
  const aliasName = aliases.find(([prefix]) => pathname?.startsWith(prefix))?.[1];
  const openGroup = groupChoice?.path === pathname ? groupChoice.group : activeEntry?.items ? activeEntry.name : null;
  const toggleGroup = (name) => {
    const next = { group: openGroup === name ? null : name, path: pathname };
    setGroupChoice(next);
    try { localStorage.setItem('shop99_sidebar_group', JSON.stringify(next)); } catch {}
  };

  const pagePermission = isCashier ? permissionForStaffPath(pathname) : null;
  const locationsPage = pathname === '/admin/locations' || pathname?.startsWith('/admin/locations/');
  const specialistPermission = isSpecialist ? specialistPermissionForPath(pathname) : null;
  const denied = (role === 'cashier' && pagePermission && !capabilities[pagePermission]) ||
    (isSpecialist && !(role === 'manager' && locationsPage) && (!specialistPermission || !hasPagePermission(can,specialistPermission)));

  const openCommand = useCallback(() => setCommandOpen(true), []);
  useShortcut('mod+k', openCommand, { allowInField: true });
  // A scan on a page with no use for it opens Billing with the item added.
  // Not while a dialog is open, so a half-filled form is never thrown away.
  useScan((code) => {
    const billing = isCashier ? '/cashier/billing' : '/admin/billing';
    if (pathname === billing || document.querySelector('[role="dialog"]')) return;
    if (role !== 'admin' && !can('retail_pos.use')) return;
    router.push(`${billing}?scan=${encodeURIComponent(code)}`);
  }, { fallback: true });

  // The New menu is a <details>; it closes on a click outside it, on Esc, and after a pick.
  const newMenuRef = useRef(null);
  const closeNewMenu = () => { if (newMenuRef.current) newMenuRef.current.open = false; };
  useEffect(() => {
    const outside = (event) => { if (newMenuRef.current?.open && !newMenuRef.current.contains(event.target)) closeNewMenu(); };
    const escape = (event) => { if (event.key === 'Escape') closeNewMenu(); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);

  if (authLoading || capabilityLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center bg-gray-50" role="status">
      <div className="text-center"><div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-4 border-gray-900" /><p className="text-gray-600">Loading workspace…</p></div>
    </div>;
  }
  if (denied) {
    return <main className="min-h-screen bg-gray-50 px-4 py-16">
      <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <ShieldCheck className="mx-auto h-10 w-10 text-gray-400" />
        <h1 className="mt-4 text-xl font-bold text-gray-950">Access restricted</h1>
        <p className="mt-2 text-sm leading-6 text-gray-600">Your role does not have permission to open this area. Ask an administrator to enable it under Staff permissions.</p>
        <Link href={flatItems[0]?.href || (isCashier ? '/cashier/dashboard' : '/admin/dashboard')} className="mt-6 inline-block rounded-xl bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800">Return to your workspace</Link>
      </div>
    </main>;
  }

  const quickCreates = [
    { label: 'Create sale', href: isCashier ? '/cashier/billing' : '/admin/billing', permission: 'retail_pos.use' },
    ...(!isCashier ? [{ label: 'Add product', href: '/admin/products' }, { label: 'Add customer', href: '/admin/customers' }, { label: 'Receive stock', href: '/admin/retail-goods-receipts' }, { label: 'Record expense', href: '/admin/expenses' }] : []),
  ].filter((item) => isSpecialist ? !!specialistPagePermissions[item.href] && hasPagePermission(can,specialistPagePermissions[item.href])
    : role === 'admin' || !item.permission || can(item.permission));
  const panelTitle = isCashier ? 'Cashier Station' : user.role === 'admin' ? 'Admin Panel' : 'Staff Workspace';

  const renderNavigation = (mobile = false) => {
    const showLabels = mobile || sidebarExpanded;
    const renderItem = (item) => {
      const isActive = item.href === activeHref;
      const hasUpdate = item.href === releaseNotesPath && unreadRelease;
      const Icon = item.icon;
      return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
        aria-label={hasUpdate ? `${item.name}, new update` : showLabels ? undefined : item.name} title={showLabels ? undefined : item.name} aria-current={isActive ? 'page' : undefined}
        data-nav={navSlug(item.name)} data-dept={item.dept || undefined}
        className={`erp-nav-item${showLabels ? '' : ' erp-nav-item--rail'}${hasUpdate ? ' relative' : ''}`}>
        <Icon aria-hidden />
        {showLabels && <span className="min-w-0 flex-1 truncate">{item.name}</span>}
        {hasUpdate && (showLabels
          ? <span aria-hidden className="erp-nav-badge">New</span>
          : <span aria-hidden className="erp-nav-dot" />)}
      </Link>;
    };
    return <>
      <div className="erp-sidebar__head flex h-16 shrink-0 items-center justify-between gap-2 px-4">
        {showLabels && <div className="erp-brand"><img src={SHOP_LOGO} alt="" /><div className="min-w-0"><strong>99 Shop</strong><small>{panelTitle}</small></div></div>}
        {mobile
          ? <Dialog.Close className="erp-icon-button" aria-label="Close navigation"><X aria-hidden /></Dialog.Close>
          : <button type="button" onClick={toggleSidebar} aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={sidebarExpanded}
              title={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'} className="erp-icon-button shrink-0">
              {sidebarExpanded ? <PanelLeftClose aria-hidden /> : <PanelLeftOpen aria-hidden />}
            </button>}
      </div>
      {locationScope.state && <div className={`erp-branch-slot${showLabels ? '' : ' is-rail'}`}>
        <BranchSwitcher state={locationScope.state} rail={!showLabels} isDirty={() => pageDirtyRef.current}
          change={async (value) => { const next = await locationScope.change(value); setMobileOpen(false); return next; }} />
      </div>}
      <nav ref={mobile ? undefined : desktopNavRef} aria-label="Retail workspaces" className="flex-1 space-y-0.5 overflow-y-auto overscroll-contain p-3"
        onScroll={mobile ? undefined : (event) => { try { sessionStorage.setItem('shop99_sidebar_scroll', String(event.currentTarget.scrollTop)); } catch {} }}>
        {showLabels ? visibleEntries.map((entry) => {
          if (!entry.items) return renderItem(entry);
          const expanded = openGroup === entry.name;
          const groupId = `${mobile ? 'mobile' : 'desktop'}-nav-${entry.name.toLowerCase()}`;
          // Presentation only: mark the open group and the group holding the current page.
          const holdsActive = entry.items.some((item) => item.href === activeHref);
          const dept = navSlug(entry.name);
          const DeptIcon = DEPT_ICONS[dept];
          return <div key={entry.name} data-dept={dept} className={`erp-nav-group${expanded ? ' is-open' : ''}${holdsActive ? ' has-active' : ''}`}>
            <button type="button" onClick={() => toggleGroup(entry.name)} aria-expanded={expanded} aria-controls={groupId}>
              {DeptIcon && <DeptIcon aria-hidden className="erp-nav-group__icon" />}
              <span className="flex-1">{entry.name}</span>
              <ChevronDown aria-hidden className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
            </button>
            {expanded && <div id={groupId} className="erp-nav-sub mt-0.5 space-y-0.5">{entry.items.map((item) => renderItem({ ...item, dept }))}</div>}
          </div>;
        }) : flatItems.map((item) => renderItem(item))}
      </nav>
      <div className="erp-sidebar__foot shrink-0 p-3">
        {showLabels && ['admin', 'cashier'].includes(role) && (hiddenCount > 0 || showAdvanced) && <button type="button" role="switch" aria-checked={showAdvanced} onClick={toggleAdvanced}
          className="erp-tools-toggle mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium">
          <span className={`erp-tools-switch relative h-5 w-9 shrink-0 rounded-full transition-colors${showAdvanced ? ' is-on' : ''}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${showAdvanced ? 'left-[1.125rem]' : 'left-0.5'}`} /></span>
          <span className="min-w-0 flex-1">{showAdvanced ? 'Showing all tools' : `Show all tools (${hiddenCount} more)`}</span>
        </button>}
        {showLabels && <p className="erp-sidebar__user truncate px-3 pb-1 text-xs"><span className="font-semibold">{user.full_name || user.username}</span> · <span className="capitalize">{String(user.role).replace('_', ' ')}</span></p>}
        <LogoutButton onLogout={logout} variant="sidebar" label="Logout" iconOnly={!showLabels} className={`erp-logout${showLabels ? '' : ' justify-center space-x-0 px-2'}`} />
      </div>
    </>;
  };

  return <NotificationProvider portal={isCashier ? 'cashier' : 'admin'}><div className={`erp-app${sidebarExpanded ? '' : ' erp-app--rail'}`}>
    {/* React hoists these into <head>; staff-only, so the storefront never pays for Inter. */}
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" precedence="default" />
    <a className="erp-skip-link" href="#erp-main">Skip to content</a>
    <aside className="erp-sidebar">{renderNavigation()}</aside>
    <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}><Dialog.Portal><Dialog.Overlay className="erp-overlay" /><Dialog.Content className="erp-mobile-nav"><Dialog.Title className="sr-only">Navigation</Dialog.Title><Dialog.Description className="sr-only">Open a permitted retail workspace or view.</Dialog.Description>{renderNavigation(true)}</Dialog.Content></Dialog.Portal></Dialog.Root>
    <div className="erp-stage">
      <header className="erp-global-header">
        <button className="erp-icon-button erp-menu-button" type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu /></button>
        <div className="erp-title"><strong>{activeEntry?.name || aliasName || 'Retail'}</strong>{activeEntry?.items && activeItem && <><span aria-hidden>/</span><small>{activeItem.name}</small></>}</div>
        <button type="button" className="erp-command-trigger" onClick={openCommand}><Search /><span>Search or run a command</span><kbd>Ctrl K</kbd></button>
        {(() => {
          const label = statusError ? 'Status unavailable' : day?.activeSession ? 'Register open' : 'Register closed';
          const content = <><span aria-hidden /><div><strong>{label}</strong>{day?.current && <small>{day.current.business_date}{day.activeSession ? ` · Session ${day.activeSession.session_number}` : ''}</small>}</div></>;
          const className = `erp-day-status ${day?.activeSession ? 'is-open' : 'is-closed'}`;
          // Opens Registers & cash, where the register is opened and closed.
          return role === 'admin' || can('business_days.view')
            ? <Link href={`${isCashier ? '/cashier' : '/admin'}/retail-registers`} className={className} aria-label={`${label}. Open or close the register`} title={statusError ? 'Status could not be refreshed' : 'Open or close the register'}>{content}</Link>
            : <div role="status" aria-label={label} className={className}>{content}</div>;
        })()}
        <SoundboxToggle />
        <NotificationBell />
        <ColorModeToggle />
        {!isCashier && <Link className="erp-icon-button" href="/admin/retail-attention" aria-label="Attention center" title="Attention center"><AlertTriangle /></Link>}
        <details ref={newMenuRef} className="erp-menu"><summary><Plus /> <span>New</span><ChevronDown /></summary><div>{quickCreates.map((item) => <Link key={item.label} href={item.href} onClick={closeNewMenu}>{item.label}</Link>)}</div></details>
      </header>
      <main id="erp-main" className="erp-main" tabIndex={-1}
        onInput={() => { pageDirtyRef.current = true; }} onSubmit={() => { pageDirtyRef.current = false; }}>
        <LocationNotice state={locationScope.state} pathname={pathname} />
        {/* Remounted after a branch switch so every page reloads its data for the new branch. */}
        <CashCountGate key={locationScope.version} active={isCashier && role === 'cashier'}>{children}</CashCountGate>
      </main>
    </div>
    {!isCashier && role === 'admin' && <SupportWidget key={user.id} />}
    <CommandSurface open={commandOpen} onOpenChange={setCommandOpen} navEntries={navEntries} quickCreates={quickCreates} />
  </div></NotificationProvider>;
}

/**
 * Light / dark switch for the staff workspace. The choice is stored in
 * localStorage ('theme', read by the root layout before paint on staff routes)
 * and the class is removed when the shell unmounts, so the storefront is never
 * shown in the staff colour mode.
 */
function ColorModeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      let stored = null;
      try { stored = localStorage.getItem('theme'); } catch {}
      const next = stored === 'dark';
      document.documentElement.classList.toggle('dark', next);
      setDark(next);
    });
    return () => { cancelAnimationFrame(frame); document.documentElement.classList.remove('dark'); };
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch {}
  };
  return <button type="button" className="erp-icon-button" onClick={toggle} aria-pressed={dark}
    aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
    {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
  </button>;
}

function CommandSurface({ open, onOpenChange, navEntries, quickCreates }) {
  const [query, setQuery] = useState('');
  const commands = [...quickCreates.map((item) => ({ ...item, group: 'Create' })),
    ...navEntries.flatMap((entry) => (entry.items || [entry]).map((item) => ({ ...item, group: entry.items ? entry.name : 'Go to' })))];
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? commands.filter((item) => `${item.group} ${item.label || item.name}`.toLowerCase().includes(needle))
    : commands;
  const createItems = filtered.filter((item) => item.group === 'Create');
  const goItems = filtered.filter((item) => item.group !== 'Create');
  const goGroups = goItems.reduce((map, item) => {
    const list = map.get(item.group) || [];
    list.push(item);
    map.set(item.group, list);
    return map;
  }, new Map());
  const close = () => onOpenChange(false);
  return <Dialog.Root open={open} onOpenChange={(next) => { if (!next) setQuery(''); onOpenChange(next); }}><Dialog.Portal><Dialog.Overlay className="erp-overlay" /><Dialog.Content className="erp-command"><Dialog.Title>Search</Dialog.Title><Dialog.Description>Find a product, receipt, customer, or jump to a page.</Dialog.Description><div className="erp-command-input"><Command /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, receipts, customers…" aria-label="Search commerce and commands" /></div><div className="erp-command-results">
    <EntitySearch query={query} open={open} onSelect={close} />
    {!!createItems.length && <div className="erp-command-group"><h3>Create</h3>{createItems.map((item) => <Link key={`create-${item.href}`} href={item.href} onClick={close}><span>{item.label || item.name}</span><small>Create</small></Link>)}</div>}
    {[...goGroups.entries()].map(([group, items]) => <div key={group} className="erp-command-group"><h3>{group === 'Go to' ? 'Pages' : group}</h3>{items.map((item) => <Link key={`${group}-${item.href}`} href={item.href} onClick={close}><span>{item.label || item.name}</span><small>{group === 'Go to' ? 'Page' : group}</small></Link>)}</div>)}
    {!needle && !createItems.length && !goItems.length && <p className="erp-command-empty">No pages available.</p>}
    {!!needle && !filtered.length && <p className="erp-command-empty">No matching pages. Keep typing to search records.</p>}
  </div><Dialog.Close className="erp-command-close" aria-label="Close"><X /></Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>;
}

export default function AppShell({ children }) {
  return <KeyboardProvider><ShellContent>{children}</ShellContent></KeyboardProvider>;
}
