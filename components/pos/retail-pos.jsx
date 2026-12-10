'use client';

/**
 * Retail POS.
 * Every mutation goes through /api/admin/retail-sales*, which is backed by
 * lib/retail-sales.js (checkoutSale -> issueStock -> moving-average COGS ->
 * one journal).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Banknote, Camera, CheckCircle2, CreditCard, Gift, Keyboard, LayoutGrid, Loader2, MessageCircle,
  Minus, Package, PauseCircle, PencilLine, PlayCircle, Plus, Printer, QrCode, ScanLine, ScanSearch, Search,
  SlidersHorizontal, Sparkles, Split, Tag, TicketPercent, Trash2, User, Wallet, X,
  Clock, Maximize2, ReceiptText, ShieldCheck, TriangleAlert, UserRound,
} from 'lucide-react';
import { receiptWhatsappLink } from '@/lib/whatsapp-receipt.js';
import { useCommerceSearch } from '@/components/commerce/use-commerce-search';
import { useScan, useShortcut } from '@/components/erp/keyboard';
import SerialPicker from '@/components/commerce/serial-picker';
import { ActionDrawer } from '@/components/erp/primitives';
import { useAuth } from '@/lib/auth-context';
import dynamic from 'next/dynamic';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useConfirm } from '@/components/ui/confirm';
import { apiJson } from '@/lib/authed-fetch';
import { formatCurrency } from '@/lib/currency';
import { printRetailReceipt } from '@/lib/pos-print.js';
import { afterSaleHardware, openDrawerManually } from '@/lib/hardware/after-sale.js';
import { cacheSharedHardware } from '@/lib/hardware/workstation.js';
import { isOn } from '@/lib/hardware/config.js';
import { paymentSummary } from '@/lib/commerce-payment-summary.js';
import { usePosQrRequest } from '@/components/pos/use-pos-qr';
import PosCatalog from '@/components/pos/pos-catalog';
import { toPublicImageUrl } from '@/lib/public-image-url.js';
import { registerBranchGuard } from '@/components/locations/location-switcher.jsx';
import { formatNepalTime } from '@/lib/time-utils';

const BarcodeScanner = dynamic(() => import('@/components/pos/barcode-scanner'), { ssr: false });

const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export default function RetailPos() {
  const { user } = useAuth();
  const [draftReady, setDraftReady] = useState(false);
  const [holdLabel, setHoldLabel] = useState('');
  const { addToast } = useToast();
  const { confirm } = useConfirm();
  const notify = useCallback((description, variant = 'default') => {
    addToast({ description, variant, duration: variant === 'error' ? 5000 : 3000 });
  }, [addToast]);

  const [capabilities, setCapabilities] = useState({});
  const can = (key) => !!capabilities[key];

  const [refresh, setRefresh] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [scanMode, setScanMode] = useState(null);
  const searchRef = useRef(null);
  const [searchFocused, setSearchFocused] = useState(true);
  // Full-screen product browser (F5) with its own search, so the till's search box stays free for scanning.
  const [itemsOpen, setItemsOpen] = useState(false);
  const itemsOpenRef = useRef(false);
  itemsOpenRef.current = itemsOpen;
  const [browserTerm, setBrowserTerm] = useState('');
  // Price check: scans show price and stock instead of adding to the sale.
  const [priceCheck, setPriceCheck] = useState(false);
  const [priceResult, setPriceResult] = useState(null);
  const [holdOpen, setHoldOpen] = useState(false);
  const [drawerReason, setDrawerReason] = useState(null); // null = closed
  const [flashId, setFlashId] = useState(null);

  const [selectedLine, setSelectedLine] = useState(0);
  const [lineEdit, setLineEdit] = useState(null);
  const [resultIndex, setResultIndex] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const [cart, setCart] = useState([]); // [{ local_id, variant_id, name, variant_name, sku, quantity, unit_price, discount_amount }]
  const [customer, setCustomer] = useState(null);
  const [customerQuery, setCustomerQuery] = useState('');
  const [showCustomerCreate, setShowCustomerCreate] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });
  const [customerCreateError, setCustomerCreateError] = useState('');
  const [customerCreateBusy, setCustomerCreateBusy] = useState(false);
  const customerSearch = useCommerceSearch(customerQuery, { group: 'customers', limit: 8, enabled: customerQuery.trim().length > 1 });
  const customerResults = customerQuery.trim().length > 1 ? (customerSearch.groups[0]?.results || []).map((row) => ({ ...row, name: row.title })) : [];
  useEffect(() => {
    if (!customer?.id) return;
    const controller = new AbortController();
    apiJson('/api/admin/commerce/customer?id=' + customer.id, { signal: controller.signal }).then((d) => { if (!controller.signal.aborted) setCustomer(d.customer); }).catch(() => {});
    return () => controller.abort();
  }, [customer?.id]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountReason, setDiscountReason] = useState('');
  const [couponCode, setCouponCode] = useState('');
  // Payment window: what the cashier is typing before Apply, and how the sale discount is entered.
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);
  const [customerMode, setCustomerMode] = useState(false);
  const [discountUnit, setDiscountUnit] = useState('rs');
  const [discountPercent, setDiscountPercent] = useState('');
  const [promoPreview, setPromoPreview] = useState({ applied_promotions: [], total_discount: 0, line_discounts: [] });
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [loyaltyPreview, setLoyaltyPreview] = useState({ balance: 0, estimated_points_to_earn: 0, redemption: { points: 0, value: 0 } });

  const [activeSaleId, setActiveSaleId] = useState(null);
  const checkoutKeyRef = useRef(uid());
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const draft = JSON.parse(sessionStorage.getItem('commerce-cart-' + user.id) || 'null');
        if (draft) { setCart(draft.cart || []); setCustomer(draft.customer); setDiscountAmount(draft.discountAmount || 0); setDiscountReason(draft.discountReason || ''); setCouponCode(draft.couponCode || ''); setRedeemPoints(draft.redeemPoints || 0); setActiveSaleId(draft.activeSaleId || null); checkoutKeyRef.current = draft.key || uid(); }
      } catch { /* An unreadable browser draft does not change server holds. */ }
      setDraftReady(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [user.id]);
  useEffect(() => {
    if (!draftReady) return;
    try { sessionStorage.setItem('commerce-cart-' + user.id, JSON.stringify({ cart, customer, discountAmount, discountReason, couponCode, redeemPoints, activeSaleId, key: checkoutKeyRef.current })); } catch { notify('Browser draft storage unavailable. Use Hold before leaving.', 'warning'); }
  }, [draftReady, user.id, cart, customer, discountAmount, discountReason, couponCode, redeemPoints, activeSaleId, notify]);
  // An open bill belongs to the branch it was started at: refuse a branch switch until it is held, paid or cleared.
  const cartCountRef = useRef(0);
  cartCountRef.current = cart.length;
  useEffect(() => registerBranchGuard(() => (cartCountRef.current > 0
    ? 'This bill has items. Hold it, complete it or clear it before switching branch.' : null)), []);

  const [heldSales, setHeldSales] = useState([]);
  const [showHeld, setShowHeld] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [receiptIsReplay, setReceiptIsReplay] = useState(false);
  const lastCompleted = useRef(null);
  const [receiptSettings, setReceiptSettings] = useState({});
  useEffect(() => { apiJson('/api/admin/settings').then((d) => { const loaded = d.settings || d; cacheSharedHardware(loaded); setReceiptSettings(loaded); }).catch(() => {}); }, []);
  const [serialPicker, setSerialPicker] = useState(null); // { row, serials, loading }
  const [scanChoices, setScanChoices] = useState(null);

  /* ------------------------------------------------------------- loading */

  useEffect(() => {
    apiJson('/api/auth/capabilities').then((d) => setCapabilities(d.capabilities || {})).catch(() => {});
  }, []);

  useEffect(() => {
    apiJson('/api/admin/categories').then((d) => setCategories(d.categories || [])).catch(() => {});
  }, []);
  // "3*" in front of a code or name means "add 3". The search itself ignores the multiplier.
  const multiplier = searchTerm.match(/^\s*(\d{1,3})\s*[*xX]\s*(.*)$/);
  const searchQuery = multiplier ? multiplier[2] : searchTerm;
  // refreshKey reloads stock badges after checkout or a stock conflict.
  const mainSearch = useCommerceSearch(searchQuery, { group: 'products', limit: 8, refreshKey: refresh, enabled: searchQuery.trim().length > 0 });
  const browser = useCommerceSearch(browserTerm, { group: 'catalog_products', limit: 40, categoryId, refreshKey: refresh, enabled: itemsOpen });
  const toRow = (row) => ({ variantId: row.id, productId: row.product_id || null, productName: row.title, variantName: row.variant_name, sku: row.sku, price: Number(row.price), mrp: Number(row.mrp) || 0, barcode: row.barcode, trackingMode: row.tracking_mode || 'none', stock: row.available_stock, imageUrl: row.image_url, category: row.category_name });
  const searchResults = searchQuery.trim() ? (mainSearch.groups[0]?.results || []).map(toRow) : [];
  const browserProducts = browser.groups[0]?.results || [];
  const [expandedBrowserProduct, setExpandedBrowserProduct] = useState(null);
  const browserVariant = (product, variant) => toRow({ ...variant, title: product.title, image_url: product.image_url, category_name: product.category_name });
  const loadProducts = useCallback(() => setRefresh((value) => value + 1), []);

  const refreshHeld = useCallback(async () => {
    try {
      const data = await apiJson('/api/admin/retail-sales?status=HELD');
      setHeldSales(data.retail_sales || []);
    } catch { /* non-fatal */ }
  }, []);
  useEffect(() => { refreshHeld(); }, [refreshHeld]);

  // Preview promotions on every cart/customer/coupon change — read-only,
  // authoritative recomputation happens again at checkout.
  useEffect(() => {
    if (!cart.length) { setPromoPreview({ applied_promotions: [], total_discount: 0, line_discounts: [] }); return; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await apiJson('/api/admin/retail-promotions/preview', {
          method: 'POST', signal: controller.signal,
          body: JSON.stringify({
            lines: cart.map((l) => ({ variant_id: l.variant_id, quantity: l.quantity })),
            customer_id: customer?.id || null,
            coupon_code: couponCode || undefined,
          }),
        });
        if (!controller.signal.aborted) setPromoPreview(data);
      } catch {
        // Invalid/expired coupon etc — never keep a stale discount on screen; checkout re-validates authoritatively either way.
        if (!controller.signal.aborted) setPromoPreview({ applied_promotions: [], total_discount: 0, line_discounts: [] });
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [cart, customer, couponCode]);

  // Loyalty preview — balance, estimated points to earn, and the redemption
  // value if `redeemPoints` is set. saleTotal here is computed independently
  // of the `totals` memo below (gross - promo discount) to avoid a
  // declaration-order dependency; checkout re-validates authoritatively.
  useEffect(() => {
    if (!customer?.id) { setLoyaltyPreview({ balance: 0, estimated_points_to_earn: 0, redemption: { points: 0, value: 0 } }); return; }
    const controller = new AbortController();
    const gross = cart.reduce((s, l) => s + l.unit_price * l.quantity, 0);
    const saleTotal = Math.max(0, gross - (Number(promoPreview.total_discount) || 0));
    const timer = setTimeout(async () => {
      try {
        const data = await apiJson('/api/admin/retail-loyalty/quote', {
          method: 'POST', signal: controller.signal,
          body: JSON.stringify({ customer_id: customer.id, sale_total: saleTotal, points: redeemPoints || 0 }),
        });
        if (!controller.signal.aborted) setLoyaltyPreview(data);
      } catch { /* non-fatal preview */ }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [cart, customer, promoPreview, redeemPoints]);

  /* ---------------------------------------------------------------- cart */

  // The line just scanned is selected, highlighted and scrolled into view, like a supermarket till.
  const catalogRef = useRef(null);
  const cartRef = useRef(cart);
  cartRef.current = cart;
  const appendCartLine = useCallback((row, qty = 1, serialNumbers = []) => {
    const current = cartRef.current;
    const match = row.trackingMode !== 'serial' ? current.findIndex((l) => l.variant_id === row.variantId) : -1;
    // Never past the sellable stock known on this screen; the quote re-checks on the server.
    const known = row.stock != null && Number.isFinite(Number(row.stock)) ? Number(row.stock) : (match >= 0 ? current[match].stock : null);
    if (known != null && (match >= 0 ? current[match].quantity : 0) + qty > known) {
      notify(known > 0 ? `Only ${known} in stock for ${row.productName}${row.variantName && row.variantName !== 'Standard' ? ` · ${row.variantName}` : ''}.` : `${row.productName} is out of stock.`, 'warning');
      return;
    }
    const newId = uid();
    setCart((prev) => {
      const existing = row.trackingMode !== 'serial' && prev.find((l) => l.variant_id === row.variantId);
      if (existing) {
        return prev.map((l) => l.local_id === existing.local_id ? { ...l, quantity: l.quantity + qty, stock: known ?? l.stock } : l);
      }
      return [...prev, {
        local_id: newId, variant_id: row.variantId, name: row.productName, variant_name: row.variantName,
        sku: row.sku, quantity: qty, unit_price: row.price, discount_amount: 0, image_url: row.imageUrl || null,
        tracking_mode: row.trackingMode, serial_numbers: serialNumbers, product_id: row.productId || null, stock: known,
      }];
    });
    setSelectedLine(match >= 0 ? match : current.length);
    setFlashId(match >= 0 ? current[match].local_id : newId);
    if (!itemsOpenRef.current) searchRef.current?.focus();
  }, [notify]);
  useEffect(() => {
    if (!flashId) return undefined;
    document.querySelector(`[data-line-id="${flashId}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const timer = setTimeout(() => setFlashId(null), 1300);
    return () => clearTimeout(timer);
  }, [flashId]);

  const addToCart = useCallback(async (row, qty = 1) => {
    if (row.trackingMode !== 'serial') return appendCartLine(row, qty);
    setSerialPicker({ row });
  }, [appendCartLine]);

  const scanQueue = useRef(Promise.resolve());
  const scanBarcode = useCallback((code, qty = 1) => {
    scanQueue.current = scanQueue.current.catch(() => {}).then(async () => {
      try {
        const data = await apiJson('/api/admin/commerce/search?group=products&limit=60&q=' + encodeURIComponent(code));
        const hits = (data.groups[0]?.results || []).filter((row) => row.exact_match);
        if (!hits.length) return notify('No exact barcode or SKU found for ' + code, 'error');
        if (hits.length > 1) return setScanChoices({ rows: hits.map(toRow), qty });
        if (priceCheck) return setPriceResult(toRow(hits[0]));
        await addToCart(toRow(hits[0]), qty);
      } catch (error) { notify(error.message || 'Scanner lookup failed. Scan again.', 'error'); }
    });
  }, [addToCart, notify, priceCheck]);

  // A scan while the search box is not focused (after Pay, a click on the cart, the receipt) still adds the item.
  // The next customer's first scan also closes the last receipt, like a supermarket till.
  useScan((code) => {
    if (showPayment) return notify('Finish or close the payment before scanning more items.', 'warning');
    setLastReceipt(null);
    if (!itemsOpenRef.current) searchRef.current?.focus();
    scanBarcode(code);
  });
  // Billing opened by a scan on another page (/billing?scan=<code>) adds that item once the saved cart is back.
  const scanOnMount = useRef(scanBarcode);
  scanOnMount.current = scanBarcode;
  useEffect(() => {
    if (!draftReady) return;
    const code = new URLSearchParams(window.location.search).get('scan');
    if (!code) return;
    window.history.replaceState(null, '', window.location.pathname);
    scanOnMount.current(code);
  }, [draftReady]);

  // Enter in the search box: a highlighted name match is added; anything else is treated as a barcode or SKU.
  const pickResult = (row) => {
    const qty = multiplier ? Math.max(1, Number(multiplier[1])) : 1;
    // A name match on a product with sizes/colours opens its size screen; a plain item is added directly.
    const hasOptions = row.variantName && row.variantName !== 'Standard';
    if (priceCheck) setPriceResult(row);
    else if (hasOptions && row.productId && !multiplier && catalogRef.current) catalogRef.current.openProduct(row.productId);
    else addToCart(row, qty);
    setSearchTerm('');
    setResultIndex(0);
    searchRef.current?.focus();
  };
  const submitSearch = () => {
    const code = searchQuery.trim();
    if (!code) return;
    const picked = searchResults[resultIndex];
    if (picked && !/^[0-9]+$/.test(code) && mainSearch.query === searchQuery) return pickResult(picked);
    scanBarcode(code, multiplier ? Math.max(1, Number(multiplier[1])) : 1);
    setSearchTerm('');
    setResultIndex(0);
  };

  const updateQty = (localId, delta) => {
    setCart((prev) => prev.map((l) => l.local_id === localId && l.tracking_mode !== 'serial' ? { ...l, quantity: Math.max(1, Math.min(Number.isFinite(l.stock) ? Math.max(l.stock, 1) : Infinity, l.quantity + delta)) } : l).filter(Boolean));
  };
  const removeLine = (localId) => setCart((prev) => prev.filter((l) => l.local_id !== localId));

  const startNewSale = useCallback(() => {
    setCart([]);
    setCustomer(null);
    setCustomerQuery('');
    setDiscountAmount(0);
    setDiscountReason('');
    setCouponCode('');
    setRedeemPoints(0);
    setDiscountUnit('rs');
    setDiscountPercent('');
    setCouponInput('');
    setHoldLabel('');
    setActiveSaleId(null);
    checkoutKeyRef.current = uid();
  }, []);

  const clearCart = useCallback(async () => {
    if (!cart.length) return;
    const ok = await confirm({ title: 'Clear cart?', message: 'Every line in the current cart will be removed.' });
    if (!ok) return;
    startNewSale();
  }, [cart.length, confirm, startNewSale]);

  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const quotePayload = JSON.stringify({ lines: cart.map((l) => ({ variant_id: l.variant_id, quantity: l.quantity, manual_discount_amount: l.discount_amount, unit_price: l.unit_price, price_overridden: Boolean(l.price_overridden), serial_numbers: l.serial_numbers || [] })), allowPriceOverride: cart.some((l) => l.price_overridden), customer_id: customer?.id || null, discount_amount: discountAmount, coupon_code: couponCode, redeem_loyalty_points: redeemPoints });
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (!JSON.parse(quotePayload).lines.length) return;
      try {
        const data = await apiJson('/api/admin/commerce/quote', { method: 'POST', body: quotePayload, signal: controller.signal });
        if (!controller.signal.aborted) { setQuote({ key: quotePayload, data }); setQuoteError(''); }
      } catch (error) { if (!controller.signal.aborted) setQuoteError(error.message || 'Cart could not be validated'); }
    }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [quotePayload, refresh]);
  const quoteReady = quote?.key === quotePayload && !quoteError && !quote?.data?.conflicts?.length;
  const totals = cart.length && quote?.data || { subtotal: 0, discount: 0, tax: 0, total: 0, promoDiscount: 0, loyaltyDiscount: 0 };

  /* ------------------------------------------------------------ hold/resume */

  const holdCart = useCallback(async () => {
    if (!cart.length) return notify('Add at least one item first.', 'warning');
    setBusy(true);
    try {
      const payload = {
        notes: JSON.stringify({ commerce_v1: { label: holdLabel, cart, couponCode, redeemPoints, discountReason, customer } }),
        lines: cart.map((l) => ({ variant_id: l.variant_id, quantity: l.quantity, manual_discount_amount: l.discount_amount, unit_price: l.unit_price, price_overridden: Boolean(l.price_overridden), serial_numbers: l.serial_numbers || [] })),
        customer_id: customer?.id || null,
        discount_amount: discountAmount,
      };
      const data = activeSaleId
        ? await apiJson(`/api/admin/retail-sales/${activeSaleId}`, { method: 'PUT', body: JSON.stringify(payload) })
        : await apiJson('/api/admin/retail-sales', { method: 'POST', body: JSON.stringify(payload) });
      notify(`Sale held (${data.retail_sale.sale_number || '#' + data.retail_sale.id}).`, 'success');
      startNewSale();
      refreshHeld();
    } catch (e) {
      notify(e.error || 'Could not hold this sale.', 'error');
    } finally {
      setBusy(false);
    }
  }, [cart, customer, discountAmount, activeSaleId, notify, startNewSale, refreshHeld, holdLabel, couponCode, redeemPoints, discountReason]);

  const resumeSale = useCallback(async (saleId) => {
    if (cart.length && !await confirm({ title: 'Replace current cart?', message: 'Hold the current cart first if you need to keep it.' })) return;
    setBusy(true);
    try {
      const data = await apiJson(`/api/admin/retail-sales/${saleId}`);
      const sale = data.retail_sale;
      let snapshot = null;
      try { snapshot = JSON.parse(sale.notes || '{}').commerce_v1; } catch {}
      setCart(sale.lines.map((l) => ({
        local_id: uid(), variant_id: l.variant_id, name: l.product_name_snapshot, variant_name: l.variant_name_snapshot,
        sku: l.sku_snapshot, quantity: Number(l.quantity), unit_price: Number(l.unit_price), discount_amount: Number(l.discount_amount),
        tracking_mode: (l.serial_numbers || []).length ? 'serial' : 'none', serial_numbers: l.serial_numbers || [],
      })));
      if (snapshot?.cart) setCart(snapshot.cart);
      setCouponCode(snapshot?.couponCode || ''); setRedeemPoints(snapshot?.redeemPoints || 0); setDiscountReason(snapshot?.discountReason || '');
      setCustomer(sale.customer_id ? { id: sale.customer_id, name: sale.customer_name } : null);
      setDiscountUnit('rs'); setDiscountPercent('');
      setDiscountAmount(Number(sale.discount_amount || 0));
      setActiveSaleId(sale.id);
      checkoutKeyRef.current = uid();
      setShowHeld(false);
      notify(`Resumed ${sale.sale_number || '#' + sale.id}.`, 'success');
    } catch (e) {
      notify(e.error || 'Could not resume this sale.', 'error');
    } finally {
      setBusy(false);
    }
  }, [notify, cart.length, confirm]);

  // The cashier dashboard continues a held sale with ?resume=<id>. Drop the
  // parameter first so a reload after checkout cannot reopen the sale.
  const resumeOnMount = useRef(resumeSale);
  useEffect(() => {
    const saleId = Number(new URLSearchParams(window.location.search).get('resume'));
    if (!saleId) return;
    window.history.replaceState(null, '', window.location.pathname);
    resumeOnMount.current(saleId);
  }, []);

  const cancelHeld = useCallback(async (saleId) => {
    const ok = await confirm({ title: 'Cancel held sale?', message: 'This held sale will be discarded. Nothing was ever posted for it.' });
    if (!ok) return;
    try {
      await apiJson(`/api/admin/retail-sales/${saleId}/cancel`, { method: 'POST' });
      refreshHeld();
    } catch (e) {
      notify(e.error || 'Could not cancel.', 'error');
    }
  }, [confirm, notify, refreshHeld]);

  /* --------------------------------------------------------------- checkout */

  const [payments, setPayments] = useState([{ method: 'cash', amount: 0, cash_tendered: 0 }]);
  const [creditOverrideReason, setCreditOverrideReason] = useState('');
  // Set when the server says this discount needs a manager or owner PIN.
  const [discountApprover, setDiscountApprover] = useState(null);
  // Bill payment table: discount column unit, unticked lines (ticks only choose
  // which lines a bulk discount applies to; the whole cart is always billed), QR zoom.
  const [lineDiscUnit, setLineDiscUnit] = useState('rs');
  const [unticked, setUnticked] = useState([]);
  const [bulkDiscount, setBulkDiscount] = useState('');
  const [qrLarge, setQrLarge] = useState(false);
  const openPayment = () => {
    if (!cart.length || !quoteReady) return;
    setPayments([{ method: 'cash', amount: totals.total, cash_tendered: totals.total }]);
    setCreditOverrideReason('');
    setCustomerMode(!!customer);
    setCouponInput(couponCode);
    setCouponError('');
    setCheckoutError('');
    setQrLarge(false);
    setShowPayment(true);
  };
  // Customer, discount or coupon changed while paying: a single tender follows the new total.
  useEffect(() => {
    if (!showPayment || !quoteReady) return;
    setPayments((prev) => prev.length !== 1 || prev[0].amount === totals.total ? prev
      : [{ ...prev[0], amount: totals.total, cash_tendered: prev[0].method === 'cash' && prev[0].cash_tendered === prev[0].amount ? totals.total : prev[0].cash_tendered }]);
  }, [showPayment, quoteReady, totals.total]);
  const paymentMode = payments.length > 1 ? 'split' : payments[0]?.method;
  // Amount the customer pays by QR: whole bill on Online, only the online rows on a split.
  const qrAmount = paymentMode === 'online' ? totals.total
    : paymentMode === 'split' ? payments.filter((p) => p.method === 'online').reduce((sum, p) => sum + (Number(p.amount) || 0), 0) : 0;
  // Settings → Payments & QR can switch the counter QR off without touching the online store.
  // The server issues the QR (Integration → provider, amount recorded) and the sale settles it once.
  const paymentQr = usePosQrRequest(showPayment && String(receiptSettings.payment_qr_pos_enabled ?? 'true') !== 'false', qrAmount, receiptSettings);
  // A QR payment may complete only when its QR is usable: issued (not loading),
  // not expired or cancelled, not blocked by an earlier paid QR, and for an
  // automatic provider confirmed by that provider. Dynamic QR is checked by hand.
  const qrBlocking = qrAmount > 0.009 && (Boolean(paymentQr.blocked) || Boolean(paymentQr.loading)
    || ['EXPIRED', 'CANCELLED'].includes(paymentQr.status) || (paymentQr.verification === 'automatic' && paymentQr.status !== 'VERIFIED'));
  // Line discount in rupees or percent of the line, kept in whole paisa and never above the line.
  const applyLineDiscount = (ids, raw) => {
    const n = Math.max(0, Number(raw) || 0);
    setCart((rows) => rows.map((l, idx) => {
      if (!ids.includes(l.local_id)) return l;
      const gross = Math.round(Number(cartLines[idx]?.unit_price ?? l.unit_price) * l.quantity * 100);
      const paisa = lineDiscUnit === 'pct' ? Math.round((gross * Math.min(100, n)) / 100) : Math.round(n * 100);
      return { ...l, discount_amount: Math.min(gross, paisa) / 100 };
    }));
  };
  const choosePaymentMode = (id) => {
    if (id === 'split') return setPayments([{ method: 'cash', amount: totals.total, cash_tendered: totals.total }, { method: 'online', amount: 0, cash_tendered: 0 }]);
    const balance = Number(customer?.store_credit_balance) || 0;
    // Not enough store credit for the whole bill: use it all and take the rest in cash.
    if (id === 'store_credit' && balance + 0.005 < totals.total) {
      const rest = Math.round((totals.total - balance) * 100) / 100;
      return setPayments([{ method: 'store_credit', amount: balance, cash_tendered: 0 }, { method: 'cash', amount: rest, cash_tendered: rest }]);
    }
    setPayments([{ method: id, amount: totals.total, cash_tendered: id === 'cash' ? totals.total : 0 }]);
  };
  // A percentage discount follows the sale: it is turned into rupees on the current subtotal.
  useEffect(() => {
    if (discountUnit !== 'pct' || !quoteReady) return;
    const pct = Math.min(100, Math.max(0, Number(discountPercent) || 0));
    const amount = Math.round(totals.subtotal * pct) / 100;
    if (Math.abs(amount - discountAmount) > 0.004) setDiscountAmount(amount);
  }, [discountUnit, discountPercent, totals.subtotal, quoteReady, discountAmount]);
  // A coupon is checked before it is used, so a mistyped code never blocks the sale.
  const applyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    setCouponError('');
    if (!code) { setCouponCode(''); return; }
    setCouponBusy(true);
    try {
      const data = await apiJson('/api/admin/retail-promotions/preview', {
        method: 'POST',
        body: JSON.stringify({ lines: cart.map((l) => ({ variant_id: l.variant_id, quantity: l.quantity })), customer_id: customer?.id || null, coupon_code: code }),
      });
      if (!(data.applied_promotions || []).some((promo) => String(promo.code || '').toUpperCase() === code)) throw { error: 'This code gives no discount on these items.' };
      setCouponCode(code);
    } catch (error) {
      setCouponError(error.error || error.message || 'This coupon code is not valid.');
    } finally {
      setCouponBusy(false);
    }
  };
  const removeCoupon = () => { setCouponCode(''); setCouponInput(''); setCouponError(''); };
  const chooseWalkIn = () => {
    setCustomerMode(false);
    setCustomer(null);
    setRedeemPoints(0);
    if (payments.some((p) => p.method === 'credit' || p.method === 'store_credit')) choosePaymentMode('cash');
  };
  const chooseCustomerMode = () => { setCustomerMode(true); setTimeout(() => document.querySelector('[data-customer-search]')?.focus(), 30); };

  const paymentSum = useMemo(() => payments.reduce((s, p) => s + (Number(p.amount) || 0), 0), [payments]);
  const paymentBreakdown = paymentSummary(totals.total, payments);
  const creditAmount = payments.filter((p) => p.method === 'credit').reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const creditLimit = Number(customer?.credit_limit) || 0;
  const creditExposure = Number(customer?.current_credit) || 0;
  const creditOverLimit = creditLimit > 0 && creditExposure + creditAmount > creditLimit + 0.005;
  const canOverrideCredit = can('retail_sale.credit_override');
  const paymentValid = Math.abs(Math.round((paymentSum - totals.total) * 100)) <= 1 && payments.every((p) =>
    Number(p.amount) >= 0 && (p.method !== 'cash' || Number(p.cash_tendered) >= Number(p.amount)) &&
    (p.method !== 'store_credit' || (!!customer && Number(p.amount) <= Number(customer.store_credit_balance || 0))));

  const payDisabled = !paymentValid || busy || !quoteReady || qrBlocking || (paymentMode === 'credit' && !customer) || (creditOverLimit && (!canOverrideCredit || creditOverrideReason.trim().length < 8));

  const checkoutBusy = useRef(false);
  const completeSale = useCallback(async () => {
    if (checkoutBusy.current || !quoteReady) return;
    if (!paymentValid) return notify('Payment does not add up to the total.', 'warning');
    if (qrBlocking) return notify(paymentQr.blocked || 'The QR payment is not confirmed yet.', 'warning');
    if (payments.some((p) => p.method === 'credit') && !customer) return notify('Select a customer for a credit sale.', 'warning');
    if (creditOverLimit && (!canOverrideCredit || creditOverrideReason.trim().length < 8)) return notify('Credit limit exceeded. A Manager or Owner must enter an override reason of at least 8 characters.', 'warning');
    checkoutBusy.current = true;
    setBusy(true);
    try {
      // A cart that was never held is created and paid in one server transaction,
      // so a refused checkout (discount PIN, stock, credit) never lands in Held sales.
      const data = await apiJson(`/api/admin/retail-sales/${activeSaleId || 'new'}/checkout`, {
        method: 'POST',
        body: JSON.stringify({
          payments: payments.map((p) => ({
            method: p.method, amount: p.amount, cash_tendered: p.cash_tendered || undefined,
            // Link the counter QR to its payment only when it was issued for exactly this amount.
            ...(p.method === 'online' && paymentQr.requestId && payments.filter((x) => x.method === 'online').length === 1
              && Math.abs(Number(paymentQr.amount) - Number(p.amount)) < 0.005 ? { qr_request_id: paymentQr.requestId } : {}),
          })),
          allowPriceOverride: cart.some((l) => l.price_overridden),
          discount_amount: discountAmount,
          discount_reason: discountReason || undefined,
          customer_id: customer?.id || null,
          coupon_code: couponCode || undefined,
          redeem_loyalty_points: redeemPoints || undefined,
          credit_override_reason: creditOverLimit ? creditOverrideReason.trim() : undefined,
          approver_username: discountApprover?.username || undefined,
          approver_pin: discountApprover?.pin || undefined,
          lines: cart.map((l) => ({ variant_id: l.variant_id, quantity: l.quantity, manual_discount_amount: l.discount_amount, unit_price: l.unit_price, price_overridden: Boolean(l.price_overridden), serial_numbers: l.serial_numbers || [] })),
          idempotency_key: checkoutKeyRef.current,
        }),
      });
      notify(`Sale ${data.retail_sale.sale_number} completed.`, 'success');
      catalogRef.current?.reset();
      lastCompleted.current = data.retail_sale;
      setLastReceipt(data.retail_sale);
      setReceiptIsReplay(false);
      // The sale is saved. Printing and the drawer follow it and can never undo it.
      afterSaleHardware(data.retail_sale, receiptSettings, { notify });
      setShowPayment(false);
      setMobilePanelOpen(false);
      setCouponCode('');
      setRedeemPoints(0);
      setCreditOverrideReason('');
      setDiscountApprover(null);
      startNewSale();
      refreshHeld();
      loadProducts();
    } catch (e) {
      setCheckoutError(e.error || 'Checkout failed. The cart is unchanged; review stock and payment before retrying.');
      if (e.code === 'discount_approval_required') setDiscountApprover((current) => ({ username: current?.username || '', pin: '' }));
      setRefresh((value) => value + 1);
    } finally {
      checkoutBusy.current = false;
      setBusy(false);
    }
  }, [quoteReady, paymentValid, qrBlocking, paymentQr.blocked, paymentQr.requestId, paymentQr.amount, payments, customer, creditOverLimit, canOverrideCredit, creditOverrideReason, discountApprover, activeSaleId, cart, discountAmount, discountReason, couponCode, redeemPoints, notify, startNewSale, refreshHeld, loadProducts, receiptSettings]);

  useShortcut('f3', () => { setItemsOpen(false); searchRef.current?.focus(); }, { allowInField: true });
  const openPaymentAt = (selector) => { openPayment(); setTimeout(() => document.querySelector(selector)?.focus(), 80); };
  useShortcut('f2', () => { openPayment(); setCustomerMode(true); setTimeout(() => document.querySelector('[data-customer-search]')?.focus(), 80); }, { allowInField: true });
  useShortcut('f5', () => setItemsOpen((open) => !open), { allowInField: true });
  useShortcut('f8', () => cart.length && !busy && setHoldOpen(true), { allowInField: true });
  useShortcut('mod+f8', () => setShowHeld(true), { allowInField: true });
  useShortcut('f9', () => (showPayment ? completeSale() : openPayment()), { allowInField: true });
  useShortcut('escape', () => { setShowHeld(false); setSerialPicker(null); setPriceResult(null); setMobilePanelOpen(false); if (!busy) setShowPayment(false); searchRef.current?.focus(); }, { allowInField: true });

  useShortcut('f4', () => document.querySelector('[data-cart-quantity="' + selectedLine + '"]')?.focus(), { allowInField: true });
  useShortcut('f6', () => cart[selectedLine] && can('retail_sale.discount') && setLineEdit('discount'), { allowInField: true });
  useShortcut('shift+f6', () => can('retail_sale.discount') && openPaymentAt('[data-sale-discount]'), { allowInField: true });
  useShortcut('f7', () => cart[selectedLine] && can('retail_sale.price_override') && setLineEdit('price'), { allowInField: true });
  useShortcut('delete', () => cart[selectedLine] && removeLine(cart[selectedLine].local_id));
  useShortcut('arrowdown', () => setSelectedLine(Math.min(cart.length - 1, selectedLine + 1)));
  useShortcut('arrowup', () => setSelectedLine(Math.max(0, selectedLine - 1)));
  useShortcut('+', () => cart[selectedLine] && updateQty(cart[selectedLine].local_id, 1));
  useShortcut('-', () => cart[selectedLine] && updateQty(cart[selectedLine].local_id, -1));
  useShortcut('mod+shift+r', () => window.location.assign(window.location.pathname.replace('/billing','/retail-sales-history')), { allowInField: true });

  useShortcut('f10', () => { if (lastCompleted.current) { setLastReceipt(lastCompleted.current); setReceiptIsReplay(true); } }, { allowInField: true });

  /* --------------------------------------------------------------- render */

  // Supermarket till layout: the cart is the whole screen, products open in a
  // full-screen browser (F5), and every other control lives in the right panel
  // (a bottom sheet on phones and portrait tablets).
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartLines = cart.map((line, index) => ({ ...line, unit_price: quoteReady ? quote.data.pricing?.[index]?.unit_price ?? line.unit_price : line.unit_price, price_reason: quoteReady ? quote.data.pricing?.[index]?.reason : null }));
  const setLineQuantity = (id, quantity) => { if (Number.isInteger(quantity) && quantity > 0) setCart((rows) => rows.map((l) => l.local_id === id && l.tracking_mode !== 'serial' ? { ...l, quantity: Number.isFinite(l.stock) ? Math.min(Math.max(l.stock, 1), quantity) : quantity } : l)); };
  const reprintLast = () => {
    if (!lastCompleted.current) return notify('No sale has been completed on this screen yet.', 'warning');
    setLastReceipt(lastCompleted.current);
    setReceiptIsReplay(true);
  };
  const catalogCart = useMemo(() => ({
    byVariant: cart.reduce((acc, l) => ({ ...acc, [l.variant_id]: (acc[l.variant_id] || 0) + l.quantity }), {}),
    byProduct: cart.reduce((acc, l) => (l.product_id ? { ...acc, [l.product_id]: (acc[l.product_id] || 0) + l.quantity } : acc), {}),
  }), [cart]);
  const inCart = Object.fromEntries(Object.entries(cart.reduce((acc, line) => ({ ...acc, [line.variant_id]: (acc[line.variant_id] || 0) + line.quantity }), {})));
  const selected = cart[selectedLine];
  const showDropdown = searchFocused && searchQuery.trim().length > 0 && !/^\d{6,}$/.test(searchQuery.trim());
  const statusMessage = quoteError
    ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{quoteError}</div>
    : quote?.key === quotePayload && quote.data.stock_conflicts?.length
      ? <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"><strong>Stock needs attention</strong><ul className="mt-1.5 space-y-1">{quote.data.stock_conflicts.map((conflict) => <li key={conflict.variant_id}><strong>{conflict.product_name}{conflict.variant_name ? ` · ${conflict.variant_name}` : ''}</strong>: {conflict.requested} in cart, {conflict.available} available</li>)}</ul><p className="mt-1.5">Lower the quantity or record the missing stock first.</p></div>
      : quote?.key === quotePayload && quote.data.conflicts?.length
        ? <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{quote.data.conflicts.join(' ')}</div>
        : null;
  // Bill tools: pill buttons, icon + label, two per row (Aayatra tokens). Presentation only.
  const pill = 'flex h-11 min-w-0 items-center justify-center gap-2 rounded-full border bg-white px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-400 disabled:[&>svg]:text-gray-400';
  const toolButton = `${pill} border-brand-divider text-brand-teal hover:border-brand-teal hover:bg-brand-mint-light focus-visible:outline-brand-teal [&>svg]:text-brand-teal`;
  const toolLabel = 'truncate';
  const actionButton = 'flex h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-left text-[13px] font-semibold text-gray-700 transition hover:border-indigo-300 hover:bg-indigo-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40';
  const Kbd = ({ children }) => <kbd className="rounded border border-gray-300 bg-gray-50 px-1 text-[10px] font-semibold text-gray-500">{children}</kbd>;

  const customerCard = customer && (
    <div className="rounded-xl border border-gray-200 bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-700"><User className="h-4 w-4" aria-hidden /></span><div className="min-w-0"><p className="truncate text-sm font-bold text-gray-900">{customer.name || `Customer #${customer.id}`}</p>{customer.phone && <p className="text-xs text-gray-500">{customer.phone}</p>}</div></div>
        <button type="button" onClick={() => { setCustomer(null); setRedeemPoints(0); setTimeout(() => document.querySelector('[data-customer-search]')?.focus(), 30); }} className="rounded-lg px-2 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50">Change</button>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs font-bold">
        <span className="rounded-full bg-amber-50 px-2 py-1 text-amber-800">{loyaltyPreview.balance} pts{loyaltyPreview.estimated_points_to_earn > 0 ? ` · +${loyaltyPreview.estimated_points_to_earn} today` : ''}</span>
        {Number(customer.current_credit) > 0 && <span className="rounded-full bg-red-50 px-2 py-1 text-red-700">Owes {formatCurrency(customer.current_credit)}</span>}
        {Number(customer.store_credit_balance) > 0 && <span className="rounded-full bg-emerald-50 px-2 py-1 text-emerald-700">Store credit {formatCurrency(customer.store_credit_balance)}</span>}
        {creditLimit > 0 && <span className="rounded-full bg-gray-100 px-2 py-1 text-gray-600">Limit {formatCurrency(creditLimit)}</span>}
        {customer.is_blacklisted ? <span className="rounded-full bg-red-100 px-2 py-1 text-red-800">Credit blocked</span> : null}
      </div>
      {loyaltyPreview.balance > 0 && <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-gray-600">
        <label className="flex items-center gap-2">Use points
          <input type="number" min="0" max={loyaltyPreview.balance} value={redeemPoints || ''} onChange={(e) => setRedeemPoints(Math.max(0, Math.min(loyaltyPreview.balance, Number(e.target.value) || 0)))} placeholder="0" className="h-10 w-24 rounded-xl border border-gray-300 px-2 text-right tabular-nums" />
        </label>
        {loyaltyPreview.max_redeem?.points > 0 && <button type="button" className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100" onClick={() => setRedeemPoints(Number(loyaltyPreview.max_redeem.points) || 0)}>Max {loyaltyPreview.max_redeem.points}</button>}
        {redeemPoints > 0 && <button type="button" className="rounded-lg px-2 py-1 text-xs font-bold text-gray-500 hover:bg-gray-100" onClick={() => setRedeemPoints(0)}>Clear</button>}
        {loyaltyPreview.redemption?.value > 0 && <span className="font-bold text-amber-700">−{formatCurrency(loyaltyPreview.redemption.value)}</span>}
      </div>}
    </div>
  );

  const customerPicker = (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-[1.375rem] h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
      <input type="text" data-customer-search aria-label="Find customer" placeholder="Search name or phone" value={customerQuery} onChange={(e) => setCustomerQuery(e.target.value)} className="h-11 w-full rounded-xl border border-gray-300 bg-white pr-3 text-sm placeholder:text-gray-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100" style={{ paddingLeft: '2.25rem' }} />
      {customerResults.length > 0 && (
        <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-xl">
          {customerResults.map((c) => <button key={c.id} type="button" onClick={() => { setCustomer(c); setCustomerQuery(''); }} className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-indigo-50"><span className="font-semibold text-gray-900">{c.name}</span>{c.phone ? <span className="text-gray-500">{c.phone}</span> : null}</button>)}
        </div>
      )}
      <button type="button" className="mt-2 text-xs font-bold text-indigo-700 hover:underline" onClick={() => { setNewCustomer({ name: '', phone: customerQuery.replace(/\D/g, '') }); setCustomerCreateError(''); setShowCustomerCreate(true); }}>+ New customer</button>
    </div>
  );

  const controlPanel = (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div className="shrink-0 border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-gray-900">Current bill</h2>
          <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">{activeSaleId ? `Held #${activeSaleId}` : 'New bill'}</span>
        </div>
        <button type="button" onClick={() => { openPayment(); setCustomerMode(true); setTimeout(() => document.querySelector('[data-customer-search]')?.focus(), 80); }} disabled={!cart.length || !quoteReady}
          className="mt-1.5 flex w-full items-center gap-2 rounded-lg text-left text-sm text-gray-600 hover:text-gray-900 disabled:hover:text-gray-600">
          <User className="h-4 w-4 shrink-0" aria-hidden /><span className="truncate">{customer ? customer.name : 'Walk-in Customer'}</span><span className="ml-auto text-[10px] font-semibold text-gray-400">F2</span>
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {cart.length === 0 ? (
          <div className="flex h-full min-h-[10rem] flex-col items-center justify-center px-6 text-center text-gray-500">
            <ScanLine className="mb-2 h-8 w-8 text-gray-300" aria-hidden />
            <p className="text-sm font-semibold text-gray-700">No items yet</p>
            <p className="text-xs">Pick a category, scan a barcode or search.</p>
          </div>
        ) : (
          <ul aria-label="Sale cart" className="divide-y divide-gray-100">
            {cartLines.map((line, index) => {
              const serial = line.tracking_mode === 'serial';
              const isSelected = selectedLine === index;
              const atStock = Number.isFinite(line.stock) && line.quantity >= line.stock;
              return (
                <li key={line.local_id} data-line-id={line.local_id} onClick={() => setSelectedLine(index)}
                  className={`relative flex cursor-pointer gap-3 px-4 py-2.5 ${isSelected ? 'bg-indigo-50/60' : 'hover:bg-gray-50'} ${flashId === line.local_id ? 'pos-flash' : ''}`}>
                  {isSelected && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-indigo-500" />}
                  <ProductThumb src={line.image_url} alt="" className="h-12 w-12 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 text-sm font-semibold leading-tight text-gray-900">{line.name}</p>
                      <button type="button" onClick={(event) => { event.stopPropagation(); removeLine(line.local_id); }} aria-label={`Remove ${line.name}`} className="-mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
                    </div>
                    <p className="truncate text-xs text-gray-500">{[line.variant_name && line.variant_name !== 'Standard' ? line.variant_name : null, line.sku].filter(Boolean).join(' · ')}</p>
                    {line.serial_numbers?.length > 0 && <p className="text-xs font-semibold text-violet-700">Serial {line.serial_numbers.join(', ')}</p>}
                    {line.discount_amount > 0 && <p className="text-xs font-semibold text-emerald-700">Discount −{formatCurrency(line.discount_amount)}</p>}
                    <div className="mt-1.5 flex items-center justify-between gap-2" onClick={(event) => event.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <button type="button" aria-label={`Decrease ${line.name}`} disabled={serial || line.quantity <= 1} onClick={() => updateQty(line.local_id, -1)} className="grid h-8 w-8 place-items-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-30"><Minus className="h-3.5 w-3.5" aria-hidden /></button>
                        <input data-cart-quantity={index} aria-label={`Quantity for ${line.name}`} type="number" min="1" step="1" disabled={serial} value={line.quantity} onFocus={(e) => { setSelectedLine(index); e.target.select(); }} onChange={(e) => setLineQuantity(line.local_id, Number(e.target.value))} className="h-8 w-11 rounded-lg border border-gray-300 text-center text-sm font-semibold tabular-nums text-gray-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                        <button type="button" aria-label={`Increase ${line.name}`} disabled={serial || atStock} title={atStock ? 'No more in stock' : undefined} onClick={() => updateQty(line.local_id, 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-30"><Plus className="h-3.5 w-3.5" aria-hidden /></button>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold tabular-nums text-gray-900">{formatCurrency(line.unit_price * line.quantity - line.discount_amount)}</p>
                        <p className="text-[11px] tabular-nums text-gray-400">{formatCurrency(line.unit_price)} each</p>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="space-y-2 px-4 py-2 empty:hidden">
          {statusMessage}
          {quote?.key === quotePayload && quote.data.margin_warnings?.map((warning, index) => <p role="status" className="text-xs text-amber-700" key={index}>SKU #{warning.variant_id}: {warning.message}</p>)}
        </div>
      </div>

      <div className="shrink-0 space-y-2.5 border-t border-gray-200 p-3.5">
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-gray-600">{cartCount} {cartCount === 1 ? 'item' : 'items'}</dt><dd className="tabular-nums text-gray-900">{formatCurrency(totals.subtotal + totals.promoDiscount + (totals.lineDiscount || 0))}</dd></div>
          {totals.promoDiscount + (totals.lineDiscount || 0) + totals.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discounts{totals.promoDiscount > 0 && promoPreview.applied_promotions.length ? ` · ${promoPreview.applied_promotions.map((p) => p.name).join(', ')}` : ''}</dt><dd className="tabular-nums">−{formatCurrency(totals.promoDiscount + (totals.lineDiscount || 0) + totals.discount)}</dd></div>}
          {totals.tax > 0 && <div className="flex justify-between"><dt className="text-gray-600">VAT</dt><dd className="tabular-nums text-gray-900">{formatCurrency(totals.tax)}</dd></div>}
          <div className="flex items-end justify-between border-t border-dashed border-gray-200 pt-1.5"><dt className="text-sm font-semibold text-gray-700">Total payable</dt><dd className="text-2xl font-bold tabular-nums text-gray-900" aria-live="polite">{formatCurrency(totals.total)}</dd></div>
        </dl>
        <p role="status" className={`text-xs ${statusMessage ? 'font-semibold text-amber-700' : 'text-gray-500'}`}>{!cart.length ? 'Add an item to start' : statusMessage ? 'Fix the note above to check out' : !quoteReady ? 'Checking price and stock…' : busy ? 'Saving…' : 'Ready to check out'}{couponCode ? ` · Code ${couponCode}` : ''}</p>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sale tools">
          {can('retail_sale.discount') && <button type="button" title="Line discount (F6)" aria-label="Discount: line discount (F6)" className={toolButton} disabled={!selected} onClick={() => setLineEdit('discount')}><Tag className="h-4 w-4 shrink-0" aria-hidden /><span className={toolLabel}>Discount</span></button>}
          {can('retail_sale.price_override') && <button type="button" title="Override price (F7)" aria-label="Price change: override price (F7)" className={toolButton} disabled={!selected} onClick={() => setLineEdit('price')}><PencilLine className="h-4 w-4 shrink-0" aria-hidden /><span className={toolLabel}>Price Change</span></button>}
          <button type="button" title="Price check: scan or search an item to see its price" aria-label="Scan / Lookup: price check" aria-pressed={priceCheck} className={`${toolButton} ${priceCheck ? 'border-brand-teal bg-brand-mint-light' : ''}`} onClick={() => { setPriceCheck((on) => !on); setPriceResult(null); searchRef.current?.focus(); }}><ScanSearch className="h-4 w-4 shrink-0" aria-hidden /><span className={toolLabel}>Scan / Lookup</span></button>
          <button type="button" title="Reprint the last receipt (F10)" aria-label="Print bill: reprint last receipt (F10)" className={toolButton} onClick={reprintLast}><Printer className="h-4 w-4 shrink-0" aria-hidden /><span className={toolLabel}>Print Bill</span></button>
          <button type="button" title="Clear sale" aria-label="Clear bill" className={`${pill} border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50 focus-visible:outline-red-600 [&>svg]:text-red-600`} disabled={!cart.length || busy} onClick={clearCart}><Trash2 className="h-4 w-4 shrink-0" aria-hidden /><span className={toolLabel}>Clear Bill</span></button>
          <button type="button" title="Hold sale (F8)" className={`${pill} border-amber-300 text-amber-800 hover:border-amber-400 hover:bg-amber-50 focus-visible:outline-amber-500 [&>svg]:text-amber-600`} disabled={!cart.length || busy} onClick={() => setHoldOpen(true)}><PauseCircle className="h-4 w-4 shrink-0" aria-hidden /><span className={toolLabel}>Hold Sale</span></button>
          {can('cash_drawer.manage') && isOn(receiptSettings.hardware_drawer_enabled) && <button type="button" title="Open cash drawer" aria-label="Open cash drawer" className={`${toolButton} col-span-2`} onClick={() => setDrawerReason('')}><Banknote className="h-4 w-4 shrink-0" aria-hidden /><span className={toolLabel}>Open Drawer</span></button>}
        </div>
        <button type="button" onClick={openPayment} disabled={!cart.length || busy || !quoteReady}
          className="hidden h-14 w-full items-center justify-between gap-3 rounded-xl bg-emerald-600 px-5 text-white shadow-md transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-40 lg:flex">
          <span className="flex items-center gap-2 text-base font-bold">{busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <CreditCard className="h-5 w-5" aria-hidden />}Proceed to Checkout</span>
          <span className="flex items-center gap-2"><span className="text-lg font-bold tabular-nums">{formatCurrency(totals.total)}</span><span className="rounded bg-white/20 px-1.5 text-[10px] font-semibold">F9</span></span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative flex h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-gray-50 lg:flex-row">
      {/* ------------------------------------------------ cart: the main screen */}
      <section aria-label="Current sale" className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="shrink-0 space-y-2 border-b border-gray-200 bg-white px-3 py-2.5 sm:px-5">
          {/* The shell header already says "Billing"; this keeps one real page heading for screen readers. */}
          <h1 className="sr-only">Billing</h1>
          {(activeSaleId || priceCheck) && <div className="flex flex-wrap items-center gap-2">
            {activeSaleId && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">Held sale #{activeSaleId} resumed</span>}
            {priceCheck && <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-bold text-sky-800">Price check on · scans are not added</span>}
          </div>}
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
              <input
                ref={searchRef}
                type="text"
                autoFocus
                autoComplete="off"
                placeholder="Scan barcode or search product / SKU / brand..."
                aria-label="Scan barcode or search product"
                value={searchTerm}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                onChange={(e) => { setSearchTerm(e.target.value); setResultIndex(0); }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setResultIndex(Math.max(0, Math.min(searchResults.length - 1, resultIndex + (e.key === 'ArrowDown' ? 1 : -1)))); return; }
                  if (e.key === 'Escape') { setSearchTerm(''); return; }
                  if (e.key !== 'Enter') return;
                  e.preventDefault();
                  submitSearch();
                }}
                className={`h-12 w-full rounded-xl border-2 bg-white pr-4 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-4 ${priceCheck ? 'border-sky-400 focus:ring-sky-100' : 'border-gray-300 focus:border-indigo-400 focus:ring-indigo-100'}`}
                style={{ paddingLeft: '2.75rem' }}
              />
              {showDropdown && (
                <div className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-[60dvh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-1.5 shadow-2xl">
                  {mainSearch.loading && !searchResults.length ? <p className="flex items-center gap-2 p-4 text-sm text-gray-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Searching…</p>
                    : !searchResults.length ? <p className="p-4 text-sm text-gray-500">No item matches “{searchQuery}”. Press Enter to try it as a barcode, or open Items (F5).</p>
                    : searchResults.slice(0, 8).map((row, index) => {
                      const out = row.stock != null && row.stock <= 0;
                      return <button key={row.variantId} type="button" disabled={out && !priceCheck} onMouseDown={(e) => e.preventDefault()} onClick={() => pickResult(row)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left disabled:opacity-50 ${index === resultIndex ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'hover:bg-gray-50'}`}>
                        <ProductThumb src={row.imageUrl} alt="" className="h-11 w-11 shrink-0 rounded-lg" />
                        <span className="min-w-0 flex-1"><span className="block truncate font-bold text-gray-900">{row.productName}{row.variantName && row.variantName !== 'Standard' ? ` · ${row.variantName}` : ''}</span><span className="block truncate text-xs text-gray-500">{[row.sku, row.barcode].filter(Boolean).join(' · ')}{row.stock != null ? ` · ${out ? 'Out of stock' : `${row.stock} in stock`}` : ''}</span></span>
                        <span className="shrink-0 text-base font-bold tabular-nums text-gray-900">{formatCurrency(row.price)}</span>
                      </button>;
                    })}
                </div>
              )}
            </div>
            <button type="button" onClick={() => setItemsOpen(true)} className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 text-sm font-bold text-indigo-800 hover:bg-indigo-100"><LayoutGrid className="h-4 w-4" aria-hidden /><span>Items</span><span className="hidden rounded bg-white px-1.5 text-xs text-indigo-700 sm:inline">F5</span></button>
            <button type="button" onClick={() => setScanMode('camera')} aria-label="Scan with camera" title="Scan with camera" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"><Camera className="h-5 w-5" aria-hidden /></button>
            <button type="button" onClick={() => setShowHeld(true)} className="hidden h-12 shrink-0 items-center gap-2 rounded-xl border border-gray-300 bg-white px-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 lg:inline-flex"><PlayCircle className="h-4 w-4 text-amber-600" aria-hidden />Held ({heldSales.length})</button>
            <button type="button" onClick={() => setShowHelp(true)} aria-label="Keyboard shortcuts" title="Keyboard shortcuts" className="hidden h-12 w-12 shrink-0 place-items-center rounded-xl border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 lg:grid"><Keyboard className="h-4 w-4" aria-hidden /></button>
          </div>
          <div className="flex justify-end lg:hidden">
            <button type="button" onClick={() => setShowHeld(true)} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-700 hover:bg-gray-50"><PlayCircle className="h-4 w-4 text-amber-600" aria-hidden />Held ({heldSales.length})</button>
          </div>
        </header>

        {priceResult && (
          <div className="mx-3 mt-3 flex flex-wrap items-center gap-4 rounded-2xl border-2 border-sky-300 bg-sky-50 p-4 sm:mx-5" role="status">
            <ProductThumb src={priceResult.imageUrl} alt="" className="h-16 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-widest text-sky-700">Price check</p><p className="truncate text-lg font-bold text-gray-900">{priceResult.productName}{priceResult.variantName && priceResult.variantName !== 'Standard' ? ` · ${priceResult.variantName}` : ''}</p><p className="text-sm text-gray-600">{priceResult.stock != null ? `${priceResult.stock} in stock` : 'Stock not tracked'}{priceResult.sku ? ` · ${priceResult.sku}` : ''}</p></div>
            <p className="text-3xl font-bold tabular-nums text-gray-900">{formatCurrency(priceResult.price)}</p>
            <div className="flex gap-2"><Button onClick={() => { addToCart(priceResult); setPriceResult(null); }}>Add to sale</Button><Button variant="outline" onClick={() => setPriceResult(null)}>Close</Button></div>
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col pb-[4.5rem] lg:pb-0">
          <PosCatalog controllerRef={catalogRef} inCart={catalogCart} disabled={busy}
            onAdd={(row) => (priceCheck ? setPriceResult(row) : addToCart(row))} />
        </div>
      </section>

      {/* ------------------------------------------------ control panel */}
      {mobilePanelOpen && <button type="button" aria-label="Close current bill" className="fixed inset-0 z-30 bg-gray-950/30 lg:hidden" onClick={() => setMobilePanelOpen(false)} />}
      <aside aria-label="Current bill"
        className={`fixed inset-x-0 bottom-[4.5rem] z-40 flex max-h-[72dvh] min-h-0 flex-col rounded-t-3xl border-t border-gray-200 bg-gray-50 shadow-2xl transition-[transform,visibility] duration-200 lg:visible lg:static lg:z-auto lg:h-full lg:max-h-none lg:w-[31%] lg:min-w-[340px] lg:max-w-[460px] lg:translate-y-0 lg:rounded-none lg:border-l lg:border-t-0 lg:shadow-none ${mobilePanelOpen ? 'visible translate-y-0' : 'invisible translate-y-[120%]'}`}>
        {controlPanel}
      </aside>

      {/* Phone and portrait-tablet bar: the total and Pay are always one tap away. */}
      <div className="fixed inset-x-0 bottom-0 z-50 flex gap-2 border-t border-gray-200 bg-white p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:hidden">
        <button type="button" onClick={() => setMobilePanelOpen((open) => !open)} aria-expanded={mobilePanelOpen} className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 text-left">
          <ReceiptText className="h-5 w-5 shrink-0 text-gray-600" aria-hidden />
          <span className="min-w-0"><span className="block text-sm font-bold text-gray-900">Current bill · {cartCount}</span><span className="block truncate text-xs text-gray-500">{customer ? customer.name : 'Walk-in Customer'}</span></span>
        </button>
        <button type="button" onClick={openPayment} disabled={!cart.length || busy || !quoteReady} className="flex h-12 flex-[1.3] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-base font-bold text-white disabled:opacity-40">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}Checkout {formatCurrency(totals.total)}
        </button>
      </div>

      {/* ------------------------------------------------ items browser */}
      <Dialog.Root open={itemsOpen} onOpenChange={(open) => { setItemsOpen(open); if (!open) setTimeout(() => searchRef.current?.focus(), 0); }}>
        <Dialog.Portal>
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-[75] flex flex-col bg-gray-50 focus:outline-none">
            <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-3 py-3 sm:px-5">
              <Dialog.Title className="text-lg font-bold text-gray-900">Items</Dialog.Title>
              <div className="relative order-3 w-full sm:order-none sm:w-auto sm:flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
                <input autoFocus type="search" value={browserTerm} onChange={(e) => setBrowserTerm(e.target.value)} placeholder="Search items by name, SKU or brand" aria-label="Search items"
                  className="h-11 w-full rounded-xl border border-gray-300 bg-white pl-11 pr-4 text-sm focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100" />
              </div>
              <p className="ml-auto hidden text-right text-sm text-gray-500 sm:block">In sale <strong className="block text-base text-gray-900">{cartCount} pcs · {formatCurrency(totals.total)}</strong></p>
              <Dialog.Close asChild><button type="button" className="ml-auto h-11 rounded-xl bg-gray-900 px-5 text-sm font-bold text-white hover:bg-gray-800 sm:ml-0">Done</button></Dialog.Close>
            </header>
            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
              <nav aria-label="Categories" className="flex shrink-0 gap-2 overflow-x-auto border-b border-gray-200 bg-white px-3 py-2 md:w-56 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:p-3">
                {[{ id: '', name: 'All items' }, ...categories].map((category) => {
                  const active = String(categoryId) === String(category.id);
                  return <button key={category.id || 'all'} type="button" aria-pressed={active} onClick={() => setCategoryId(category.id ? String(category.id) : '')}
                    className={`shrink-0 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors md:w-full ${active ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-indigo-50 md:bg-transparent'}`}>{category.name}</button>;
                })}
              </nav>
              <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
                {browser.loading && !browserProducts.length ? (
                  <div className="flex h-full items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-gray-400" aria-label="Loading items" /></div>
                ) : !browserProducts.length ? (
                  <div className="py-20 text-center text-gray-500"><Package className="mx-auto mb-3 h-12 w-12 opacity-30" aria-hidden /><p className="font-bold">No items here</p><p className="text-sm">Try another name or category.</p></div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-7">
                      {browserProducts.map((product) => {
                        const out = Number(product.available_stock) <= 0;
                        const count = product.variants.reduce((sum, variant) => sum + (inCart[variant.id] || 0), 0);
                        return <button key={product.id} type="button" onClick={() => product.variants.length === 1 ? addToCart(browserVariant(product, product.variants[0])) : setExpandedBrowserProduct(expandedBrowserProduct === product.id ? null : product.id)} disabled={busy || (out && product.variants.length === 1)}
                          className={`relative overflow-hidden rounded-xl border-2 bg-white p-2 text-left transition active:scale-[0.97] disabled:cursor-not-allowed ${count ? 'border-indigo-400' : out ? 'border-transparent opacity-80' : 'border-transparent shadow-sm hover:border-indigo-200'}`}>
                          <div className="relative aspect-square overflow-hidden rounded-xl">
                            <ProductThumb src={product.image_url} alt="" className={`h-full w-full ${out ? 'opacity-45 grayscale' : ''}`} />
                            {count > 0 && <span className="absolute right-1.5 top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-indigo-600 px-1.5 text-xs font-bold text-white shadow">×{count}</span>}
                            {out && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-red-700 shadow-sm">Sold out</span>}
                          </div>
                          <p className="mt-1.5 line-clamp-2 min-h-[2.25rem] text-[13px] font-semibold leading-tight text-gray-900">{product.title}</p>
                          <p className="truncate text-xs text-gray-500">{product.variant_count > 1 ? `${product.variant_count} options · ${product.available_stock} total` : `${product.available_stock} left`}</p>
                          <p className="mt-0.5 text-sm font-bold tabular-nums text-gray-900">{formatCurrency(product.price)}{product.price_max !== product.price && <span className="ml-1 text-xs font-medium text-gray-500">to {formatCurrency(product.price_max)}</span>}</p>
                        </button>;
                      })}
                    </div>
                    {browserProducts.filter((product) => product.id === expandedBrowserProduct).map((product) => <section key={product.id} className="mt-4 rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm" aria-label={`${product.title} options`}>
                      <div className="mb-3 flex items-center justify-between gap-3"><div><h3 className="font-bold text-gray-900">{product.title}</h3><p className="text-xs text-gray-500">Choose a colour or size to add to this sale.</p></div><button type="button" className="text-sm font-semibold text-gray-600 hover:text-gray-900" onClick={() => setExpandedBrowserProduct(null)}>Close</button></div>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{product.variants.map((variant) => {
                        const row = browserVariant(product, variant);
                        const out = Number(row.stock) <= 0;
                        return <button key={variant.id} type="button" disabled={out || busy} onClick={() => addToCart(row)} className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 px-3 py-2 text-left text-sm hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50"><span className="min-w-0"><strong className="block truncate">{row.variantName || 'Standard'}</strong><small className="block truncate text-gray-500">{row.sku || row.barcode}</small></span><span className="shrink-0 text-right"><strong className="block">{formatCurrency(row.price)}</strong><small className="text-gray-500">{out ? 'Sold out' : `${row.stock} left`}</small></span></button>;
                      })}</div>
                    </section>)}
                    {browser.groups?.[0]?.has_more && <p className="mt-5 text-center text-sm text-gray-500">Showing the first {browserProducts.length} products. Search or pick a category to find the rest.</p>}
                  </>
                )}
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {serialPicker && <SerialPicker row={serialPicker.row} selected={cart.flatMap((line) => line.serial_numbers || [])} onClose={() => { setSerialPicker(null); searchRef.current?.focus(); }} onSelect={(serial) => { appendCartLine(serialPicker.row, 1, [serial]); setSerialPicker(null); }} />}

      {scanChoices && (
        <Dialog.Root open onOpenChange={(open) => { if (!open) { setScanChoices(null); searchRef.current?.focus(); } }}>
          <Dialog.Portal>
            <Dialog.Overlay className="erp-overlay" style={{ zIndex: 80 }} />
            <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-[81] w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-5 shadow-2xl">
              <Dialog.Title className="text-lg font-bold text-gray-900">Which one?</Dialog.Title>
              <p className="mt-1 text-sm text-gray-500">This barcode is on more than one size or colour. Pick the one to add.</p>
              <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
                {scanChoices.rows.map((row) => (
                  <button key={row.variantId} type="button" onClick={() => { const qty = scanChoices.qty; setScanChoices(null); if (priceCheck) setPriceResult(row); else addToCart(row, qty); }} className="flex w-full items-center justify-between gap-3 rounded-xl border border-gray-200 px-3 py-2 text-left text-sm hover:border-indigo-300 hover:bg-indigo-50">
                    <span className="min-w-0"><strong className="block truncate">{row.variantName || 'Standard'}</strong><small className="block truncate text-gray-500">{row.sku || row.barcode}</small></span>
                    <strong className="shrink-0 tabular-nums">{formatCurrency(row.price)}</strong>
                  </button>
                ))}
              </div>
              <Dialog.Close className="mt-4 text-sm font-semibold text-gray-600 hover:text-gray-900">Cancel</Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}

      {/* ------------------------------------------------ held sales */}
      <Dialog.Root open={showHeld} onOpenChange={setShowHeld}>
        <Dialog.Portal>
          <Dialog.Overlay className="erp-overlay" style={{ zIndex: 76 }} />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 z-[77] max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(36rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl">
            <div className="mb-4 flex items-center justify-between"><Dialog.Title className="text-lg font-bold text-gray-900">Held sales</Dialog.Title><Dialog.Close aria-label="Close held sales" className="rounded-xl p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" aria-hidden /></Dialog.Close></div>
            {heldSales.length === 0 ? <p className="py-8 text-center text-gray-500">No sales on hold.</p> : <div className="space-y-2">{heldSales.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-gray-900">{heldLabel(s) || s.customer_name || 'Walk-in'} <span className="font-bold tabular-nums">· {formatCurrency(s.grand_total)}</span></p>
                  <p className="truncate text-xs text-gray-500">{s.sale_number || `#${s.id}`} · {Number(s.item_count || 0)} items · {s.cashier_name} · {formatNepalTime(s.held_at)}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <Button onClick={() => resumeSale(s.id)}><PlayCircle className="mr-1.5 h-4 w-4" aria-hidden /> Resume</Button>
                  <Button variant="ghost" aria-label={`Cancel held sale ${s.sale_number || s.id}`} onClick={() => cancelHeld(s.id)}><Trash2 className="h-4 w-4" aria-hidden /></Button>
                </div>
              </div>
            ))}</div>}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* ------------------------------------------------ manual drawer open (audited) */}
      <Dialog.Root open={drawerReason !== null} onOpenChange={(open) => { if (!open) { setDrawerReason(null); searchRef.current?.focus(); } }}>
        <Dialog.Portal>
          <Dialog.Overlay className="erp-overlay" style={{ zIndex: 76 }} />
          <Dialog.Content aria-describedby={undefined} className="erp-dialog" style={{ zIndex: 77, width: 'min(26rem, calc(100vw - 2rem))' }}>
            <form onSubmit={async (e) => {
              e.preventDefault();
              try { await openDrawerManually(drawerReason); notify('Cash drawer opened. This was recorded.', 'success'); setDrawerReason(null); }
              catch (error) { notify(error.error || error.message || 'The cash drawer did not open.', 'error'); }
            }}>
              <Dialog.Title className="text-lg font-bold">Open cash drawer</Dialog.Title>
              <p className="mt-1 text-sm text-gray-600">Opening the drawer without a sale is recorded with your name and reason.</p>
              <label className="mt-4 block text-sm font-bold text-gray-700">Reason<input autoFocus required minLength={3} value={drawerReason || ''} onChange={(e) => setDrawerReason(e.target.value)} maxLength={200} placeholder="e.g. Change for a customer" className="mt-1.5 h-11 w-full rounded-xl border border-gray-300 px-3 text-sm" /></label>
              <div className="erp-dialog__actions"><Dialog.Close asChild><Button variant="outline">Cancel</Button></Dialog.Close><Button type="submit">Open drawer</Button></div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* ------------------------------------------------ hold */}
      <Dialog.Root open={holdOpen} onOpenChange={(open) => { if (!open) { setHoldOpen(false); searchRef.current?.focus(); } }}>
        <Dialog.Portal>
          <Dialog.Overlay className="erp-overlay" style={{ zIndex: 76 }} />
          <Dialog.Content aria-describedby={undefined} className="erp-dialog" style={{ zIndex: 77, width: 'min(26rem, calc(100vw - 2rem))' }}>
            <form onSubmit={(e) => { e.preventDefault(); setHoldOpen(false); holdCart(); }}>
              <Dialog.Title className="text-lg font-bold">Hold this sale</Dialog.Title>
              <p className="mt-1 text-sm text-gray-600">Park it and serve the next customer. Find it again under Held.</p>
              <label className="mt-4 block text-sm font-bold text-gray-700">Name it (optional)<input autoFocus value={holdLabel} onChange={(e) => setHoldLabel(e.target.value)} maxLength={80} placeholder="e.g. Priya, coming back with cash" className="mt-1.5 h-11 w-full rounded-xl border border-gray-300 px-3 text-sm" /></label>
              <div className="erp-dialog__actions"><Dialog.Close asChild><Button variant="outline">Cancel</Button></Dialog.Close><Button type="submit" loading={busy}>Hold sale</Button></div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* ------------------------------------------------ payment */}
      {showPayment && (() => {
        const tickedCount = cart.filter((l) => !unticked.includes(l.local_id)).length;
        const allTicked = tickedCount === cart.length;
        const canDiscount = can('retail_sale.discount');
        const grossSubtotal = totals.subtotal + totals.promoDiscount + (totals.lineDiscount || 0);
        const itemDiscounts = totals.promoDiscount + (totals.lineDiscount || 0);
        const billDiscount = totals.discount - (totals.loyaltyDiscount || 0);
        const methods = [
          { id: 'cash', label: 'Cash', Icon: Banknote, tone: 'emerald' },
          { id: 'online', label: 'Online', Icon: QrCode, tone: 'sky' },
          ...(can('retail_sale.credit') ? [{ id: 'credit', label: 'Credit', Icon: UserRound, tone: 'orange' }] : []),
          { id: 'split', label: 'Split', Icon: Split, tone: 'violet' },
        ];
        const showQr = qrAmount > 0.009 && (paymentMode === 'online' || paymentMode === 'split');
        const merchant = receiptSettings.payment_qr_merchant_name || receiptSettings.shop_name || '';
        const received = Number(payments[0]?.cash_tendered) || 0;
        const cashShort = paymentMode === 'cash' && received + 0.005 < totals.total;
        const footer = !quoteReady ? ['wait', 'Checking prices and stock…']
          : paymentQr.blocked && showQr ? ['bad', 'A QR for a different amount may already be paid']
            : showQr && paymentQr.verification === 'automatic' && paymentQr.status === 'VERIFIED' ? ['ok', `Payment confirmed by ${paymentQr.providerName}`]
              : showQr && paymentQr.verification === 'automatic' ? ['wait', `Waiting for ${paymentQr.providerName} to confirm the payment`]
                : cashShort ? ['bad', `${formatCurrency(totals.total - received)} still to collect`]
                  : paymentMode === 'credit' && !customer ? ['bad', 'Choose a customer for a credit sale']
                    : !paymentValid ? ['bad', paymentSum > totals.total + 0.005 ? `${formatCurrency(paymentSum - totals.total)} more than the bill` : `${formatCurrency(paymentBreakdown.remaining)} not yet assigned`]
                      : creditOverLimit && (!canOverrideCredit || creditOverrideReason.trim().length < 8) ? ['bad', 'Credit limit exceeded: override needed']
                        : showQr ? ['wait', 'Check the QR payment arrived, then complete']
                          : ['ok', paymentMode === 'cash' && paymentBreakdown.change > 0.005 ? `Give ${formatCurrency(paymentBreakdown.change)} change` : 'Ready to complete'];
        const sectionTitle = (Icon, title, tone) => <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-gray-900"><span className={`grid h-7 w-7 place-items-center rounded-full ${tone}`}><Icon className="h-3.5 w-3.5" aria-hidden /></span>{title}</h3>;
        return (
        <Dialog.Root open={showPayment} onOpenChange={(open) => { if (!busy) setShowPayment(open); }}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[80] bg-gray-950/55" />
            <Dialog.Content aria-describedby="bill-payment-help" className="commerce-payment fixed inset-0 z-[81] flex flex-col overflow-hidden bg-white sm:inset-3 sm:rounded-2xl sm:shadow-2xl xl:inset-x-[max(0.75rem,calc((100vw-90rem)/2))]">
              {/* Header */}
              <div className="flex shrink-0 items-center gap-3 border-b border-gray-200 bg-gradient-to-r from-emerald-50/70 to-white px-4 py-3 sm:px-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white"><ReceiptText className="h-5 w-5" aria-hidden /></span>
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="text-base font-bold text-gray-900 sm:text-lg">Bill payment</Dialog.Title>
                  <p id="bill-payment-help" className="truncate text-xs text-gray-500 sm:text-sm">Check the items, choose how the customer pays, then complete.</p>
                </div>
                <button type="button" aria-label="Close payment" onClick={() => !busy && setShowPayment(false)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" aria-hidden /></button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto bg-gray-50/60 lg:grid lg:grid-cols-[minmax(0,65fr)_minmax(22rem,35fr)] lg:overflow-hidden">
                {/* Left: items and totals */}
                <div className="p-3 sm:p-4 lg:flex lg:min-h-0 lg:flex-col">
                  <section aria-label="Bill items" className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white lg:min-h-0 lg:flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-2 pt-3">
                      <div>
                        <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-gray-900">{activeSaleId ? `Held sale #${activeSaleId}` : 'New bill'}<span className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">Invoice no. on completion</span></p>
                        <p className="text-xs text-gray-500">{cart.length} {cart.length === 1 ? 'item' : 'items'} · {cartCount} pcs · {tickedCount} ticked</p>
                      </div>
                      {canDiscount && <form className="flex items-center gap-1.5 rounded-xl border border-gray-200 p-1" onSubmit={(e) => { e.preventDefault(); applyLineDiscount(cart.filter((l) => !unticked.includes(l.local_id)).map((l) => l.local_id), bulkDiscount); setBulkDiscount(''); }}>
                        <TicketPercent className="ml-1.5 h-4 w-4 text-rose-500" aria-hidden />
                        <div className="w-16"><input aria-label={`Discount for ticked items in ${lineDiscUnit === 'pct' ? 'percent' : 'rupees'}`} type="number" min="0" step="0.01" inputMode="decimal" value={bulkDiscount} onChange={(e) => setBulkDiscount(e.target.value)} placeholder={lineDiscUnit === 'pct' ? '%' : 'Rs'} className="h-8 rounded-lg border border-gray-200 px-2 text-right text-sm tabular-nums focus:border-indigo-400 focus:outline-none" /></div>
                        <button type="submit" disabled={!tickedCount || bulkDiscount === ''} className="h-8 whitespace-nowrap rounded-lg bg-gray-900 px-2.5 text-xs font-bold text-white disabled:opacity-40">Apply to ticked</button>
                      </form>}
                    </div>
                    <div className="min-h-0 overflow-auto lg:flex-1">
                      <table className="w-full text-sm sm:min-w-[34rem]">
                        <thead className="sticky top-0 z-[1] bg-gray-50 text-xs text-gray-500">
                          <tr>
                            <th className="w-10 py-2 pl-4 text-left"><input type="checkbox" aria-label="Tick all items" checked={allTicked} ref={(el) => { if (el) el.indeterminate = tickedCount > 0 && !allTicked; }} onChange={() => setUnticked(allTicked ? cart.map((l) => l.local_id) : [])} className="h-4 w-4 accent-emerald-600" /></th>
                            <th className="py-2 text-left font-semibold">Item</th>
                            <th className="hidden py-2 pr-3 text-right font-semibold sm:table-cell">Rate</th>
                            <th className="py-2 pr-3 text-center font-semibold">Qty</th>
                            <th className="py-2 pr-3 text-right font-semibold"><span className="inline-flex items-center gap-1.5">Disc.
                              <span className="inline-flex rounded-md bg-gray-100 p-0.5" role="group" aria-label="Item discount unit">{[['rs', 'Rs'], ['pct', '%']].map(([id, label]) => <button key={id} type="button" aria-pressed={lineDiscUnit === id} onClick={() => setLineDiscUnit(id)} className={`rounded px-1.5 text-[11px] font-bold ${lineDiscUnit === id ? 'bg-rose-500 text-white' : 'text-gray-600'}`}>{label}</button>)}</span>
                            </span></th>
                            <th className="py-2 pr-4 text-right font-semibold">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cartLines.map((line, i) => {
                            const gross = Math.round(Number(line.unit_price) * line.quantity * 100) / 100;
                            const lt = quoteReady ? quote.data.line_totals?.[i] : null;
                            const offer = lt ? Math.max(0, Math.round((Number(lt.discount_amount) - Number(line.discount_amount || 0)) * 100) / 100) : 0;
                            const ticked = !unticked.includes(line.local_id);
                            return (
                              <tr key={line.local_id} className={`border-t border-gray-100 ${ticked ? '' : 'opacity-60'}`}>
                                <td className="py-2.5 pl-4"><input type="checkbox" aria-label={`Tick ${line.name}`} checked={ticked} onChange={() => setUnticked((ids) => ticked ? [...ids, line.local_id] : ids.filter((id) => id !== line.local_id))} className="h-4 w-4 accent-emerald-600" /></td>
                                <td className="py-2.5 pr-3">
                                  <p className="font-medium text-gray-900">{line.name}{line.variant_name ? <span className="font-normal text-gray-500"> · {line.variant_name}</span> : null}</p>
                                  <p className="text-xs text-gray-400"><span className="sm:hidden">{formatCurrency(line.unit_price)} each · </span>{line.sku ? `SKU ${line.sku}` : ''}{(line.serial_numbers || []).length ? ` · S/N ${line.serial_numbers.join(', ')}` : ''}{offer > 0 ? <span className="text-rose-600"> · offer −{formatCurrency(offer)}</span> : null}</p>
                                </td>
                                <td className="hidden py-2.5 pr-3 text-right tabular-nums text-gray-600 sm:table-cell">{formatCurrency(line.unit_price)}</td>
                                <td className="py-2.5 pr-3 text-center tabular-nums">{line.quantity}</td>
                                <td className="py-2.5 pr-3 text-right">
                                  {canDiscount
                                    ? <LineDiscountInput key={`${line.local_id}:${lineDiscUnit}:${line.discount_amount}:${gross}`} label={`Discount on ${line.name}`} value={Number(line.discount_amount) || 0} gross={gross} unit={lineDiscUnit} onCommit={(raw) => applyLineDiscount([line.local_id], raw)} />
                                    : <span className="tabular-nums text-gray-600">{Number(line.discount_amount) > 0 ? `−${formatCurrency(line.discount_amount)}` : '—'}</span>}
                                </td>
                                <td className="py-2.5 pr-4 text-right font-semibold tabular-nums text-gray-900">{lt ? formatCurrency(lt.net_amount) : <span className="text-gray-400">{formatCurrency(gross - (Number(line.discount_amount) || 0))}</span>}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div className="shrink-0 border-t border-gray-100 px-4 pb-4 pt-3">
                      <dl className="space-y-1 text-sm">
                        <div className="flex justify-between"><dt className="text-gray-600">Subtotal</dt><dd className="tabular-nums text-gray-900">{formatCurrency(grossSubtotal)}</dd></div>
                        {itemDiscounts > 0 && <div className="flex justify-between text-rose-700"><dt>Item discounts and offers</dt><dd className="tabular-nums">−{formatCurrency(itemDiscounts)}</dd></div>}
                        {billDiscount > 0 && <div className="flex justify-between text-emerald-700"><dt>Bill discount{discountUnit === 'pct' && Number(discountPercent) > 0 ? ` (${Number(discountPercent)}%)` : ''}</dt><dd className="tabular-nums">−{formatCurrency(billDiscount)}</dd></div>}
                        {totals.loyaltyDiscount > 0 && <div className="flex justify-between text-amber-700"><dt>Loyalty points</dt><dd className="tabular-nums">−{formatCurrency(totals.loyaltyDiscount)}</dd></div>}
                        {totals.tax > 0 && <div className="flex justify-between"><dt className="text-gray-600">VAT</dt><dd className="tabular-nums text-gray-900">{formatCurrency(totals.tax)}</dd></div>}
                      </dl>
                      <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-600 px-4 py-3 text-white">
                        <span className="text-sm font-semibold">Total payable</span>
                        <span className="text-2xl font-bold tabular-nums" aria-live="polite">{quoteReady ? formatCurrency(totals.total) : <Loader2 className="h-6 w-6 animate-spin" aria-label="Updating total" />}</span>
                      </div>
                    </div>
                  </section>
                  {statusMessage && <div className="mt-3">{statusMessage}</div>}
                </div>

                {/* Right: customer, adjustments, payment */}
                <div className="space-y-0 border-t border-gray-200 bg-white lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0">
                  <section aria-label="Customer" className="border-b border-gray-100 p-4">
                    {sectionTitle(User, 'Customer', 'bg-sky-100 text-sky-700')}
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-sky-50 p-1" role="group" aria-label="Customer type">
                      {[['walkin', 'Walk-in', chooseWalkIn], ['customer', 'Customer', chooseCustomerMode]].map(([id, label, onClick]) => {
                        const active = (id === 'customer') === (customerMode || !!customer);
                        return <button key={id} type="button" aria-pressed={active} onClick={onClick} className={`flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition ${active ? 'border border-sky-300 bg-white text-sky-800 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}><UserRound className="h-4 w-4" aria-hidden />{label}{id === 'customer' && <span className="text-[10px] font-semibold text-gray-400">F2</span>}</button>;
                      })}
                    </div>
                    {(customer || customerMode) && <div className="mt-2.5">{customer ? customerCard : customerPicker}</div>}
                  </section>

                  <section aria-label="Adjustments" className="space-y-2.5 border-b border-gray-100 p-4">
                    {sectionTitle(SlidersHorizontal, 'Adjustments', 'bg-amber-100 text-amber-700')}
                    {canDiscount && <div className="flex items-center gap-3">
                      <span className="flex-1 text-sm text-gray-700">Bill discount</span>
                      <div className="flex h-10 items-center rounded-xl border border-gray-200 bg-white focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
                        <div className="h-full w-24">{discountUnit === 'pct'
                          ? <input data-sale-discount aria-label="Bill discount percent" type="number" min="0" max="100" step="0.5" inputMode="decimal" value={discountPercent} onChange={(e) => { setDiscountPercent(e.target.value); if (!(Number(e.target.value) > 0)) setDiscountAmount(0); }} placeholder="0" className="h-full rounded-l-xl bg-transparent px-3 text-right text-sm font-semibold tabular-nums focus:outline-none" />
                          : <input data-sale-discount aria-label="Bill discount amount" type="number" min="0" step="0.01" inputMode="decimal" value={discountAmount || ''} onChange={(e) => setDiscountAmount(Math.min(totals.subtotal, Math.max(0, Number(e.target.value) || 0)))} placeholder="0" className="h-full rounded-l-xl bg-transparent px-3 text-right text-sm font-semibold tabular-nums focus:outline-none" />}</div>
                        <div className="flex gap-0.5 pr-1" role="group" aria-label="Bill discount unit">
                          {[['pct', '%'], ['rs', 'Rs']].map(([id, label]) => <button key={id} type="button" aria-pressed={discountUnit === id} onClick={() => { setDiscountUnit(id); if (id === 'pct') setDiscountPercent(totals.subtotal > 0 && discountAmount > 0 ? String(Math.round((discountAmount / totals.subtotal) * 10000) / 100) : ''); }} className={`h-8 min-w-8 rounded-lg px-2 text-xs font-bold ${discountUnit === id ? 'border border-emerald-400 bg-emerald-50 text-emerald-700' : 'text-gray-500'}`}>{label}</button>)}
                        </div>
                      </div>
                    </div>}
                    {canDiscount && discountAmount > 0 && <input aria-label="Discount reason" value={discountReason} onChange={(e) => setDiscountReason(e.target.value)} maxLength={120} placeholder="Reason, e.g. regular customer" className="h-9 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100" />}
                    {couponCode ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2">
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-rose-800"><TicketPercent className="h-4 w-4" aria-hidden />{couponCode} applied</span>
                        <button type="button" onClick={removeCoupon} className="text-xs font-bold text-rose-700 hover:underline">Remove</button>
                      </div>
                    ) : (
                      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); applyCoupon(); }}>
                        <input aria-label="Coupon code" value={couponInput} onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponError(''); }} placeholder="Coupon code" className="h-9 min-w-0 flex-1 rounded-xl border border-gray-200 px-3 text-sm font-semibold uppercase tracking-widest placeholder:font-normal placeholder:normal-case placeholder:tracking-normal focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                        <button type="submit" disabled={!couponInput.trim() || couponBusy} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-gray-300 px-3 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-40">{couponBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}Apply</button>
                      </form>
                    )}
                    {couponError && <p role="alert" className="text-xs font-semibold text-red-600">{couponError}</p>}
                    {promoPreview.applied_promotions.length > 0 && <ul className="space-y-1 text-sm">{promoPreview.applied_promotions.map((p) => <li key={p.id} className="flex justify-between font-semibold text-rose-700"><span className="inline-flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" aria-hidden />{p.name}{p.code ? ` (${p.code})` : ''}</span><span className="tabular-nums">−{formatCurrency(p.discount)}</span></li>)}</ul>}
                    {totals.tax > 0 && <p className="flex justify-between text-sm text-gray-600"><span>VAT (from item tax settings)</span><span className="tabular-nums">{formatCurrency(totals.tax)}</span></p>}
                    {discountApprover && <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                      <p className="font-semibold">Manager or owner approval for this discount</p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <input aria-label="Manager or owner username" placeholder="Username" autoComplete="off" value={discountApprover.username} onChange={(event) => setDiscountApprover((current) => ({ ...current, username: event.target.value }))} className="h-10 rounded-xl border border-amber-400 px-3" />
                        <input aria-label="Their PIN" placeholder="PIN" type="password" inputMode="numeric" autoComplete="off" value={discountApprover.pin} onChange={(event) => setDiscountApprover((current) => ({ ...current, pin: event.target.value }))} className="h-10 rounded-xl border border-amber-400 px-3" />
                      </div>
                      <p className="mt-1 text-xs">Then press Complete payment (F9) again, or lower the discount.</p>
                    </div>}
                  </section>

                  <section aria-label="Payment method" className="space-y-3 p-4">
                    {sectionTitle(Wallet, 'Payment method', 'bg-emerald-100 text-emerald-700')}
                    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${methods.length}, minmax(0, 1fr))` }} role="group" aria-label="Payment method">
                      {methods.map(({ id, label, Icon, tone }) => {
                        const active = id === paymentMode || (id === 'split' && paymentMode === 'store_credit' && payments.length > 1);
                        return <button key={id} type="button" aria-pressed={active} onClick={() => choosePaymentMode(id)}
                          className={`flex h-[4.5rem] flex-col items-center justify-center gap-1.5 rounded-xl border-2 text-sm font-semibold transition active:scale-[0.98] ${active ? PAY_TONES[tone].active : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'}`}>
                          <span className={`grid h-8 w-8 place-items-center rounded-full ${PAY_TONES[tone].chip}`}><Icon className="h-4 w-4" aria-hidden /></span>{label}
                        </button>;
                      })}
                    </div>
                    {customer && Number(customer.store_credit_balance) > 0 && (
                      <button type="button" aria-pressed={payments.some((p) => p.method === 'store_credit')} onClick={() => choosePaymentMode('store_credit')} className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm font-semibold ${payments.some((p) => p.method === 'store_credit') ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
                        <span className="inline-flex items-center gap-2"><Gift className="h-4 w-4" aria-hidden />Use store credit</span><span className="tabular-nums">{formatCurrency(customer.store_credit_balance)}</span>
                      </button>
                    )}

                    {paymentMode === 'cash' && (
                      <div className="space-y-2.5 rounded-xl border border-gray-200 p-3">
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="rounded-lg bg-gray-50 px-3 py-2"><p className="text-xs text-gray-500">Total payable</p><p className="text-lg font-bold tabular-nums text-gray-900">{formatCurrency(totals.total)}</p></div>
                          <label className="block rounded-lg border-2 border-gray-300 px-3 py-1 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100"><span className="text-xs text-gray-500">Cash received</span>
                            <input aria-label="Cash received" type="number" min="0" step="0.01" inputMode="decimal" autoFocus value={payments[0]?.cash_tendered || ''}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => setPayments([{ ...payments[0], cash_tendered: Number(e.target.value) || 0 }])}
                              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); completeSale(); } }}
                              className="block w-full bg-transparent text-right text-lg font-bold tabular-nums text-gray-900 focus:outline-none" />
                          </label>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {quickCashAmounts(totals.total).map((amt, index) => (
                            <button key={amt} type="button" onClick={() => setPayments([{ ...payments[0], cash_tendered: amt }])}
                              className={`h-9 min-w-[4rem] flex-1 rounded-lg border px-2 text-sm font-semibold tabular-nums ${received === amt ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-gray-200 bg-white text-gray-800 hover:border-emerald-300'}`}>
                              {index === 0 ? 'Exact' : formatCurrency(amt).replace('.00', '')}
                            </button>
                          ))}
                        </div>
                        <div className={`flex items-center justify-between rounded-lg px-3 py-2.5 ${cashShort ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800'}`}>
                          <span className="text-sm font-semibold">{cashShort ? 'Still to collect' : 'Change to give'}</span>
                          <span className="text-xl font-bold tabular-nums">{formatCurrency(cashShort ? totals.total - received : paymentBreakdown.change)}</span>
                        </div>
                      </div>
                    )}

                    {paymentMode === 'credit' && (
                      <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-3 text-sm">
                        {!customer ? <p className="text-orange-900">Choose <strong>Customer</strong> above first. A credit sale needs a registered customer to collect from.</p> : <>
                          <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                            <dt className="text-gray-600">Outstanding now</dt><dd className="text-right tabular-nums">{formatCurrency(creditExposure)}</dd>
                            <dt className="text-gray-600">Credit limit</dt><dd className="text-right tabular-nums">{creditLimit > 0 ? formatCurrency(creditLimit) : 'No limit set'}</dd>
                            {creditLimit > 0 && <><dt className="text-gray-600">Available</dt><dd className="text-right tabular-nums">{formatCurrency(Math.max(0, creditLimit - creditExposure))}</dd></>}
                            <dt className="text-gray-600">This bill on credit</dt><dd className="text-right font-semibold tabular-nums text-orange-800">{formatCurrency(creditAmount)}</dd>
                            <dt className="font-semibold text-gray-900">Outstanding after sale</dt><dd className="text-right font-bold tabular-nums text-gray-900">{formatCurrency(creditExposure + creditAmount)}</dd>
                          </dl>
                          {customer.is_blacklisted ? <p className="mt-2 font-semibold text-red-700">Credit is blocked for this customer.</p> : null}
                        </>}
                      </div>
                    )}

                    {paymentMode === 'store_credit' && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">Paid from store credit. Balance {formatCurrency(customer?.store_credit_balance)}.</p>}

                    {paymentMode === 'split' && (
                      <div className="space-y-2">
                        {payments.map((p, i) => (
                          <div key={i} className="flex flex-wrap items-end gap-2 rounded-xl border border-gray-200 bg-gray-50 p-2.5">
                            <label className="min-w-[7rem] flex-1 text-xs font-semibold text-gray-500">Method
                              <select value={p.method} onChange={(e) => setPayments((prev) => prev.map((row, idx) => idx === i ? { ...row, method: e.target.value, cash_tendered: e.target.value === 'cash' ? Number(row.amount) || 0 : 0 } : row))}
                                className="mt-1 h-9 w-full rounded-lg border border-gray-300 bg-white px-2 text-sm font-semibold text-gray-900">
                                <option value="cash">Cash</option>
                                <option value="online">Online / QR</option>
                                {can('retail_sale.credit') && <option value="credit">Credit</option>}
                                {customer && Number(customer.store_credit_balance) > 0 && <option value="store_credit">Store credit ({formatCurrency(customer.store_credit_balance)})</option>}
                              </select>
                            </label>
                            <label className="min-w-[6rem] flex-1 text-xs font-semibold text-gray-500">Amount
                              <input aria-label={`Amount ${i + 1}`} type="number" min="0" step="0.01" value={p.amount}
                                onChange={(e) => setPayments((prev) => prev.map((row, idx) => idx === i ? { ...row, amount: Number(e.target.value) || 0, cash_tendered: row.method === 'cash' ? Number(e.target.value) || 0 : row.cash_tendered } : row))}
                                className="mt-1 h-9 w-full rounded-lg border border-gray-300 bg-white px-2 text-right text-sm font-semibold tabular-nums text-gray-900" />
                            </label>
                            {p.method === 'cash' && <label className="min-w-[6rem] flex-1 text-xs font-semibold text-gray-500">Received
                              <input aria-label={`Cash tendered ${i + 1}`} type="number" min="0" step="0.01" value={p.cash_tendered ?? ''} onChange={(e) => setPayments((prev) => prev.map((row, idx) => idx === i ? { ...row, cash_tendered: Number(e.target.value) || 0 } : row))}
                                className="mt-1 h-9 w-full rounded-lg border border-gray-300 bg-white px-2 text-right text-sm font-semibold tabular-nums text-gray-900" />
                            </label>}
                            {payments.length > 2 && <button type="button" aria-label={`Remove payment ${i + 1}`} onClick={() => setPayments((prev) => prev.filter((_, idx) => idx !== i))} className="grid h-9 w-9 place-items-center rounded-lg text-gray-500 hover:bg-white hover:text-red-600"><X className="h-4 w-4" aria-hidden /></button>}
                          </div>
                        ))}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <button type="button" className="font-semibold text-violet-700 hover:underline" onClick={() => setPayments((prev) => [...prev, { method: 'online', amount: Math.max(0, Math.round((totals.total - paymentSum) * 100) / 100), cash_tendered: 0 }])}>+ Add payment</button>
                          <span className={`font-semibold tabular-nums ${paymentBreakdown.remaining > 0.005 || paymentSum > totals.total + 0.005 ? 'text-red-600' : 'text-emerald-700'}`}>{paymentSum > totals.total + 0.005 ? `${formatCurrency(paymentSum - totals.total)} too much` : paymentBreakdown.remaining > 0.005 ? `Remaining ${formatCurrency(paymentBreakdown.remaining)}` : 'Fully assigned'}</span>
                        </div>
                        {paymentBreakdown.change > 0.005 && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">Change to give {formatCurrency(paymentBreakdown.change)}</p>}
                      </div>
                    )}

                    {paymentMode === 'online' && !showQr && <p className="rounded-xl bg-sky-50 p-3 text-sm text-sky-900">Ask the customer to pay {formatCurrency(totals.total)} by wallet or card. Check it arrived before completing.</p>}
                    {showQr && (
                      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-3 sm:flex-row sm:items-center">
                        <div className="relative mx-auto shrink-0 rounded-xl border border-gray-200 bg-white p-1.5 sm:mx-0">
                          {paymentQr.image
                            // eslint-disable-next-line @next/next/no-img-element
                            ? <img src={paymentQr.image} alt={`Payment QR for ${formatCurrency(qrAmount)}`} className="h-36 w-36 object-contain" />
                            : paymentQr.loading
                              ? <div className="grid h-36 w-36 place-items-center text-gray-400"><Loader2 className="h-6 w-6 animate-spin" aria-label="Preparing QR" /></div>
                              : <div className="grid h-36 w-36 place-items-center p-3 text-center text-xs text-gray-500"><QrCode className="mx-auto mb-1 h-6 w-6 text-gray-300" aria-hidden />No QR available. Upload the merchant QR in Integration → Dynamic QR.</div>}
                          {paymentQr.image && <button type="button" aria-label="Enlarge QR" onClick={() => setQrLarge(true)} className="absolute bottom-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm hover:text-gray-900"><Maximize2 className="h-3.5 w-3.5" aria-hidden /></button>}
                        </div>
                        <div className="min-w-0 space-y-1.5 text-sm">
                          <p className="font-medium text-gray-900">Ask the customer to scan and pay {formatCurrency(qrAmount)}{paymentMode === 'split' ? ' (QR part of the split)' : ''}</p>
                          <p className="text-gray-500">{paymentQr.amountInQr ? 'The amount is already filled in this QR.' : `The customer must type ${formatCurrency(qrAmount)} in their app.`}</p>
                          {(merchant || paymentQr.reference) && <p className="text-xs text-gray-500">{merchant}{merchant && paymentQr.reference ? ' · ' : ''}{paymentQr.reference ? `Ref ${paymentQr.reference}` : ''}{paymentQr.providerName ? ` · ${paymentQr.providerName}` : ''}</p>}
                          <QrStatus qr={paymentQr} />
                        </div>
                      </div>
                    )}

                    {creditOverLimit && <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                      <p>Credit would reach {formatCurrency(creditExposure + creditAmount)}, above the {formatCurrency(creditLimit)} limit.</p>
                      {canOverrideCredit ? <label className="mt-2 block font-semibold">Manager or Owner override reason<input value={creditOverrideReason} onChange={(event) => setCreditOverrideReason(event.target.value)} maxLength={500} className="mt-1 block h-10 w-full rounded-xl border border-amber-400 px-3 font-normal" placeholder="Why is this credit approved?" /></label> : <p className="mt-1">Ask a Manager or Owner to complete this sale.</p>}
                    </div>}
                    {checkoutError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{checkoutError}</div>}
                  </section>
                </div>
              </div>

              {/* Footer */}
              <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-gray-200 bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
                <p role="status" className={`flex min-w-0 flex-1 basis-full items-center gap-2 text-sm font-medium sm:basis-auto ${footer[0] === 'ok' ? 'text-emerald-700' : footer[0] === 'bad' ? 'text-red-700' : 'text-gray-600'}`}>
                  {footer[0] === 'ok' ? <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden /> : footer[0] === 'bad' ? <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden /> : <Clock className="h-4 w-4 shrink-0" aria-hidden />}
                  <span className="truncate">{footer[1]}</span>
                </p>
                <button type="button" onClick={() => !busy && setShowPayment(false)} className="h-11 rounded-xl border border-gray-300 px-5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={completeSale} disabled={payDisabled}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-md hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-40 sm:flex-none sm:text-base">
                  {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <CheckCircle2 className="h-5 w-5" aria-hidden />}
                  <span className="sm:hidden">Complete · {formatCurrency(totals.total)}</span><span className="hidden sm:inline">Complete payment · {formatCurrency(totals.total)}</span>
                  <span className="hidden rounded bg-white/20 px-1.5 text-[10px] font-semibold sm:inline">F9</span>
                </button>
              </div>

              {qrLarge && paymentQr.image && (
                <div role="dialog" aria-label="Enlarged payment QR" className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-4 bg-white/95 p-4" onClick={() => setQrLarge(false)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={paymentQr.image} alt={`Payment QR for ${formatCurrency(qrAmount)}`} className="h-[min(80vw,70vh)] w-[min(80vw,70vh)] object-contain" />
                  <p className="text-2xl font-bold tabular-nums text-gray-900">{formatCurrency(qrAmount)}</p>
                  <button type="button" autoFocus onClick={() => setQrLarge(false)} className="h-11 rounded-xl border border-gray-300 bg-white px-6 text-sm font-semibold">Close</button>
                </div>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        );
      })()}

      <ActionDrawer open={showCustomerCreate} onOpenChange={setShowCustomerCreate} title="New customer" description="Save a customer and attach them to this sale.">
        <form className="commerce-form" onSubmit={async (event) => {
          event.preventDefault();
          setCustomerCreateBusy(true);
          setCustomerCreateError('');
          try {
            const data = await apiJson('/api/admin/customers', { method: 'POST', body: JSON.stringify(newCustomer) });
            setCustomer(data.customer);
            setCustomerQuery('');
            setShowCustomerCreate(false);
            notify('Customer added to sale.');
          } catch (error) {
            setCustomerCreateError(error.error || error.message || 'Could not save customer.');
          } finally {
            setCustomerCreateBusy(false);
          }
        }}>
          <label>Name<input autoFocus required value={newCustomer.name} onChange={(event) => setNewCustomer((value) => ({ ...value, name: event.target.value }))} /></label>
          <label>Phone<input required type="tel" value={newCustomer.phone} onChange={(event) => setNewCustomer((value) => ({ ...value, phone: event.target.value }))} /></label>
          {customerCreateError && <p role="alert" className="text-red-700">{customerCreateError}</p>}
          <Button type="submit" disabled={customerCreateBusy}>{customerCreateBusy ? 'Saving…' : 'Save customer'}</Button>
        </form>
      </ActionDrawer>
      <ActionDrawer open={showHelp} onOpenChange={setShowHelp} title="Billing shortcuts" description="Keys work anywhere on the billing screen. Ctrl+Shift+R opens sale lookup; Ctrl+R stays browser refresh.">
        <dl className="grid grid-cols-[5rem_1fr] gap-x-4 gap-y-2.5 text-sm">
          {[['F2', 'Customer'], ['F3', 'Search / scan'], ['F4', 'Quantity of selected item'], ['F5', 'Items browser'], ['F6', 'Line discount'], ['Shift+F6', 'Sale discount'], ['F7', 'Override price'], ['F8', 'Hold sale'], ['Ctrl+F8', 'Held sales'], ['F9', 'Pay, then Complete'], ['F10', 'Last receipt'], ['↑ ↓', 'Pick a cart line'], ['+ / −', 'Change quantity'], ['Delete', 'Remove line'], ['Esc', 'Close / back'], ['3*code', 'Add 3 of a barcode or item']].map(([key, label]) => <div key={key} className="contents"><dt><kbd className="rounded border border-gray-300 bg-gray-50 px-1.5 py-0.5 font-semibold">{key}</kbd></dt><dd>{label}</dd></div>)}
        </dl>
      </ActionDrawer>
      <ActionDrawer open={!!lineEdit} onOpenChange={(open) => { if (!open) setLineEdit(null); }} title={lineEdit === 'price' ? 'Transaction price override' : 'Manual line discount'} description="This changes only the current sale. Server permissions and pricing are checked at checkout.">{cart[selectedLine] && <div className="commerce-form"><p>{cart[selectedLine].name} / Current unit price {formatCurrency(cart[selectedLine].unit_price)}</p><label>{lineEdit === 'price' ? 'New unit price' : 'Discount amount'}<input autoFocus type="number" min="0" step="0.01" value={lineEdit === 'price' ? cart[selectedLine].unit_price : cart[selectedLine].discount_amount} onChange={(e) => setCart((rows) => rows.map((line,index) => index === selectedLine ? { ...line, [lineEdit === 'price' ? 'unit_price' : 'discount_amount']: Math.max(0, Number(e.target.value) || 0), price_overridden: lineEdit === 'price' || line.price_overridden } : line))} /></label><label>Reason<input value={discountReason} onChange={(e) => setDiscountReason(e.target.value)} /></label><Button onClick={() => { setLineEdit(null); searchRef.current?.focus(); }}>Apply</Button></div>}</ActionDrawer>

      {/* ------------------------------------------------ sale completed */}
      {lastReceipt && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-gray-950/50 p-0 sm:items-center sm:p-4">
          <div role="dialog" aria-label="Sale completed" className="w-full max-w-sm rounded-t-3xl bg-white p-6 text-center shadow-2xl sm:rounded-3xl">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-emerald-100"><CheckCircle2 className="h-7 w-7 text-emerald-600" aria-hidden /></div>
            <h3 className="text-lg font-bold text-gray-900">Sale Completed</h3>
            <p className="text-sm text-gray-500">{lastReceipt.sale_number}</p>
            <p className="my-2 text-3xl font-bold tabular-nums text-gray-900">{formatCurrency(lastReceipt.grand_total)}</p>
            <p className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">Change {formatCurrency((lastReceipt.payments || []).reduce((sum, p) => sum + Number(p.change_given || 0), 0))}</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button className="h-11" onClick={async () => {
                try {
                  if (receiptIsReplay) await apiJson(`/api/admin/retail-sales/${lastReceipt.id}/reprint`, { method: 'POST' });
                  printRetailReceipt(lastReceipt, { reprint: receiptIsReplay, size: receiptSettings.receipt_paper_size || '80', settings: receiptSettings });
                } catch (error) { notify(error.error || 'Could not record the receipt reprint.', 'error'); }
              }}>
                <Printer className="mr-2 h-4 w-4" aria-hidden /> {receiptIsReplay ? 'Reprint' : 'Print'}
              </Button>
              <a className="flex h-11 items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 text-sm font-semibold text-green-800 hover:bg-green-100" target="_blank" rel="noopener"
                href={receiptWhatsappLink(lastReceipt, { shopName: receiptSettings.shop_name || '99 Shop by Shahana' })}>
                <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
              </a>
            </div>
            <Button variant="outline" className="mt-2 h-11 w-full" onClick={() => { setLastReceipt(null); searchRef.current?.focus(); }}>New Sale</Button>
            <a className="mt-3 inline-block text-sm font-semibold text-indigo-700" href={`${window.location.pathname.startsWith('/cashier') ? '/cashier' : '/admin'}/retail-sales-history?sale=${lastReceipt.id}`}>View Sale</a>
          </div>
        </div>
      )}

      {scanMode === 'camera' && (
        <BarcodeScanner
          onDetected={(code) => { scanBarcode(code); setScanMode(null); }}
          onClose={() => setScanMode(null)}
        />
      )}
    </div>
  );
}

const PAY_TONES = {
  emerald: { active: 'border-emerald-500 bg-emerald-50 text-emerald-800', chip: 'bg-emerald-100 text-emerald-700' },
  sky: { active: 'border-sky-500 bg-sky-50 text-sky-800', chip: 'bg-sky-100 text-sky-700' },
  orange: { active: 'border-orange-500 bg-orange-50 text-orange-800', chip: 'bg-orange-100 text-orange-700' },
  violet: { active: 'border-violet-500 bg-violet-50 text-violet-800', chip: 'bg-violet-100 text-violet-700' },
};

/** Discount for one line, typed in rupees or percent; saved on Enter or leaving the field. */
function LineDiscountInput({ label, value, gross, unit, onCommit }) {
  const shown = unit === 'pct' ? (gross > 0 && value > 0 ? String(Math.round((value / gross) * 10000) / 100) : '') : (value > 0 ? String(value) : '');
  const [draft, setDraft] = useState(shown);
  const commit = () => { if (draft !== shown) onCommit(draft); };
  return <div className="ml-auto w-20"><input aria-label={label} type="number" min="0" step={unit === 'pct' ? '0.5' : '0.01'} inputMode="decimal" value={draft} placeholder="0"
    onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
    className="h-8 rounded-lg border border-gray-200 px-2 text-right text-sm tabular-nums focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100" /></div>;
}

/** QR verification state. A QR being shown never means paid. */
function QrStatus({ qr }) {
  const pill = (tone, text) => <p className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{text}</p>;
  if (qr.blocked) return <p role="alert" className="rounded-lg bg-amber-50 p-2 text-xs font-medium text-amber-900">{qr.blocked}</p>;
  if (qr.offline) return pill('bg-amber-50 text-amber-900', 'Offline QR: check the money arrived before completing');
  if (qr.status === 'EXPIRED') return pill('bg-red-50 text-red-700', 'QR expired: close and reopen payment for a new one');
  if (qr.status === 'CANCELLED') return pill('bg-red-50 text-red-700', 'QR cancelled: close and reopen payment');
  if (qr.verification === 'automatic') return qr.status === 'VERIFIED'
    ? pill('bg-emerald-50 text-emerald-700', `Paid: confirmed by ${qr.providerName}`)
    : pill('bg-sky-50 text-sky-800', `Pending: waiting for ${qr.providerName}…`);
  if (qr.loading) return pill('bg-gray-100 text-gray-600', 'Preparing QR…');
  return pill('bg-gray-100 text-gray-700', 'Manual check: confirm the money arrived');
}

/** Exact amount, then the next round amounts a customer is likely to hand over. */
function quickCashAmounts(total) {
  const due = Math.round(Number(total) * 100) / 100;
  const ups = [100, 500, 1000].map((step) => Math.ceil(due / step) * step);
  const notes = [500, 1000, 2000, 5000];
  return [due, ...[...ups, ...notes].filter((v) => v > due).sort((a, b) => a - b)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 5);
}

function heldLabel(sale) {
  try { return JSON.parse(sale.notes || '{}').commerce_v1?.label || ''; } catch { return ''; }
}

function ProductThumb({ src, alt, className = '' }) {
  const url = toPublicImageUrl(src);
  // A missing file falls back to the icon instead of a broken image.
  const [failed, setFailed] = useState(null);
  return (
    <div className={`flex items-center justify-center overflow-hidden bg-gray-100 text-gray-300 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && failed !== url ? <img src={url} alt={alt} loading="lazy" onError={() => setFailed(url)} className="h-full w-full object-cover" /> : <Package className="h-1/2 w-1/2" aria-hidden />}
    </div>
  );
}
