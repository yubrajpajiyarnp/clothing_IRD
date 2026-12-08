(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/Desktop/99shop-system-main/lib/authed-fetch.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Browser-side fetch wrapper that attaches the POS bearer token.
 * Every admin page had its own copy of this; they all call this now.
 */ __turbopack_context__.s([
    "apiJson",
    ()=>apiJson,
    "apiJsonRaw",
    ()=>apiJsonRaw,
    "authedRequest",
    ()=>authedRequest
]);
function authedRequest(url, options = {}) {
    const token = ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : localStorage.getItem('pos_token');
    const headers = {
        Authorization: `Bearer ${token}`,
        ...options.headers
    };
    // FormData must keep the browser-generated multipart boundary.
    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }
    return fetch(url, {
        ...options,
        headers
    });
}
async function apiJson(url, options) {
    const res = await authedRequest(url, options);
    const isJson = res.headers.get('content-type')?.toLowerCase().includes('application/json');
    if (!isJson) {
        throw {
            status: res.status,
            error: `The server returned an unexpected response (${res.status}). Please retry or check the server logs.`
        };
    }
    const data = await res.json().catch(()=>{
        throw {
            status: res.status,
            error: 'The server returned invalid JSON. Please retry or check the server logs.'
        };
    });
    if (!res.ok) throw Object.assign(data, {
        status: res.status
    });
    return data;
}
async function apiJsonRaw(url, options) {
    const res = await authedRequest(url, options);
    const data = res.headers.get('content-type')?.toLowerCase().includes('application/json') ? await res.json().catch(()=>({
            error: 'The server returned invalid JSON.'
        })) : {
        error: `The server returned an unexpected response (${res.status}).`
    };
    return {
        ok: res.ok,
        status: res.status,
        data
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/commerce/use-commerce-search.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useCommerceSearch",
    ()=>useCommerceSearch
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/authed-fetch.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function useCommerceSearch(query, { group = '', page = 1, limit = 6, enabled = true, active = 'true', categoryId = '', brand = '', tracking = '', stockStatus = '', sort = 'name', refreshKey = 0 } = {}) {
    _s();
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        groups: [],
        loading: true,
        error: ''
    });
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useCommerceSearch.useEffect": ()=>{
            const controller = new AbortController();
            if (!enabled) return ({
                "useCommerceSearch.useEffect": ()=>controller.abort()
            })["useCommerceSearch.useEffect"];
            const timer = setTimeout({
                "useCommerceSearch.useEffect.timer": async ()=>{
                    setState({
                        "useCommerceSearch.useEffect.timer": (old)=>({
                                ...old,
                                loading: true,
                                error: ''
                            })
                    }["useCommerceSearch.useEffect.timer"]);
                    try {
                        const params = new URLSearchParams({
                            q: query,
                            group,
                            page,
                            limit,
                            active,
                            categoryId,
                            brand,
                            tracking,
                            stockStatus,
                            sort
                        });
                        const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiJson"])(`/api/admin/commerce/search?${params}`, {
                            signal: controller.signal
                        });
                        if (!controller.signal.aborted) setState({
                            ...data,
                            loading: false,
                            error: ''
                        });
                    } catch (error) {
                        if (!controller.signal.aborted) setState({
                            groups: [],
                            loading: false,
                            error: error.message || 'Search unavailable'
                        });
                    }
                }
            }["useCommerceSearch.useEffect.timer"], 160);
            return ({
                "useCommerceSearch.useEffect": ()=>{
                    clearTimeout(timer);
                    controller.abort();
                }
            })["useCommerceSearch.useEffect"];
        }
    }["useCommerceSearch.useEffect"], [
        query,
        group,
        page,
        limit,
        enabled,
        active,
        categoryId,
        brand,
        tracking,
        stockStatus,
        sort,
        refreshKey
    ]);
    return enabled ? state : {
        groups: [],
        loading: false,
        error: ''
    };
}
_s(useCommerceSearch, "+cCdbIPFXAXrA0aS7p8K/NeYuTw=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>EntitySearch
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$commerce$2f$use$2d$commerce$2d$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/commerce/use-commerce-search.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
const GROUP_LABEL = {
    products: 'Products',
    serials: 'Serials',
    batches: 'Batches',
    customers: 'Customers',
    sales: 'Sales',
    online_orders: 'Online orders',
    returns: 'Returns',
    payments: 'Payments',
    warranty_claims: 'Warranty claims',
    supplier_rmas: 'Supplier RMAs',
    repair_jobs: 'Repair jobs',
    collections: 'Collections',
    expenses: 'Expenses',
    journals: 'Journals',
    goods_receipts: 'Goods receipts',
    purchase_orders: 'Purchase orders',
    purchase_returns: 'Purchase returns',
    transfers: 'Transfers',
    stock_counts: 'Stock counts',
    suppliers: 'Suppliers',
    categories: 'Categories',
    catalog_products: 'Products'
};
const money = (value)=>{
    if (value == null || value === '') return '';
    const amount = Number(value);
    if (!Number.isFinite(amount)) return '';
    return `Rs ${amount.toLocaleString('en-NP', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
};
function groupLabel(key) {
    return GROUP_LABEL[key] || String(key || '').replaceAll('_', ' ').replace(/\b\w/g, (c)=>c.toUpperCase());
}
function resultTitle(row) {
    const name = row.title || row.sku || `#${row.id}`;
    if (row.variant_name && row.variant_name !== 'Standard') return `${name} · ${row.variant_name}`;
    return name;
}
function resultMeta(row, groupKey) {
    const bits = [];
    if (row.exact_match) bits.push('Exact match');
    if (groupKey === 'products') {
        if (row.sku) bits.push(row.sku);
        if (row.available_stock != null) bits.push(`${Number(row.available_stock)} in stock`);
    } else if (groupKey === 'customers' || groupKey === 'suppliers') {
        if (row.phone) bits.push(row.phone);
    } else if (groupKey === 'sales' || groupKey === 'online_orders') {
        if (row.status) bits.push(String(row.status).replaceAll('_', ' '));
        const total = money(row.grand_total ?? row.total);
        if (total) bits.push(total);
    } else if (groupKey === 'expenses' || groupKey === 'collections') {
        if (row.category || row.customer_name) bits.push(row.category || row.customer_name);
        const total = money(row.amount);
        if (total) bits.push(total);
    } else if (row.status) {
        bits.push(String(row.status).replaceAll('_', ' '));
    } else if (row.phone) {
        bits.push(row.phone);
    } else if (row.sku) {
        bits.push(row.sku);
    }
    return bits.join(' · ');
}
function EntitySearch({ query, open, onSelect }) {
    _s();
    const [continuation, setContinuation] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        query: '',
        group: '',
        page: 1
    });
    const current = continuation.query === query ? continuation : {
        group: '',
        page: 1
    };
    const { groups, loading, error } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$commerce$2f$use$2d$commerce$2d$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCommerceSearch"])(query, {
        enabled: open && !!query.trim(),
        ...current
    });
    if (!query.trim()) return null;
    const visible = (groups || []).filter((group)=>(group.results || []).length > 0);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "erp-command-section",
        "aria-label": "Matching records",
        "aria-busy": loading,
        children: [
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "erp-command-empty",
                children: error
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                lineNumber: 81,
                columnNumber: 15
            }, this),
            loading && !visible.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "status",
                className: "erp-command-empty",
                children: "Searching…"
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                lineNumber: 82,
                columnNumber: 36
            }, this),
            visible.map((group)=>{
                const label = groupLabel(group.key);
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "erp-command-group",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                            children: label
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                            lineNumber: 86,
                            columnNumber: 9
                        }, this),
                        group.results.map((row)=>{
                            const meta = resultMeta(row, group.key);
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: row.href,
                                onClick: onSelect,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: resultTitle(row)
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                                        lineNumber: 90,
                                        columnNumber: 13
                                    }, this),
                                    meta ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                        children: meta
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                                        lineNumber: 91,
                                        columnNumber: 21
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                        children: label
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                                        lineNumber: 91,
                                        columnNumber: 45
                                    }, this)
                                ]
                            }, `${group.key}-${row.id}`, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                                lineNumber: 89,
                                columnNumber: 18
                            }, this);
                        }),
                        group.has_more && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: "erp-command-more",
                            onClick: ()=>setContinuation({
                                    query,
                                    group: group.key,
                                    page: group.page + 1
                                }),
                            children: [
                                "More ",
                                label.toLowerCase()
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                            lineNumber: 94,
                            columnNumber: 28
                        }, this)
                    ]
                }, group.key, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
                    lineNumber: 85,
                    columnNumber: 14
                }, this);
            })
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx",
        lineNumber: 80,
        columnNumber: 10
    }, this);
}
_s(EntitySearch, "6ndD6eexe5pwUy9WT6x+TT1Tq0U=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$commerce$2f$use$2d$commerce$2d$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCommerceSearch"]
    ];
});
_c = EntitySearch;
var _c;
__turbopack_context__.k.register(_c, "EntitySearch");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>CashCountGate
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$banknote$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Banknote$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/banknote.js [app-client] (ecmascript) <export default as Banknote>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/layout-dashboard.js [app-client] (ecmascript) <export default as LayoutDashboard>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-client] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/receipt.js [app-client] (ecmascript) <export default as Receipt>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/shield-alert.js [app-client] (ecmascript) <export default as ShieldAlert>");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
const DENOMINATIONS = [
    1000,
    500,
    100,
    50,
    20,
    10,
    5,
    2,
    1
];
const money = (value)=>`Rs ${Number(value || 0).toLocaleString('en-IN')}`;
function CashCountGate({ children, active }) {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [checked, setChecked] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [checkError, setCheckError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const [counts, setCounts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const [submitting, setSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const [submitted, setSubmitted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CashCountGate.useCallback[refresh]": async ()=>{
            if (!active) return;
            try {
                const token = localStorage.getItem('pos_token');
                const response = await fetch('/api/admin/cash-counts', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    cache: 'no-store'
                });
                if (!response.ok) throw new Error('Cash-count status is temporarily unavailable.');
                const data = await response.json();
                setStatus(data.status || null);
                setCheckError('');
            } catch (statusError) {
                setCheckError(statusError.message || 'Cash-count status is temporarily unavailable.');
            } finally{
                setChecked(true);
            }
        }
    }["CashCountGate.useCallback[refresh]"], [
        active
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CashCountGate.useEffect": ()=>{
            if (!active) return undefined;
            refresh();
            const timer = window.setInterval(refresh, 15_000);
            window.addEventListener('focus', refresh);
            return ({
                "CashCountGate.useEffect": ()=>{
                    window.clearInterval(timer);
                    window.removeEventListener('focus', refresh);
                }
            })["CashCountGate.useEffect"];
        }
    }["CashCountGate.useEffect"], [
        active,
        refresh,
        pathname
    ]);
    const total = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "CashCountGate.useMemo[total]": ()=>DENOMINATIONS.reduce({
                "CashCountGate.useMemo[total]": (sum, denomination)=>sum + denomination * (Number(counts[denomination]) || 0)
            }["CashCountGate.useMemo[total]"], 0)
    }["CashCountGate.useMemo[total]"], [
        counts
    ]);
    const submit = async (event)=>{
        event.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const token = localStorage.getItem('pos_token');
            const response = await fetch('/api/admin/cash-counts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    denominations: counts
                })
            });
            const data = await response.json().catch(()=>({}));
            if (!response.ok) throw new Error(data.error || 'Could not submit the count.');
            setSubmitted(true);
            setStatus((previous)=>({
                    ...previous,
                    due: false,
                    completed: true,
                    submission: data.result
                }));
            window.setTimeout(()=>setSubmitted(false), 2500);
        } catch (submitError) {
            setError(submitError.message || 'Could not submit the count.');
            await refresh();
        } finally{
            setSubmitting(false);
        }
    };
    const emergencyRoute = pathname === '/cashier/dashboard' || pathname?.startsWith('/cashier/dashboard/') || pathname === '/cashier/billing' || pathname?.startsWith('/cashier/billing/');
    if (!active || emergencyRoute) return children;
    if (!checked || checkError && !status) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            className: "flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-gray-50 p-4 lg:min-h-screen",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "w-full max-w-md rounded-2xl border border-gray-200 bg-white p-7 text-center shadow-sm",
                children: [
                    !checked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                        className: "mx-auto h-7 w-7 animate-spin text-gray-400"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                        lineNumber: 88,
                        columnNumber: 23
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__["ShieldAlert"], {
                        className: "mx-auto h-8 w-8 text-amber-600"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                        lineNumber: 88,
                        columnNumber: 92
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "mt-4 text-lg font-bold text-gray-950",
                        children: !checked ? 'Checking cash-count status' : 'Cash-count check unavailable'
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                        lineNumber: 89,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-2 text-sm leading-6 text-gray-500",
                        children: !checked ? 'This takes only a moment.' : `${checkError} Dashboard and POS remain available.`
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                        lineNumber: 90,
                        columnNumber: 11
                    }, this),
                    checked && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-5 flex justify-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: refresh,
                                className: "h-10 rounded-xl border border-gray-300 px-4 text-sm font-semibold text-gray-700",
                                children: "Retry"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                lineNumber: 91,
                                columnNumber: 71
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>router.push('/cashier/billing'),
                                className: "h-10 rounded-xl bg-gray-950 px-4 text-sm font-semibold text-white",
                                children: "Open Billing"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                lineNumber: 91,
                                columnNumber: 217
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                        lineNumber: 91,
                        columnNumber: 23
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                lineNumber: 87,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
            lineNumber: 86,
            columnNumber: 7
        }, this);
    }
    if (!status?.due) return children;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "min-h-[calc(100vh-3.5rem)] bg-gradient-to-b from-amber-50 via-gray-50 to-gray-50 px-4 py-8 sm:px-6 lg:min-h-screen lg:px-8 lg:py-12",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "mx-auto max-w-4xl",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mb-5 flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-100/70 p-4 sm:flex-row sm:items-center",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__["ShieldAlert"], {
                                    className: "mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                    lineNumber: 104,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "font-semibold text-amber-950",
                                            children: "Scheduled drawer count is due"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 106,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-0.5 text-sm text-amber-800",
                                            children: "Other cashier areas pause until this blind cash count is submitted. Expected cash is intentionally hidden."
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 107,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                    lineNumber: 105,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                            lineNumber: 103,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex shrink-0 gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>router.push('/cashier/dashboard'),
                                    className: "inline-flex h-10 items-center gap-2 rounded-xl border border-amber-300 bg-white px-3 text-sm font-semibold text-gray-800 hover:bg-amber-50",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"], {
                                            className: "h-4 w-4"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 111,
                                            columnNumber: 236
                                        }, this),
                                        " Dashboard"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                    lineNumber: 111,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>router.push('/cashier/billing'),
                                    className: "inline-flex h-10 items-center gap-2 rounded-xl bg-gray-950 px-3 text-sm font-semibold text-white hover:bg-gray-800",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__["Receipt"], {
                                            className: "h-4 w-4"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 112,
                                            columnNumber: 210
                                        }, this),
                                        " Billing"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                    lineNumber: 112,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                            lineNumber: 110,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                    lineNumber: 102,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                    onSubmit: submit,
                    className: "overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl shadow-gray-200/60",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "border-b border-gray-100 px-5 py-6 sm:px-8",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$banknote$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Banknote$3e$__["Banknote"], {
                                            className: "h-6 w-6"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 119,
                                            columnNumber: 120
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                        lineNumber: 119,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                                className: "text-xl font-bold text-gray-950 sm:text-2xl",
                                                children: "Count the cash in the drawer"
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                                lineNumber: 121,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "mt-1 text-sm text-gray-500",
                                                children: "Count each denomination physically. Do not estimate or use a system balance."
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                                lineNumber: 122,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                        lineNumber: 120,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                lineNumber: 118,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                            lineNumber: 117,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 sm:p-8",
                            children: DENOMINATIONS.map((denomination)=>{
                                const quantity = Number(counts[denomination]) || 0;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "grid grid-cols-[1fr_auto_7rem] items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-bold text-gray-900",
                                            children: [
                                                "Rs ",
                                                denomination.toLocaleString('en-IN')
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 132,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-sm font-semibold text-gray-400",
                                            children: "×"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 133,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            min: "0",
                                            max: "100000",
                                            step: "1",
                                            inputMode: "numeric",
                                            "aria-label": `Quantity of Rs ${denomination}`,
                                            value: counts[denomination] ?? '',
                                            onChange: (event)=>setCounts((previous)=>({
                                                        ...previous,
                                                        [denomination]: event.target.value
                                                    })),
                                            placeholder: "0",
                                            className: "h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-right text-base font-semibold text-gray-950 outline-none"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 134,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "col-span-3 text-right text-xs font-medium text-gray-500",
                                            children: money(denomination * quantity)
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 146,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, denomination, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                    lineNumber: 131,
                                    columnNumber: 17
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                            lineNumber: 127,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-col gap-4 border-t border-gray-100 bg-gray-50 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs font-semibold uppercase tracking-wider text-gray-500",
                                            children: "Your counted total"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 153,
                                            columnNumber: 18
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-1 text-2xl font-black text-gray-950",
                                            children: money(total)
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 153,
                                            columnNumber: 116
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                    lineNumber: 153,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "submit",
                                    disabled: submitting,
                                    className: "inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60",
                                    children: [
                                        submitting ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                            className: "h-4 w-4 animate-spin"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 155,
                                            columnNumber: 29
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                            className: "h-4 w-4"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                            lineNumber: 155,
                                            columnNumber: 76
                                        }, this),
                                        submitting ? 'Submitting…' : 'Submit drawer count'
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                                    lineNumber: 154,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                            lineNumber: 152,
                            columnNumber: 11
                        }, this),
                        error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            role: "alert",
                            className: "border-t border-rose-100 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-700 sm:px-8",
                            children: error
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                            lineNumber: 159,
                            columnNumber: 21
                        }, this),
                        submitted && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "border-t border-emerald-100 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700 sm:px-8",
                            children: "Count recorded. Cashier areas are available again."
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                            lineNumber: 160,
                            columnNumber: 25
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
                    lineNumber: 116,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
            lineNumber: 101,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx",
        lineNumber: 100,
        columnNumber: 5
    }, this);
}
_s(CashCountGate, "Pn8af3gHw8huxwocoTBD+ph9Zc8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = CashCountGate;
var _c;
__turbopack_context__.k.register(_c, "CashCountGate");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>LogoutButton
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react-dom/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/log-out.js [app-client] (ecmascript) <export default as LogOut>");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
function LogoutButton({ onLogout, className = '', iconOnly = false, label = 'Logout', variant = 'default' }) {
    _s();
    const [open, setOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [mounted, setMounted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LogoutButton.useEffect": ()=>{
            setMounted(true);
        }
    }["LogoutButton.useEffect"], []);
    const confirm = async ()=>{
        setBusy(true);
        try {
            await onLogout?.();
        } finally{
            setBusy(false);
            setOpen(false);
        }
    };
    const btnBase = variant === 'sidebar' ? `w-full flex items-center ${iconOnly ? 'justify-center px-2' : 'space-x-3 px-4'} py-3 rounded-lg hover:bg-red-50 text-red-600 ${className}` : iconOnly ? `h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 active:bg-slate-200 ${className}` : `inline-flex items-center justify-center gap-2 px-3 py-2 sm:px-4 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-all text-xs sm:text-base font-medium ${className}`;
    const dialog = open && mounted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createPortal"])(/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                className: "absolute inset-0 bg-black/45 backdrop-blur-[1px]",
                "aria-label": "Dismiss",
                disabled: busy,
                onClick: ()=>setOpen(false)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                lineNumber: 48,
                columnNumber: 13
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-5 border-b border-slate-100",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-3",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                    className: "w-6 h-6"
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                                    lineNumber: 58,
                                    columnNumber: 19
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                                lineNumber: 57,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "text-lg font-bold text-slate-900",
                                children: "Sign out?"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                                lineNumber: 60,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm text-slate-600 mt-1.5 leading-relaxed",
                                children: "You will be logged out of this device. You can sign back in anytime with your PIN."
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                                lineNumber: 61,
                                columnNumber: 17
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                        lineNumber: 56,
                        columnNumber: 15
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-4 flex flex-col-reverse sm:flex-row gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                disabled: busy,
                                onClick: ()=>setOpen(false),
                                className: "flex-1 h-11 rounded-xl bg-slate-100 text-slate-800 font-semibold disabled:opacity-50",
                                children: "Stay signed in"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                                lineNumber: 66,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                disabled: busy,
                                onClick: confirm,
                                className: "flex-1 h-11 rounded-xl bg-red-600 text-white font-semibold disabled:opacity-50",
                                children: busy ? 'Signing out…' : 'Yes, sign out'
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                                lineNumber: 74,
                                columnNumber: 17
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                        lineNumber: 65,
                        columnNumber: 15
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                lineNumber: 55,
                columnNumber: 13
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
        lineNumber: 47,
        columnNumber: 11
    }, this), document.body) : null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                onClick: ()=>setOpen(true),
                className: btnBase,
                "aria-label": "Logout",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                        className: variant === 'sidebar' ? iconOnly ? 'w-6 h-6' : 'w-5 h-5' : iconOnly ? 'w-4 h-4 sm:w-5 sm:h-5' : 'w-4 h-4'
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                        lineNumber: 97,
                        columnNumber: 9
                    }, this),
                    !iconOnly && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: variant === 'sidebar' ? 'font-medium' : 'sm:inline',
                        children: label
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                        lineNumber: 98,
                        columnNumber: 23
                    }, this),
                    !iconOnly && variant !== 'sidebar' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "sm:hidden sr-only",
                        children: label
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                        lineNumber: 100,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx",
                lineNumber: 91,
                columnNumber: 7
            }, this),
            dialog
        ]
    }, void 0, true);
}
_s(LogoutButton, "bHENNgalO4nLG8hj6hgkiQBWJXc=");
_c = LogoutButton;
var _c;
__turbopack_context__.k.register(_c, "LogoutButton");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/lib/deployment.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Deployment profile for the 99 Shop retail counter: which staff roles may
 * sign in and where they land.
 *
 * Env override (optional):
 *   POS_ENABLED_ROLES="admin,cashier" (admin is always included)
 * Keep this module dependency-free so it is safe to import from middleware.
 */ __turbopack_context__.s([
    "ENABLED_ROLES",
    ()=>ENABLED_ROLES,
    "PRIMARY_ROUTE",
    ()=>PRIMARY_ROUTE,
    "isRoleEnabled",
    ()=>isRoleEnabled
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
const configuredRoles = (__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.POS_ENABLED_ROLES || 'admin,cashier,inventory_staff,purchasing_staff,accountant,manager').split(',').map((r)=>r.trim().toLowerCase()).filter(Boolean);
const ENABLED_ROLES = Array.from(new Set([
    'admin',
    ...configuredRoles
]));
const PRIMARY_ROUTE = '/admin/dashboard';
function isRoleEnabled(role) {
    return ENABLED_ROLES.includes(String(role || '').toLowerCase());
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/lib/auth-context.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$deployment$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/deployment.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({});
async function readAuthJson(response) {
    if (!response.headers.get('content-type')?.toLowerCase().includes('application/json')) {
        throw new Error(`Authentication endpoint returned an unexpected response (${response.status}).`);
    }
    return response.json();
}
function AuthProvider({ children }) {
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [token, setToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const getDeviceId = ()=>{
        let deviceId = localStorage.getItem('pos_device_id');
        if (!deviceId) {
            deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            localStorage.setItem('pos_device_id', deviceId);
        }
        return deviceId;
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            // Check for existing session
            const storedToken = localStorage.getItem('pos_token');
            const storedUser = localStorage.getItem('pos_user');
            if (storedToken && storedUser) {
                verifySession(storedToken, JSON.parse(storedUser));
            } else {
                setLoading(false);
            }
        }
    }["AuthProvider.useEffect"], []);
    const verifySession = async (storedToken, storedUser)=>{
        try {
            const response = await fetch('/api/auth/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    token: storedToken
                }),
                signal: AbortSignal.timeout(30000) // first route compilation can take longer in local development
            });
            if (response.ok) {
                const data = await readAuthJson(response);
                if (data.valid) {
                    setToken(storedToken);
                    setUser(storedUser);
                } else {
                    logout();
                }
            } else {
                logout();
            }
        } catch (error) {
            console.error('Session verification failed:', error);
            // A transient network/timeout error is not proof that the saved session
            // is invalid. Protected APIs still validate the token on every request.
            setToken(storedToken);
            setUser(storedUser);
        } finally{
            setLoading(false);
        }
    };
    const login = async (username, pin)=>{
        try {
            const deviceId = getDeviceId();
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username,
                    pin,
                    deviceId
                })
            });
            const data = await readAuthJson(response);
            if (response.ok && data.success) {
                // Single-admin deployment: reject any role not enabled in this profile.
                if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$deployment$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isRoleEnabled"])(data.user.role)) {
                    try {
                        await fetch('/api/auth/logout', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                token: data.token
                            })
                        });
                    } catch  {}
                    return {
                        success: false,
                        error: 'This account is not permitted to sign in to this system.'
                    };
                }
                localStorage.setItem('pos_token', data.token);
                localStorage.setItem('pos_user', JSON.stringify(data.user));
                setToken(data.token);
                setUser(data.user);
                if (data.user.must_change_password || data.must_change_password) {
                    window.location.assign('/admin/settings?changePin=1');
                    return {
                        success: true,
                        must_change_password: true
                    };
                }
                // Redirect based on role
                redirectByRole(data.user.role);
                return {
                    success: true
                };
            } else {
                return {
                    success: false,
                    error: data.error || 'Login failed'
                };
            }
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: 'Network error'
            };
        }
    };
    const logout = async ()=>{
        if (token) {
            try {
                await fetch('/api/auth/logout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        token
                    })
                });
            } catch (error) {
                console.error('Logout error:', error);
            }
        }
        localStorage.removeItem('pos_token');
        localStorage.removeItem('pos_user');
        setToken(null);
        setUser(null);
        router.push('/login');
    };
    const redirectByRole = (role)=>{
        // A full navigation rehydrates the saved session before the protected shell renders.
        if (role === 'admin') {
            window.location.assign(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$deployment$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PRIMARY_ROUTE"]);
            return;
        }
        const specialistRoutes = {
            inventory_staff: '/admin/retail-inventory',
            purchasing_staff: '/admin/retail-purchase-orders',
            accountant: '/admin/retail-finance',
            manager: '/admin/dashboard'
        };
        if (specialistRoutes[role]) {
            window.location.assign(specialistRoutes[role]);
            return;
        }
        window.location.assign(role === 'cashier' ? '/cashier/dashboard' : '/login');
    };
    const apiCall = async (url, options = {})=>{
        const authToken = token || (("TURBOPACK compile-time truthy", 1) ? localStorage.getItem('pos_token') : "TURBOPACK unreachable");
        const headers = {
            'Content-Type': 'application/json',
            ...authToken ? {
                Authorization: `Bearer ${authToken}`
            } : {},
            ...options.headers
        };
        const response = await fetch(url, {
            ...options,
            headers
        });
        if (response.status === 401) {
            // Only force logout when we actually sent a token (session expired)
            if (authToken) {
                logout();
            }
            throw new Error('Unauthorized');
        }
        return response;
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            token,
            loading,
            login,
            logout,
            apiCall,
            isAuthenticated: !!user && !!token
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/lib/auth-context.jsx",
        lineNumber: 192,
        columnNumber: 5
    }, this);
}
_s(AuthProvider, "PbNA1f39UoOYe1R45Fy24SktfoU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = AuthProvider;
function useAuth() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
_s1(useAuth, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/lib/use-capabilities.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useCapabilities",
    ()=>useCapabilities
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/authed-fetch.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function useCapabilities() {
    _s();
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        role: null,
        capabilities: {},
        loading: true
    });
    const reload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useCapabilities.useCallback[reload]": async ()=>{
            try {
                const data = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiJson"])('/api/auth/capabilities');
                setState({
                    role: data.role,
                    capabilities: data.capabilities || {},
                    loading: false
                });
            } catch  {
                setState({
                    "useCapabilities.useCallback[reload]": (current)=>({
                            ...current,
                            loading: false
                        })
                }["useCapabilities.useCallback[reload]"]);
            }
        }
    }["useCapabilities.useCallback[reload]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useCapabilities.useEffect": ()=>{
            let cancelled = false;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiJson"])('/api/auth/capabilities').then({
                "useCapabilities.useEffect": (data)=>{
                    if (!cancelled) setState({
                        role: data.role,
                        capabilities: data.capabilities || {},
                        loading: false
                    });
                }
            }["useCapabilities.useEffect"]).catch({
                "useCapabilities.useEffect": ()=>{
                    if (!cancelled) setState({
                        "useCapabilities.useEffect": (current)=>({
                                ...current,
                                loading: false
                            })
                    }["useCapabilities.useEffect"]);
                }
            }["useCapabilities.useEffect"]);
            return ({
                "useCapabilities.useEffect": ()=>{
                    cancelled = true;
                }
            })["useCapabilities.useEffect"];
        }
    }["useCapabilities.useEffect"], []);
    const can = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useCapabilities.useCallback[can]": (key)=>state.role === 'admin' || state.capabilities[key] === true
    }["useCapabilities.useCallback[can]"], [
        state.role,
        state.capabilities
    ]);
    return {
        ...state,
        can,
        reload
    };
}
_s(useCapabilities, "gnqL0STiPShGVIeejDIsniW8i0s=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/lib/staff-access-policy.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Browser-safe page authorization policy for the cashier workspace. */ __turbopack_context__.s([
    "CASHIER_PERMISSION_PATHS",
    ()=>CASHIER_PERMISSION_PATHS,
    "permissionForStaffPath",
    ()=>permissionForStaffPath
]);
const CASHIER_PAGE_RULES = [
    [
        '/cashier/retail-transactions',
        'retail_sale.view'
    ],
    // Same sellable availability Billing already shows; no cost fields.
    [
        '/cashier/retail-stock',
        'catalog.view'
    ],
    [
        '/cashier/retail-online-orders',
        'retail_online_orders.view'
    ],
    [
        '/cashier/retail-sales-history',
        'retail_sale.view'
    ],
    [
        '/cashier/employee-performance',
        'employee_performance.view'
    ],
    [
        '/cashier/expense-categories',
        'expense_categories.manage'
    ],
    [
        '/cashier/business-funding',
        'business_funding.manage'
    ],
    [
        '/cashier/summary-report',
        'summary.view'
    ],
    [
        '/cashier/employees',
        'employees.manage'
    ],
    [
        '/cashier/settings',
        'settings.manage'
    ],
    [
        '/cashier/website',
        'cms.manage'
    ],
    [
        '/cashier/printer',
        'settings.manage'
    ],
    [
        '/cashier/accounts-payable',
        'supplier_ledger.access'
    ],
    [
        '/cashier/finance-dashboard',
        'finance_dashboard.access'
    ],
    [
        '/cashier/chart-of-accounts',
        'chart_of_accounts.access'
    ],
    [
        '/cashier/bank-reconciliation',
        'bank_reconciliation.access'
    ],
    [
        '/cashier/financial-reports',
        'financial_reports.access'
    ],
    [
        '/cashier/business-days',
        'business_days.view'
    ],
    [
        '/cashier/retail-registers',
        'business_days.view'
    ],
    [
        '/cashier/hrm/departments',
        'hrm.departments.manage'
    ],
    [
        '/cashier/hrm/designations',
        'hrm.designations.manage'
    ],
    [
        '/cashier/hrm/attendance',
        'hrm.attendance.manage'
    ],
    [
        '/cashier/hrm/holidays',
        'hrm.holidays.manage'
    ],
    [
        '/cashier/general-ledger',
        'general_ledger.view'
    ],
    [
        '/cashier/cash-exchange',
        'cash_exchange.manage'
    ],
    [
        '/cashier/cash-drawer',
        'cash_drawer.manage'
    ],
    [
        '/cashier/products',
        'catalog.view'
    ],
    [
        '/cashier/categories',
        'catalog.manage'
    ],
    [
        '/cashier/customers',
        'customers.access'
    ],
    [
        '/cashier/purchases',
        'purchases.view'
    ],
    [
        '/cashier/payroll',
        'payroll.view'
    ],
    [
        '/cashier/expenses',
        'expenses.manage'
    ],
    [
        '/cashier/savings',
        'savings.manage'
    ],
    [
        '/cashier/cash-book',
        'general_ledger.view'
    ],
    [
        '/cashier/bank-book',
        'general_ledger.view'
    ],
    [
        '/cashier/bank',
        'bank.access'
    ],
    [
        '/cashier/reports',
        'reports.view'
    ],
    [
        '/cashier/dashboard',
        'dashboard.view'
    ],
    [
        '/cashier/billing',
        'retail_pos.use'
    ],
    // The feed itself is filtered per kind on the server.
    [
        '/cashier/notifications',
        'retail_pos.use'
    ],
    [
        '/cashier/retail-pos',
        'retail_pos.use'
    ],
    [
        '/cashier/pos',
        'pos.access'
    ],
    [
        '/cashier',
        'dashboard.view'
    ]
].sort(_c = (a, b)=>b[0].length - a[0].length);
_c1 = CASHIER_PAGE_RULES;
function permissionForStaffPath(pathname) {
    if (!pathname?.startsWith('/cashier')) return null;
    const match = CASHIER_PAGE_RULES.find(([path])=>pathname === path || path !== '/cashier' && pathname.startsWith(`${path}/`));
    return match?.[1] || null;
}
const CASHIER_PERMISSION_PATHS = Object.freeze(_c3 = CASHIER_PAGE_RULES.map(_c2 = ([path, permission])=>({
        path,
        permission
    })));
_c4 = CASHIER_PERMISSION_PATHS;
var _c, _c1, _c2, _c3, _c4;
__turbopack_context__.k.register(_c, "CASHIER_PAGE_RULES$[\n  ['/cashier/retail-transactions', 'retail_sale.view'],\n  // Same sellable availability Billing already shows; no cost fields.\n  ['/cashier/retail-stock', 'catalog.view'],\n  ['/cashier/retail-online-orders','retail_online_orders.view'],\n  ['/cashier/retail-sales-history', 'retail_sale.view'],\n  ['/cashier/employee-performance', 'employee_performance.view'],\n  ['/cashier/expense-categories', 'expense_categories.manage'],\n  ['/cashier/business-funding', 'business_funding.manage'],\n  ['/cashier/summary-report', 'summary.view'],\n  ['/cashier/employees', 'employees.manage'],\n  ['/cashier/settings', 'settings.manage'],\n  ['/cashier/website', 'cms.manage'],\n  ['/cashier/printer', 'settings.manage'],\n  ['/cashier/accounts-payable', 'supplier_ledger.access'],\n  ['/cashier/finance-dashboard', 'finance_dashboard.access'],\n  ['/cashier/chart-of-accounts', 'chart_of_accounts.access'],\n  ['/cashier/bank-reconciliation', 'bank_reconciliation.access'],\n  ['/cashier/financial-reports', 'financial_reports.access'],\n  ['/cashier/business-days', 'business_days.view'],\n  ['/cashier/retail-registers', 'business_days.view'],\n  ['/cashier/hrm/departments', 'hrm.departments.manage'],\n  ['/cashier/hrm/designations', 'hrm.designations.manage'],\n  ['/cashier/hrm/attendance', 'hrm.attendance.manage'],\n  ['/cashier/hrm/holidays', 'hrm.holidays.manage'],\n  ['/cashier/general-ledger', 'general_ledger.view'],\n  ['/cashier/cash-exchange', 'cash_exchange.manage'],\n  ['/cashier/cash-drawer', 'cash_drawer.manage'],\n  ['/cashier/products', 'catalog.view'],\n  ['/cashier/categories', 'catalog.manage'],\n  ['/cashier/customers', 'customers.access'],\n  ['/cashier/purchases', 'purchases.view'],\n  ['/cashier/payroll', 'payroll.view'],\n  ['/cashier/expenses', 'expenses.manage'],\n  ['/cashier/savings', 'savings.manage'],\n  ['/cashier/cash-book', 'general_ledger.view'],\n  ['/cashier/bank-book', 'general_ledger.view'],\n  ['/cashier/bank', 'bank.access'],\n  ['/cashier/reports', 'reports.view'],\n  ['/cashier/dashboard', 'dashboard.view'],\n  ['/cashier/billing', 'retail_pos.use'],\n  // The feed itself is filtered per kind on the server.\n  ['/cashier/notifications', 'retail_pos.use'],\n  ['/cashier/retail-pos', 'retail_pos.use'],\n  ['/cashier/pos', 'pos.access'],\n  ['/cashier', 'dashboard.view'],\n].sort");
__turbopack_context__.k.register(_c1, "CASHIER_PAGE_RULES");
__turbopack_context__.k.register(_c2, "CASHIER_PERMISSION_PATHS$Object.freeze$CASHIER_PAGE_RULES.map");
__turbopack_context__.k.register(_c3, "CASHIER_PERMISSION_PATHS$Object.freeze");
__turbopack_context__.k.register(_c4, "CASHIER_PERMISSION_PATHS");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/erp/keyboard.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "KeyboardProvider",
    ()=>KeyboardProvider,
    "useScan",
    ()=>useScan,
    "useShortcut",
    ()=>useShortcut
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature();
'use client';
;
const KeyboardContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
const isTypingTarget = (target)=>target instanceof HTMLElement && (target.isContentEditable || [
        'INPUT',
        'TEXTAREA',
        'SELECT'
    ].includes(target.tagName));
// A USB barcode scanner types like a keyboard, only far faster than a person,
// and ends with Enter. Keys closer together than this belong to one scan.
const SCAN_GAP_MS = 50;
const SCAN_MIN_LENGTH = 4;
function KeyboardProvider({ children }) {
    _s();
    const shortcuts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(new Map());
    const scanHandlers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])([]);
    const burst = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])({
        code: '',
        at: -Infinity
    });
    const register = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "KeyboardProvider.useCallback[register]": (combo, handler, options = {})=>{
            const key = combo.toLowerCase();
            if (shortcuts.current.has(key) && ("TURBOPACK compile-time value", "development") !== 'production') console.warn(`ERP shortcut conflict: ${combo}`);
            shortcuts.current.set(key, {
                handler,
                allowInField: !!options.allowInField
            });
            return ({
                "KeyboardProvider.useCallback[register]": ()=>shortcuts.current.delete(key)
            })["KeyboardProvider.useCallback[register]"];
        }
    }["KeyboardProvider.useCallback[register]"], []);
    const registerScan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "KeyboardProvider.useCallback[registerScan]": (entry)=>{
            scanHandlers.current = [
                ...scanHandlers.current,
                entry
            ];
            return ({
                "KeyboardProvider.useCallback[registerScan]": ()=>{
                    scanHandlers.current = scanHandlers.current.filter({
                        "KeyboardProvider.useCallback[registerScan]": (item)=>item !== entry
                    }["KeyboardProvider.useCallback[registerScan]"]);
                }
            })["KeyboardProvider.useCallback[registerScan]"];
        }
    }["KeyboardProvider.useCallback[registerScan]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "KeyboardProvider.useEffect": ()=>{
            const onKeyDown = {
                "KeyboardProvider.useEffect.onKeyDown": (event)=>{
                    if (event.defaultPrevented) return;
                    if (typeof event.key !== 'string' || !event.key) return;
                    // Keys inside a scan are barcode characters, never shortcuts (a "-" in a code must not change a quantity).
                    if (event.key.length === 1 && burst.current.code.length > 1) return;
                    const parts = [];
                    if (event.ctrlKey || event.metaKey) parts.push('mod');
                    if (event.altKey) parts.push('alt');
                    if (event.shiftKey) parts.push('shift');
                    parts.push(event.key.toLowerCase());
                    const shortcut = shortcuts.current.get(parts.join('+'));
                    if (!shortcut || isTypingTarget(event.target) && !shortcut.allowInField) return;
                    event.preventDefault();
                    shortcut.handler(event);
                }
            }["KeyboardProvider.useEffect.onKeyDown"];
            // Capture phase, so a scan's Enter never also presses whatever button has focus.
            const onScanKey = {
                "KeyboardProvider.useEffect.onScanKey": (event)=>{
                    if (typeof event.key !== 'string') return;
                    const fast = event.timeStamp - burst.current.at < SCAN_GAP_MS;
                    if (event.key === 'Enter') {
                        const code = fast ? burst.current.code : '';
                        burst.current = {
                            code: '',
                            at: -Infinity
                        };
                        // A focused text field keeps the scan: its own Enter handling runs as before.
                        if (code.length < SCAN_MIN_LENGTH || isTypingTarget(event.target)) return;
                        // Newest page handler first, the fallback last.
                        const handlers = [
                            ...scanHandlers.current.filter({
                                "KeyboardProvider.useEffect.onScanKey.handlers": (item)=>item.fallback
                            }["KeyboardProvider.useEffect.onScanKey.handlers"]),
                            ...scanHandlers.current.filter({
                                "KeyboardProvider.useEffect.onScanKey.handlers": (item)=>!item.fallback
                            }["KeyboardProvider.useEffect.onScanKey.handlers"])
                        ].reverse();
                        if (!handlers.length) return;
                        event.preventDefault();
                        event.stopPropagation();
                        handlers.find({
                            "KeyboardProvider.useEffect.onScanKey": (item)=>item.handler.current(code) !== false
                        }["KeyboardProvider.useEffect.onScanKey"]);
                        return;
                    }
                    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
                    burst.current = {
                        code: (fast ? burst.current.code : '') + event.key,
                        at: event.timeStamp
                    };
                }
            }["KeyboardProvider.useEffect.onScanKey"];
            window.addEventListener('keydown', onScanKey, true);
            window.addEventListener('keydown', onKeyDown);
            return ({
                "KeyboardProvider.useEffect": ()=>{
                    window.removeEventListener('keydown', onScanKey, true);
                    window.removeEventListener('keydown', onKeyDown);
                }
            })["KeyboardProvider.useEffect"];
        }
    }["KeyboardProvider.useEffect"], []);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "KeyboardProvider.useMemo[value]": ()=>({
                register,
                registerScan
            })
    }["KeyboardProvider.useMemo[value]"], [
        register,
        registerScan
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(KeyboardContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/erp/keyboard.jsx",
        lineNumber: 73,
        columnNumber: 10
    }, this);
}
_s(KeyboardProvider, "Y4XbTbfuzApQv3wxfxTrcsS0/O0=");
_c = KeyboardProvider;
function useShortcut(combo, handler, options) {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(KeyboardContext);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useShortcut.useEffect": ()=>context?.register(combo, handler, options)
    }["useShortcut.useEffect"], [
        combo,
        context,
        handler,
        options
    ]);
}
_s1(useShortcut, "wqnYpdjMkT3eDhbBjwDmfBO/TFg=");
function useScan(handler, { fallback = false } = {}) {
    _s2();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(KeyboardContext);
    const handlerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(handler);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useScan.useEffect": ()=>{
            handlerRef.current = handler;
        }
    }["useScan.useEffect"]);
    // Registered once per mount, so re-renders never reorder who gets the scan.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useScan.useEffect": ()=>context?.registerScan({
                handler: handlerRef,
                fallback
            })
    }["useScan.useEffect"], [
        context,
        fallback
    ]);
}
_s2(useScan, "NwuMtYdpX8iuXIOkRWVuNk97ZQ8=");
var _c;
__turbopack_context__.k.register(_c, "KeyboardProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/lib/support-widget.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "defaultSupportPortal",
    ()=>defaultSupportPortal,
    "defaultSupportSettings",
    ()=>defaultSupportSettings,
    "supportIcons",
    ()=>supportIcons,
    "supportLinks",
    ()=>supportLinks,
    "supportMethods",
    ()=>supportMethods,
    "supportPortalView",
    ()=>supportPortalView,
    "supportPortals",
    ()=>supportPortals,
    "supportSettingsSchema",
    ()=>supportSettingsSchema,
    "supportViewSchema",
    ()=>supportViewSchema
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/zod/v4/classic/external.js [app-client] (ecmascript) <export * as z>");
;
const supportPortals = [
    'customer',
    'admin',
    'cashier'
];
const supportIcons = [
    'Headset',
    'MessageCircle',
    'CircleHelp'
];
const supportMethods = {
    whatsapp: 'Chat on WhatsApp',
    phone: 'Call Customer Support',
    email: 'Email Support',
    report: 'Report an Issue',
    faq: 'Help and FAQs'
};
const customerCategories = [
    'Orders',
    'Delivery',
    'Payment issues',
    'Returns and refunds',
    'Products',
    'General support'
];
const staffCategories = [
    'Technical support',
    'Software issues',
    'Billing',
    'Payment integrations',
    'Accounting',
    'Bug reporting'
];
function defaultSupportPortal(portal) {
    return {
        enabled: false,
        name: portal === 'customer' ? 'Customer Care' : 'Technical Support',
        image: '',
        whatsapp: '',
        phone: '',
        email: '',
        faq: '',
        hours: '',
        welcome: 'How can we help?',
        offline: 'You are offline. Try calling support if a number is listed.',
        categories: (portal === 'customer' ? customerCategories : staffCategories).join('\n'),
        message: 'Hello, I need help.',
        reportMessage: 'Hello, I would like to report an issue.',
        color: '#167447',
        icon: 'Headset',
        position: 67,
        visible: {
            whatsapp: true,
            phone: true,
            email: true,
            report: true,
            faq: true
        }
    };
}
function defaultSupportSettings() {
    return {
        enabled: false,
        portals: Object.fromEntries(supportPortals.map((portal)=>[
                portal,
                defaultSupportPortal(portal)
            ]))
    };
}
const text = (length)=>__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().trim().max(length);
const phone = text(32).transform((value)=>value.replace(/[ ().-]/g, '')).refine((value)=>!value || /^\+[1-9]\d{6,14}$/.test(value), 'Use an international number beginning with + and the country code.');
const email = text(160).refine((value)=>!value || /^[\w.!$'*+\-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(value), 'Enter a valid email address.');
function safeUrl(value, image) {
    if (!value) return true;
    if (/[\s\\<>"\x00-\x1f]/.test(value)) return false;
    if (image && /^\/(?:storefront|api\/media|uploads\/(?:products|menu))\//.test(value)) {
        return /^\/[a-z0-9/_.-]+$/i.test(value) && !value.split('/').some((part)=>part === '..' || part === '.');
    }
    try {
        const url = new URL(value);
        return /^https:\/\//i.test(value) && url.protocol === 'https:' && !url.username && !url.password;
    } catch  {
        return false;
    }
}
const profile = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    enabled: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean(),
    name: text(80).min(1),
    image: text(500).refine((value)=>safeUrl(value, true), 'Use an HTTPS image URL or a local media path.'),
    whatsapp: phone,
    phone,
    email,
    faq: text(500).refine((value)=>safeUrl(value, false), 'Use an HTTPS link.'),
    hours: text(160),
    welcome: text(400),
    offline: text(400),
    categories: text(600),
    message: text(600),
    reportMessage: text(600),
    color: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().regex(/^#[\da-f]{6}$/i, 'Choose a six-digit hex colour.'),
    icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].enum(supportIcons),
    position: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].number().int().min(50).max(80),
    visible: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
        whatsapp: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean(),
        phone: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean(),
        email: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean(),
        report: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean(),
        faq: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean()
    })
});
const supportViewSchema = profile.omit({
    enabled: true,
    visible: true
}).extend({
    report: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean()
});
const supportSettingsSchema = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    enabled: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].boolean(),
    portals: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
        customer: profile,
        admin: profile,
        cashier: profile
    })
});
function supportPortalView(settings, portal) {
    const { enabled, visible, ...view } = settings.portals[portal];
    if (!settings.enabled || !enabled) return null;
    for (const method of [
        'whatsapp',
        'phone',
        'email',
        'faq'
    ]){
        if (!visible[method]) view[method] = '';
    }
    view.report = visible.report && Boolean(view.email || view.whatsapp);
    if (!view.report) view.reportMessage = '';
    if (!view.whatsapp) view.message = '';
    return view;
}
const modules = {
    billing: 'Billing',
    'retail-pos': 'POS',
    pos: 'POS',
    checkout: 'Checkout',
    orders: 'Order tracking',
    'retail-online-orders': 'Online orders',
    'retail-sales-history': 'Sales history',
    'retail-returns': 'Returns',
    'finance-dashboard': 'Accounting',
    'financial-reports': 'Financial reports',
    'bank-reconciliation': 'Bank reconciliation',
    products: 'Products',
    integrations: 'Integrations',
    account: 'Customer account',
    dashboard: 'Dashboard',
    'retail-inventory': 'Inventory',
    'retail-purchasing': 'Purchasing',
    payroll: 'Payroll'
};
function supportLinks(config, { pathname = '', category = '', order = '', invoice = '' } = {}) {
    const [, area, page] = pathname.split('/');
    const moduleName = Object.hasOwn(modules, page) && [
        'admin',
        'cashier',
        'store'
    ].includes(area) ? modules[page] : area === 'products' ? modules.products : '';
    const reference = (value)=>/^[A-Z0-9][A-Z0-9/-]{1,39}$/i.test(value);
    const context = [
        category && config.categories.split(/\r?\n/).some((line)=>line.trim() === category) && `Enquiry: ${category}`,
        moduleName && `Module: ${moduleName}`,
        area === 'store' && page === 'orders' && reference(order) && `Order reference: ${order}`,
        moduleName === 'Sales history' && reference(invoice) && `Invoice reference: ${invoice}`
    ].filter(Boolean);
    const encode = (value)=>encodeURIComponent(value.toWellFormed());
    const message = (text)=>encode([
            text,
            ...context
        ].filter(Boolean).join('\n'));
    const chat = (text)=>config.whatsapp && `https://wa.me/${config.whatsapp.slice(1)}?text=${message(text)}`;
    return {
        whatsapp: chat(config.message),
        phone: config.phone && `tel:${config.phone}`,
        email: config.email && `mailto:${encode(config.email).replace('%40', '@')}`,
        report: config.report && (config.email ? `mailto:${encode(config.email).replace('%40', '@')}?subject=Support%20issue&body=${message(config.reportMessage)}` : chat(config.reportMessage)),
        faq: config.faq
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/support/support-widget.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SupportPreview",
    ()=>SupportPreview,
    "default",
    ()=>SupportWidget,
    "supportSettingsChanged",
    ()=>supportSettingsChanged
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleHelp$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/circle-question-mark.js [app-client] (ecmascript) <export default as CircleHelp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flag$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Flag$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/flag.js [app-client] (ecmascript) <export default as Flag>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$headset$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Headset$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/headset.js [app-client] (ecmascript) <export default as Headset>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$mail$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Mail$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/mail.js [app-client] (ecmascript) <export default as Mail>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageCircle$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/message-circle.js [app-client] (ecmascript) <export default as MessageCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$phone$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Phone$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/phone.js [app-client] (ecmascript) <export default as Phone>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/x.js [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/authed-fetch.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$support$2d$widget$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/support-widget.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
const icons = {
    Headset: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$headset$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Headset$3e$__["Headset"],
    MessageCircle: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageCircle$3e$__["MessageCircle"],
    CircleHelp: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleHelp$3e$__["CircleHelp"]
};
const methodIcons = {
    whatsapp: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageCircle$3e$__["MessageCircle"],
    phone: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$phone$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Phone$3e$__["Phone"],
    email: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$mail$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Mail$3e$__["Mail"],
    report: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flag$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Flag$3e$__["Flag"],
    faq: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleHelp$3e$__["CircleHelp"]
};
const cacheKey = 'shop99:customer-support:v1';
const cacheAge = 24 * 60 * 60 * 1000;
const supportSettingsChanged = 'shop99:support-settings-changed';
function foreground(color) {
    const [red, green, blue] = color.slice(1).match(/../g).map((pair)=>{
        const channel = parseInt(pair, 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 0.179 ? '#000' : '#fff';
}
function SupportPanel({ config, pathname, references, offline, preview, close, id, heading, closeButton }) {
    _s();
    const [category, setCategory] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const categories = [
        ...new Set(config.categories.split(/\r?\n/).map((line)=>line.trim()).filter(Boolean))
    ];
    const links = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$support$2d$widget$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supportLinks"])(config, {
        pathname,
        ...references,
        category: categories.includes(category) ? category : ''
    });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        id: id,
        "aria-labelledby": heading,
        className: "support-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "support-panel-header",
                children: [
                    config.image && // eslint-disable-next-line @next/next/no-img-element
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                        src: config.image,
                        alt: "",
                        width: 36,
                        height: 36,
                        referrerPolicy: "no-referrer",
                        onError: (event)=>{
                            event.currentTarget.hidden = true;
                        }
                    }, config.image, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                        lineNumber: 36,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        id: heading,
                        children: config.name
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                        lineNumber: 38,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        ref: closeButton,
                        "aria-label": "Close support",
                        onClick: close,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                            size: 18,
                            "aria-hidden": true
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                            lineNumber: 39,
                            columnNumber: 90
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                        lineNumber: 39,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                lineNumber: 33,
                columnNumber: 5
            }, this),
            config.welcome && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: config.welcome
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                lineNumber: 41,
                columnNumber: 24
            }, this),
            offline && config.offline && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "status",
                children: config.offline
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                lineNumber: 42,
                columnNumber: 35
            }, this),
            categories.length > 0 && (links.whatsapp || links.report) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                className: "support-category",
                children: [
                    "Enquiry category",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        value: categories.includes(category) ? category : '',
                        onChange: (event)=>setCategory(event.target.value),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "",
                                children: "Choose a category"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                                lineNumber: 46,
                                columnNumber: 9
                            }, this),
                            categories.map((option)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    children: option
                                }, option, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                                    lineNumber: 47,
                                    columnNumber: 35
                                }, this))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                        lineNumber: 45,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                lineNumber: 43,
                columnNumber: 67
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "support-actions",
                children: Object.entries(links).filter(([, href])=>href).map(([method, href])=>{
                    const Icon = methodIcons[method];
                    const external = href.startsWith('https:');
                    const label = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                size: 17,
                                "aria-hidden": true
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                                lineNumber: 54,
                                columnNumber: 25
                            }, this),
                            __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$support$2d$widget$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supportMethods"][method]
                        ]
                    }, void 0, true);
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: preview ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: label
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                            lineNumber: 55,
                            columnNumber: 44
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                            href: href,
                            target: external ? '_blank' : undefined,
                            rel: external ? 'noopener noreferrer' : undefined,
                            children: label
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                            lineNumber: 56,
                            columnNumber: 11
                        }, this)
                    }, method, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                        lineNumber: 55,
                        columnNumber: 16
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                lineNumber: 50,
                columnNumber: 5
            }, this),
            config.hours && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: "Business hours"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                        lineNumber: 60,
                        columnNumber: 25
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                        lineNumber: 60,
                        columnNumber: 56
                    }, this),
                    config.hours
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                lineNumber: 60,
                columnNumber: 22
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
        lineNumber: 32,
        columnNumber: 10
    }, this);
}
_s(SupportPanel, "+F3l5MMJ6+c4xc+lgNHbocI9a+Y=");
_c = SupportPanel;
function SupportControl({ config, pathname = '', offline = false, preview = false }) {
    _s1();
    const [open, setOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [references, setReferences] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const button = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const closeButton = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const id = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useId"])();
    const Icon = icons[config.icon];
    const close = ()=>{
        setOpen(false);
        button.current?.focus();
    };
    const toggle = ()=>{
        if (open) {
            close();
            return;
        }
        if (!preview) setReferences({
            pathname,
            order: document.querySelector('[data-support-order]')?.dataset.supportOrder,
            invoice: document.querySelector('[data-support-invoice]')?.dataset.supportInvoice
        });
        setOpen(true);
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "SupportControl.useEffect": ()=>{
            if (open) closeButton.current?.focus();
        }
    }["SupportControl.useEffect"], [
        open
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `support-control${preview ? ' support-preview' : ''}`,
        style: {
            '--support-color': config.color,
            '--support-ink': foreground(config.color),
            '--support-height': `${config.position}dvh`
        },
        onKeyDown: (event)=>{
            if (open && event.key === 'Escape') {
                event.stopPropagation();
                close();
            }
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: "support-trigger",
                type: "button",
                ref: button,
                "aria-label": "Customer Care & Support",
                "aria-expanded": open,
                "aria-controls": open ? id : undefined,
                onClick: toggle,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                    size: 21,
                    "aria-hidden": true
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                    lineNumber: 103,
                    columnNumber: 7
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                lineNumber: 101,
                columnNumber: 5
            }, this),
            open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SupportPanel, {
                config: config,
                pathname: pathname,
                references: references.pathname === pathname ? {
                    order: references.order,
                    invoice: references.invoice
                } : {},
                offline: offline,
                preview: preview,
                close: close,
                id: id,
                heading: `${id}-title`,
                closeButton: closeButton
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
                lineNumber: 105,
                columnNumber: 14
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
        lineNumber: 91,
        columnNumber: 10
    }, this);
}
_s1(SupportControl, "9n5O4CFUdK0kb6lMP8MSKCcqNGY=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useId"]
    ];
});
_c1 = SupportControl;
function SupportPreview({ config }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SupportControl, {
        config: config,
        preview: true
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
        lineNumber: 112,
        columnNumber: 10
    }, this);
}
_c2 = SupportPreview;
function SupportWidget({ portal, fallback = null }) {
    _s2();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const [config, setConfig] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [offline, setOffline] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "SupportWidget.useEffect": ()=>{
            let pending;
            async function refresh() {
                pending?.abort();
                const controller = new AbortController();
                pending = controller;
                const { signal } = controller;
                setOffline(!navigator.onLine);
                const url = `/api/support-widget?portal=${portal}`;
                try {
                    const data = portal === 'customer' ? await fetch(url, {
                        signal,
                        cache: 'no-store'
                    }).then({
                        "SupportWidget.useEffect.refresh": (response)=>{
                            if (!response.ok) throw new Error('Support unavailable');
                            return response.json();
                        }
                    }["SupportWidget.useEffect.refresh"]) : await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiJson"])(url, {
                        signal,
                        cache: 'no-store'
                    });
                    if (signal.aborted) return;
                    setConfig(data.widget);
                    if (portal === 'customer') {
                        try {
                            localStorage.setItem(cacheKey, JSON.stringify({
                                widget: data.widget,
                                at: Date.now()
                            }));
                        } catch  {}
                    }
                } catch (error) {
                    if (signal.aborted) return;
                    if (error.status === 401 || error.status === 403) setConfig(null);
                    if (portal === 'customer') {
                        try {
                            const cached = JSON.parse(localStorage.getItem(cacheKey));
                            if (cached && Date.now() - cached.at < cacheAge) {
                                const stored = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$support$2d$widget$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supportViewSchema"].nullable().safeParse(cached.widget);
                                if (stored.success) setConfig(stored.data);
                            }
                        } catch  {}
                    }
                }
            }
            refresh();
            const events = [
                'focus',
                'online',
                'offline',
                supportSettingsChanged
            ];
            for (const event of events)window.addEventListener(event, refresh);
            return ({
                "SupportWidget.useEffect": ()=>{
                    pending?.abort();
                    for (const event of events)window.removeEventListener(event, refresh);
                }
            })["SupportWidget.useEffect"];
        }
    }["SupportWidget.useEffect"], [
        portal,
        pathname
    ]);
    return config ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SupportControl, {
        config: config,
        pathname: pathname,
        offline: offline
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/support/support-widget.jsx",
        lineNumber: 164,
        columnNumber: 19
    }, this) : fallback;
}
_s2(SupportWidget, "2p4n5KC8RQHDUNqodCnjLDGot3k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"]
    ];
});
_c3 = SupportWidget;
var _c, _c1, _c2, _c3;
__turbopack_context__.k.register(_c, "SupportPanel");
__turbopack_context__.k.register(_c1, "SupportControl");
__turbopack_context__.k.register(_c2, "SupportPreview");
__turbopack_context__.k.register(_c3, "SupportWidget");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/lib/notification-speech.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Transaction notification vocabulary: kinds, phrases, amount wording and
 * announcement rendering. Pure and browser-safe, so the server, the settings
 * page and the soundbox engine all describe an event the same way.
 *
 * Money words come from the server's stored cents. A phrase only says
 * "received", "credited" or "debited" when the event's direction is in/out,
 * which the server sets only when money actually moved (never for credit
 * sales, pending online orders or store credit).
 */ __turbopack_context__.s([
    "DEFAULT_PHRASES",
    ()=>DEFAULT_PHRASES,
    "KIND_IDS",
    ()=>KIND_IDS,
    "LANGUAGES",
    ()=>LANGUAGES,
    "LANGUAGE_IDS",
    ()=>LANGUAGE_IDS,
    "METHOD_GROUPS",
    ()=>METHOD_GROUPS,
    "NOTIFICATION_KINDS",
    ()=>NOTIFICATION_KINDS,
    "PHRASE_IDS",
    ()=>PHRASE_IDS,
    "PHRASE_LABELS",
    ()=>PHRASE_LABELS,
    "PLACEHOLDERS",
    ()=>PLACEHOLDERS,
    "STAFF_ROLES",
    ()=>STAFF_ROLES,
    "amountWords",
    ()=>amountWords,
    "directionTone",
    ()=>directionTone,
    "displayCents",
    ()=>displayCents,
    "eventTitle",
    ()=>eventTitle,
    "formatNpr",
    ()=>formatNpr,
    "methodGroup",
    ()=>methodGroup,
    "methodLabel",
    ()=>methodLabel,
    "numberToWords",
    ()=>numberToWords,
    "phraseTemplate",
    ()=>phraseTemplate,
    "renderAnnouncement",
    ()=>renderAnnouncement
]);
const LANGUAGES = [
    {
        id: 'en',
        label: 'English',
        bcp47: [
            'en-IN',
            'en-NP',
            'en-GB',
            'en-US',
            'en'
        ]
    },
    {
        id: 'ne',
        label: 'नेपाली (Nepali)',
        bcp47: [
            'ne-NP',
            'ne'
        ]
    },
    {
        id: 'hi',
        label: 'हिन्दी (Hindi)',
        bcp47: [
            'hi-IN',
            'hi'
        ]
    }
];
const LANGUAGE_IDS = LANGUAGES.map(_c = (language)=>language.id);
_c1 = LANGUAGE_IDS;
const NOTIFICATION_KINDS = {
    sale: {
        label: 'POS sale',
        permission: 'retail_sale.view',
        roles: [
            'admin',
            'manager',
            'accountant',
            'cashier'
        ]
    },
    online_sale: {
        label: 'Online sale',
        permission: 'retail_sale.view',
        roles: [
            'admin',
            'manager',
            'accountant',
            'cashier'
        ]
    },
    online_order: {
        label: 'Online order placed',
        permission: 'retail_online_orders.view',
        roles: [
            'admin',
            'manager',
            'cashier'
        ]
    },
    online_payment: {
        label: 'Online payment verified',
        permission: 'retail_online_orders.view',
        roles: [
            'admin',
            'manager',
            'accountant',
            'cashier'
        ]
    },
    refund: {
        label: 'Return and refund',
        permission: 'retail_sale.view',
        roles: [
            'admin',
            'manager',
            'accountant',
            'cashier'
        ]
    },
    void: {
        label: 'Sale cancellation',
        permission: 'retail_sale.view',
        roles: [
            'admin',
            'manager',
            'accountant',
            'cashier'
        ]
    },
    exchange: {
        label: 'Exchange',
        permission: 'retail_sale.view',
        roles: [
            'admin',
            'manager',
            'accountant',
            'cashier'
        ]
    },
    collection: {
        label: 'Customer balance collected',
        permission: 'customer_ledger.access',
        roles: [
            'admin',
            'manager',
            'accountant',
            'cashier'
        ]
    },
    supplier_payment: {
        label: 'Supplier payment',
        permission: 'supplier_ledger.access',
        roles: [
            'admin',
            'manager',
            'accountant'
        ]
    },
    expense: {
        label: 'Expense payment',
        permission: 'expenses.manage',
        roles: [
            'admin',
            'manager',
            'accountant'
        ]
    },
    store_credit: {
        label: 'Store credit',
        permission: 'customers.access',
        roles: [
            'admin',
            'manager',
            'accountant',
            'cashier'
        ]
    },
    test: {
        label: 'Test notification',
        permission: null,
        roles: [
            'admin'
        ]
    }
};
const KIND_IDS = Object.keys(NOTIFICATION_KINDS);
_c2 = KIND_IDS;
const STAFF_ROLES = [
    'admin',
    'manager',
    'accountant',
    'cashier',
    'inventory_staff',
    'purchasing_staff'
];
const METHOD_GROUPS = {
    cash: 'Cash',
    online: 'QR, bank and wallet',
    credit: 'Customer credit (unpaid)',
    store_credit: 'Store credit',
    other: 'Other'
};
function methodGroup(method) {
    const value = String(method || '').toLowerCase();
    if (!value) return 'other';
    if (value === 'cash') return 'cash';
    if (value === 'credit' || value === 'ar_reduction') return 'credit';
    if (value === 'store_credit') return 'store_credit';
    if ([
        'online',
        'qr',
        'bank',
        'bank_transfer',
        'cheque',
        'card',
        'esewa',
        'khalti',
        'fonepay',
        'wallet'
    ].includes(value)) return 'online';
    return 'other';
}
const METHOD_LABELS = {
    cash: 'Cash',
    online: 'Online',
    qr: 'QR',
    bank: 'Bank',
    bank_transfer: 'Bank transfer',
    cheque: 'Cheque',
    card: 'Card',
    esewa: 'eSewa',
    khalti: 'Khalti',
    fonepay: 'Fonepay',
    nepalpay: 'NepalPay',
    mock_pay: 'Test provider',
    credit: 'Credit',
    store_credit: 'Store credit',
    ar_reduction: 'Customer credit reduced'
};
function methodLabel(method) {
    return String(method || '').split('+').map((part)=>METHOD_LABELS[part.trim().toLowerCase()] || part.trim().replaceAll('_', ' ')).filter(Boolean).join(' + ') || '—';
}
const DEFAULT_PHRASES = {
    en: {
        sale_paid: 'Payment received. {amount} credited.',
        online_paid: 'Online payment received. {amount} credited.',
        provider_paid: 'Payment successful. {amount} credited through {method}.',
        sale_partial_credit: 'Payment received. {amount} credited. {credit} on credit.',
        sale_credit: 'Credit sale completed for {credit}.',
        sale_store_credit: 'Sale completed. {store_credit} paid with store credit.',
        sale_zero: 'Sale {reference} completed.',
        refund: 'Refund successful. {amount} debited.',
        refund_store_credit: '{total} issued as store credit.',
        refund_ar: '{total} reduced from customer credit.',
        void_refund: 'Sale cancelled. {amount} debited.',
        void: 'Sale {reference} cancelled.',
        exchange_paid: 'Exchange completed. {amount} credited.',
        exchange_refund: 'Exchange completed. {amount} debited.',
        exchange: 'Exchange completed.',
        collection: 'Payment received. {amount} collected from customer balance.',
        supplier_payment: '{amount} debited towards supplier payment.',
        expense: '{amount} debited towards expense.',
        expense_owner: 'Expense of {total} recorded, paid by the owner.',
        store_credit_issued: '{total} issued as store credit.',
        store_credit_removed: '{total} store credit removed.',
        online_order: 'New online order for {total}. Payment pending.',
        online_payment_submitted: 'Payment details received for order {reference}. Please verify.',
        test: 'Test announcement. {amount} credited.'
    },
    ne: {
        sale_paid: 'भुक्तानी प्राप्त भयो। {amount} जम्मा भयो।',
        online_paid: 'अनलाइन भुक्तानी प्राप्त भयो। {amount} जम्मा भयो।',
        provider_paid: 'भुक्तानी सफल भयो। {method} मार्फत {amount} जम्मा भयो।',
        sale_partial_credit: 'भुक्तानी प्राप्त भयो। {amount} जम्मा भयो। {credit} उधारोमा।',
        sale_credit: '{credit} को उधारो बिक्री सम्पन्न भयो।',
        sale_store_credit: 'बिक्री सम्पन्न भयो। {store_credit} स्टोर क्रेडिटबाट तिरियो।',
        sale_zero: 'बिक्री {reference} सम्पन्न भयो।',
        refund: 'फिर्ता सफल भयो। {amount} डेबिट भयो।',
        refund_store_credit: '{total} स्टोर क्रेडिटको रूपमा दिइयो।',
        refund_ar: 'ग्राहकको उधारोबाट {total} घटाइयो।',
        void_refund: 'बिक्री रद्द भयो। {amount} डेबिट भयो।',
        void: 'बिक्री {reference} रद्द भयो।',
        exchange_paid: 'साटफेर सम्पन्न भयो। {amount} जम्मा भयो।',
        exchange_refund: 'साटफेर सम्पन्न भयो। {amount} डेबिट भयो।',
        exchange: 'साटफेर सम्पन्न भयो।',
        collection: 'भुक्तानी प्राप्त भयो। ग्राहकको बाँकी {amount} असुल भयो।',
        supplier_payment: 'आपूर्तिकर्ता भुक्तानी बापत {amount} डेबिट भयो।',
        expense: 'खर्च बापत {amount} डेबिट भयो।',
        expense_owner: '{total} को खर्च मालिकले तिर्नुभयो।',
        store_credit_issued: '{total} स्टोर क्रेडिटको रूपमा दिइयो।',
        store_credit_removed: '{total} स्टोर क्रेडिट घटाइयो।',
        online_order: '{total} को नयाँ अनलाइन अर्डर आयो। भुक्तानी बाँकी छ।',
        online_payment_submitted: 'अर्डर {reference} को भुक्तानी विवरण आयो। कृपया जाँच गर्नुहोस्।',
        test: 'परीक्षण घोषणा। {amount} जम्मा भयो।'
    },
    hi: {
        sale_paid: 'भुगतान प्राप्त हुआ। {amount} जमा हुए।',
        online_paid: 'ऑनलाइन भुगतान प्राप्त हुआ। {amount} जमा हुए।',
        provider_paid: 'भुगतान सफल। {method} से {amount} जमा हुए।',
        sale_partial_credit: 'भुगतान प्राप्त हुआ। {amount} जमा हुए। {credit} उधार में।',
        sale_credit: '{credit} की उधार बिक्री पूरी हुई।',
        sale_store_credit: 'बिक्री पूरी हुई। {store_credit} स्टोर क्रेडिट से चुकाए गए।',
        sale_zero: 'बिक्री {reference} पूरी हुई।',
        refund: 'रिफंड सफल हुआ। {amount} डेबिट हुए।',
        refund_store_credit: '{total} स्टोर क्रेडिट के रूप में जारी किए गए।',
        refund_ar: 'ग्राहक के उधार से {total} कम किए गए।',
        void_refund: 'बिक्री रद्द हुई। {amount} डेबिट हुए।',
        void: 'बिक्री {reference} रद्द हुई।',
        exchange_paid: 'एक्सचेंज पूरा हुआ। {amount} जमा हुए।',
        exchange_refund: 'एक्सचेंज पूरा हुआ। {amount} डेबिट हुए।',
        exchange: 'एक्सचेंज पूरा हुआ।',
        collection: 'भुगतान प्राप्त हुआ। ग्राहक के बकाया के {amount} वसूल हुए।',
        supplier_payment: 'सप्लायर भुगतान के लिए {amount} डेबिट हुए।',
        expense: 'खर्च के लिए {amount} डेबिट हुए।',
        expense_owner: '{total} का खर्च मालिक ने चुकाया।',
        store_credit_issued: '{total} स्टोर क्रेडिट के रूप में जारी किए गए।',
        store_credit_removed: '{total} स्टोर क्रेडिट घटाया गया।',
        online_order: '{total} का नया ऑनलाइन ऑर्डर मिला। भुगतान बाकी है।',
        online_payment_submitted: 'ऑर्डर {reference} का भुगतान विवरण मिला। कृपया जाँचें।',
        test: 'परीक्षण घोषणा। {amount} जमा हुए।'
    }
};
const PHRASE_IDS = Object.keys(DEFAULT_PHRASES.en);
const PHRASE_LABELS = {
    sale_paid: 'Sale paid',
    online_paid: 'Online payment',
    provider_paid: 'Provider-confirmed payment',
    sale_partial_credit: 'Sale, part on credit',
    sale_credit: 'Credit sale',
    sale_store_credit: 'Sale paid with store credit',
    sale_zero: 'Zero-value sale',
    refund: 'Refund (money back)',
    refund_store_credit: 'Refund as store credit',
    refund_ar: 'Refund off customer credit',
    void_refund: 'Cancelled sale (money back)',
    void: 'Cancelled sale',
    exchange_paid: 'Exchange, customer paid more',
    exchange_refund: 'Exchange, money back',
    exchange: 'Exchange, even',
    collection: 'Customer balance collected',
    supplier_payment: 'Supplier payment',
    expense: 'Expense paid',
    expense_owner: 'Expense paid by owner',
    store_credit_issued: 'Store credit issued',
    store_credit_removed: 'Store credit removed',
    online_order: 'Online order placed',
    online_payment_submitted: 'Online payment to verify',
    test: 'Test'
};
const PLACEHOLDERS = [
    '{amount}',
    '{credit}',
    '{store_credit}',
    '{total}',
    '{reference}',
    '{method}'
];
const ONES = [
    '',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen'
];
const TENS = [
    '',
    '',
    'twenty',
    'thirty',
    'forty',
    'fifty',
    'sixty',
    'seventy',
    'eighty',
    'ninety'
];
function belowHundred(n) {
    if (n < 20) return ONES[n];
    return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '');
}
function belowThousand(n) {
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    return [
        hundreds ? `${ONES[hundreds]} hundred` : '',
        rest ? belowHundred(rest) : ''
    ].filter(Boolean).join(' ');
}
function numberToWords(value) {
    let n = Math.floor(Math.abs(Number(value) || 0));
    if (n === 0) return 'zero';
    const parts = [];
    const crore = Math.floor(n / 10000000);
    n %= 10000000;
    const lakh = Math.floor(n / 100000);
    n %= 100000;
    const thousand = Math.floor(n / 1000);
    n %= 1000;
    if (crore) parts.push(`${crore >= 100 ? numberToWords(crore) : belowHundred(crore)} crore`);
    if (lakh) parts.push(`${belowHundred(lakh)} lakh`);
    if (thousand) parts.push(`${belowHundred(thousand)} thousand`);
    if (n) parts.push(belowThousand(n));
    return parts.join(' ');
}
function amountWords(cents, language = 'en') {
    const total = Math.round(Math.abs(Number(cents) || 0));
    const rupees = Math.floor(total / 100);
    const paisa = total % 100;
    if (language === 'ne') return [
        rupees || !paisa ? `${rupees} रुपैयाँ` : '',
        paisa ? `${paisa} पैसा` : ''
    ].filter(Boolean).join(' ');
    if (language === 'hi') return [
        rupees || !paisa ? `${rupees} रुपये` : '',
        paisa ? `${paisa} पैसे` : ''
    ].filter(Boolean).join(' ');
    const rupeeText = rupees ? `${numberToWords(rupees)} ${rupees === 1 ? 'rupee' : 'rupees'}` : '';
    const paisaText = paisa ? `${numberToWords(paisa)} paisa` : '';
    if (!rupeeText && !paisaText) return 'zero rupees';
    return [
        rupeeText,
        paisaText
    ].filter(Boolean).join(' and ');
}
function formatNpr(cents) {
    const value = (Number(cents) || 0) / 100;
    return `Rs ${value.toLocaleString('en-IN', {
        minimumFractionDigits: value % 1 ? 2 : 0,
        maximumFractionDigits: 2
    })}`;
}
function phraseTemplate(phrase, language = 'en', custom = {}) {
    const own = custom?.[language]?.[phrase];
    if (typeof own === 'string' && own.trim()) return own.trim();
    return DEFAULT_PHRASES[language]?.[phrase] || DEFAULT_PHRASES.en[phrase] || DEFAULT_PHRASES.en.sale_zero;
}
function renderAnnouncement(event, { language = 'en', custom = {} } = {}) {
    const lang = DEFAULT_PHRASES[language] ? language : 'en';
    const template = phraseTemplate(event.phrase, lang, custom);
    const reference = String(event.reference || '').replace(/[-_]/g, ' ');
    const values = {
        amount: amountWords(event.amount_cents, lang),
        credit: amountWords(event.credit_cents, lang),
        store_credit: amountWords(event.store_credit_cents, lang),
        total: amountWords(event.total_cents, lang),
        reference,
        method: methodLabel(event.payment_method)
    };
    const text = template.replace(/\{(amount|credit|store_credit|total|reference|method)\}/g, (_, key)=>values[key]).replace(/\s+/g, ' ').trim();
    // Capitalise the start of each sentence ("… received. One thousand …"); a no-op for Devanagari.
    return text.replace(/(^|[.!?]\s+)([a-z])/g, (_, lead, letter)=>lead + letter.toUpperCase());
}
function directionTone(direction) {
    return direction === 'in' ? 'in' : direction === 'out' ? 'out' : 'neutral';
}
function eventTitle(event) {
    const titles = {
        sale_paid: 'Payment received',
        online_paid: 'Online payment received',
        provider_paid: 'Payment confirmed by provider',
        sale_partial_credit: 'Sale, part on credit',
        sale_credit: 'Credit sale',
        sale_store_credit: 'Sale paid with store credit',
        sale_zero: 'Sale completed',
        refund: 'Refund paid',
        refund_store_credit: 'Refund as store credit',
        refund_ar: 'Refund off customer credit',
        void_refund: 'Sale cancelled, money returned',
        void: 'Sale cancelled',
        exchange_paid: 'Exchange, payment received',
        exchange_refund: 'Exchange, money returned',
        exchange: 'Exchange completed',
        collection: 'Customer balance collected',
        supplier_payment: 'Supplier paid',
        expense: 'Expense paid',
        expense_owner: 'Expense paid by owner',
        store_credit_issued: 'Store credit issued',
        store_credit_removed: 'Store credit removed',
        online_order: 'Online order placed, payment pending',
        online_payment_submitted: 'Online payment to verify',
        test: 'Test notification'
    };
    return titles[event.phrase] || NOTIFICATION_KINDS[event.kind]?.label || 'Transaction';
}
function displayCents(event) {
    return event.direction === 'in' || event.direction === 'out' ? Number(event.amount_cents) : Number(event.total_cents);
}
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "LANGUAGE_IDS$LANGUAGES.map");
__turbopack_context__.k.register(_c1, "LANGUAGE_IDS");
__turbopack_context__.k.register(_c2, "KIND_IDS");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/notifications/speech-engine.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Announcer",
    ()=>Announcer,
    "chooseVoice",
    ()=>chooseVoice,
    "loadVoices",
    ()=>loadVoices,
    "playChime",
    ()=>playChime,
    "speechSupported",
    ()=>speechSupported
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/notification-speech.js [app-client] (ecmascript)");
'use client';
;
/**
 * Browser soundbox: one queue, one voice at a time.
 *
 * Browsers only allow speech and audio after the user has interacted with the
 * page, so the engine starts "locked" until unlock() runs from a click. A
 * phrase that does not start within a few seconds marks the engine "blocked"
 * instead of piling up silently. Nothing here throws into calling code.
 */ const START_TIMEOUT_MS = 3500;
const MAX_QUEUE = 8;
function speechSupported() {
    return ("TURBOPACK compile-time value", "object") !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
}
let voicesPromise = null;
function loadVoices() {
    if (!speechSupported()) return Promise.resolve([]);
    const now = window.speechSynthesis.getVoices();
    if (now.length) return Promise.resolve(now);
    if (!voicesPromise) {
        voicesPromise = new Promise((resolve)=>{
            const done = ()=>resolve(window.speechSynthesis.getVoices());
            window.speechSynthesis.addEventListener?.('voiceschanged', done, {
                once: true
            });
            setTimeout(done, 1500);
        }).finally(()=>{
            voicesPromise = null;
        });
    }
    return voicesPromise;
}
const matches = (voice, code)=>voice.lang?.toLowerCase().replace('_', '-').startsWith(code.toLowerCase());
function chooseVoice(voices, language = 'en', voiceName = '') {
    const named = voiceName ? voices.find((voice)=>voice.name === voiceName) : null;
    const order = language === 'ne' ? [
        'ne',
        'hi',
        'en'
    ] : language === 'hi' ? [
        'hi',
        'en'
    ] : [
        'en'
    ];
    for (const lang of order){
        const codes = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LANGUAGES"].find((item)=>item.id === lang).bcp47;
        if (named && codes.some((code)=>matches(named, code))) return {
            voice: named,
            language: lang,
            fallback: lang !== language
        };
        for (const code of codes){
            const voice = voices.find((item)=>matches(item, code));
            if (voice) {
                // Nepali text read by a Hindi voice stays in Nepali.
                const renderAs = language === 'ne' && lang === 'hi' ? 'ne' : lang;
                return {
                    voice,
                    language: renderAs,
                    fallback: lang !== language
                };
            }
        }
    }
    // No matching voice at all: let the browser pick its default, in English.
    return {
        voice: null,
        language: 'en',
        fallback: language !== 'en'
    };
}
let audioContext = null;
function context() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!audioContext) audioContext = new Ctor();
    return audioContext;
}
function playChime(direction = 'neutral', volume = 0.8) {
    try {
        const ctx = context();
        if (!ctx || ctx.state !== 'running') return false;
        const notes = direction === 'in' ? [
            784,
            1175
        ] : direction === 'out' ? [
            784,
            523
        ] : [
            880
        ];
        const start = ctx.currentTime + 0.02;
        notes.forEach((frequency, index)=>{
            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();
            oscillator.type = 'sine';
            oscillator.frequency.value = frequency;
            const t = start + index * 0.16;
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.exponentialRampToValueAtTime(Math.max(0.001, 0.25 * volume), t + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
            oscillator.connect(gain).connect(ctx.destination);
            oscillator.start(t);
            oscillator.stop(t + 0.32);
        });
        return true;
    } catch  {
        return false;
    }
}
class Announcer {
    constructor(onStatus = ()=>{}){
        this.queue = [];
        this.busy = false;
        this.onStatus = onStatus;
        this.status = speechSupported() ? this.hasActivation() ? 'ready' : 'locked' : 'unsupported';
    }
    hasActivation() {
        if (typeof navigator === 'undefined') return false;
        const activation = navigator.userActivation;
        return activation ? activation.hasBeenActive : false;
    }
    setStatus(status) {
        if (this.status === status) return;
        this.status = status;
        this.onStatus(status);
    }
    /** Call from a click: satisfies autoplay rules for speech and the chime. */ async unlock() {
        try {
            const ctx = context();
            if (ctx && ctx.state !== 'running') await ctx.resume();
        } catch  {}
        if (!speechSupported()) {
            this.setStatus('unsupported');
            return false;
        }
        try {
            const primer = new window.SpeechSynthesisUtterance(' ');
            primer.volume = 0;
            window.speechSynthesis.speak(primer);
        } catch  {}
        this.setStatus('ready');
        this.drain();
        return true;
    }
    /** Queue a phrase. Older phrases are dropped if many arrive at once. */ say(text, { voice = null, lang = 'en-IN', volume = 1, rate = 1 } = {}) {
        if (!text || this.status === 'unsupported') return;
        if (this.status === 'locked' && this.hasActivation()) this.setStatus('ready');
        // Locked: drop rather than queue, so nothing old plays once voice is enabled.
        if (this.status === 'locked') return false;
        this.queue.push({
            text,
            voice,
            lang,
            volume,
            rate
        });
        if (this.queue.length > MAX_QUEUE) this.queue.splice(0, this.queue.length - MAX_QUEUE);
        this.drain();
    }
    clear() {
        this.queue = [];
        try {
            if (speechSupported()) window.speechSynthesis.cancel();
        } catch  {}
        this.busy = false;
    }
    drain() {
        if (this.busy || !this.queue.length || this.status === 'locked' || this.status === 'unsupported') return;
        const item = this.queue.shift();
        this.busy = true;
        let started = false;
        let finished = false;
        const finish = ()=>{
            if (finished) return;
            finished = true;
            this.busy = false;
            setTimeout(()=>this.drain(), 250);
        };
        try {
            const utterance = new window.SpeechSynthesisUtterance(item.text);
            if (item.voice) utterance.voice = item.voice;
            utterance.lang = item.voice?.lang || item.lang;
            utterance.volume = Math.min(1, Math.max(0, item.volume));
            utterance.rate = Math.min(2, Math.max(0.5, item.rate));
            utterance.onstart = ()=>{
                started = true;
                if (this.status !== 'ready') this.setStatus('ready');
            };
            utterance.onend = finish;
            utterance.onerror = (event)=>{
                if (event?.error === 'not-allowed') this.setStatus('blocked');
                finish();
            };
            window.speechSynthesis.speak(utterance);
            setTimeout(()=>{
                if (started || finished) return;
                // Never started: autoplay policy or a stuck engine.
                try {
                    window.speechSynthesis.cancel();
                } catch  {}
                this.setStatus(this.hasActivation() ? 'blocked' : 'locked');
                finish();
            }, START_TIMEOUT_MS);
        } catch  {
            this.setStatus('blocked');
            finish();
        }
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DEFAULT_DEVICE",
    ()=>DEFAULT_DEVICE,
    "NotificationProvider",
    ()=>NotificationProvider,
    "TONE_CLASSES",
    ()=>TONE_CLASSES,
    "ToneIcon",
    ()=>ToneIcon,
    "effectiveSettings",
    ()=>effectiveSettings,
    "inQuietHours",
    ()=>inQuietHours,
    "portalHref",
    ()=>portalHref,
    "useNotifications",
    ()=>useNotifications
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$down$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowDownLeft$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/arrow-down-left.js [app-client] (ecmascript) <export default as ArrowDownLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/arrow-up-right.js [app-client] (ecmascript) <export default as ArrowUpRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Circle$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/circle.js [app-client] (ecmascript) <export default as Circle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/x.js [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/authed-fetch.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/notification-speech.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$speech$2d$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/notifications/speech-engine.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
/**
 * Live transaction notifications for the staff shell.
 *
 * Delivery: a streamed fetch of /api/notifications/stream (server-sent
 * events), reconnecting from the last id seen. After repeated failures it
 * falls back to polling, then retries the stream. Only events that are both
 * new to this session and fresh (under FRESH_MS old) are announced, and each
 * id is announced once per device, so refreshes, reconnects and page changes
 * never replay history. Only one tab per device speaks (Web Locks).
 */ const NotificationContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
const useNotifications = ()=>{
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(NotificationContext);
};
_s(useNotifications, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
const DEVICE_KEY = 'shop99_notify_device';
const ANNOUNCED_KEY = 'shop99_notify_announced';
const FRESH_MS = 90 * 1000;
const POLL_MS = 5000;
const POLL_WINDOW_MS = 60 * 1000;
const READY_TIMEOUT_MS = 10 * 1000;
const RECENT_LIMIT = 30;
const DEFAULT_DEVICE = {
    muted: false,
    voice: 'inherit',
    sound: 'inherit',
    visual: 'inherit',
    volume: null,
    rate: null,
    language: null,
    voiceName: null
};
const sleep = (ms)=>new Promise((resolve)=>setTimeout(resolve, ms));
function readDevice() {
    try {
        return {
            ...DEFAULT_DEVICE,
            ...JSON.parse(localStorage.getItem(DEVICE_KEY) || '{}')
        };
    } catch  {
        return {
            ...DEFAULT_DEVICE
        };
    }
}
function claimAnnouncement(id) {
    try {
        const seen = JSON.parse(localStorage.getItem(ANNOUNCED_KEY) || '[]');
        if (seen.includes(id)) return false;
        seen.push(id);
        localStorage.setItem(ANNOUNCED_KEY, JSON.stringify(seen.slice(-300)));
        return true;
    } catch  {
        return true;
    }
}
function kathmanduMinutes(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).formatToParts(date);
    const get = (type)=>Number(parts.find((part)=>part.type === type)?.value || 0);
    return get('hour') % 24 * 60 + get('minute');
}
const toMinutes = (time)=>{
    const [h, m] = String(time).split(':').map(Number);
    return h * 60 + m;
};
function inQuietHours(quiet, date = new Date()) {
    if (!quiet?.enabled) return false;
    const now = kathmanduMinutes(date);
    const start = toMinutes(quiet.start);
    const end = toMinutes(quiet.end);
    if (start === end) return false;
    return start < end ? now >= start && now < end : now >= start || now < end;
}
function effectiveSettings(config, device) {
    if (!config) return null;
    const pick = (key)=>device[key] === 'on' ? true : device[key] === 'off' ? false : Boolean(config[key]);
    return {
        ...config,
        voice: !device.muted && pick('voice'),
        sound: !device.muted && pick('sound'),
        visual: pick('visual'),
        volume: device.volume ?? config.volume,
        rate: device.rate ?? config.rate,
        language: device.language || config.language,
        voiceName: device.voiceName ?? config.voiceName
    };
}
// Cashier screens use their own copies of these pages.
const CASHIER_ROUTES = [
    [
        '/admin/retail-sales-history',
        '/cashier/retail-sales-history'
    ],
    [
        '/admin/retail-online-orders',
        '/cashier/retail-online-orders'
    ],
    [
        '/admin/expenses',
        '/cashier/expenses'
    ]
];
function portalHref(link, portal) {
    if (!link) return null;
    if (portal !== 'cashier') return link;
    const match = CASHIER_ROUTES.find(([admin])=>link === admin || link.startsWith(`${admin}/`) || link.startsWith(`${admin}?`));
    return match ? link.replace(match[0], match[1]) : null;
}
async function getJson(url, options) {
    const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authedRequest"])(url, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}
function NotificationProvider({ children, portal = 'admin' }) {
    _s1();
    const [items, setItems] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [unread, setUnread] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [kinds, setKinds] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [config, setConfig] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [connection, setConnection] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('connecting');
    const [voiceStatus, setVoiceStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('locked');
    const [device, setDeviceState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(DEFAULT_DEVICE);
    const [toasts, setToasts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const cursorRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    const seenRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(new Set());
    const configRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const deviceRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(DEFAULT_DEVICE);
    const announcerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const leaderRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(false);
    const effective = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "NotificationProvider.useMemo[effective]": ()=>effectiveSettings(config, device)
    }["NotificationProvider.useMemo[effective]"], [
        config,
        device
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "NotificationProvider.useEffect": ()=>{
            const stored = readDevice();
            deviceRef.current = stored;
            const frame = requestAnimationFrame({
                "NotificationProvider.useEffect.frame": ()=>setDeviceState(stored)
            }["NotificationProvider.useEffect.frame"]);
            announcerRef.current = new __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$speech$2d$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Announcer"](setVoiceStatus);
            const initial = announcerRef.current.status;
            const statusFrame = requestAnimationFrame({
                "NotificationProvider.useEffect.statusFrame": ()=>setVoiceStatus(initial)
            }["NotificationProvider.useEffect.statusFrame"]);
            // Any first click or key press satisfies the browser's autoplay rule.
            const unlock = {
                "NotificationProvider.useEffect.unlock": ()=>announcerRef.current?.unlock()
            }["NotificationProvider.useEffect.unlock"];
            window.addEventListener('pointerdown', unlock, {
                once: true
            });
            window.addEventListener('keydown', unlock, {
                once: true
            });
            // One speaking tab per device; the others stay quiet but still show toasts.
            let release = null;
            if (navigator.locks?.request) {
                navigator.locks.request('shop99-soundbox', {
                    "NotificationProvider.useEffect": ()=>new Promise({
                            "NotificationProvider.useEffect": (resolve)=>{
                                leaderRef.current = true;
                                release = resolve;
                            }
                        }["NotificationProvider.useEffect"])
                }["NotificationProvider.useEffect"]).catch({
                    "NotificationProvider.useEffect": ()=>{}
                }["NotificationProvider.useEffect"]);
            } else {
                leaderRef.current = true;
            }
            return ({
                "NotificationProvider.useEffect": ()=>{
                    cancelAnimationFrame(frame);
                    cancelAnimationFrame(statusFrame);
                    window.removeEventListener('pointerdown', unlock);
                    window.removeEventListener('keydown', unlock);
                    announcerRef.current?.clear();
                    release?.();
                    leaderRef.current = false;
                }
            })["NotificationProvider.useEffect"];
        }
    }["NotificationProvider.useEffect"], []);
    const setDevice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[setDevice]": (change)=>{
            const next = {
                ...deviceRef.current,
                ...change
            };
            deviceRef.current = next;
            setDeviceState(next);
            try {
                localStorage.setItem(DEVICE_KEY, JSON.stringify(next));
            } catch  {}
            if (next.muted) announcerRef.current?.clear();
        }
    }["NotificationProvider.useCallback[setDevice]"], []);
    const dismissToast = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[dismissToast]": (id)=>setToasts({
                "NotificationProvider.useCallback[dismissToast]": (list)=>list.filter({
                        "NotificationProvider.useCallback[dismissToast]": (toast)=>toast.id !== id
                    }["NotificationProvider.useCallback[dismissToast]"])
            }["NotificationProvider.useCallback[dismissToast]"])
    }["NotificationProvider.useCallback[dismissToast]"], []);
    const speak = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[speak]": async (event, settings)=>{
            const voices = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$speech$2d$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadVoices"])();
            const choice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$speech$2d$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chooseVoice"])(voices, settings.language, settings.voiceName);
            const text = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["renderAnnouncement"])(event, {
                language: choice.language,
                custom: settings.formats
            });
            announcerRef.current?.say(text, {
                voice: choice.voice,
                lang: choice.voice?.lang || 'en-IN',
                volume: settings.volume,
                rate: settings.rate
            });
        }
    }["NotificationProvider.useCallback[speak]"], []);
    /** Toast, chime and voice for one fresh event, within every preference. */ const present = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[present]": (event)=>{
            try {
                const settings = effectiveSettings(configRef.current, deviceRef.current);
                if (!settings) return;
                if (settings.visual) {
                    setToasts({
                        "NotificationProvider.useCallback[present]": (list)=>[
                                {
                                    ...event,
                                    toastId: `${event.id}`
                                },
                                ...list.filter({
                                    "NotificationProvider.useCallback[present]": (toast)=>toast.id !== event.id
                                }["NotificationProvider.useCallback[present]"])
                            ].slice(0, 4)
                    }["NotificationProvider.useCallback[present]"]);
                    setTimeout({
                        "NotificationProvider.useCallback[present]": ()=>setToasts({
                                "NotificationProvider.useCallback[present]": (list)=>list.filter({
                                        "NotificationProvider.useCallback[present]": (toast)=>toast.id !== event.id
                                    }["NotificationProvider.useCallback[present]"])
                            }["NotificationProvider.useCallback[present]"])
                    }["NotificationProvider.useCallback[present]"], 8000);
                }
                if (!leaderRef.current || inQuietHours(settings.quiet)) return;
                const groups = String(event.payment_method || '').split('+').filter(Boolean).map(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["methodGroup"]);
                const methodAllowed = !groups.length || groups.some({
                    "NotificationProvider.useCallback[present]": (group)=>settings.methods?.[group] !== false
                }["NotificationProvider.useCallback[present]"]);
                const kindAllowed = settings.speakKinds?.includes(event.kind);
                if (!methodAllowed || !kindAllowed || !settings.voice && !settings.sound) return;
                if (!claimAnnouncement(event.id)) return;
                if (settings.sound) (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$speech$2d$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["playChime"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["directionTone"])(event.direction), settings.volume);
                if (settings.voice) speak(event, settings);
            } catch  {}
        }
    }["NotificationProvider.useCallback[present]"], [
        speak
    ]);
    const receive = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[receive]": (incoming, { live })=>{
            const fresh = [];
            for (const item of incoming){
                if (item.id > cursorRef.current) cursorRef.current = item.id;
                if (seenRef.current.has(item.id)) continue;
                seenRef.current.add(item.id);
                fresh.push(item);
            }
            if (!fresh.length) return;
            setItems({
                "NotificationProvider.useCallback[receive]": (list)=>[
                        ...fresh
                    ].sort({
                        "NotificationProvider.useCallback[receive]": (a, b)=>b.id - a.id
                    }["NotificationProvider.useCallback[receive]"]).concat(list.filter({
                        "NotificationProvider.useCallback[receive]": (item)=>!fresh.some({
                                "NotificationProvider.useCallback[receive]": (f)=>f.id === item.id
                            }["NotificationProvider.useCallback[receive]"])
                    }["NotificationProvider.useCallback[receive]"])).slice(0, RECENT_LIMIT)
            }["NotificationProvider.useCallback[receive]"]);
            if (!live) return;
            for (const item of fresh.sort({
                "NotificationProvider.useCallback[receive]": (a, b)=>a.id - b.id
            }["NotificationProvider.useCallback[receive]"])){
                if (Date.now() - Date.parse(item.occurred_at) < FRESH_MS) present(item);
            }
        }
    }["NotificationProvider.useCallback[receive]"], [
        present
    ]);
    const load = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[load]": async ()=>{
            const data = await getJson(`/api/notifications?limit=${RECENT_LIMIT}`);
            configRef.current = data.config;
            setConfig(data.config);
            setKinds(data.kinds || []);
            setUnread(data.unread || 0);
            // History is shown, never announced.
            for (const item of data.items || [])seenRef.current.add(item.id);
            setItems(data.items || []);
            cursorRef.current = Math.max(cursorRef.current, Number(data.latestId) || 0);
        }
    }["NotificationProvider.useCallback[load]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "NotificationProvider.useEffect": ()=>{
            let stopped = false;
            let abort = null;
            const handleFrame = {
                "NotificationProvider.useEffect.handleFrame": (raw, markReady)=>{
                    let event = 'message';
                    let data = '';
                    for (const line of raw.split('\n')){
                        if (line.startsWith('event:')) event = line.slice(6).trim();
                        else if (line.startsWith('data:')) data += line.slice(5).trim();
                    }
                    if (!data) return;
                    let payload;
                    try {
                        payload = JSON.parse(data);
                    } catch  {
                        return;
                    }
                    if (event === 'ready') {
                        markReady();
                        if (typeof payload.unread === 'number') setUnread(payload.unread);
                    }
                    if (event === 'notifications') {
                        receive(payload.items || [], {
                            live: true
                        });
                        if (typeof payload.unread === 'number') setUnread(payload.unread);
                    }
                    if (payload.cursor > cursorRef.current) cursorRef.current = payload.cursor;
                }
            }["NotificationProvider.useEffect.handleFrame"];
            const stream = {
                "NotificationProvider.useEffect.stream": async ()=>{
                    abort = new AbortController();
                    let ready = false;
                    const timer = setTimeout({
                        "NotificationProvider.useEffect.stream.timer": ()=>{
                            if (!ready) abort.abort();
                        }
                    }["NotificationProvider.useEffect.stream.timer"], READY_TIMEOUT_MS);
                    try {
                        const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authedRequest"])(`/api/notifications/stream?after=${cursorRef.current}`, {
                            signal: abort.signal,
                            headers: {
                                Accept: 'text/event-stream'
                            }
                        });
                        if (!response.ok || !response.body) throw new Error(`stream ${response.status}`);
                        const reader = response.body.getReader();
                        const decoder = new TextDecoder();
                        let buffer = '';
                        for(;;){
                            const { done, value } = await reader.read();
                            if (done) break;
                            buffer += decoder.decode(value, {
                                stream: true
                            });
                            let index;
                            while((index = buffer.indexOf('\n\n')) >= 0){
                                const frame = buffer.slice(0, index);
                                buffer = buffer.slice(index + 2);
                                handleFrame(frame, {
                                    "NotificationProvider.useEffect.stream": ()=>{
                                        ready = true;
                                        setConnection('live');
                                    }
                                }["NotificationProvider.useEffect.stream"]);
                            }
                        }
                        if (!ready) throw new Error('stream closed before ready');
                    } finally{
                        clearTimeout(timer);
                    }
                }
            }["NotificationProvider.useEffect.stream"];
            const poll = {
                "NotificationProvider.useEffect.poll": async ()=>{
                    try {
                        const data = await getJson(`/api/notifications?after=${cursorRef.current}&limit=50`);
                        receive(data.items || [], {
                            live: true
                        });
                        setUnread(data.unread || 0);
                        setConnection('polling');
                    } catch  {
                        setConnection('offline');
                    }
                }
            }["NotificationProvider.useEffect.poll"];
            ({
                "NotificationProvider.useEffect": async ()=>{
                    let failures = 0;
                    while(!stopped){
                        try {
                            if (!configRef.current) await load();
                            await stream();
                            failures = 0; // a normal end: reconnect straight away from the cursor
                        } catch  {
                            if (stopped) break;
                            failures += 1;
                            setConnection(failures >= 3 ? 'polling' : 'reconnecting');
                        }
                        if (stopped) break;
                        if (failures >= 3) {
                            const until = Date.now() + POLL_WINDOW_MS;
                            while(!stopped && Date.now() < until){
                                await poll();
                                await sleep(POLL_MS);
                            }
                            failures = 1;
                        } else if (failures > 0) {
                            await sleep(Math.min(30000, 1000 * 2 ** failures));
                        }
                    }
                }
            })["NotificationProvider.useEffect"]();
            const wake = {
                "NotificationProvider.useEffect.wake": ()=>abort?.abort()
            }["NotificationProvider.useEffect.wake"];
            window.addEventListener('online', wake);
            return ({
                "NotificationProvider.useEffect": ()=>{
                    stopped = true;
                    abort?.abort();
                    window.removeEventListener('online', wake);
                }
            })["NotificationProvider.useEffect"];
        }
    }["NotificationProvider.useEffect"], [
        load,
        receive
    ]);
    const markRead = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[markRead]": async (ids)=>{
            const list = ids.filter({
                "NotificationProvider.useCallback[markRead].list": (id)=>items.some({
                        "NotificationProvider.useCallback[markRead].list": (item)=>item.id === id && !item.read
                    }["NotificationProvider.useCallback[markRead].list"])
            }["NotificationProvider.useCallback[markRead].list"]);
            if (!list.length) return;
            setItems({
                "NotificationProvider.useCallback[markRead]": (current)=>current.map({
                        "NotificationProvider.useCallback[markRead]": (item)=>list.includes(item.id) ? {
                                ...item,
                                read: true
                            } : item
                    }["NotificationProvider.useCallback[markRead]"])
            }["NotificationProvider.useCallback[markRead]"]);
            setUnread({
                "NotificationProvider.useCallback[markRead]": (count)=>Math.max(0, count - list.length)
            }["NotificationProvider.useCallback[markRead]"]);
            try {
                const data = await getJson('/api/notifications', {
                    method: 'POST',
                    body: JSON.stringify({
                        ids: list
                    })
                });
                setUnread(data.unread);
            } catch  {}
        }
    }["NotificationProvider.useCallback[markRead]"], [
        items
    ]);
    const markAllRead = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[markAllRead]": async ()=>{
            setItems({
                "NotificationProvider.useCallback[markAllRead]": (current)=>current.map({
                        "NotificationProvider.useCallback[markAllRead]": (item)=>({
                                ...item,
                                read: true
                            })
                    }["NotificationProvider.useCallback[markAllRead]"])
            }["NotificationProvider.useCallback[markAllRead]"]);
            setUnread(0);
            try {
                const data = await getJson('/api/notifications', {
                    method: 'POST',
                    body: JSON.stringify({
                        all: true
                    })
                });
                setUnread(data.unread);
            } catch  {}
        }
    }["NotificationProvider.useCallback[markAllRead]"], []);
    const enableVoice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[enableVoice]": async ()=>{
            if (deviceRef.current.muted) setDevice({
                muted: false
            });
            await announcerRef.current?.unlock();
        }
    }["NotificationProvider.useCallback[enableVoice]"], [
        setDevice
    ]);
    /** Speak a sample right now, ignoring quiet hours and per-type rules. */ const testAnnouncement = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "NotificationProvider.useCallback[testAnnouncement]": async (event, overrides = {})=>{
            await announcerRef.current?.unlock();
            const settings = {
                ...effectiveSettings(configRef.current, deviceRef.current),
                ...overrides
            };
            if (settings.sound) (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$speech$2d$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["playChime"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["directionTone"])(event.direction), settings.volume);
            await speak(event, settings);
        }
    }["NotificationProvider.useCallback[testAnnouncement]"], [
        speak
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "NotificationProvider.useMemo[value]": ()=>({
                items,
                unread,
                kinds,
                config,
                effective,
                connection,
                voiceStatus,
                device,
                setDevice,
                enableVoice,
                markRead,
                markAllRead,
                testAnnouncement,
                portal,
                href: ({
                    "NotificationProvider.useMemo[value]": (link)=>portalHref(link, portal)
                })["NotificationProvider.useMemo[value]"],
                reload: load,
                voiceSupported: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$speech$2d$engine$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["speechSupported"])()
            })
    }["NotificationProvider.useMemo[value]"], [
        items,
        unread,
        kinds,
        config,
        effective,
        connection,
        voiceStatus,
        device,
        setDevice,
        enableVoice,
        markRead,
        markAllRead,
        testAnnouncement,
        portal,
        load
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(NotificationContext.Provider, {
        value: value,
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2",
                "aria-live": "polite",
                "aria-atomic": "false",
                children: toasts.map((toast)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(NotificationToast, {
                        event: toast,
                        href: portalHref(toast.link, portal),
                        onClose: ()=>dismissToast(toast.id),
                        onOpen: ()=>markRead([
                                toast.id
                            ])
                    }, toast.toastId, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                        lineNumber: 348,
                        columnNumber: 30
                    }, this))
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                lineNumber: 347,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
        lineNumber: 345,
        columnNumber: 10
    }, this);
}
_s1(NotificationProvider, "U3FfQIBPESzPoUschOongasDAEY=");
_c = NotificationProvider;
function ToneIcon({ direction, className = 'h-4 w-4' }) {
    const tone = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["directionTone"])(direction);
    if (tone === 'in') return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$down$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowDownLeft$3e$__["ArrowDownLeft"], {
        className: className,
        "aria-label": "Money in"
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
        lineNumber: 355,
        columnNumber: 29
    }, this);
    if (tone === 'out') return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__["ArrowUpRight"], {
        className: className,
        "aria-label": "Money out"
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
        lineNumber: 356,
        columnNumber: 30
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Circle$3e$__["Circle"], {
        className: className,
        "aria-label": "No money moved"
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
        lineNumber: 357,
        columnNumber: 10
    }, this);
}
_c1 = ToneIcon;
const TONE_CLASSES = {
    in: {
        chip: 'bg-emerald-50 text-emerald-700',
        amount: 'text-emerald-700',
        bar: 'bg-emerald-500'
    },
    out: {
        chip: 'bg-red-50 text-red-700',
        amount: 'text-red-700',
        bar: 'bg-red-500'
    },
    neutral: {
        chip: 'bg-gray-100 text-gray-600',
        amount: 'text-gray-700',
        bar: 'bg-gray-400'
    }
};
function NotificationToast({ event, href, onClose, onOpen }) {
    const tone = TONE_CLASSES[(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["directionTone"])(event.direction)];
    const sign = event.direction === 'in' ? '+' : event.direction === 'out' ? '−' : '';
    const body = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: `grid h-9 w-9 shrink-0 place-items-center rounded-full ${tone.chip}`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ToneIcon, {
                    direction: event.direction
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                    lineNumber: 370,
                    columnNumber: 92
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                lineNumber: 370,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "min-w-0 flex-1",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "block truncate text-sm font-semibold text-gray-900",
                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventTitle"])(event)
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                        lineNumber: 372,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "block truncate text-xs text-gray-500",
                        children: [
                            event.reference,
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["methodLabel"])(event.payment_method),
                            event.actor_name
                        ].filter(Boolean).join(' · ')
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                        lineNumber: 373,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                lineNumber: 371,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: `shrink-0 text-sm font-semibold tabular-nums ${tone.amount}`,
                children: [
                    sign,
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatNpr"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayCents"])(event))
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                lineNumber: 375,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        role: "status",
        className: "pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-xl border border-gray-200 bg-white py-3 pl-4 pr-9 shadow-lg",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: `absolute inset-y-0 left-0 w-1 ${tone.bar}`,
                "aria-hidden": true
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                lineNumber: 378,
                columnNumber: 5
            }, this),
            href ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: href,
                onClick: onOpen,
                className: "flex min-w-0 flex-1 items-center gap-3",
                children: body
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                lineNumber: 379,
                columnNumber: 13
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex min-w-0 flex-1 items-center gap-3",
                children: body
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                lineNumber: 379,
                columnNumber: 115
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                onClick: onClose,
                "aria-label": "Dismiss notification",
                className: "absolute right-2 top-2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                    className: "h-3.5 w-3.5",
                    "aria-hidden": true
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                    lineNumber: 380,
                    columnNumber: 178
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
                lineNumber: 380,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx",
        lineNumber: 377,
        columnNumber: 10
    }, this);
}
_c2 = NotificationToast;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "NotificationProvider");
__turbopack_context__.k.register(_c1, "ToneIcon");
__turbopack_context__.k.register(_c2, "NotificationToast");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "NotificationBell",
    ()=>NotificationBell,
    "NotificationRow",
    ()=>NotificationRow,
    "SoundboxToggle",
    ()=>SoundboxToggle,
    "timeAgo",
    ()=>timeAgo
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bell$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/bell.js [app-client] (ecmascript) <export default as Bell>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCheck$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/check-check.js [app-client] (ecmascript) <export default as CheckCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/volume-2.js [app-client] (ecmascript) <export default as Volume2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__VolumeX$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/volume-x.js [app-client] (ecmascript) <export default as VolumeX>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wifi$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wifi$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/wifi.js [app-client] (ecmascript) <export default as Wifi>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wifi$2d$off$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__WifiOff$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/wifi-off.js [app-client] (ecmascript) <export default as WifiOff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/notification-speech.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
const CONNECTION_TEXT = {
    live: 'Live',
    connecting: 'Connecting…',
    reconnecting: 'Reconnecting…',
    polling: 'Live updates every few seconds',
    offline: 'Offline, retrying'
};
const VOICE_TEXT = {
    ready: null,
    locked: 'Voice is waiting for you to enable it in this browser.',
    blocked: 'This browser blocked voice playback. Click to enable it.',
    unsupported: 'This browser cannot speak announcements.'
};
function timeAgo(iso) {
    const seconds = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
    if (seconds < 45) return 'just now';
    if (seconds < 3600) return `${Math.round(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} h ago`;
    return new Date(iso).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        timeZone: 'Asia/Kathmandu'
    });
}
function NotificationRow({ event, href, onOpen, compact = false }) {
    const tone = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TONE_CLASSES"][(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["directionTone"])(event.direction)];
    const sign = event.direction === 'in' ? '+' : event.direction === 'out' ? '−' : '';
    const content = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: `mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${tone.chip}`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ToneIcon"], {
                    direction: event.direction,
                    className: "h-3.5 w-3.5"
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                    lineNumber: 31,
                    columnNumber: 99
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                lineNumber: 31,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "min-w-0 flex-1",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-baseline justify-between gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: `truncate text-sm ${event.read ? 'font-medium text-gray-700' : 'font-semibold text-gray-900'}`,
                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["eventTitle"])(event)
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                lineNumber: 34,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: `shrink-0 text-sm font-semibold tabular-nums ${tone.amount}`,
                                children: [
                                    sign,
                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatNpr"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayCents"])(event))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                lineNumber: 35,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                        lineNumber: 33,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "mt-0.5 block truncate text-xs text-gray-500",
                        children: [
                            event.reference,
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["methodLabel"])(event.payment_method),
                            compact ? null : event.actor_name,
                            timeAgo(event.occurred_at)
                        ].filter(Boolean).join(' · ')
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                        lineNumber: 37,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                lineNumber: 32,
                columnNumber: 5
            }, this),
            !event.read && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-500",
                "aria-label": "Unread"
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                lineNumber: 41,
                columnNumber: 21
            }, this)
        ]
    }, void 0, true);
    const className = `flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left ${event.read ? '' : 'bg-indigo-50/40'} hover:bg-gray-50`;
    return href ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
        href: href,
        onClick: onOpen,
        className: className,
        children: content
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
        lineNumber: 45,
        columnNumber: 7
    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        type: "button",
        onClick: onOpen,
        className: className,
        children: content
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
        lineNumber: 46,
        columnNumber: 7
    }, this);
}
_c = NotificationRow;
function NotificationBell() {
    _s();
    const notifications = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotifications"])();
    const [open, setOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const panelRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "NotificationBell.useEffect": ()=>{
            if (!open) return undefined;
            const outside = {
                "NotificationBell.useEffect.outside": (event)=>{
                    if (!panelRef.current?.contains(event.target)) setOpen(false);
                }
            }["NotificationBell.useEffect.outside"];
            const escape = {
                "NotificationBell.useEffect.escape": (event)=>{
                    if (event.key === 'Escape') setOpen(false);
                }
            }["NotificationBell.useEffect.escape"];
            document.addEventListener('pointerdown', outside);
            document.addEventListener('keydown', escape);
            return ({
                "NotificationBell.useEffect": ()=>{
                    document.removeEventListener('pointerdown', outside);
                    document.removeEventListener('keydown', escape);
                }
            })["NotificationBell.useEffect"];
        }
    }["NotificationBell.useEffect"], [
        open
    ]);
    if (!notifications) return null;
    const { items, unread, connection, markRead, markAllRead, href, portal, kinds } = notifications;
    if (!kinds.length && connection !== 'connecting') return null;
    const historyHref = portal === 'cashier' ? '/cashier/notifications' : '/admin/notifications';
    const live = connection === 'live' || connection === 'polling';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: panelRef,
        className: "relative",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                className: "erp-icon-button relative",
                onClick: ()=>setOpen((value)=>!value),
                "aria-expanded": open,
                "aria-haspopup": "dialog",
                "aria-label": unread ? `Notifications, ${unread} unread` : 'Notifications',
                title: "Notifications",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bell$3e$__["Bell"], {
                        "aria-hidden": true
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                        lineNumber: 71,
                        columnNumber: 7
                    }, this),
                    unread > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "absolute -right-1 -top-1 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white tabular-nums",
                        children: unread > 99 ? '99+' : unread
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                        lineNumber: 72,
                        columnNumber: 22
                    }, this),
                    !live && connection !== 'connecting' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-amber-500",
                        "aria-hidden": true
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                        lineNumber: 73,
                        columnNumber: 48
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                lineNumber: 69,
                columnNumber: 5
            }, this),
            open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "dialog",
                "aria-label": "Notifications",
                className: "absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(26rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between gap-2 border-b border-gray-200 px-4 py-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm font-semibold text-gray-900",
                                        children: "Notifications"
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                        lineNumber: 78,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "flex items-center gap-1 text-xs text-gray-500",
                                        children: [
                                            live ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wifi$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wifi$3e$__["Wifi"], {
                                                className: "h-3 w-3 text-emerald-600",
                                                "aria-hidden": true
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                                lineNumber: 79,
                                                columnNumber: 80
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wifi$2d$off$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__WifiOff$3e$__["WifiOff"], {
                                                className: "h-3 w-3 text-amber-600",
                                                "aria-hidden": true
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                                lineNumber: 79,
                                                columnNumber: 140
                                            }, this),
                                            CONNECTION_TEXT[connection]
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                        lineNumber: 79,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                lineNumber: 77,
                                columnNumber: 9
                            }, this),
                            unread > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: markAllRead,
                                className: "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-100",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCheck$3e$__["CheckCheck"], {
                                        className: "h-3.5 w-3.5",
                                        "aria-hidden": true
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                        lineNumber: 81,
                                        columnNumber: 186
                                    }, this),
                                    "Mark all read"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                lineNumber: 81,
                                columnNumber: 24
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                        lineNumber: 76,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "max-h-[60vh] overflow-y-auto p-1.5",
                        children: items.length ? items.slice(0, 12).map((event)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(NotificationRow, {
                                event: event,
                                compact: true,
                                href: href(event.link),
                                onOpen: ()=>{
                                    markRead([
                                        event.id
                                    ]);
                                    if (href(event.link)) setOpen(false);
                                }
                            }, event.id, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                                lineNumber: 84,
                                columnNumber: 59
                            }, this)) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "px-4 py-8 text-center text-sm text-gray-500",
                            children: "No notifications yet. Sales, refunds and payments appear here as they happen."
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                            lineNumber: 86,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                        lineNumber: 83,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: historyHref,
                        onClick: ()=>setOpen(false),
                        className: "block border-t border-gray-200 px-4 py-2.5 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50",
                        children: "View all notifications"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                        lineNumber: 88,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                lineNumber: 75,
                columnNumber: 14
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
        lineNumber: 68,
        columnNumber: 10
    }, this);
}
_s(NotificationBell, "MNKPi8y+T7kJLs8QF34ZzR+WU28=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotifications"]
    ];
});
_c1 = NotificationBell;
function SoundboxToggle() {
    _s1();
    const notifications = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotifications"])();
    if (!notifications?.config || !notifications.kinds.length) return null;
    const { device, setDevice, voiceStatus, enableVoice, effective, voiceSupported } = notifications;
    const wantsVoice = Boolean(notifications.config.voice || notifications.config.sound) && !device.muted;
    const needsUnlock = wantsVoice && voiceSupported && (voiceStatus === 'locked' || voiceStatus === 'blocked');
    if (needsUnlock) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            type: "button",
            onClick: enableVoice,
            title: VOICE_TEXT[voiceStatus],
            className: "inline-flex h-[var(--erp-control-md)] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
                    className: "h-4 w-4",
                    "aria-hidden": true
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                    lineNumber: 106,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "hidden lg:inline",
                    children: "Enable voice announcements"
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                    lineNumber: 106,
                    columnNumber: 50
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "lg:hidden",
                    children: "Enable voice"
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
                    lineNumber: 106,
                    columnNumber: 118
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
            lineNumber: 104,
            columnNumber: 12
        }, this);
    }
    const muted = device.muted || !effective?.voice && !effective?.sound;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        type: "button",
        className: "erp-icon-button",
        onClick: ()=>device.muted ? enableVoice() : setDevice({
                muted: true
            }),
        "aria-pressed": device.muted,
        "aria-label": device.muted ? 'Unmute announcements on this device' : 'Mute announcements on this device',
        title: !voiceSupported && !device.muted ? VOICE_TEXT.unsupported : device.muted ? 'Announcements muted on this device' : 'Mute announcements',
        children: muted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__VolumeX$3e$__["VolumeX"], {
            "aria-hidden": true
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
            lineNumber: 113,
            columnNumber: 14
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
            "aria-hidden": true
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
            lineNumber: 113,
            columnNumber: 40
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx",
        lineNumber: 110,
        columnNumber: 10
    }, this);
}
_s1(SoundboxToggle, "sMJ90/kRxUkd0CXXcFpyH/UuKFg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotifications"]
    ];
});
_c2 = SoundboxToggle;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "NotificationRow");
__turbopack_context__.k.register(_c1, "NotificationBell");
__turbopack_context__.k.register(_c2, "SoundboxToggle");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AppShell
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/@radix-ui/react-dialog/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/activity.js [app-client] (ecmascript) <export default as Activity>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeftRight$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/arrow-left-right.js [app-client] (ecmascript) <export default as ArrowLeftRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/arrow-right-left.js [app-client] (ecmascript) <export default as ArrowRightLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$award$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Award$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/award.js [app-client] (ecmascript) <export default as Award>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$badge$2d$percent$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BadgePercent$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/badge-percent.js [app-client] (ecmascript) <export default as BadgePercent>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chart$2d$column$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BarChart3$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/chart-column.js [app-client] (ecmascript) <export default as BarChart3>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$banknote$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Banknote$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/banknote.js [app-client] (ecmascript) <export default as Banknote>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2d$ring$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BellRing$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/bell-ring.js [app-client] (ecmascript) <export default as BellRing>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/volume-2.js [app-client] (ecmascript) <export default as Volume2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/book-open.js [app-client] (ecmascript) <export default as BookOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$boxes$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Boxes$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/boxes.js [app-client] (ecmascript) <export default as Boxes>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$building$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Building2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/building-2.js [app-client] (ecmascript) <export default as Building2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$check$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarCheck2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/calendar-check-2.js [app-client] (ecmascript) <export default as CalendarCheck2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$clock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarClock$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/calendar-clock.js [app-client] (ecmascript) <export default as CalendarClock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$heart$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarHeart$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/calendar-heart.js [app-client] (ecmascript) <export default as CalendarHeart>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/chevron-down.js [app-client] (ecmascript) <export default as ChevronDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clipboard$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ClipboardCheck$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/clipboard-check.js [app-client] (ecmascript) <export default as ClipboardCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clipboard$2d$list$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ClipboardList$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/clipboard-list.js [app-client] (ecmascript) <export default as ClipboardList>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$coins$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Coins$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/coins.js [app-client] (ecmascript) <export default as Coins>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$command$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Command$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/command.js [app-client] (ecmascript) <export default as Command>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$contact$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Contact$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/contact.js [app-client] (ecmascript) <export default as Contact>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileSearch$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/file-search.js [app-client] (ecmascript) <export default as FileSearch>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/file-text.js [app-client] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/folder-open.js [app-client] (ecmascript) <export default as FolderOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$gauge$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Gauge$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/gauge.js [app-client] (ecmascript) <export default as Gauge>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/globe.js [app-client] (ecmascript) <export default as Globe>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$inbox$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Inbox$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/inbox.js [app-client] (ecmascript) <export default as Inbox>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$landmark$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Landmark$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/landmark.js [app-client] (ecmascript) <export default as Landmark>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/layout-dashboard.js [app-client] (ecmascript) <export default as LayoutDashboard>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plug$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plug$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/plug.js [app-client] (ecmascript) <export default as Plug>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/menu.js [app-client] (ecmascript) <export default as Menu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageCircle$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/message-circle.js [app-client] (ecmascript) <export default as MessageCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/package.js [app-client] (ecmascript) <export default as Package>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageCheck$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/package-check.js [app-client] (ecmascript) <export default as PackageCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PackagePlus$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/package-plus.js [app-client] (ecmascript) <export default as PackagePlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$piggy$2d$bank$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PiggyBank$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/piggy-bank.js [app-client] (ecmascript) <export default as PiggyBank>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/plus.js [app-client] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$printer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Printer$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/printer.js [app-client] (ecmascript) <export default as Printer>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/receipt.js [app-client] (ecmascript) <export default as Receipt>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ReceiptText$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/receipt-text.js [app-client] (ecmascript) <export default as ReceiptText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scale$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Scale$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/scale.js [app-client] (ecmascript) <export default as Scale>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scan$2d$barcode$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ScanBarcode$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/scan-barcode.js [app-client] (ecmascript) <export default as ScanBarcode>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scroll$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ScrollText$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/scroll-text.js [app-client] (ecmascript) <export default as ScrollText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/search.js [app-client] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Settings$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/settings.js [app-client] (ecmascript) <export default as Settings>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/shield-check.js [app-client] (ecmascript) <export default as ShieldCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$store$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Store$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/store.js [app-client] (ecmascript) <export default as Store>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$cart$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingCart$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/shopping-cart.js [app-client] (ecmascript) <export default as ShoppingCart>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sliders$2d$horizontal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__SlidersHorizontal$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.js [app-client] (ecmascript) <export default as SlidersHorizontal>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$tag$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Tag$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/tag.js [app-client] (ecmascript) <export default as Tag>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/trending-up.js [app-client] (ecmascript) <export default as TrendingUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$undo$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Undo2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/undo-2.js [app-client] (ecmascript) <export default as Undo2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/users.js [app-client] (ecmascript) <export default as Users>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/wallet.js [app-client] (ecmascript) <export default as Wallet>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2d$cards$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__WalletCards$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/wallet-cards.js [app-client] (ecmascript) <export default as WalletCards>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wrench$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wrench$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/wrench.js [app-client] (ecmascript) <export default as Wrench>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/x.js [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/moon.js [app-client] (ecmascript) <export default as Moon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/sun.js [app-client] (ecmascript) <export default as Sun>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$panel$2d$left$2d$close$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PanelLeftClose$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/panel-left-close.js [app-client] (ecmascript) <export default as PanelLeftClose>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$panel$2d$left$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PanelLeftOpen$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/panel-left-open.js [app-client] (ecmascript) <export default as PanelLeftOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-client] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2d$dot$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BellDot$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/bell-dot.js [app-client] (ecmascript) <export default as BellDot>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$commerce$2f$entity$2d$search$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/commerce/entity-search.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$cash$2d$count$2f$cash$2d$count$2d$gate$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/cash-count/cash-count-gate.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$ui$2f$logout$2d$button$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/ui/logout-button.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2d$context$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/auth-context.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$use$2d$capabilities$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/use-capabilities.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/authed-fetch.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$staff$2d$access$2d$policy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/staff-access-policy.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$erp$2f$keyboard$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/erp/keyboard.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$support$2f$support$2d$widget$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/support/support-widget.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/notifications/notification-provider.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$bell$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/notifications/notification-bell.jsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
/*
 * Monochrome professional navigation: neutral rows, uppercase group labels,
 * one accent for the active page. Colour is reserved for status, not
 * decoration. Collapses to a 5rem icon rail.
 */ const SHOP_LOGO = '/storefront/99-shop-by-shahana-logo.jpg';
// Entries without `items` render as standalone rows, as in the reference.
// `advanced` items stay out of the everyday menu until "Show all tools" is on;
// they are still reachable from Ctrl+K search and stay visible while open.
const adminNav = [
    {
        name: 'Dashboard',
        href: '/admin/dashboard',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
    },
    {
        name: 'Billing',
        href: '/admin/billing',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__["Receipt"]
    },
    {
        name: 'Needs attention',
        href: '/admin/retail-attention',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2d$ring$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BellRing$3e$__["BellRing"]
    },
    {
        name: 'Notifications',
        href: '/admin/notifications',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2d$dot$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BellDot$3e$__["BellDot"]
    },
    {
        name: 'Sell',
        items: [
            {
                name: 'Sales',
                href: '/admin/retail-sales-history',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ReceiptText$3e$__["ReceiptText"]
            },
            {
                name: 'Returns',
                href: '/admin/retail-returns',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$undo$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Undo2$3e$__["Undo2"]
            },
            {
                name: 'Online orders',
                href: '/admin/retail-online-orders',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$inbox$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Inbox$3e$__["Inbox"],
                permission: 'retail_online_orders.view'
            },
            {
                name: 'Transactions',
                href: '/admin/retail-transactions',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__["ArrowRightLeft"],
                advanced: true
            }
        ]
    },
    // Products is the hub: labels, variants and the bulk editor open from there.
    {
        name: 'Catalog',
        items: [
            {
                name: 'Products',
                href: '/admin/products',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__["Package"]
            },
            {
                name: 'Categories & brands',
                href: '/admin/products/setup',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"]
            },
            {
                name: 'Offers & bundles',
                href: '/admin/retail-promotions',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$badge$2d$percent$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BadgePercent$3e$__["BadgePercent"]
            },
            {
                name: 'Special prices',
                href: '/admin/products/pricing',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$tag$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Tag$3e$__["Tag"],
                advanced: true
            }
        ]
    },
    {
        name: 'Inventory',
        items: [
            {
                name: 'Stock',
                href: '/admin/retail-inventory',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$boxes$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Boxes$3e$__["Boxes"]
            },
            {
                name: 'Movements',
                href: '/admin/retail-inventory-movements',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clipboard$2d$list$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ClipboardList$3e$__["ClipboardList"],
                advanced: true
            },
            {
                name: 'Counts',
                href: '/admin/retail-stock-counts',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clipboard$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ClipboardCheck$3e$__["ClipboardCheck"]
            },
            {
                name: 'Transfers',
                href: '/admin/retail-transfers',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeftRight$3e$__["ArrowLeftRight"],
                advanced: true
            },
            {
                name: 'Tracking',
                href: '/admin/retail-inventory-tracking',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scan$2d$barcode$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ScanBarcode$3e$__["ScanBarcode"],
                advanced: true
            },
            {
                name: 'Adjustments',
                href: '/admin/retail-inventory-ops',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sliders$2d$horizontal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__SlidersHorizontal$3e$__["SlidersHorizontal"],
                advanced: true
            },
            {
                name: 'Replenishment',
                href: '/admin/retail-replenishment',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PackagePlus$3e$__["PackagePlus"],
                advanced: true
            },
            {
                name: 'Stock reports',
                href: '/admin/retail-inventory-reports',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$gauge$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Gauge$3e$__["Gauge"]
            }
        ]
    },
    {
        name: 'Purchasing',
        items: [
            {
                name: 'Suppliers',
                href: '/admin/retail-suppliers',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$building$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Building2$3e$__["Building2"]
            },
            {
                name: 'Purchase orders',
                href: '/admin/retail-purchase-orders',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$cart$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingCart$3e$__["ShoppingCart"],
                advanced: true
            },
            {
                name: 'Purchases',
                href: '/admin/retail-goods-receipts',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageCheck$3e$__["PackageCheck"]
            },
            {
                name: 'Purchase returns',
                href: '/admin/retail-purchase-returns',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$undo$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Undo2$3e$__["Undo2"],
                advanced: true
            },
            {
                name: 'Payables',
                href: '/admin/accounts-payable',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__["Receipt"],
                advanced: true
            }
        ]
    },
    {
        name: 'Customers',
        items: [
            {
                name: 'Customers',
                href: '/admin/retail-customers',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"]
            },
            {
                name: 'Receivables',
                href: '/admin/retail-receivables',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__["Receipt"]
            },
            {
                name: 'Payment reminders',
                href: '/admin/retail-reminders',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageCircle$3e$__["MessageCircle"],
                advanced: true
            },
            {
                name: 'Loyalty program',
                href: '/admin/retail-loyalty',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$award$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Award$3e$__["Award"],
                advanced: true
            },
            {
                name: 'After-sales',
                href: '/admin/retail-after-sales',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wrench$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wrench$3e$__["Wrench"],
                advanced: true
            }
        ]
    },
    {
        name: 'Finance',
        items: [
            {
                name: 'Finance overview',
                href: '/admin/retail-finance',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$gauge$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Gauge$3e$__["Gauge"],
                advanced: true
            },
            {
                name: 'Registers & cash',
                href: '/admin/retail-registers',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$clock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarClock$3e$__["CalendarClock"]
            },
            {
                name: 'Cash variance review',
                href: '/admin/retail-cash-variances',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$banknote$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Banknote$3e$__["Banknote"],
                roles: [
                    'admin',
                    'manager'
                ],
                advanced: true
            },
            {
                name: 'Expenses',
                href: '/admin/expenses',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__["Wallet"]
            },
            {
                name: 'Expense categories',
                href: '/admin/expense-categories',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"],
                advanced: true
            },
            {
                name: 'Business funding',
                href: '/admin/business-funding',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$piggy$2d$bank$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PiggyBank$3e$__["PiggyBank"],
                advanced: true
            },
            {
                name: 'Savings & deposits',
                href: '/admin/savings',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$piggy$2d$bank$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PiggyBank$3e$__["PiggyBank"],
                advanced: true
            },
            {
                name: 'Cash exchange',
                href: '/admin/cash-exchange',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__["ArrowRightLeft"],
                advanced: true
            }
        ]
    },
    {
        name: 'Accounting',
        items: [
            {
                name: 'Chart of accounts',
                href: '/admin/chart-of-accounts',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"],
                advanced: true
            },
            {
                name: 'General ledger',
                href: '/admin/general-ledger',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scroll$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ScrollText$3e$__["ScrollText"],
                advanced: true
            },
            {
                name: 'Cash book',
                href: '/admin/cash-book',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$coins$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Coins$3e$__["Coins"],
                advanced: true
            },
            {
                name: 'Bank book',
                href: '/admin/bank-book',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$landmark$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Landmark$3e$__["Landmark"],
                advanced: true
            },
            {
                name: 'Banking',
                href: '/admin/bank',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$landmark$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Landmark$3e$__["Landmark"],
                advanced: true
            },
            {
                name: 'Bank reconciliation',
                href: '/admin/bank-reconciliation',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clipboard$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ClipboardCheck$3e$__["ClipboardCheck"],
                advanced: true
            },
            {
                name: 'Statements',
                href: '/admin/financial-reports',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"],
                advanced: true
            },
            {
                name: 'Retail reconciliation',
                href: '/admin/retail-reconciliation',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scale$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Scale$3e$__["Scale"],
                advanced: true
            }
        ]
    },
    {
        name: 'Insights',
        items: [
            {
                name: 'Reports',
                href: '/admin/reports',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chart$2d$column$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BarChart3$3e$__["BarChart3"]
            },
            {
                name: 'Retail analytics',
                href: '/admin/retail-analytics',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__["TrendingUp"],
                advanced: true
            },
            {
                name: 'Operations intelligence',
                href: '/admin/retail-operations',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__["Activity"],
                advanced: true
            },
            {
                name: 'Daily summary',
                href: '/admin/summary-report',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scroll$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ScrollText$3e$__["ScrollText"]
            }
        ]
    },
    {
        name: 'People',
        items: [
            {
                name: 'Staff',
                href: '/admin/employees',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"]
            },
            {
                name: 'Departments',
                href: '/admin/hrm/departments',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$building$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Building2$3e$__["Building2"],
                advanced: true
            },
            {
                name: 'Designations',
                href: '/admin/hrm/designations',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$contact$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Contact$3e$__["Contact"],
                advanced: true
            },
            {
                name: 'Attendance',
                href: '/admin/hrm/attendance',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$check$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarCheck2$3e$__["CalendarCheck2"],
                advanced: true
            },
            {
                name: 'Holidays',
                href: '/admin/hrm/holidays',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$heart$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarHeart$3e$__["CalendarHeart"],
                advanced: true
            },
            {
                name: 'Payroll',
                href: '/admin/payroll',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2d$cards$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__WalletCards$3e$__["WalletCards"]
            },
            {
                name: 'Staff performance',
                href: '/admin/employee-performance',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__["TrendingUp"],
                advanced: true
            }
        ]
    },
    {
        name: 'Website',
        href: '/admin/website',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"]
    },
    {
        name: 'Online store',
        href: '/admin/products/storefront',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$store$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Store$3e$__["Store"],
        advanced: true
    },
    {
        name: 'Audit',
        href: '/admin/retail-audit',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileSearch$3e$__["FileSearch"],
        advanced: true
    },
    {
        name: 'Staff permissions',
        href: '/admin/permissions',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"],
        advanced: true
    },
    {
        name: 'Printer',
        href: '/admin/printer',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$printer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Printer$3e$__["Printer"]
    },
    {
        name: 'Notification settings',
        href: '/admin/notification-settings',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"],
        roles: [
            'admin'
        ],
        advanced: true
    },
    {
        name: 'Integration',
        href: '/admin/integrations',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plug$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plug$3e$__["Plug"],
        roles: [
            'admin'
        ]
    },
    {
        name: 'Settings',
        href: '/admin/settings',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Settings$3e$__["Settings"]
    }
];
// Cashier entries mirror lib/staff-access-policy.js keys, so a link is shown
// exactly when the page itself would open. The everyday cashier menu is five
// items; anything else the role may open sits behind "Show all tools".
const cashierNav = [
    {
        name: 'Dashboard',
        href: '/cashier/dashboard',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"],
        permission: 'dashboard.view',
        advanced: true
    },
    {
        name: 'Billing',
        href: '/cashier/billing',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__["Receipt"],
        permission: 'retail_pos.use'
    },
    {
        name: 'Notifications',
        href: '/cashier/notifications',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2d$dot$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BellDot$3e$__["BellDot"],
        permission: 'retail_pos.use'
    },
    {
        name: 'Sell',
        items: [
            {
                name: 'Sales',
                href: '/cashier/retail-sales-history',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ReceiptText$3e$__["ReceiptText"],
                permission: 'retail_sale.view'
            },
            {
                name: 'Online orders',
                href: '/cashier/retail-online-orders',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$inbox$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Inbox$3e$__["Inbox"],
                permission: 'retail_online_orders.view',
                advanced: true
            },
            {
                name: 'Transactions',
                href: '/cashier/retail-transactions',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__["ArrowRightLeft"],
                permission: 'retail_sale.view',
                advanced: true
            }
        ]
    },
    {
        name: 'Catalog',
        items: [
            {
                name: 'Products',
                href: '/cashier/products',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__["Package"],
                permission: 'catalog.view',
                advanced: true
            },
            {
                name: 'Categories & brands',
                href: '/cashier/categories',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"],
                permission: 'catalog.manage',
                advanced: true
            }
        ]
    },
    {
        name: 'Inventory',
        items: [
            {
                name: 'Stock lookup',
                href: '/cashier/retail-stock',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$boxes$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Boxes$3e$__["Boxes"],
                permission: 'catalog.view'
            }
        ]
    },
    {
        name: 'Purchasing',
        items: [
            {
                name: 'Goods receipts',
                href: '/cashier/purchases',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageCheck$3e$__["PackageCheck"],
                permission: 'purchases.view',
                advanced: true
            }
        ]
    },
    {
        name: 'Customers',
        href: '/cashier/customers',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"],
        permission: 'customers.access'
    },
    {
        name: 'Finance',
        items: [
            {
                name: 'Registers & cash',
                href: '/cashier/retail-registers',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$clock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarClock$3e$__["CalendarClock"],
                permission: 'business_days.view'
            },
            {
                name: 'Expenses',
                href: '/cashier/expenses',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__["Wallet"],
                permission: 'expenses.manage',
                advanced: true
            },
            {
                name: 'Expense categories',
                href: '/cashier/expense-categories',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"],
                permission: 'expense_categories.manage',
                advanced: true
            },
            {
                name: 'Business funding',
                href: '/cashier/business-funding',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$piggy$2d$bank$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PiggyBank$3e$__["PiggyBank"],
                permission: 'business_funding.manage',
                advanced: true
            },
            {
                name: 'Savings & deposits',
                href: '/cashier/savings',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$piggy$2d$bank$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PiggyBank$3e$__["PiggyBank"],
                permission: 'savings.manage',
                advanced: true
            },
            {
                name: 'Cash exchange',
                href: '/cashier/cash-exchange',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__["ArrowRightLeft"],
                permission: 'cash_exchange.manage',
                advanced: true
            }
        ]
    },
    {
        name: 'Accounting',
        items: [
            {
                name: 'Cash book',
                href: '/cashier/cash-book',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$coins$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Coins$3e$__["Coins"],
                permission: 'general_ledger.view',
                advanced: true
            },
            {
                name: 'Bank book',
                href: '/cashier/bank-book',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$landmark$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Landmark$3e$__["Landmark"],
                permission: 'general_ledger.view',
                advanced: true
            }
        ]
    },
    {
        name: 'Reports',
        href: '/cashier/reports',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chart$2d$column$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BarChart3$3e$__["BarChart3"],
        permission: 'reports.view',
        advanced: true
    },
    {
        name: 'Website',
        href: '/cashier/website',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"],
        permission: 'cms.manage',
        advanced: true
    },
    {
        name: 'People',
        items: [
            {
                name: 'Staff',
                href: '/cashier/employees',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"],
                permission: 'employees.manage',
                advanced: true
            },
            {
                name: 'Departments',
                href: '/cashier/hrm/departments',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$building$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Building2$3e$__["Building2"],
                permission: 'hrm.departments.manage',
                advanced: true
            },
            {
                name: 'Designations',
                href: '/cashier/hrm/designations',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$contact$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Contact$3e$__["Contact"],
                permission: 'hrm.designations.manage',
                advanced: true
            },
            {
                name: 'Attendance',
                href: '/cashier/hrm/attendance',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$check$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarCheck2$3e$__["CalendarCheck2"],
                permission: 'hrm.attendance.manage',
                advanced: true
            },
            {
                name: 'Holidays',
                href: '/cashier/hrm/holidays',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$heart$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarHeart$3e$__["CalendarHeart"],
                permission: 'hrm.holidays.manage',
                advanced: true
            },
            {
                name: 'Payroll',
                href: '/cashier/payroll',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2d$cards$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__WalletCards$3e$__["WalletCards"],
                permission: 'payroll.view',
                advanced: true
            },
            {
                name: 'Staff performance',
                href: '/cashier/employee-performance',
                icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__["TrendingUp"],
                permission: 'employee_performance.view',
                advanced: true
            }
        ]
    },
    {
        name: 'Printer',
        href: '/cashier/printer',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$printer$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Printer$3e$__["Printer"],
        permission: 'settings.manage'
    }
];
const specialistPagePermissions = {
    '/admin/retail-transactions': [
        'retail_sale.view',
        'retail_inventory.view',
        'retail_purchasing.po.create',
        'general_ledger.view'
    ],
    '/admin/dashboard': 'dashboard.view',
    '/admin/retail-attention': 'dashboard.view',
    // Every specialist sees the notifications their own permissions allow.
    '/admin/notifications': [
        'retail_sale.view',
        'customer_ledger.access',
        'supplier_ledger.access',
        'expenses.manage',
        'retail_online_orders.view',
        'customers.access'
    ],
    '/admin/billing': 'retail_pos.use',
    '/admin/retail-sales-history': 'retail_sale.view',
    '/admin/retail-online-orders': 'retail_online_orders.view',
    '/admin/retail-returns': 'retail_return.create',
    '/admin/retail-inventory': 'retail_inventory.view',
    '/admin/retail-inventory-movements': 'retail_inventory.view',
    '/admin/retail-inventory-tracking': 'retail_inventory.view',
    '/admin/retail-stock-counts': 'retail_inventory.view',
    '/admin/retail-transfers': 'retail_inventory.view',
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
    '/admin/retail-reconciliation': 'general_ledger.view',
    '/admin/retail-analytics': 'retail_analytics.view'
};
const hasPagePermission = (can, permission)=>!!permission && (Array.isArray(permission) ? permission.some(can) : can(permission));
const specialistPermissionForPath = (path)=>Object.entries(specialistPagePermissions).sort((a, b)=>b[0].length - a[0].length).find(([prefix])=>path === prefix || path?.startsWith(`${prefix}/`))?.[1];
// Header title for routes reached from inside a page rather than the sidebar.
const aliases = [
    [
        '/admin/pos',
        'Billing'
    ],
    [
        '/admin/cash-',
        'Finance'
    ],
    [
        '/admin/finance-dashboard',
        'Finance'
    ],
    [
        '/admin/retail-journals',
        'Accounting'
    ],
    [
        '/cashier/pos',
        'Billing'
    ]
];
const pathOf = (href)=>href.split('?')[0];
const matches = (pathname, href)=>pathname === pathOf(href) || pathname?.startsWith(`${pathOf(href)}/`);
function ShellContent({ children }) {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const { user, loading: authLoading, logout } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2d$context$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const { role, capabilities, loading: capabilityLoading, can } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$use$2d$capabilities$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCapabilities"])();
    const [mobileOpen, setMobileOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [savedExpanded, setSavedExpanded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [showAdvanced, setShowAdvanced] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // Billing opens on the icon rail, without touching
    // the saved preference; expanding it there lasts until the page changes.
    const [wideChoice, setWideChoice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const wideRoute = /^\/(admin|cashier)\/billing(\/|$)/.test(pathname || '');
    const sidebarExpanded = wideRoute ? wideChoice?.path === pathname && wideChoice.expanded : savedExpanded;
    // Accordion: the user's choice holds on the page where it was made; any
    // other page opens the group that contains it.
    const [groupChoice, setGroupChoice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [commandOpen, setCommandOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [day, setDay] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [statusError, setStatusError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const desktopNavRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const isCashier = pathname?.startsWith('/cashier');
    const isSpecialist = [
        'inventory_staff',
        'purchasing_staff',
        'accountant',
        'manager'
    ].includes(user?.role);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ShellContent.useEffect": ()=>{
            const frame = requestAnimationFrame({
                "ShellContent.useEffect.frame": ()=>{
                    try {
                        const expanded = localStorage.getItem('shop99_sidebar_expanded');
                        if (expanded != null) setSavedExpanded(expanded === 'true');
                        setShowAdvanced(localStorage.getItem('shop99_nav_advanced') === 'true');
                        const choice = JSON.parse(localStorage.getItem('shop99_sidebar_group') || 'null');
                        if (choice && typeof choice === 'object') setGroupChoice(choice);
                        if (desktopNavRef.current) desktopNavRef.current.scrollTop = Number(sessionStorage.getItem('shop99_sidebar_scroll') || 0);
                    } catch  {}
                }
            }["ShellContent.useEffect.frame"]);
            return ({
                "ShellContent.useEffect": ()=>cancelAnimationFrame(frame)
            })["ShellContent.useEffect"];
        }
    }["ShellContent.useEffect"], []);
    const toggleSidebar = ()=>{
        if (wideRoute) return setWideChoice({
            path: pathname,
            expanded: !sidebarExpanded
        });
        setSavedExpanded((current)=>{
            const next = !current;
            try {
                localStorage.setItem('shop99_sidebar_expanded', String(next));
            } catch  {}
            return next;
        });
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ShellContent.useEffect": ()=>{
            if (authLoading) return;
            const allowed = user && (isCashier ? [
                'admin',
                'cashier'
            ].includes(user.role) : user.role === 'admin' || [
                'inventory_staff',
                'purchasing_staff',
                'accountant',
                'manager'
            ].includes(user.role));
            if (!allowed && (user || !localStorage.getItem('pos_token'))) router.replace('/login');
        }
    }["ShellContent.useEffect"], [
        authLoading,
        isCashier,
        router,
        user
    ]);
    const refreshDay = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "ShellContent.useCallback[refreshDay]": ()=>{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiJson"])('/api/admin/business-days?view=context').then({
                "ShellContent.useCallback[refreshDay]": (value)=>{
                    setDay(value);
                    setStatusError(false);
                }
            }["ShellContent.useCallback[refreshDay]"]).catch({
                "ShellContent.useCallback[refreshDay]": ()=>setStatusError(true)
            }["ShellContent.useCallback[refreshDay]"]);
        }
    }["ShellContent.useCallback[refreshDay]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ShellContent.useEffect": ()=>{
            if (!user) return undefined;
            refreshDay();
            window.addEventListener('focus', refreshDay);
            return ({
                "ShellContent.useEffect": ()=>window.removeEventListener('focus', refreshDay)
            })["ShellContent.useEffect"];
        }
    }["ShellContent.useEffect"], [
        pathname,
        refreshDay,
        user
    ]);
    const navEntries = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ShellContent.useMemo[navEntries]": ()=>{
            const allowed = {
                "ShellContent.useMemo[navEntries].allowed": (item)=>(!item.roles || item.roles.includes(role)) && (isSpecialist ? !!specialistPagePermissions[item.href] && hasPagePermission(can, specialistPagePermissions[item.href]) : !item.permission || can(item.permission))
            }["ShellContent.useMemo[navEntries].allowed"];
            return (isCashier ? cashierNav : adminNav).map({
                "ShellContent.useMemo[navEntries]": (entry)=>{
                    if (!entry.items) return allowed(entry) ? entry : null;
                    const items = entry.items.filter(allowed);
                    return items.length ? {
                        ...entry,
                        items
                    } : null;
                }
            }["ShellContent.useMemo[navEntries]"]).filter(Boolean);
        }
    }["ShellContent.useMemo[navEntries]"], [
        can,
        isCashier,
        isSpecialist,
        role
    ]);
    const allItems = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ShellContent.useMemo[allItems]": ()=>navEntries.flatMap({
                "ShellContent.useMemo[allItems]": (entry)=>entry.items || [
                        entry
                    ]
            }["ShellContent.useMemo[allItems]"])
    }["ShellContent.useMemo[allItems]"], [
        navEntries
    ]);
    // Longest match, so /admin/products does not light up on /admin/products/pricing.
    const activeHref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ShellContent.useMemo[activeHref]": ()=>allItems.map({
                "ShellContent.useMemo[activeHref]": (item)=>item.href
            }["ShellContent.useMemo[activeHref]"]).filter({
                "ShellContent.useMemo[activeHref]": (href)=>matches(pathname, href)
            }["ShellContent.useMemo[activeHref]"]).sort({
                "ShellContent.useMemo[activeHref]": (a, b)=>b.length - a.length
            }["ShellContent.useMemo[activeHref]"])[0] || null
    }["ShellContent.useMemo[activeHref]"], [
        allItems,
        pathname
    ]);
    // Specialist roles already see only their own permitted pages, so the simple menu is for owner and cashier.
    const simpleMenu = !showAdvanced && [
        'admin',
        'cashier'
    ].includes(role);
    const visibleEntries = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ShellContent.useMemo[visibleEntries]": ()=>{
            const keep = {
                "ShellContent.useMemo[visibleEntries].keep": (item)=>!simpleMenu || !item.advanced || item.href === activeHref
            }["ShellContent.useMemo[visibleEntries].keep"];
            return navEntries.map({
                "ShellContent.useMemo[visibleEntries]": (entry)=>{
                    if (!entry.items) return keep(entry) ? entry : null;
                    const items = entry.items.filter(keep);
                    return items.length ? {
                        ...entry,
                        items
                    } : null;
                }
            }["ShellContent.useMemo[visibleEntries]"]).filter(Boolean);
        }
    }["ShellContent.useMemo[visibleEntries]"], [
        activeHref,
        navEntries,
        simpleMenu
    ]);
    const flatItems = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ShellContent.useMemo[flatItems]": ()=>visibleEntries.flatMap({
                "ShellContent.useMemo[flatItems]": (entry)=>entry.items || [
                        entry
                    ]
            }["ShellContent.useMemo[flatItems]"])
    }["ShellContent.useMemo[flatItems]"], [
        visibleEntries
    ]);
    const hiddenCount = allItems.length - flatItems.length;
    const toggleAdvanced = ()=>setShowAdvanced((current)=>{
            try {
                localStorage.setItem('shop99_nav_advanced', String(!current));
            } catch  {}
            return !current;
        });
    const activeEntry = navEntries.find((entry)=>entry.items ? entry.items.some((item)=>item.href === activeHref) : entry.href === activeHref);
    const activeItem = allItems.find((item)=>item.href === activeHref);
    const aliasName = aliases.find(([prefix])=>pathname?.startsWith(prefix))?.[1];
    const openGroup = groupChoice?.path === pathname ? groupChoice.group : activeEntry?.items ? activeEntry.name : null;
    const toggleGroup = (name)=>{
        const next = {
            group: openGroup === name ? null : name,
            path: pathname
        };
        setGroupChoice(next);
        try {
            localStorage.setItem('shop99_sidebar_group', JSON.stringify(next));
        } catch  {}
    };
    const pagePermission = isCashier ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$staff$2d$access$2d$policy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["permissionForStaffPath"])(pathname) : null;
    const specialistPermission = isSpecialist ? specialistPermissionForPath(pathname) : null;
    const denied = role === 'cashier' && pagePermission && !capabilities[pagePermission] || isSpecialist && (!specialistPermission || !hasPagePermission(can, specialistPermission));
    const openCommand = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "ShellContent.useCallback[openCommand]": ()=>setCommandOpen(true)
    }["ShellContent.useCallback[openCommand]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$erp$2f$keyboard$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useShortcut"])('mod+k', openCommand, {
        allowInField: true
    });
    // A scan on a page with no use for it opens Billing with the item added.
    // Not while a dialog is open, so a half-filled form is never thrown away.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$erp$2f$keyboard$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useScan"])({
        "ShellContent.useScan": (code)=>{
            const billing = isCashier ? '/cashier/billing' : '/admin/billing';
            if (pathname === billing || document.querySelector('[role="dialog"]')) return;
            if (role !== 'admin' && !can('retail_pos.use')) return;
            router.push(`${billing}?scan=${encodeURIComponent(code)}`);
        }
    }["ShellContent.useScan"], {
        fallback: true
    });
    // The New menu is a <details>; it closes on a click outside it, on Esc, and after a pick.
    const newMenuRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const closeNewMenu = ()=>{
        if (newMenuRef.current) newMenuRef.current.open = false;
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ShellContent.useEffect": ()=>{
            const outside = {
                "ShellContent.useEffect.outside": (event)=>{
                    if (newMenuRef.current?.open && !newMenuRef.current.contains(event.target)) closeNewMenu();
                }
            }["ShellContent.useEffect.outside"];
            const escape = {
                "ShellContent.useEffect.escape": (event)=>{
                    if (event.key === 'Escape') closeNewMenu();
                }
            }["ShellContent.useEffect.escape"];
            document.addEventListener('pointerdown', outside);
            document.addEventListener('keydown', escape);
            return ({
                "ShellContent.useEffect": ()=>{
                    document.removeEventListener('pointerdown', outside);
                    document.removeEventListener('keydown', escape);
                }
            })["ShellContent.useEffect"];
        }
    }["ShellContent.useEffect"], []);
    if (authLoading || capabilityLoading || !user) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex min-h-screen items-center justify-center bg-gray-50",
            role: "status",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-4 border-gray-900"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 368,
                        columnNumber: 36
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-gray-600",
                        children: "Loading workspace…"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 368,
                        columnNumber: 131
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                lineNumber: 368,
                columnNumber: 7
            }, this)
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
            lineNumber: 367,
            columnNumber: 12
        }, this);
    }
    if (denied) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            className: "min-h-screen bg-gray-50 px-4 py-16",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"], {
                        className: "mx-auto h-10 w-10 text-gray-400"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 374,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "mt-4 text-xl font-bold text-gray-950",
                        children: "Access restricted"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 375,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-2 text-sm leading-6 text-gray-600",
                        children: "Your role does not have permission to open this area. Ask an administrator to enable it under Staff permissions."
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 376,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: flatItems[0]?.href || (isCashier ? '/cashier/dashboard' : '/admin/dashboard'),
                        className: "mt-6 inline-block rounded-xl bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800",
                        children: "Return to your workspace"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 377,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                lineNumber: 373,
                columnNumber: 7
            }, this)
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
            lineNumber: 372,
            columnNumber: 12
        }, this);
    }
    const quickCreates = [
        {
            label: 'Create sale',
            href: isCashier ? '/cashier/billing' : '/admin/billing',
            permission: 'retail_pos.use'
        },
        ...!isCashier ? [
            {
                label: 'Add product',
                href: '/admin/products'
            },
            {
                label: 'Add customer',
                href: '/admin/customers'
            },
            {
                label: 'Receive stock',
                href: '/admin/retail-goods-receipts'
            },
            {
                label: 'Record expense',
                href: '/admin/expenses'
            }
        ] : []
    ].filter((item)=>isSpecialist ? !!specialistPagePermissions[item.href] && hasPagePermission(can, specialistPagePermissions[item.href]) : role === 'admin' || !item.permission || can(item.permission));
    const panelTitle = isCashier ? 'Cashier Station' : user.role === 'admin' ? 'Admin Panel' : 'Staff Workspace';
    const renderNavigation = (mobile = false)=>{
        const showLabels = mobile || sidebarExpanded;
        const renderItem = (item)=>{
            const isActive = item.href === activeHref;
            const Icon = item.icon;
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: item.href,
                onClick: ()=>setMobileOpen(false),
                "aria-label": showLabels ? undefined : item.name,
                title: showLabels ? undefined : item.name,
                "aria-current": isActive ? 'page' : undefined,
                className: `erp-nav-item${showLabels ? '' : ' erp-nav-item--rail'}`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                        "aria-hidden": true
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 397,
                        columnNumber: 9
                    }, this),
                    showLabels && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "min-w-0 flex-1 truncate",
                        children: item.name
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 398,
                        columnNumber: 24
                    }, this)
                ]
            }, item.href, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                lineNumber: 394,
                columnNumber: 14
            }, this);
        };
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex h-16 shrink-0 items-center justify-between gap-2 border-b border-gray-200 px-4",
                    children: [
                        showLabels && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "erp-brand",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                    src: SHOP_LOGO,
                                    alt: ""
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 403,
                                    columnNumber: 51
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "min-w-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: "99 Shop"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 403,
                                            columnNumber: 106
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                            children: panelTitle
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 403,
                                            columnNumber: 130
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 403,
                                    columnNumber: 81
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 403,
                            columnNumber: 24
                        }, this),
                        mobile ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Close"], {
                            className: "erp-icon-button",
                            "aria-label": "Close navigation",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                "aria-hidden": true
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                lineNumber: 405,
                                columnNumber: 85
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 405,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: toggleSidebar,
                            "aria-label": sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar',
                            "aria-expanded": sidebarExpanded,
                            title: sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar',
                            className: "erp-icon-button shrink-0",
                            children: sidebarExpanded ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$panel$2d$left$2d$close$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PanelLeftClose$3e$__["PanelLeftClose"], {
                                "aria-hidden": true
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                lineNumber: 408,
                                columnNumber: 34
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$panel$2d$left$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PanelLeftOpen$3e$__["PanelLeftOpen"], {
                                "aria-hidden": true
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                lineNumber: 408,
                                columnNumber: 67
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 406,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 402,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                    ref: mobile ? undefined : desktopNavRef,
                    "aria-label": "Retail workspaces",
                    className: "flex-1 space-y-0.5 overflow-y-auto overscroll-contain p-3",
                    onScroll: mobile ? undefined : (event)=>{
                        try {
                            sessionStorage.setItem('shop99_sidebar_scroll', String(event.currentTarget.scrollTop));
                        } catch  {}
                    },
                    children: showLabels ? visibleEntries.map((entry)=>{
                        if (!entry.items) return renderItem(entry);
                        const expanded = openGroup === entry.name;
                        const groupId = `${mobile ? 'mobile' : 'desktop'}-nav-${entry.name.toLowerCase()}`;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "erp-nav-group",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>toggleGroup(entry.name),
                                    "aria-expanded": expanded,
                                    "aria-controls": groupId,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "flex-1",
                                            children: entry.name
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 419,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                            "aria-hidden": true,
                                            className: `h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 420,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 418,
                                    columnNumber: 13
                                }, this),
                                expanded && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    id: groupId,
                                    className: "mt-0.5 space-y-0.5",
                                    children: entry.items.map((item)=>renderItem(item))
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 422,
                                    columnNumber: 26
                                }, this)
                            ]
                        }, entry.name, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 417,
                            columnNumber: 18
                        }, this);
                    }) : flatItems.map((item)=>renderItem(item))
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 411,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "shrink-0 border-t border-gray-200 p-3",
                    children: [
                        showLabels && [
                            'admin',
                            'cashier'
                        ].includes(role) && (hiddenCount > 0 || showAdvanced) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            role: "switch",
                            "aria-checked": showAdvanced,
                            onClick: toggleAdvanced,
                            className: "mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-600 hover:bg-gray-100",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `relative h-5 w-9 shrink-0 rounded-full transition-colors ${showAdvanced ? 'bg-indigo-600' : 'bg-gray-300'}`,
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: `absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${showAdvanced ? 'left-[1.125rem]' : 'left-0.5'}`
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                        lineNumber: 429,
                                        columnNumber: 138
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 429,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "min-w-0 flex-1",
                                    children: showAdvanced ? 'Showing all tools' : `Show all tools (${hiddenCount} more)`
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 430,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 427,
                            columnNumber: 100
                        }, this),
                        showLabels && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "truncate px-3 pb-1 text-xs text-gray-500",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "font-semibold text-gray-700",
                                    children: user.full_name || user.username
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 432,
                                    columnNumber: 80
                                }, this),
                                " · ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "capitalize",
                                    children: String(user.role).replace('_', ' ')
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 432,
                                    columnNumber: 169
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 432,
                            columnNumber: 24
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$ui$2f$logout$2d$button$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            onLogout: logout,
                            variant: "sidebar",
                            label: "Logout",
                            iconOnly: !showLabels,
                            className: showLabels ? '' : 'justify-center space-x-0 px-2'
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 433,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 426,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$provider$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NotificationProvider"], {
        portal: isCashier ? 'cashier' : 'admin',
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: `erp-app${sidebarExpanded ? '' : ' erp-app--rail'}`,
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("link", {
                    rel: "preconnect",
                    href: "https://fonts.gstatic.com",
                    crossOrigin: ""
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 440,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("link", {
                    rel: "stylesheet",
                    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
                    precedence: "default"
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 441,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                    className: "erp-skip-link",
                    href: "#erp-main",
                    children: "Skip to content"
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 442,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                    className: "erp-sidebar",
                    children: renderNavigation()
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 443,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Root"], {
                    open: mobileOpen,
                    onOpenChange: setMobileOpen,
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Portal"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Overlay"], {
                                className: "erp-overlay"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                lineNumber: 444,
                                columnNumber: 80
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Content"], {
                                className: "erp-mobile-nav",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Title"], {
                                        className: "sr-only",
                                        children: "Navigation"
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                        lineNumber: 444,
                                        columnNumber: 165
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Description"], {
                                        className: "sr-only",
                                        children: "Open a permitted retail workspace or view."
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                        lineNumber: 444,
                                        columnNumber: 224
                                    }, this),
                                    renderNavigation(true)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                lineNumber: 444,
                                columnNumber: 122
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                        lineNumber: 444,
                        columnNumber: 65
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 444,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "erp-stage",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                            className: "erp-global-header",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    className: "erp-icon-button erp-menu-button",
                                    type: "button",
                                    onClick: ()=>setMobileOpen(true),
                                    "aria-label": "Open navigation",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__["Menu"], {}, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                        lineNumber: 447,
                                        columnNumber: 140
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 447,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "erp-title",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: activeEntry?.name || aliasName || 'Retail'
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 448,
                                            columnNumber: 36
                                        }, this),
                                        activeEntry?.items && activeItem && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    "aria-hidden": true,
                                                    children: "/"
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                    lineNumber: 448,
                                                    columnNumber: 136
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                    children: activeItem.name
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                    lineNumber: 448,
                                                    columnNumber: 162
                                                }, this)
                                            ]
                                        }, void 0, true)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 448,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: "erp-command-trigger",
                                    onClick: openCommand,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"], {}, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 449,
                                            columnNumber: 85
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Search or run a command"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 449,
                                            columnNumber: 95
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("kbd", {
                                            children: "Ctrl K"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 449,
                                            columnNumber: 131
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 449,
                                    columnNumber: 9
                                }, this),
                                (()=>{
                                    const label = statusError ? 'Status unavailable' : day?.activeSession ? 'Register open' : 'Register closed';
                                    const content = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                "aria-hidden": true
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                lineNumber: 452,
                                                columnNumber: 29
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                        children: label
                                                    }, void 0, false, {
                                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                        lineNumber: 452,
                                                        columnNumber: 54
                                                    }, this),
                                                    day?.current && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                        children: [
                                                            day.current.business_date,
                                                            day.activeSession ? ` · Session ${day.activeSession.session_number}` : ''
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                        lineNumber: 452,
                                                        columnNumber: 95
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                lineNumber: 452,
                                                columnNumber: 49
                                            }, this)
                                        ]
                                    }, void 0, true);
                                    const className = `erp-day-status ${day?.activeSession ? 'is-open' : 'is-closed'}`;
                                    // Opens Registers & cash, where the register is opened and closed.
                                    return role === 'admin' || can('business_days.view') ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                        href: `${isCashier ? '/cashier' : '/admin'}/retail-registers`,
                                        className: className,
                                        "aria-label": `${label}. Open or close the register`,
                                        title: statusError ? 'Status could not be refreshed' : 'Open or close the register',
                                        children: content
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                        lineNumber: 456,
                                        columnNumber: 15
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        role: "status",
                                        "aria-label": label,
                                        className: className,
                                        children: content
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                        lineNumber: 457,
                                        columnNumber: 15
                                    }, this);
                                })(),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$bell$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SoundboxToggle"], {}, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 459,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$notifications$2f$notification$2d$bell$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NotificationBell"], {}, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 460,
                                    columnNumber: 9
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ColorModeToggle, {}, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 461,
                                    columnNumber: 9
                                }, this),
                                !isCashier && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    className: "erp-icon-button",
                                    href: "/admin/retail-attention",
                                    "aria-label": "Attention center",
                                    title: "Attention center",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {}, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                        lineNumber: 462,
                                        columnNumber: 144
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 462,
                                    columnNumber: 24
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("details", {
                                    ref: newMenuRef,
                                    className: "erp-menu",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("summary", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {}, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                    lineNumber: 463,
                                                    columnNumber: 65
                                                }, this),
                                                " ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "New"
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                    lineNumber: 463,
                                                    columnNumber: 74
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {}, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                    lineNumber: 463,
                                                    columnNumber: 90
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 463,
                                            columnNumber: 56
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: quickCreates.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                    href: item.href,
                                                    onClick: closeNewMenu,
                                                    children: item.label
                                                }, item.label, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                    lineNumber: 463,
                                                    columnNumber: 148
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 463,
                                            columnNumber: 115
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 463,
                                    columnNumber: 9
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 446,
                            columnNumber: 7
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                            id: "erp-main",
                            className: "erp-main",
                            tabIndex: -1,
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$cash$2d$count$2f$cash$2d$count$2d$gate$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                active: isCashier && role === 'cashier',
                                children: children
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                lineNumber: 465,
                                columnNumber: 62
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 465,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 445,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$support$2f$support$2d$widget$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    portal: isCashier ? 'cashier' : 'admin'
                }, `${user.id}:${role}:${isCashier}`, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 467,
                    columnNumber: 5
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(CommandSurface, {
                    open: commandOpen,
                    onOpenChange: setCommandOpen,
                    navEntries: navEntries,
                    quickCreates: quickCreates
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 468,
                    columnNumber: 5
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
            lineNumber: 438,
            columnNumber: 73
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
        lineNumber: 438,
        columnNumber: 10
    }, this);
}
_s(ShellContent, "mevRpjh69ryq03DfTIu613HwbPE=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"],
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2d$context$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$use$2d$capabilities$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCapabilities"],
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$erp$2f$keyboard$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useShortcut"],
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$erp$2f$keyboard$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useScan"]
    ];
});
_c = ShellContent;
/**
 * Light / dark switch for the staff workspace. The choice is stored in
 * localStorage ('theme', read by the root layout before paint on staff routes)
 * and the class is removed when the shell unmounts, so the storefront is never
 * shown in the staff colour mode.
 */ function ColorModeToggle() {
    _s1();
    const [dark, setDark] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ColorModeToggle.useEffect": ()=>{
            const frame = requestAnimationFrame({
                "ColorModeToggle.useEffect.frame": ()=>{
                    let stored = null;
                    try {
                        stored = localStorage.getItem('theme');
                    } catch  {}
                    const next = stored === 'dark';
                    document.documentElement.classList.toggle('dark', next);
                    setDark(next);
                }
            }["ColorModeToggle.useEffect.frame"]);
            return ({
                "ColorModeToggle.useEffect": ()=>{
                    cancelAnimationFrame(frame);
                    document.documentElement.classList.remove('dark');
                }
            })["ColorModeToggle.useEffect"];
        }
    }["ColorModeToggle.useEffect"], []);
    const toggle = ()=>{
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        try {
            localStorage.setItem('theme', next ? 'dark' : 'light');
        } catch  {}
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        type: "button",
        className: "erp-icon-button",
        onClick: toggle,
        "aria-pressed": dark,
        "aria-label": dark ? 'Switch to light mode' : 'Switch to dark mode',
        title: dark ? 'Light mode' : 'Dark mode',
        children: dark ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__["Sun"], {
            "aria-hidden": true
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
            lineNumber: 498,
            columnNumber: 13
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__["Moon"], {
            "aria-hidden": true
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
            lineNumber: 498,
            columnNumber: 35
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
        lineNumber: 496,
        columnNumber: 10
    }, this);
}
_s1(ColorModeToggle, "NIHBMCmnQYc/ThVDFkFE1j89faA=");
_c1 = ColorModeToggle;
function CommandSurface({ open, onOpenChange, navEntries, quickCreates }) {
    _s2();
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const commands = [
        ...quickCreates.map((item)=>({
                ...item,
                group: 'Create'
            })),
        ...navEntries.flatMap((entry)=>(entry.items || [
                entry
            ]).map((item)=>({
                    ...item,
                    group: entry.items ? entry.name : 'Go to'
                })))
    ];
    const needle = query.trim().toLowerCase();
    const filtered = needle ? commands.filter((item)=>`${item.group} ${item.label || item.name}`.toLowerCase().includes(needle)) : commands;
    const createItems = filtered.filter((item)=>item.group === 'Create');
    const goItems = filtered.filter((item)=>item.group !== 'Create');
    const goGroups = goItems.reduce((map, item)=>{
        const list = map.get(item.group) || [];
        list.push(item);
        map.set(item.group, list);
        return map;
    }, new Map());
    const close = ()=>onOpenChange(false);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Root"], {
        open: open,
        onOpenChange: (next)=>{
            if (!next) setQuery('');
            onOpenChange(next);
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Portal"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Overlay"], {
                    className: "erp-overlay"
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 519,
                    columnNumber: 124
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Content"], {
                    className: "erp-command",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Title"], {
                            children: "Search"
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 519,
                            columnNumber: 206
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Description"], {
                            children: "Find a product, receipt, customer, or jump to a page."
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 519,
                            columnNumber: 241
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "erp-command-input",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$command$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Command$3e$__["Command"], {}, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 519,
                                    columnNumber: 370
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    autoFocus: true,
                                    value: query,
                                    onChange: (event)=>setQuery(event.target.value),
                                    placeholder: "Search products, receipts, customers…",
                                    "aria-label": "Search commerce and commands"
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 519,
                                    columnNumber: 381
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 519,
                            columnNumber: 335
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "erp-command-results",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$commerce$2f$entity$2d$search$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    query: query,
                                    open: open,
                                    onSelect: close
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 520,
                                    columnNumber: 5
                                }, this),
                                !!createItems.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "erp-command-group",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            children: "Create"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                            lineNumber: 521,
                                            columnNumber: 65
                                        }, this),
                                        createItems.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                href: item.href,
                                                onClick: close,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: item.label || item.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                        lineNumber: 521,
                                                        columnNumber: 174
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                        children: "Create"
                                                    }, void 0, false, {
                                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                        lineNumber: 521,
                                                        columnNumber: 212
                                                    }, this)
                                                ]
                                            }, `create-${item.href}`, true, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                lineNumber: 521,
                                                columnNumber: 107
                                            }, this))
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 521,
                                    columnNumber: 30
                                }, this),
                                [
                                    ...goGroups.entries()
                                ].map(([group, items])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "erp-command-group",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                children: group === 'Go to' ? 'Pages' : group
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                lineNumber: 522,
                                                columnNumber: 101
                                            }, this),
                                            items.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                    href: item.href,
                                                    onClick: close,
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: item.label || item.name
                                                        }, void 0, false, {
                                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                            lineNumber: 522,
                                                            columnNumber: 237
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                            children: group === 'Go to' ? 'Page' : group
                                                        }, void 0, false, {
                                                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                            lineNumber: 522,
                                                            columnNumber: 275
                                                        }, this)
                                                    ]
                                                }, `${group}-${item.href}`, true, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                                    lineNumber: 522,
                                                    columnNumber: 168
                                                }, this))
                                        ]
                                    }, group, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                        lineNumber: 522,
                                        columnNumber: 54
                                    }, this)),
                                !needle && !createItems.length && !goItems.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "erp-command-empty",
                                    children: "No pages available."
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 523,
                                    columnNumber: 59
                                }, this),
                                !!needle && !filtered.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "erp-command-empty",
                                    children: "No matching pages. Keep typing to search records."
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                    lineNumber: 524,
                                    columnNumber: 38
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 519,
                            columnNumber: 565
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Close"], {
                            className: "erp-command-close",
                            "aria-label": "Close",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {}, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                                lineNumber: 525,
                                columnNumber: 72
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                            lineNumber: 525,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
                    lineNumber: 519,
                    columnNumber: 166
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
            lineNumber: 519,
            columnNumber: 109
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
        lineNumber: 519,
        columnNumber: 10
    }, this);
}
_s2(CommandSurface, "qO/HZodsWTfJhuzZtdaxiosei2U=");
_c2 = CommandSurface;
function AppShell({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$erp$2f$keyboard$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["KeyboardProvider"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ShellContent, {
            children: children
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
            lineNumber: 529,
            columnNumber: 28
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx",
        lineNumber: 529,
        columnNumber: 10
    }, this);
}
_c3 = AppShell;
var _c, _c1, _c2, _c3;
__turbopack_context__.k.register(_c, "ShellContent");
__turbopack_context__.k.register(_c1, "ColorModeToggle");
__turbopack_context__.k.register(_c2, "CommandSurface");
__turbopack_context__.k.register(_c3, "AppShell");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/admin/admin-layout.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AdminLayout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$erp$2f$app$2d$shell$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/erp/app-shell.jsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
const AdminShellContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(false);
function AdminLayout({ children }) {
    _s();
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AdminShellContext)) return children;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$erp$2f$app$2d$shell$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AdminShellContext.Provider, {
            value: true,
            children: children
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/admin/admin-layout.jsx",
            lineNumber: 11,
            columnNumber: 20
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/admin-layout.jsx",
        lineNumber: 11,
        columnNumber: 10
    }, this);
}
_s(AdminLayout, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
_c = AdminLayout;
var _c;
__turbopack_context__.k.register(_c, "AdminLayout");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=Desktop_99shop-system-main_ab3e793c._.js.map