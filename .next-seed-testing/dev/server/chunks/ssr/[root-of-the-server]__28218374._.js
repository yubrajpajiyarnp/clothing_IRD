module.exports = [
"[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>LowStockPanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackagePlus$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/package-plus.js [app-ssr] (ecmascript) <export default as PackagePlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageX$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/package-x.js [app-ssr] (ecmascript) <export default as PackageX>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-ssr] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/authed-fetch.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$use$2d$capabilities$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/use-capabilities.js [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
function LowStockPanel({ limit = 6, className = '' }) {
    const { can, loading: capsLoading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$use$2d$capabilities$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCapabilities"])();
    const allowed = can('retail_inventory.view');
    const [rows, setRows] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (capsLoading || !allowed) return undefined;
        let live = true;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["apiJson"])('/api/admin/retail-inventory-reports/reorder').then((data)=>{
            if (live) setRows(data.suggestions || []);
        }).catch(()=>{
            if (live) setRows([]);
        });
        return ()=>{
            live = false;
        };
    }, [
        allowed,
        capsLoading
    ]);
    if (capsLoading || !allowed) return null;
    const sorted = [
        ...rows || []
    ].sort((a, b)=>a.status === b.status ? a.available - b.available : a.status === 'OUT_OF_STOCK' ? -1 : 1);
    const out = sorted.filter((r)=>r.status === 'OUT_OF_STOCK').length;
    const canOrder = can('retail_purchasing.po.create');
    const reorderHref = (ids)=>`/admin/retail-replenishment?variant=${ids.join(',')}`;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        "aria-labelledby": "low-stock-title",
        className: `flex min-h-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 ${className}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-start justify-between gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                id: "low-stock-title",
                                className: "flex items-center gap-2 text-base font-bold text-gray-900",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackagePlus$3e$__["PackagePlus"], {
                                        className: "h-5 w-5 text-indigo-600",
                                        "aria-hidden": true
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                        lineNumber: 38,
                                        columnNumber: 106
                                    }, this),
                                    "Running low"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                lineNumber: 38,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-0.5 text-sm text-gray-500",
                                children: rows == null ? 'Checking stock…' : sorted.length ? `${sorted.length} item${sorted.length === 1 ? '' : 's'} at or below the reorder point${out ? ` · ${out} sold out` : ''}` : 'Nothing needs reordering right now.'
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                lineNumber: 39,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                        lineNumber: 37,
                        columnNumber: 9
                    }, this),
                    sorted.length > 0 && canOrder && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        href: reorderHref(sorted.map((r)=>r.variantId)),
                        className: "shrink-0 rounded-xl bg-gray-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-gray-800",
                        children: "Reorder all"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                        lineNumber: 41,
                        columnNumber: 43
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                lineNumber: 36,
                columnNumber: 7
            }, this),
            rows == null ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-4 space-y-2",
                "aria-hidden": true,
                children: [
                    0,
                    1,
                    2
                ].map((i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "h-12 animate-pulse rounded-xl bg-gray-100"
                    }, i, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                        lineNumber: 45,
                        columnNumber: 75
                    }, this))
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                lineNumber: 45,
                columnNumber: 9
            }, this) : sorted.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-4 flex items-center gap-3 rounded-xl bg-indigo-50/60 p-4 text-sm text-gray-600",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                        className: "h-5 w-5 shrink-0 text-indigo-500",
                        "aria-hidden": true
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                        lineNumber: 48,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "All stocked up. Items appear here once they have a reorder point, which you set on each product."
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                        lineNumber: 49,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                lineNumber: 47,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "mt-4 divide-y divide-gray-100",
                children: sorted.slice(0, limit).map((row)=>{
                    const point = Math.max(1, Number(row.reorderPoint) || 1);
                    const pct = Math.max(0, Math.min(100, Number(row.available) / point * 100));
                    const soldOut = row.status === 'OUT_OF_STOCK';
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        className: "flex items-center gap-3 py-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: `grid h-9 w-9 shrink-0 place-items-center rounded-full ${soldOut ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`,
                                children: soldOut ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageX$3e$__["PackageX"], {
                                    className: "h-4 w-4",
                                    "aria-hidden": true
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                    lineNumber: 59,
                                    columnNumber: 171
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackagePlus$3e$__["PackagePlus"], {
                                    className: "h-4 w-4",
                                    "aria-hidden": true
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                    lineNumber: 59,
                                    columnNumber: 218
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                lineNumber: 59,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0 flex-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "truncate font-semibold text-gray-900",
                                        children: [
                                            row.productName,
                                            row.variantName && row.variantName !== 'Standard' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-normal text-gray-500",
                                                children: [
                                                    " · ",
                                                    row.variantName
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                                lineNumber: 61,
                                                columnNumber: 141
                                            }, this) : null
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                        lineNumber: 61,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mt-1 flex items-center gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "h-1.5 w-24 overflow-hidden rounded-full bg-gray-100",
                                                "aria-hidden": true,
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `block h-full rounded-full ${soldOut ? 'bg-red-400' : 'bg-amber-400'}`,
                                                    style: {
                                                        width: `${pct}%`
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                                    lineNumber: 63,
                                                    columnNumber: 103
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                                lineNumber: 63,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-xs text-gray-500",
                                                children: [
                                                    soldOut ? 'Sold out' : `${Number(row.available)} left`,
                                                    " · reorder at ",
                                                    Number(row.reorderPoint),
                                                    row.incomingQuantity > 0 ? ` · ${Number(row.incomingQuantity)} on order` : ''
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                                lineNumber: 64,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                        lineNumber: 62,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                lineNumber: 60,
                                columnNumber: 17
                            }, this),
                            canOrder && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: reorderHref([
                                    row.variantId
                                ]),
                                className: "shrink-0 rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:border-indigo-300 hover:bg-indigo-50",
                                "aria-label": `Reorder ${row.productName}`,
                                children: "Reorder"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                                lineNumber: 67,
                                columnNumber: 30
                            }, this)
                        ]
                    }, row.variantId, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                        lineNumber: 58,
                        columnNumber: 15
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                lineNumber: 52,
                columnNumber: 9
            }, this),
            sorted.length > limit && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: "/admin/retail-replenishment",
                className: "mt-2 self-start text-sm font-semibold text-indigo-700 hover:underline",
                children: [
                    "See all ",
                    sorted.length,
                    " →"
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
                lineNumber: 73,
                columnNumber: 33
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx",
        lineNumber: 35,
        columnNumber: 5
    }, this);
}
}),
"[project]/Desktop/99shop-system-main/lib/currency.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Currency formatting utility for Nepali Rupees.
// en-IN grouping is how amounts are written in Nepal: Rs 1,25,000.00.
__turbopack_context__.s([
    "formatCurrency",
    ()=>formatCurrency,
    "formatCurrencyShort",
    ()=>formatCurrencyShort
]);
const rupees = (digits)=>new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
    });
const twoDp = rupees(2);
const noDp = rupees(0);
const formatCurrency = (amount)=>`Rs ${twoDp.format(Number(amount) || 0)}`;
const formatCurrencyShort = (amount)=>`Rs ${noDp.format(Number(amount) || 0)}`;
}),
"[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "BS_MONTH_NAMES",
    ()=>BS_MONTH_NAMES,
    "CALENDAR_EVENT",
    ()=>CALENDAR_EVENT,
    "CALENDAR_STORAGE_KEY",
    ()=>CALENDAR_STORAGE_KEY,
    "DEFAULT_CALENDAR_SYSTEM",
    ()=>DEFAULT_CALENDAR_SYSTEM,
    "adDateInNepal",
    ()=>adDateInNepal,
    "adToBsIso",
    ()=>adToBsIso,
    "adToBsParts",
    ()=>adToBsParts,
    "bsDaysInMonth",
    ()=>bsDaysInMonth,
    "bsToAdIso",
    ()=>bsToAdIso,
    "bsWeekday",
    ()=>bsWeekday,
    "formatCalendarDate",
    ()=>formatCalendarDate,
    "formatCalendarDateTime",
    ()=>formatCalendarDateTime,
    "formatCalendarMonth",
    ()=>formatCalendarMonth,
    "formatCalendarRangeLabel",
    ()=>formatCalendarRangeLabel,
    "formatCalendarText",
    ()=>formatCalendarText,
    "getCalendarSystem",
    ()=>getCalendarSystem,
    "isCanonicalAdDate",
    ()=>isCanonicalAdDate,
    "isValidBsDate",
    ()=>isValidBsDate,
    "normalizeCalendarSystem",
    ()=>normalizeCalendarSystem,
    "setCalendarSystem",
    ()=>setCalendarSystem
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/bikram-sambat/src/index.js [app-ssr] (ecmascript)");
;
const CALENDAR_STORAGE_KEY = 'pos_calendar_system';
const CALENDAR_EVENT = 'pos-calendar-system-change';
const DEFAULT_CALENDAR_SYSTEM = 'BS';
const BS_MONTH_NAMES = [
    'Baisakh',
    'Jestha',
    'Ashadh',
    'Shrawan',
    'Bhadra',
    'Ashwin',
    'Kartik',
    'Mangsir',
    'Poush',
    'Magh',
    'Falgun',
    'Chaitra'
];
function normalizeCalendarSystem(value) {
    return String(value || '').toUpperCase() === 'AD' ? 'AD' : 'BS';
}
function getCalendarSystem() {
    // Server-side API helpers do not know the authenticated user's presentation
    // setting. Keep them canonical/AD; client surfaces apply the live setting.
    if ("TURBOPACK compile-time truthy", 1) return 'AD';
    //TURBOPACK unreachable
    ;
}
function setCalendarSystem(value) {
    const normalized = normalizeCalendarSystem(value);
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return normalized;
}
const pad = (value)=>String(value).padStart(2, '0');
function isCanonicalAdDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!match) return false;
    const [, year, month, day] = match;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    return date.getUTCFullYear() === Number(year) && date.getUTCMonth() + 1 === Number(month) && date.getUTCDate() === Number(day);
}
function adToBsParts(adIso) {
    if (!isCanonicalAdDate(adIso)) throw new Error(`Invalid AD date: ${adIso}`);
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].toBik(adIso);
}
function adToBsIso(adIso) {
    const { year, month, day } = adToBsParts(adIso);
    return `${year}-${pad(month)}-${pad(day)}`;
}
function bsDaysInMonth(year, month) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].daysInMonth(Number(year), Number(month));
}
function isValidBsDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || '').trim());
    if (!match) return false;
    try {
        const [, year, month, day] = match.map(Number);
        return month >= 1 && month <= 12 && day >= 1 && day <= bsDaysInMonth(year, month);
    } catch  {
        return false;
    }
}
function bsToAdIso(bsIso) {
    if (!isValidBsDate(bsIso)) throw new Error(`Invalid BS date: ${bsIso}`);
    const [year, month, day] = bsIso.split('-').map(Number);
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].toGreg_text(year, month, day);
}
function bsWeekday(year, month, day) {
    const adIso = bsToAdIso(`${year}-${pad(month)}-${pad(day)}`);
    const [adYear, adMonth, adDay] = adIso.split('-').map(Number);
    return new Date(Date.UTC(adYear, adMonth - 1, adDay)).getUTCDay();
}
function adDateInNepal(value) {
    if (!value) return '';
    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) return '';
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kathmandu',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(value);
    }
    const source = String(value).trim();
    if (isCanonicalAdDate(source)) return source;
    let date;
    if (/Z$/i.test(source) || /[+-]\d{2}:\d{2}$/.test(source)) date = new Date(source);
    else if (source.includes('T') || source.includes(' ')) date = new Date(`${source.replace(' ', 'T')}Z`);
    else date = new Date(source);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kathmandu',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(date);
}
function adDisplay(adIso, style = 'short') {
    const [year, month, day] = adIso.split('-').map(Number);
    if (style === 'numeric') {
        return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
            timeZone: 'UTC',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    }
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-GB', {
        timeZone: 'UTC',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}
function formatCalendarDate(value, options = {}) {
    if (!value) return options.empty || '—';
    const adIso = adDateInNepal(value);
    if (!adIso) return String(value);
    if (normalizeCalendarSystem(options.calendarSystem || getCalendarSystem()) === 'BS') {
        try {
            return `${adToBsIso(adIso)} BS`;
        } catch  {
            return adDisplay(adIso);
        }
    }
    return adDisplay(adIso, options.adStyle);
}
function formatCalendarDateTime(value, options = {}) {
    if (!value) return options.empty || '—';
    let date;
    if (value instanceof Date) date = value;
    else {
        const source = String(value).trim();
        if (/Z$/i.test(source) || /[+-]\d{2}:\d{2}$/.test(source)) date = new Date(source);
        else if (source.includes('T') || source.includes(' ')) date = new Date(`${source.replace(' ', 'T')}Z`);
        else date = new Date(`${source}T00:00:00+05:45`);
    }
    if (Number.isNaN(date.getTime())) return String(value);
    const system = normalizeCalendarSystem(options.calendarSystem || getCalendarSystem());
    const datePart = formatCalendarDate(value, {
        ...options,
        calendarSystem: system
    });
    let timePart = date.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
    if (system === 'AD' && options.lowerCaseTime) timePart = timePart.toLowerCase();
    return `${datePart}${system === 'BS' ? ' · ' : options.separator || ' · '}${timePart}`;
}
function formatCalendarText(value, options = {}) {
    if (value == null) return value;
    if (normalizeCalendarSystem(options.calendarSystem || getCalendarSystem()) === 'AD') return String(value);
    return String(value).replace(/\b\d{4}-\d{2}-\d{2}\b/g, (date)=>formatCalendarDate(date, options));
}
function formatCalendarRangeLabel(range, fallback = 'Selected period') {
    if (!range?.start || !range?.end) return range?.label || fallback;
    const prefix = String(range.label || fallback).split('·')[0].trim();
    const dates = range.start === range.end ? formatCalendarDate(range.start) : `${formatCalendarDate(range.start)} – ${formatCalendarDate(range.end)}`;
    const open = /·\s*Open\s*$/i.test(String(range.label || '')) ? ' · Open' : '';
    return `${prefix} · ${dates}${open}`;
}
function formatCalendarMonth(value = new Date(), options = {}) {
    const system = normalizeCalendarSystem(options.calendarSystem || getCalendarSystem());
    if (system === 'BS') {
        const adIso = adDateInNepal(value);
        try {
            const bs = adToBsParts(adIso);
            return `${BS_MONTH_NAMES[bs.month - 1]} ${bs.year} BS`;
        } catch  {}
    }
    const date = value instanceof Date ? value : new Date(`${adDateInNepal(value)}T12:00:00+05:45`);
    return date.toLocaleString('en-US', {
        timeZone: 'Asia/Kathmandu',
        month: 'long',
        year: 'numeric'
    });
}
}),
"[project]/Desktop/99shop-system-main/lib/report-dates.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Nepal (Asia/Kathmandu) date helpers for reports/dashboard filters.
 */ __turbopack_context__.s([
    "dateParams",
    ()=>dateParams,
    "formatNepalDateTime",
    ()=>formatNepalDateTime,
    "formatNepalDisplay",
    ()=>formatNepalDisplay,
    "nepalDateSql",
    ()=>nepalDateSql,
    "nepalDateString",
    ()=>nepalDateString,
    "nepalDayUtcBounds",
    ()=>nepalDayUtcBounds,
    "nepalOperationalRangeBounds",
    ()=>nepalOperationalRangeBounds,
    "nepalRangeSql",
    ()=>nepalRangeSql,
    "nepalRangeUtcBounds",
    ()=>nepalRangeUtcBounds,
    "nepalRangeWallClockBounds",
    ()=>nepalRangeWallClockBounds,
    "nepalWallClockTimestamp",
    ()=>nepalWallClockTimestamp,
    "resolvePeriodRange",
    ()=>resolvePeriodRange
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-ssr] (ecmascript)");
;
function nepalDateString(input = new Date()) {
    const d = input instanceof Date ? input : new Date(input);
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kathmandu',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(d);
}
function formatNepalDisplay(dateStr, options = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCalendarDate"])(dateStr, options);
}
function formatNepalDateTime(value) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCalendarDateTime"])(value, {
        separator: ', ',
        lowerCaseTime: true
    });
}
function nepalWallClockTimestamp(value) {
    if (value instanceof Date) return value.toISOString();
    const raw = String(value || '');
    return /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(raw) ? `${raw.replace(' ', 'T')}+05:45` : value;
}
function resolvePeriodRange(period = 'today', startDate = null, endDate = null, options = {}) {
    const calendarSystem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeCalendarSystem"])(options.calendarSystem || 'AD');
    const today = nepalDateString(options.now || new Date());
    const display = (date)=>formatNepalDisplay(date, {
            calendarSystem
        });
    const shifted = (date, days)=>{
        const cursor = new Date(`${date}T12:00:00+05:45`);
        cursor.setDate(cursor.getDate() + days);
        return nepalDateString(cursor);
    };
    const rolling = (days, label, id)=>({
            start: shifted(today, -(days - 1)),
            end: today,
            label: `${label} · ${display(shifted(today, -(days - 1)))} – ${display(today)}`,
            period: id
        });
    if (period === 'custom' && startDate && endDate) {
        const start = startDate <= endDate ? startDate : endDate;
        const end = startDate <= endDate ? endDate : startDate;
        return {
            start,
            end,
            label: `${display(start)} – ${display(end)}`,
            period: 'custom'
        };
    }
    if (period === 'yesterday') {
        const y = new Date(`${today}T12:00:00+05:45`);
        y.setDate(y.getDate() - 1);
        const yStr = nepalDateString(y);
        return {
            start: yStr,
            end: yStr,
            label: `Yesterday · ${display(yStr)}`,
            period: 'yesterday'
        };
    }
    if (period === 'last3') return rolling(3, 'Last 3 days', 'last3');
    if (period === 'last7') return rolling(7, 'Last 7 days', 'last7');
    if (period === 'last30') return rolling(30, 'Last 30 days', 'last30');
    if (period === 'this_week') {
        const cursor = new Date(`${today}T12:00:00+05:45`);
        const weekOffset = calendarSystem === 'BS' ? (cursor.getDay() + 1) % 7 : (cursor.getDay() + 6) % 7;
        const start = shifted(today, -weekOffset);
        return {
            start,
            end: today,
            label: `This week · ${display(start)} – ${display(today)}`,
            period: 'this_week'
        };
    }
    if (period === 'this_month') {
        const bs = calendarSystem === 'BS' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adToBsParts"])(today) : null;
        const start = bs ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${bs.year}-${String(bs.month).padStart(2, '0')}-01`) : `${today.slice(0, 7)}-01`;
        return {
            start,
            end: today,
            label: `This month · ${display(start)} – ${display(today)}`,
            period: 'this_month'
        };
    }
    if (period === 'last_month') {
        let start;
        let end;
        if (calendarSystem === 'BS') {
            const current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adToBsParts"])(today);
            const year = current.month === 1 ? current.year - 1 : current.year;
            const month = current.month === 1 ? 12 : current.month - 1;
            start = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${year}-${String(month).padStart(2, '0')}-01`);
            end = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${year}-${String(month).padStart(2, '0')}-${String((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bsDaysInMonth"])(year, month)).padStart(2, '0')}`);
        } else {
            const firstThisMonth = new Date(`${today.slice(0, 7)}-01T12:00:00+05:45`);
            end = nepalDateString(new Date(firstThisMonth.getTime() - 86400000));
            start = `${end.slice(0, 7)}-01`;
        }
        return {
            start,
            end,
            label: `Last month · ${display(start)} – ${display(end)}`,
            period: 'last_month'
        };
    }
    if (period === 'quarter') {
        if (calendarSystem === 'BS') {
            const current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adToBsParts"])(today);
            const month = Math.floor((current.month - 1) / 3) * 3 + 1;
            const start = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${current.year}-${String(month).padStart(2, '0')}-01`);
            return {
                start,
                end: today,
                label: `Quarter to date · ${display(start)} – ${display(today)}`,
                period: 'quarter'
            };
        }
        const [year, month] = today.split('-').map(Number);
        const quarterMonth = Math.floor((month - 1) / 3) * 3 + 1;
        const start = `${year}-${String(quarterMonth).padStart(2, '0')}-01`;
        return {
            start,
            end: today,
            label: `Quarter to date · ${display(start)} – ${display(today)}`,
            period: 'quarter'
        };
    }
    if (period === 'year') {
        const startStr = calendarSystem === 'BS' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adToBsParts"])(today).year}-01-01`) : `${today.slice(0, 4)}-01-01`;
        return {
            start: startStr,
            end: today,
            label: `This year · ${display(startStr)} – ${display(today)}`,
            period: 'year'
        };
    }
    if (period === 'week') {
        // Last 7 days including today
        const end = new Date(`${today}T12:00:00+05:45`);
        const start = new Date(end);
        start.setDate(start.getDate() - 6);
        const startStr = nepalDateString(start);
        return {
            start: startStr,
            end: today,
            label: `This week · ${display(startStr)} – ${display(today)}`,
            period: 'week'
        };
    }
    if (period === 'month') {
        const bs = calendarSystem === 'BS' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adToBsParts"])(today) : null;
        const startStr = bs ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${bs.year}-${String(bs.month).padStart(2, '0')}-01`) : `${today.slice(0, 7)}-01`;
        return {
            start: startStr,
            end: today,
            label: `This month · ${display(startStr)} – ${display(today)}`,
            period: 'month'
        };
    }
    // today (default)
    return {
        start: today,
        end: today,
        label: `Today · ${display(today)}`,
        period: 'today'
    };
}
function dateParams(range) {
    return [
        range.start,
        range.end
    ];
}
function nepalRangeUtcBounds(startDate, endDate = startDate) {
    const start = new Date(`${startDate}T00:00:00+05:45`);
    const endExclusive = new Date(`${endDate}T00:00:00+05:45`);
    endExclusive.setTime(endExclusive.getTime() + 86400000);
    const fmt = (d)=>d.toISOString().slice(0, 19).replace('T', ' ');
    return {
        startUtc: fmt(start),
        endUtcExclusive: fmt(endExclusive)
    };
}
function nepalRangeWallClockBounds(startDate, endDate = startDate) {
    const end = new Date(`${endDate}T12:00:00+05:45`);
    end.setDate(end.getDate() + 1);
    return {
        startLocal: `${startDate} 00:00:00`,
        endLocalExclusive: `${nepalDateString(end)} 00:00:00`
    };
}
function nepalOperationalRangeBounds(driver, startDate, endDate = startDate) {
    if (driver === 'postgres') {
        const { startLocal, endLocalExclusive } = nepalRangeWallClockBounds(startDate, endDate);
        return {
            start: startLocal,
            endExclusive: endLocalExclusive
        };
    }
    const { startUtc, endUtcExclusive } = nepalRangeUtcBounds(startDate, endDate);
    return {
        start: startUtc,
        endExclusive: endUtcExclusive
    };
}
function nepalDayUtcBounds(dateStr = nepalDateString()) {
    return nepalRangeUtcBounds(dateStr, dateStr);
}
function nepalDateSql(column) {
    return `date(${column}, '+5 hours', '+45 minutes')`;
}
function nepalRangeSql(column, range) {
    const { startUtc, endUtcExclusive } = nepalRangeUtcBounds(range.start, range.end);
    return {
        sql: `${column} >= ? AND ${column} < ?`,
        params: [
            startUtc,
            endUtcExclusive
        ]
    };
}
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/lib/csv.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Minimal quoted-comma-aware CSV parser/writer — no external dependency. */ __turbopack_context__.s([
    "parseCsv",
    ()=>parseCsv,
    "toCsv",
    ()=>toCsv
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$url__$5b$external$5d$__$28$url$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/url [external] (url, cjs)");
const __TURBOPACK__import$2e$meta__ = {
    get url () {
        return `file://${__turbopack_context__.P("Desktop/99shop-system-main/lib/csv.js")}`;
    }
};
;
function splitLine(line) {
    const cells = [];
    let cur = '';
    let inQuotes = false;
    for(let i = 0; i < line.length; i++){
        const ch = line[i];
        if (inQuotes) {
            if (ch === '"' && line[i + 1] === '"') {
                cur += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                cur += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            cells.push(cur);
            cur = '';
        } else {
            cur += ch;
        }
    }
    cells.push(cur);
    return cells;
}
function parseCsv(text) {
    const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).filter((l)=>l.trim().length > 0);
    if (!lines.length) return {
        headers: [],
        rows: []
    };
    const headers = splitLine(lines[0]).map((h)=>h.trim());
    const rows = lines.slice(1).map((line)=>{
        const cells = splitLine(line);
        const row = {};
        headers.forEach((h, i)=>{
            row[h] = (cells[i] ?? '').trim();
        });
        return row;
    });
    return {
        headers,
        rows
    };
}
function escapeCell(value) {
    let str = String(value ?? '');
    // Keep spreadsheet applications from treating user-entered text as a formula.
    // Numeric values (including negative amounts) remain numeric in the export.
    if (typeof value === 'string' && /^[=+@]/.test(str)) str = `'${str}`;
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}
function toCsv(headers, rows) {
    const lines = [
        headers.map(escapeCell).join(',')
    ];
    for (const row of rows){
        lines.push(headers.map((h)=>escapeCell(row[h])).join(','));
    }
    // BOM + CRLF makes UTF-8 CSVs open correctly in Excel (including Nepali text
    // and characters such as the em dash) while remaining valid CSV elsewhere.
    return `\uFEFF${lines.join('\r\n')}`;
}
// ponytail: run `node lib/csv.js` to self-check the parser/writer round-trip.
if (process.argv[1] && __TURBOPACK__import$2e$meta__.url === (0, __TURBOPACK__imported__module__$5b$externals$5d2f$url__$5b$external$5d$__$28$url$2c$__cjs$29$__["pathToFileURL"])(process.argv[1]).href) {
    const csv = 'Item Name,Cost\n"Chili, Fresh",12.5\nOil,"8.00"';
    const { headers, rows } = parseCsv(csv);
    console.assert(headers.length === 2, 'expected 2 headers');
    console.assert(rows[0]['Item Name'] === 'Chili, Fresh', 'quoted comma parse failed');
    console.assert(rows[1]['Cost'] === '8.00', 'quoted plain value parse failed');
    console.assert(toCsv(headers, rows).includes('"Chili, Fresh"'), 'round-trip quoting failed');
    console.log('csv.js self-check passed');
}
}),
"[project]/Desktop/99shop-system-main/lib/financial-tone.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "financialTone",
    ()=>financialTone,
    "financialToneClass",
    ()=>financialToneClass
]);
const NEGATIVE_LABEL = /\b(discounts?|refunds?|void(?:ed|s)?|expenses?|costs?|cogs|purchases?|damage|shrinkage|consumption|outflows?|salary|salaries|deductions?|payables?|cash out|online out|bank out|returns?|reversals?)\b/i;
const POSITIVE_LABEL = /\b(sales?|revenue|received|collections?|collected|cash in|online in|bank in|deposits?|saved|savings|income|profits?)\b/i;
const CONDITIONAL_LABEL = /\b(profits?|difference|impact)\b/i;
function financialTone({ label = '', value = 0, tone, sign = '' } = {}) {
    if (tone === 'positive' || tone === 'negative' || tone === 'warning') return tone;
    if (sign === '-') return 'negative';
    if (sign === '+') return 'positive';
    const text = String(label);
    const number = Number(value || 0);
    if (NEGATIVE_LABEL.test(text)) return 'negative';
    if (CONDITIONAL_LABEL.test(text)) return number < 0 ? 'negative' : number > 0 ? 'positive' : 'neutral';
    if (POSITIVE_LABEL.test(text)) return 'positive';
    return 'neutral';
}
function financialToneClass(options) {
    const tone = financialTone(options);
    if (tone === 'positive') return 'text-emerald-700';
    if (tone === 'negative') return 'text-rose-700';
    if (tone === 'warning') return 'text-amber-700';
    return 'text-gray-950';
}
}),
"[project]/Desktop/99shop-system-main/lib/report-scope.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Shared reporting rules: how payment methods group into cash / digital /
 * credit / funding, and the basis note shown on journal-built reports.
 */ /**
 * Deliberately not an allow-list. `method IN ('cash','qr')` silently reported
 * nothing at all for card, eSewa, Khalti and every other provider. Anything
 * that is not cash, credit or funding is digital.
 */ __turbopack_context__.s([
    "CASH_METHODS",
    ()=>CASH_METHODS,
    "CREDIT_METHODS",
    ()=>CREDIT_METHODS,
    "FUNDING_METHODS",
    ()=>FUNDING_METHODS,
    "JOURNAL_BASIS_NOTE",
    ()=>JOURNAL_BASIS_NOTE,
    "paymentBucket",
    ()=>paymentBucket
]);
const CASH_METHODS = [
    'cash'
];
const CREDIT_METHODS = [
    'credit',
    'due',
    'unpaid',
    'on_credit',
    'payable'
];
const FUNDING_METHODS = [
    'owner_pocket',
    'business_funding'
];
function paymentBucket(method) {
    const m = String(method || '').toLowerCase();
    if (CASH_METHODS.includes(m)) return 'cash';
    if (CREDIT_METHODS.includes(m)) return 'credit';
    if (FUNDING_METHODS.includes(m)) return 'funding';
    return 'digital';
}
const JOURNAL_BASIS_NOTE = 'Built from posted accounting journal entries, so it reflects what was booked to the ledger. ' + 'Small differences from the sales reports are expected where entries were posted or adjusted ' + 'outside the sales flow.';
}),
"[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PaginationControls
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
'use client';
;
const PAGE_SIZE_CHOICES = [
    25,
    50,
    100,
    200
];
function valueOf(pagination, camelKey, snakeKey, fallback = 0) {
    return Number(pagination?.[camelKey] ?? pagination?.[snakeKey] ?? fallback);
}
function PaginationControls({ pagination, loading = false, pageSizeChoices = PAGE_SIZE_CHOICES, onPageChange, onPageSizeChange }) {
    const page = Math.max(1, valueOf(pagination, 'page', 'page', 1));
    const pageSize = Math.max(1, valueOf(pagination, 'pageSize', 'page_size', pageSizeChoices[0] || 25));
    const total = Math.max(0, valueOf(pagination, 'total', 'total', 0));
    const totalPages = Math.max(1, valueOf(pagination, 'totalPages', 'total_pages', Math.ceil(total / pageSize) || 1));
    const first = total ? (page - 1) * pageSize + 1 : 0;
    const last = total ? Math.min(total, page * pageSize) : 0;
    const btn = 'rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mt-4 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-xs text-gray-500 tabular-nums",
                children: total ? `Showing ${first.toLocaleString()}-${last.toLocaleString()} of ${total.toLocaleString()}` : 'No rows'
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                lineNumber: 27,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "inline-flex items-center gap-2 text-xs text-gray-500",
                        children: [
                            "Rows",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                value: pageSize,
                                disabled: loading,
                                onChange: (e)=>onPageSizeChange?.(Number(e.target.value)),
                                className: "h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs text-gray-700",
                                children: pageSizeChoices.map((n)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: n,
                                        children: n
                                    }, n, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                                        lineNumber: 40,
                                        columnNumber: 15
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                                lineNumber: 33,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                        lineNumber: 31,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: btn,
                                disabled: loading || page <= 1,
                                onClick: ()=>onPageChange?.(1),
                                children: "First"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                                lineNumber: 45,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: btn,
                                disabled: loading || page <= 1,
                                onClick: ()=>onPageChange?.(page - 1),
                                children: "Prev"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                                lineNumber: 48,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "px-2 text-xs text-gray-600 tabular-nums",
                                children: [
                                    "Page ",
                                    page.toLocaleString(),
                                    " of ",
                                    totalPages.toLocaleString()
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                                lineNumber: 51,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: btn,
                                disabled: loading || page >= totalPages,
                                onClick: ()=>onPageChange?.(page + 1),
                                children: "Next"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                                lineNumber: 54,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: btn,
                                disabled: loading || page >= totalPages,
                                onClick: ()=>onPageChange?.(totalPages),
                                children: "Last"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                                lineNumber: 57,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                        lineNumber: 44,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
                lineNumber: 30,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx",
        lineNumber: 26,
        columnNumber: 5
    }, this);
}
}),
"[project]/Desktop/99shop-system-main/lib/paginate.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Server-side pagination for the admin list endpoints.
 *
 * Every one of these routes used to run an unbounded `SELECT *` and ship the
 * whole table to the browser. At a hundred orders a day that is tens of
 * thousands of rows a year for sales alone, and inventory_movements grows several
 * rows per order — so the page got slower every single day it was used.
 *
 * Three rules this module exists to enforce:
 *
 *  1. Sorting happens in SQL. Sorting one page of fifty rows in the browser
 *     reorders that page only, which quietly shows the wrong rows — a
 *     correctness bug, not a cosmetic one.
 *  2. Sort columns come from a per-endpoint allowlist. The sort key arrives in
 *     a query string and is interpolated into SQL, so it can never be taken on
 *     trust.
 *  3. Exports ignore pagination entirely. The owner's requirement is that a
 *     download contains everything matching the filters, not the fifty rows
 *     that happen to be on screen, so `export=1` runs the same filtered query
 *     with no LIMIT.
 *
 * SQL here stays SQLite-flavoured and is translated for Postgres by
 * lib/db/sql.js. In particular there are no `::text` / `::date` casts — those
 * are Postgres-only and break the SQLite path. `CAST(x AS TEXT)` is the
 * portable spelling and is what the search builder uses.
 */ __turbopack_context__.s([
    "DEFAULT_PAGE_SIZE",
    ()=>DEFAULT_PAGE_SIZE,
    "MAX_PAGE_SIZE",
    ()=>MAX_PAGE_SIZE,
    "buildSearch",
    ()=>buildSearch,
    "makePagination",
    ()=>makePagination,
    "paginateQuery",
    ()=>paginateQuery,
    "readListParams",
    ()=>readListParams,
    "resolveOrderBy",
    ()=>resolveOrderBy
]);
const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;
const toInt = (value, fallback)=>{
    const n = Number.parseInt(value, 10);
    return Number.isFinite(n) ? n : fallback;
};
function readListParams(searchParams, { defaultDir = 'desc' } = {}) {
    const exportAll = searchParams.get('export') === '1' || searchParams.get('all') === '1';
    const page = Math.max(1, toInt(searchParams.get('page'), 1));
    const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, toInt(searchParams.get('page_size'), DEFAULT_PAGE_SIZE)));
    const rawDir = searchParams.get('dir') || defaultDir;
    return {
        page,
        pageSize,
        exportAll,
        sort: searchParams.get('sort') || '',
        dir: String(rawDir).toLowerCase() === 'asc' ? 'ASC' : 'DESC',
        search: (searchParams.get('search') || '').trim()
    };
}
function resolveOrderBy(sort, dir, allowed, fallbackKey, tieBreaker) {
    const expr = allowed[sort] || allowed[fallbackKey];
    if (!expr) throw new Error(`No sortable column configured for "${fallbackKey}"`);
    const direction = dir === 'ASC' ? 'ASC' : 'DESC';
    // Push NULLs last in both directions and both dialects.
    //
    // Postgres defaults to NULLS FIRST on DESC and SQLite to NULLS LAST, so
    // "biggest bill first" led with every unbilled order on Postgres and did the
    // right thing on SQLite. `NULLS LAST` is not SQLite-portable, but `x IS NULL`
    // yields false/true in Postgres and 0/1 in SQLite — and both sort the
    // non-null side first — so it fixes the ordering without a dialect branch.
    const parts = [
        `(${expr}) IS NULL`,
        `${expr} ${direction}`
    ];
    if (tieBreaker && tieBreaker !== expr) parts.push(`${tieBreaker} DESC`);
    return parts.join(', ');
}
function buildSearch(term, columns) {
    if (!term || !columns?.length) return {
        clause: '',
        params: []
    };
    const needle = `%${term.toLowerCase()}%`;
    const clause = `(${columns.map((c)=>`lower(CAST(COALESCE(${c}, '') AS TEXT)) LIKE ?`).join(' OR ')})`;
    return {
        clause,
        params: columns.map(()=>needle)
    };
}
async function paginateQuery(db, { columns, from, where = '1=1', params = [], orderBy, page, pageSize, exportAll }) {
    const countRow = await db.get(`SELECT COUNT(*) AS total FROM ${from} WHERE ${where}`, params);
    const total = Number(countRow?.total ?? countRow?.TOTAL ?? 0);
    if (exportAll) {
        const rows = await db.all(`SELECT ${columns} FROM ${from} WHERE ${where} ORDER BY ${orderBy}`, params);
        return {
            rows,
            pagination: makePagination({
                page: 1,
                pageSize: rows.length,
                total,
                exported: true
            })
        };
    }
    const rows = await db.all(`SELECT ${columns} FROM ${from} WHERE ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, [
        ...params,
        pageSize,
        (page - 1) * pageSize
    ]);
    return {
        rows,
        pagination: makePagination({
            page,
            pageSize,
            total
        })
    };
}
function makePagination({ page, pageSize, total, exported = false }) {
    const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
    return {
        page,
        page_size: pageSize,
        total,
        total_pages: totalPages,
        has_more: !exported && page < totalPages,
        exported
    };
}
}),
"[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "BarChart",
    ()=>BarChart,
    "BusinessInsights",
    ()=>BusinessInsights,
    "ChartCard",
    ()=>ChartCard,
    "ChartGrid",
    ()=>ChartGrid,
    "DataTable",
    ()=>DataTable,
    "KpiCards",
    ()=>KpiCards,
    "QuickChips",
    ()=>QuickChips,
    "RankBars",
    ()=>RankBars,
    "RecordDetailsModal",
    ()=>RecordDetailsModal,
    "ScatterChart",
    ()=>ScatterChart,
    "TrendChart",
    ()=>TrendChart,
    "formatValue",
    ()=>formatValue
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
/**
 * Presentation primitives for the Reports analytics centre.
 * Same visual language as the Dashboard and Inventory pages:
 * white cards, border-gray-200, rounded-2xl, shadow-sm, gray-900 headings,
 * gray-500 secondary text, small colour chips, semantic colour only.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$dom$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-dom.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Area$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/cartesian/Area.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$AreaChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/chart/AreaChart.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Bar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/cartesian/Bar.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$BarChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/chart/BarChart.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$CartesianGrid$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/cartesian/CartesianGrid.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Cell$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/component/Cell.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$LabelList$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/component/LabelList.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/component/ResponsiveContainer.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Scatter$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/cartesian/Scatter.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$ScatterChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/chart/ScatterChart.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Tooltip$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/component/Tooltip.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$XAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/cartesian/XAxis.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$YAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/cartesian/YAxis.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$ZAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/recharts/es6/cartesian/ZAxis.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/trending-up.js [app-ssr] (ecmascript) <export default as TrendingUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingDown$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/trending-down.js [app-ssr] (ecmascript) <export default as TrendingDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$star$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Star$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/star.js [app-ssr] (ecmascript) <export default as Star>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2d$3$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock3$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/clock-3.js [app-ssr] (ecmascript) <export default as Clock3>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$credit$2d$card$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CreditCard$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/credit-card.js [app-ssr] (ecmascript) <export default as CreditCard>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/wallet.js [app-ssr] (ecmascript) <export default as Wallet>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/info.js [app-ssr] (ecmascript) <export default as Info>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-ssr] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/search.js [app-ssr] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpDown$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/arrow-up-down.js [app-ssr] (ecmascript) <export default as ArrowUpDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/download.js [app-ssr] (ecmascript) <export default as Download>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lightbulb$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Lightbulb$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/lightbulb.js [app-ssr] (ecmascript) <export default as Lightbulb>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/x.js [app-ssr] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LoaderCircle$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-ssr] (ecmascript) <export default as LoaderCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2d$text$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ReceiptText$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/receipt-text.js [app-ssr] (ecmascript) <export default as ReceiptText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageSearch$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/package-search.js [app-ssr] (ecmascript) <export default as PackageSearch>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$currency$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/currency.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/report-dates.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$csv$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/csv.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$financial$2d$tone$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/financial-tone.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$scope$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/report-scope.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$ui$2f$pagination$2d$controls$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/ui/pagination-controls.jsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/paginate.js [app-ssr] (ecmascript)");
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
const CHIP_ICONS = {
    up: {
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__["TrendingUp"],
        tone: 'bg-emerald-50 text-emerald-600'
    },
    down: {
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingDown$3e$__["TrendingDown"],
        tone: 'bg-red-50 text-red-600'
    },
    star: {
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$star$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Star$3e$__["Star"],
        tone: 'bg-amber-50 text-amber-600'
    },
    clock: {
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2d$3$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock3$3e$__["Clock3"],
        tone: 'bg-blue-50 text-blue-600'
    },
    card: {
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$credit$2d$card$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CreditCard$3e$__["CreditCard"],
        tone: 'bg-violet-50 text-violet-600'
    },
    wallet: {
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__["Wallet"],
        tone: 'bg-teal-50 text-teal-600'
    },
    warn: {
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"],
        tone: 'bg-amber-50 text-amber-600'
    },
    info: {
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__["Info"],
        tone: 'bg-gray-100 text-gray-500'
    }
};
const TONE_CARD = {
    positive: 'border-emerald-200 bg-emerald-50/40',
    warning: 'border-amber-200 bg-amber-50/40',
    negative: 'border-red-200 bg-red-50/40',
    neutral: 'border-gray-200 bg-white'
};
const STATUS_TONE = {
    completed: 'bg-emerald-50 text-emerald-700',
    paid: 'bg-emerald-50 text-emerald-700',
    ok: 'bg-emerald-50 text-emerald-700',
    positive: 'bg-emerald-50 text-emerald-700',
    ready: 'bg-blue-50 text-blue-700',
    confirmed: 'bg-blue-50 text-blue-700',
    seated: 'bg-blue-50 text-blue-700',
    occupied: 'bg-blue-50 text-blue-700',
    preparing: 'bg-amber-50 text-amber-700',
    pending: 'bg-gray-100 text-gray-600',
    new: 'bg-gray-100 text-gray-600',
    low: 'bg-amber-50 text-amber-700',
    reserved: 'bg-violet-50 text-violet-700',
    cancelled: 'bg-red-50 text-red-700',
    no_show: 'bg-red-50 text-red-700',
    'out of stock': 'bg-red-50 text-red-700',
    available: 'bg-gray-100 text-gray-600'
};
/**
 * Chart palette — deliberately small.
 *
 * Every chart on this page is single-series, so hue never carries identity
 * *within* a chart; it only sets the card's tone. That lets the whole app run on
 * two neutral accents (blue for series, slate for ranked lists) plus three
 * reserved semantic tones (profit / expense / loss). The legacy `violet` and
 * `teal` keys collapse onto blue on purpose — seven hues across the tabs read as
 * a rainbow, which the design language forbids.
 *
 * Validated with the dataviz palette checker (light surface): lightness band,
 * chroma floor, normal-vision separation and 3:1 contrast all pass. The
 * amber↔emerald pair sits in the 6–8 CVD band, which is safe here only because
 * those two never appear as two series inside one chart.
 */ const CHART_COLORS = {
    blue: '#2563eb',
    violet: '#2563eb',
    teal: '#2563eb',
    slate: '#475569',
    emerald: '#059669',
    amber: '#d97706',
    red: '#be123c',
    pink: '#d6316f'
};
const AXIS_TICK = {
    fontSize: 11,
    fill: '#9ca3af'
};
const GRID_STROKE = '#f3f4f6';
/** Subtle, not flashy: one short ease-out on mount. */ const ANIM = {
    isAnimationActive: true,
    animationDuration: 550,
    animationEasing: 'ease-out'
};
const pickColor = (color)=>CHART_COLORS[color] || CHART_COLORS.blue;
function formatValue(value, format) {
    if (value == null || value === '') return '—';
    switch(format){
        case 'currency':
            {
                // Paise only matter under Rs 1,000; above that they just overflow the card.
                const n = Number(value) || 0;
                if (Math.abs(n) < 1000) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$currency$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCurrency"])(n);
                return `Rs ${Math.round(n).toLocaleString('en-IN')}`;
            }
        case 'percent':
            return `${(Number(value) || 0).toFixed(1)}%`;
        case 'decimal':
            return (Number(value) || 0).toFixed(1);
        case 'minutes':
            return `${Math.round(Number(value) || 0)} min`;
        case 'number':
            return Number.isFinite(Number(value)) ? Number(value).toLocaleString() : String(value);
        case 'datetime':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatNepalDateTime"])(value);
        case 'date':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatNepalDisplay"])(String(value).slice(0, 10));
        default:
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCalendarText"])(value);
    }
}
function QuickChips({ chips }) {
    if (!chips?.length) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3 animate-in fade-in duration-300",
        children: chips.map((chip, i)=>{
            const meta = CHIP_ICONS[chip.icon] || CHIP_ICONS.info;
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: `shrink-0 rounded-lg p-1.5 ${meta.tone}`,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(meta.Icon, {
                            className: "h-4 w-4"
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 142,
                            columnNumber: 15
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 141,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-gray-700 leading-snug",
                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCalendarText"])(chip.text)
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 144,
                        columnNumber: 13
                    }, this)
                ]
            }, i, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 140,
                columnNumber: 11
            }, this);
        })
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 136,
        columnNumber: 5
    }, this);
}
function KpiCards({ kpis, groups }) {
    if (!kpis?.length) return null;
    /*
   * Beyond about six figures a flat grid stops being scannable and starts
   * inviting nonsense arithmetic across unrelated cards. When the report
   * supplies groups, band them under the question each answers.
   */ if (groups?.length) {
        const byKey = new Map(kpis.map((k)=>[
                k.key,
                k
            ]));
        const grouped = groups.map((g)=>({
                ...g,
                items: g.keys.map((k)=>byKey.get(k)).filter(Boolean)
            })).filter((g)=>g.items.length);
        const claimed = new Set(grouped.flatMap((g)=>g.items.map((k)=>k.key)));
        const leftovers = kpis.filter((k)=>!claimed.has(k.key));
        const bands = leftovers.length ? [
            ...grouped,
            {
                id: 'other',
                title: 'Other',
                caption: null,
                items: leftovers
            }
        ] : grouped;
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-5 animate-in fade-in duration-300",
            children: bands.map((band)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mb-2.5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                    className: "text-sm font-semibold text-gray-900",
                                    children: band.title
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 178,
                                    columnNumber: 15
                                }, this),
                                band.caption && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "mt-0.5 text-xs text-gray-500",
                                    children: band.caption
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 179,
                                    columnNumber: 32
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 177,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(KpiGrid, {
                            kpis: band.items
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 181,
                            columnNumber: 13
                        }, this)
                    ]
                }, band.id, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 176,
                    columnNumber: 11
                }, this))
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
            lineNumber: 174,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(KpiGrid, {
        kpis: kpis
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 188,
        columnNumber: 10
    }, this);
}
function KpiGrid({ kpis }) {
    const cols = kpis.length >= 5 ? 'xl:grid-cols-5' : 'lg:grid-cols-4';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `grid grid-cols-2 gap-3 sm:gap-5 ${cols}`,
        children: kpis.map((kpi)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: `rounded-2xl border p-4 shadow-sm sm:p-6 ${kpi.highlight ? 'border-emerald-200 bg-emerald-50/50 ring-1 ring-emerald-100' : 'border-gray-200 bg-white'}`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs font-medium text-gray-500 sm:text-sm",
                        children: kpi.hint ? // A metric an owner cannot define is a metric they cannot trust.
                        // The dotted underline is the affordance; the definition is one
                        // hover away rather than crowding thirteen cards with prose.
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "cursor-help decoration-dotted underline-offset-2 [text-decoration-line:underline]",
                            title: kpi.hint,
                            children: kpi.label
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 207,
                            columnNumber: 15
                        }, this) : kpi.label
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 202,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        className: `mt-2 truncate text-xl font-bold tabular-nums sm:text-2xl ${kpi.format === 'currency' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$financial$2d$tone$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["financialToneClass"])(kpi) : 'text-gray-900'}`,
                        title: String(kpi.value ?? ''),
                        children: formatValue(kpi.value, kpi.format)
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 214,
                        columnNumber: 11
                    }, this),
                    kpi.sub && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-1 truncate text-xs text-gray-400",
                        children: kpi.sub
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 217,
                        columnNumber: 23
                    }, this),
                    kpi.change != null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: `mt-1 inline-flex items-center gap-1 text-xs font-medium ${kpi.change >= 0 ? 'text-emerald-600' : 'text-red-600'}`,
                        children: [
                            kpi.change >= 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__["TrendingUp"], {
                                className: "h-3 w-3"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 220,
                                columnNumber: 34
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingDown$3e$__["TrendingDown"], {
                                className: "h-3 w-3"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 220,
                                columnNumber: 71
                            }, this),
                            kpi.change >= 0 ? '+' : '',
                            kpi.change,
                            "%"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 219,
                        columnNumber: 13
                    }, this)
                ]
            }, kpi.key, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 196,
                columnNumber: 9
            }, this))
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 194,
        columnNumber: 5
    }, this);
}
function ChartCard({ title, hint, children, isEmpty, empty, className = '' }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 animate-in fade-in duration-300 ${className}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mb-5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "text-base font-semibold text-gray-900",
                        children: title
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 235,
                        columnNumber: 9
                    }, this),
                    hint && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-0.5 text-xs text-gray-400",
                        children: hint
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 236,
                        columnNumber: 18
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 234,
                columnNumber: 7
            }, this),
            isEmpty ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "py-12 text-center text-sm text-gray-500",
                children: empty
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 238,
                columnNumber: 18
            }, this) : children
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 233,
        columnNumber: 5
    }, this);
}
/* ---------------------------- chart primitives ---------------------------- */ /*
 * Three shared wrappers cover every chart in the app (dashboard, report tabs,
 * expenses). Callers pass the same `{ label, sub, value, meta }` rows they always
 * have and pick a palette key — nothing configures recharts inline.
 *
 * None of these render their own empty state: <ChartCard isEmpty> already swaps
 * in a friendly message before the chart mounts, so an empty frame is
 * impossible. No legends either — every series here is single, and a legend box
 * for one series is pure clutter; the card title names it.
 */ /** Shared hover card. Shows the long label, the formatted value and any meta. */ function ChartTooltip({ active, payload, format }) {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    if (!d) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-md",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-xs font-medium capitalize text-gray-500",
                children: d.sub || d.label
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 262,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "mt-0.5 text-sm font-semibold tabular-nums text-gray-900",
                children: formatValue(d.value, format)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 263,
                columnNumber: 7
            }, this),
            d.meta && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "mt-0.5 text-xs text-gray-400",
                children: d.meta
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 266,
                columnNumber: 18
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 261,
        columnNumber: 5
    }, this);
}
/** Axis ticks stay short so they never collide — the tooltip carries the detail. */ function compactTick(value, format) {
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value ?? '');
    if (Math.abs(n) >= 1000) return `${Math.round(n / 100) / 10}k`;
    return String(Math.round(n * 10) / 10);
}
const truncate = (s, max)=>{
    const str = String(s ?? '');
    return str.length > max ? `${str.slice(0, max - 1)}…` : str;
};
function TrendChart({ data, color = 'blue', format = 'currency', height = 200 }) {
    const stroke = pickColor(color);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResponsiveContainer"], {
        width: "100%",
        height: height,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$AreaChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AreaChart"], {
            data: data,
            margin: {
                top: 8,
                right: 8,
                left: -12,
                bottom: 0
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$CartesianGrid$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CartesianGrid"], {
                    stroke: GRID_STROKE,
                    vertical: false
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 294,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$XAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["XAxis"], {
                    dataKey: "label",
                    tick: AXIS_TICK,
                    tickLine: false,
                    axisLine: false,
                    interval: "preserveStartEnd",
                    minTickGap: 12
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 295,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$YAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["YAxis"], {
                    tick: AXIS_TICK,
                    tickLine: false,
                    axisLine: false,
                    width: 48,
                    tickFormatter: (v)=>compactTick(v, format)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 296,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Tooltip$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Tooltip"], {
                    cursor: {
                        stroke: '#d1d5db',
                        strokeWidth: 1
                    },
                    content: (p)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ChartTooltip, {
                            ...p,
                            format: format
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 297,
                            columnNumber: 83
                        }, void 0)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 297,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Area$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Area"], {
                    type: "monotone",
                    dataKey: "value",
                    stroke: stroke,
                    strokeWidth: 2,
                    fill: stroke,
                    fillOpacity: 0.12,
                    activeDot: {
                        r: 4,
                        strokeWidth: 2,
                        stroke: '#fff'
                    },
                    ...ANIM
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 299,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
            lineNumber: 293,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 292,
        columnNumber: 5
    }, this);
}
function BarChart({ data, color = 'blue', format = 'currency', height = 200 }) {
    const fill = pickColor(color);
    const hasNegative = data.some((d)=>Number(d.value) < 0);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResponsiveContainer"], {
        width: "100%",
        height: height,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$BarChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["BarChart"], {
            data: data,
            margin: {
                top: 8,
                right: 8,
                left: -12,
                bottom: 0
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$CartesianGrid$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CartesianGrid"], {
                    stroke: GRID_STROKE,
                    vertical: false
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 325,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$XAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["XAxis"], {
                    dataKey: "label",
                    tick: AXIS_TICK,
                    tickLine: false,
                    axisLine: false,
                    interval: "preserveStartEnd",
                    minTickGap: 4
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 326,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$YAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["YAxis"], {
                    tick: AXIS_TICK,
                    tickLine: false,
                    axisLine: false,
                    width: 48,
                    tickFormatter: (v)=>compactTick(v, format)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 327,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Tooltip$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Tooltip"], {
                    cursor: {
                        fill: '#f9fafb'
                    },
                    content: (p)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ChartTooltip, {
                            ...p,
                            format: format
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 328,
                            columnNumber: 65
                        }, void 0)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 328,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Bar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Bar"], {
                    dataKey: "value",
                    fill: fill,
                    radius: [
                        4,
                        4,
                        0,
                        0
                    ],
                    maxBarSize: 44,
                    ...ANIM,
                    children: hasNegative && data.map((d, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Cell$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Cell"], {
                            fill: Number(d.value) < 0 ? CHART_COLORS.red : fill
                        }, i, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 332,
                            columnNumber: 15
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 329,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
            lineNumber: 324,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 323,
        columnNumber: 5
    }, this);
}
function RankBars({ data, color = 'slate', format = 'currency', limit = 12 }) {
    const rows = data.slice(0, limit);
    const fill = pickColor(color);
    // One comfortable row height, with a floor so a two-row chart is not a sliver.
    const height = Math.max(120, rows.length * 34 + 16);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResponsiveContainer"], {
        width: "100%",
        height: height,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$BarChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["BarChart"], {
            data: rows,
            layout: "vertical",
            margin: {
                top: 0,
                right: 64,
                left: 0,
                bottom: 0
            },
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$CartesianGrid$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CartesianGrid"], {
                    stroke: GRID_STROKE,
                    horizontal: false
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 353,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$XAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["XAxis"], {
                    type: "number",
                    tick: AXIS_TICK,
                    tickLine: false,
                    axisLine: false,
                    tickFormatter: (v)=>compactTick(v, format)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 354,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$YAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["YAxis"], {
                    type: "category",
                    dataKey: "label",
                    tick: {
                        ...AXIS_TICK,
                        fontSize: 12,
                        fill: '#374151'
                    },
                    tickLine: false,
                    axisLine: false,
                    width: 124,
                    tickFormatter: (v)=>truncate(v, 18)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 355,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Tooltip$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Tooltip"], {
                    cursor: {
                        fill: '#f9fafb'
                    },
                    content: (p)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ChartTooltip, {
                            ...p,
                            format: format
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 364,
                            columnNumber: 65
                        }, void 0)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 364,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Bar$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Bar"], {
                    dataKey: "value",
                    fill: fill,
                    radius: [
                        0,
                        4,
                        4,
                        0
                    ],
                    maxBarSize: 18,
                    ...ANIM,
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$LabelList$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["LabelList"], {
                        dataKey: "value",
                        position: "right",
                        className: "fill-gray-500",
                        style: {
                            fontSize: 11
                        },
                        formatter: (v)=>formatValue(v, format)
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 367,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 365,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
            lineNumber: 352,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 351,
        columnNumber: 5
    }, this);
}
function ScatterChart({ data, xLabel, yLabel, height = 260 }) {
    const points = data.filter((d)=>Number.isFinite(d.x) && Number.isFinite(d.y));
    const maxX = Math.max(1, ...points.map((d)=>d.x));
    const maxY = Math.max(1, ...points.map((d)=>d.y));
    const minY = Math.min(0, ...points.map((d)=>d.y));
    const midX = maxX / 2;
    const midY = minY + (maxY - minY) / 2;
    const toneOf = (d)=>d.x >= midX && d.y >= midY ? CHART_COLORS.emerald : d.x < midX && d.y < midY ? CHART_COLORS.red : '#9ca3af';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$ResponsiveContainer$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResponsiveContainer"], {
                width: "100%",
                height: height,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$chart$2f$ScatterChart$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ScatterChart"], {
                    margin: {
                        top: 8,
                        right: 12,
                        left: -12,
                        bottom: 4
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$CartesianGrid$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["CartesianGrid"], {
                            stroke: GRID_STROKE
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 395,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$XAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["XAxis"], {
                            type: "number",
                            dataKey: "x",
                            name: xLabel,
                            tick: AXIS_TICK,
                            tickLine: false,
                            axisLine: false
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 396,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$YAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["YAxis"], {
                            type: "number",
                            dataKey: "y",
                            name: yLabel,
                            tick: AXIS_TICK,
                            tickLine: false,
                            axisLine: false,
                            width: 48,
                            tickFormatter: (v)=>`${Math.round(v)}%`
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 397,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$ZAxis$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ZAxis"], {
                            range: [
                                42,
                                42
                            ]
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 398,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Tooltip$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Tooltip"], {
                            cursor: {
                                strokeDasharray: '3 3',
                                stroke: '#d1d5db'
                            },
                            content: ({ active, payload })=>{
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-md",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs font-medium text-gray-900",
                                            children: d.label
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                            lineNumber: 406,
                                            columnNumber: 19
                                        }, void 0),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-0.5 text-xs text-gray-500",
                                            children: [
                                                formatValue(d.x, 'number'),
                                                " sold · ",
                                                d.y.toFixed(1),
                                                "% margin"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                            lineNumber: 407,
                                            columnNumber: 19
                                        }, void 0)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 405,
                                    columnNumber: 17
                                }, void 0);
                            }
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 399,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$cartesian$2f$Scatter$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Scatter"], {
                            data: points,
                            ...ANIM,
                            children: points.map((d, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$recharts$2f$es6$2f$component$2f$Cell$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Cell"], {
                                    fill: toneOf(d),
                                    fillOpacity: 0.75
                                }, i, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 416,
                                    columnNumber: 15
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 414,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 394,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 393,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            xLabel,
                            " →"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 423,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "inline-flex items-center gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "inline-flex items-center gap-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "h-2 w-2 rounded-full",
                                        style: {
                                            background: CHART_COLORS.emerald
                                        }
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 426,
                                        columnNumber: 13
                                    }, this),
                                    " Stars"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 425,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "inline-flex items-center gap-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "h-2 w-2 rounded-full",
                                        style: {
                                            background: CHART_COLORS.red
                                        }
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 429,
                                        columnNumber: 13
                                    }, this),
                                    " Underperformers"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 428,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 424,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            "↑ ",
                            yLabel
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 432,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 422,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 392,
        columnNumber: 5
    }, this);
}
function BusinessInsights({ insights }) {
    if (!insights?.length) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "animate-in fade-in duration-300",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mb-4 flex items-center gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lightbulb$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Lightbulb$3e$__["Lightbulb"], {
                        className: "h-5 w-5 text-amber-500"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 444,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "text-base font-semibold text-gray-900",
                        children: "Business Insights"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 445,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 443,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-4 md:grid-cols-2",
                children: insights.map((insight, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: `rounded-2xl border p-5 shadow-sm ${TONE_CARD[insight.tone] || TONE_CARD.neutral}`,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm font-semibold text-gray-900",
                                children: insight.title
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 450,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-1.5 text-sm leading-relaxed text-gray-600",
                                children: insight.body
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 451,
                                columnNumber: 13
                            }, this)
                        ]
                    }, i, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 449,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 447,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 442,
        columnNumber: 5
    }, this);
}
function Badge({ value }) {
    const key = String(value || '').toLowerCase();
    const semanticTone = (()=>{
        if (/cancel|removed|void|refund|reduced|failed|declined/.test(key)) return 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200';
        if (/edit|revis|reopen|change|increased/.test(key)) return 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200';
        if (/added|settled|completed|approved/.test(key)) return 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200';
        if (/order|sale|payment|customer/.test(key)) return 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200';
        return null;
    })();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: `inline-flex rounded-md px-2 py-0.5 text-xs font-medium capitalize ${STATUS_TONE[key] || semanticTone || 'bg-gray-100 text-gray-600'}`,
        children: value || '—'
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 469,
        columnNumber: 5
    }, this);
}
function DataTable({ title, columns, rows, empty, csvName, onExportAll, toolbar, visibleColumnKeys, onRowClick, onBillClick, onEntityClick, pagination: serverPagination, onPageChange, onPageSizeChange, pageLoading = false, tableTotals, paymentTotals: serverPaymentTotals, accentClass }) {
    const [search, setSearch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [sort, setSort] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        key: null,
        dir: 'desc'
    });
    const [clientPage, setClientPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(1);
    const [clientPageSize, setClientPageSize] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DEFAULT_PAGE_SIZE"]);
    const [detailRow, setDetailRow] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [detailData, setDetailData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [detailError, setDetailError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [detailLoading, setDetailLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const visible = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const needle = search.trim().toLowerCase();
        let out = needle ? rows.filter((row)=>columns.some((c)=>String(row[c.key] ?? '').toLowerCase().includes(needle))) : rows.slice();
        if (sort.key) {
            const col = columns.find((c)=>c.key === sort.key);
            const numeric = [
                'currency',
                'number',
                'percent'
            ].includes(col?.type);
            out.sort((a, b)=>{
                let av = a[sort.key];
                let bv = b[sort.key];
                if (col?.type === 'datetime') {
                    av = new Date(av || 0).getTime();
                    bv = new Date(bv || 0).getTime();
                } else if (numeric) {
                    av = Number(av) || 0;
                    bv = Number(bv) || 0;
                } else {
                    av = String(av ?? '').toLowerCase();
                    bv = String(bv ?? '').toLowerCase();
                }
                if (av < bv) return sort.dir === 'asc' ? -1 : 1;
                if (av > bv) return sort.dir === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return out;
    }, [
        rows,
        columns,
        search,
        sort
    ]);
    const usesServerPaging = Boolean(serverPagination);
    const activePageSize = usesServerPaging ? Number(serverPagination.page_size ?? serverPagination.pageSize ?? __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DEFAULT_PAGE_SIZE"]) : clientPageSize;
    const activePage = usesServerPaging ? Number(serverPagination.page ?? 1) : clientPage;
    const totalRows = usesServerPaging ? Number(serverPagination.total ?? rows.length) : visible.length;
    const pagedVisible = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (usesServerPaging) return visible;
        if (visible.length <= activePageSize) return visible;
        const offset = (activePage - 1) * activePageSize;
        return visible.slice(offset, offset + activePageSize);
    }, [
        visible,
        usesServerPaging,
        activePage,
        activePageSize
    ]);
    const tablePagination = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (usesServerPaging) return serverPagination;
        if (visible.length <= activePageSize) return null;
        const totalPages = Math.max(1, Math.ceil(visible.length / activePageSize));
        return {
            page: activePage,
            page_size: activePageSize,
            total: visible.length,
            total_pages: totalPages,
            has_more: activePage < totalPages
        };
    }, [
        usesServerPaging,
        serverPagination,
        visible.length,
        activePage,
        activePageSize
    ]);
    const tableColumns = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!visibleColumnKeys?.length) return columns;
        const keys = new Set(visibleColumnKeys);
        const compact = columns.filter((column)=>keys.has(column.key));
        return compact.length ? compact : columns;
    }, [
        columns,
        visibleColumnKeys
    ]);
    const toggleSort = (key)=>{
        setClientPage(1);
        setSort((prev)=>prev.key === key ? {
                key,
                dir: prev.dir === 'asc' ? 'desc' : 'asc'
            } : {
                key,
                dir: 'desc'
            });
    };
    const openDetails = (row)=>{
        const billId = row._bill_id ?? row._links?.bill_number?.id;
        if (billId && onBillClick) {
            onBillClick(billId);
            return;
        }
        if (onRowClick) {
            onRowClick(row);
            return;
        }
        setDetailData(null);
        setDetailError(null);
        setDetailLoading(false);
        setDetailRow(row);
    };
    const totalColumns = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>tableColumns.filter((column)=>{
            if (column.total === false) return false;
            if (column.total === 'sum') return true;
            if (![
                'currency',
                'number'
            ].includes(column.type)) return false;
            return !/(avg|average|margin|rate|minutes?|wait|duration|utilisation|percent|%)/i.test(column.label);
        }), [
        tableColumns
    ]);
    const totalKeys = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>new Set(totalColumns.map((column)=>column.key)), [
        totalColumns
    ]);
    const totalLabelIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const firstNonTotal = tableColumns.findIndex((column)=>!totalKeys.has(column.key));
        return firstNonTotal >= 0 ? firstNonTotal : 0;
    }, [
        tableColumns,
        totalKeys
    ]);
    const totalsFor = (source)=>Object.fromEntries(totalColumns.map((column)=>[
                column.key,
                source.reduce((sum, row)=>sum + (Number(row[column.key]) || 0), 0)
            ]));
    const footerTotals = search.trim() ? totalsFor(visible) : tableTotals && Object.keys(tableTotals).length ? tableTotals : totalsFor(visible);
    const paymentSplit = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const amountKey = totalColumns.find((column)=>column.type === 'currency' && !/cash_amount|digital_amount|credit_amount/.test(column.key))?.key || totalColumns.find((column)=>column.type === 'currency')?.key || totalColumns[totalColumns.length - 1]?.key;
        const hasMethod = tableColumns.some((column)=>column.key === 'payment_method' || column.key === 'payment' || column.key === 'method');
        const hasBucketCols = tableColumns.some((column)=>column.key === 'cash_amount') || Boolean(tableTotals?.cash_amount != null || tableTotals?.digital_amount != null || tableTotals?.credit_amount != null) || Boolean(serverPaymentTotals);
        const fromBucketColumns = (source)=>{
            const totals = {
                cash: 0,
                digital: 0,
                credit: 0,
                funding: 0
            };
            let matched = false;
            for (const row of source){
                if (row.cash_amount != null || row.digital_amount != null || row.credit_amount != null) {
                    totals.cash += Number(row.cash_amount) || 0;
                    totals.digital += Number(row.digital_amount) || 0;
                    totals.credit += Number(row.credit_amount) || 0;
                    matched = true;
                    continue;
                }
                // Prefer a single method field — never the sales "payment" display string
                // (GROUP_CONCAT can be "cash, qr" and would bucket wrongly).
                const method = row.payment_method ?? row.method;
                if (method != null && amountKey) {
                    totals[(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$scope$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["paymentBucket"])(method)] += Number(row[amountKey]) || 0;
                    matched = true;
                }
            }
            return matched ? totals : null;
        };
        if (!hasMethod && !hasBucketCols) return null;
        // Table search narrows the visible set — recompute so Cash/Online/Credit match what is shown.
        if (search.trim()) return fromBucketColumns(visible);
        if (serverPaymentTotals && (serverPaymentTotals.cash != null || serverPaymentTotals.digital != null || serverPaymentTotals.credit != null || serverPaymentTotals.funding != null)) {
            return {
                cash: Number(serverPaymentTotals.cash) || 0,
                digital: Number(serverPaymentTotals.digital) || 0,
                credit: Number(serverPaymentTotals.credit) || 0,
                funding: Number(serverPaymentTotals.funding) || 0
            };
        }
        // Sales invoices already sum cash/digital/credit in table.totals from the server.
        if (tableTotals && (tableTotals.cash_amount != null || tableTotals.digital_amount != null || tableTotals.credit_amount != null)) {
            return {
                cash: Number(tableTotals.cash_amount) || 0,
                digital: Number(tableTotals.digital_amount) || 0,
                credit: Number(tableTotals.credit_amount) || 0
            };
        }
        if (!usesServerPaging || hasMethod) {
            return fromBucketColumns(visible);
        }
        return null;
    }, [
        serverPaymentTotals,
        search,
        visible,
        tableColumns,
        totalColumns,
        usesServerPaging,
        tableTotals
    ]);
    const showPaymentSplit = Boolean(paymentSplit);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!detailRow) return undefined;
        const previousOverflow = document.body.style.overflow;
        const closeOnEscape = (event)=>{
            if (event.key === 'Escape') setDetailRow(null);
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', closeOnEscape);
        return ()=>{
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', closeOnEscape);
        };
    }, [
        detailRow
    ]);
    /**
   * A download is the complete table, never the truncated view: when the server
   * capped this table, re-ask for it uncapped before writing the file.
   */ const exportCsv = async ()=>{
        let source = visible;
        const needsFullExport = onExportAll && (usesServerPaging ? totalRows > rows.length : visible.length > pagedVisible.length);
        if (needsFullExport) {
            const full = await onExportAll();
            if (full?.length) {
                const needle = search.trim().toLowerCase();
                source = needle ? full.filter((row)=>columns.some((c)=>String(row[c.key] ?? '').toLowerCase().includes(needle))) : full;
            }
        }
        const headers = columns.map((c)=>c.label);
        const exportValue = (column, value)=>{
            if (value == null || value === '') return '';
            if (column.type === 'datetime') return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatNepalDateTime"])(value);
            if (column.type === 'date') return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatNepalDisplay"])(String(value).slice(0, 10));
            if (/(^|_)(date|day)$|\bdate\b|\bday\b/i.test(`${column.key || ''} ${column.label || ''}`)) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatNepalDisplay"])(String(value).slice(0, 10));
            if ([
                'currency',
                'percent',
                'decimal',
                'minutes',
                'number'
            ].includes(column.type)) {
                return formatValue(value, column.type);
            }
            return value;
        };
        const csvRows = source.map((row)=>Object.fromEntries(columns.map((c)=>[
                    c.label,
                    exportValue(c, row[c.key])
                ])));
        if (source.length && totalColumns.length) {
            const exportTotals = totalsFor(source);
            csvRows.push(Object.fromEntries(columns.map((column, index)=>[
                    column.label,
                    index === 0 ? 'TOTAL' : exportValue(column, exportTotals[column.key])
                ])));
            if (showPaymentSplit && paymentSplit) {
                const breakdown = [
                    [
                        'Cash',
                        paymentSplit.cash
                    ],
                    [
                        'Online',
                        paymentSplit.digital
                    ],
                    [
                        'Funding',
                        paymentSplit.funding
                    ],
                    [
                        'Credit',
                        paymentSplit.credit
                    ]
                ];
                csvRows.push(Object.fromEntries(headers.map((header)=>[
                        header,
                        ''
                    ])));
                breakdown.forEach(([method, amount], rowIndex)=>{
                    csvRows.push(Object.fromEntries(columns.map((column, index)=>[
                            column.label,
                            index === 0 ? rowIndex === 0 ? 'PAYMENT BREAKDOWN' : '' : index === 1 ? columns.length > 2 ? method : `${method}: ${formatValue(amount, 'currency')}` : index === 2 ? formatValue(amount, 'currency') : ''
                        ])));
                });
            }
        }
        const blob = new Blob([
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$csv$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toCsv"])(headers, csvRows)
        ], {
            type: 'text/csv;charset=utf-8;'
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${csvName || 'report'}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `rounded-2xl border-x border-b border-gray-200 border-t-4 ${accentClass || 'border-t-gray-200'} bg-white p-5 shadow-sm sm:p-6 animate-in fade-in duration-300`,
        children: [
            toolbar && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "-mx-5 -mt-5 mb-5 border-b border-gray-200 sm:-mx-6 sm:-mt-6",
                children: toolbar
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 731,
                columnNumber: 19
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-baseline gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "text-base font-semibold text-gray-900",
                                children: title
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 734,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-xs text-gray-400",
                                children: usesServerPaging || tablePagination ? `${totalRows.toLocaleString()} record${totalRows === 1 ? '' : 's'}` : `${visible.length} row${visible.length === 1 ? '' : 's'}`
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 735,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 733,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative w-full sm:w-56",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"], {
                                        className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 743,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "search",
                                        value: search,
                                        onChange: (e)=>{
                                            setSearch(e.target.value);
                                            setClientPage(1);
                                        },
                                        placeholder: "Search this table…",
                                        className: "h-10 w-full rounded-lg border border-gray-300 pl-9 pr-3 text-sm text-gray-900"
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 744,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 742,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: exportCsv,
                                disabled: !visible.length,
                                className: "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__["Download"], {
                                        className: "h-4 w-4"
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 761,
                                        columnNumber: 13
                                    }, this),
                                    " CSV"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 755,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 741,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 732,
                columnNumber: 7
            }, this),
            !pagedVisible.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "py-12 text-center text-sm text-gray-500",
                children: search.trim() ? `Nothing in this table matches “${search.trim()}”.` : empty
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 768,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "max-h-[560px] overflow-auto rounded-t-xl border border-gray-100",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    className: "w-full min-w-[640px] text-sm",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            className: "sticky top-0 z-10 bg-white",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: "border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-400",
                                children: tableColumns.map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: `whitespace-nowrap px-4 py-3 font-semibold ${c.align === 'right' ? 'text-right' : ''}`,
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>toggleSort(c.key),
                                            className: "inline-flex items-center gap-1 hover:text-gray-700",
                                            children: [
                                                c.label,
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpDown$3e$__["ArrowUpDown"], {
                                                    className: `h-3 w-3 ${sort.key === c.key ? 'text-gray-700' : 'text-gray-300'}`
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                    lineNumber: 780,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                            lineNumber: 778,
                                            columnNumber: 21
                                        }, this)
                                    }, c.key, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 777,
                                        columnNumber: 19
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 775,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 774,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-gray-100",
                            children: pagedVisible.map((row, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    role: "button",
                                    tabIndex: 0,
                                    onClick: ()=>openDetails(row),
                                    onKeyDown: (event)=>{
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            openDetails(row);
                                        }
                                    },
                                    className: "cursor-pointer outline-none transition-colors hover:bg-blue-50/60 focus-visible:bg-blue-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500",
                                    "aria-label": `View details for row ${i + 1} in ${title}`,
                                    children: tableColumns.map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: `whitespace-nowrap px-4 py-3.5 ${c.align === 'right' ? `text-right tabular-nums font-medium ${c.type === 'currency' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$financial$2d$tone$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["financialToneClass"])({
                                                label: c.label,
                                                value: row[c.key],
                                                tone: c.tone
                                            }) : 'text-gray-900'}` : 'text-gray-600'}`,
                                            children: c.type === 'badge' || c.type === 'status' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Badge, {
                                                value: row[c.key]
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                lineNumber: 805,
                                                columnNumber: 27
                                            }, this) : formatValue(row[c.key], c.type)
                                        }, c.key, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                            lineNumber: 803,
                                            columnNumber: 21
                                        }, this))
                                }, i, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 788,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 786,
                            columnNumber: 13
                        }, this),
                        totalColumns.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tfoot", {
                            className: "sticky bottom-0 z-10 border-t-2 border-gray-300 bg-gray-100 shadow-[0_-5px_12px_rgba(15,23,42,0.08)]",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: "text-sm",
                                children: tableColumns.map((column, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: `whitespace-nowrap px-4 py-3 font-bold ${column.align === 'right' ? 'text-right tabular-nums text-gray-950' : 'text-gray-950'}`,
                                        children: index === totalLabelIndex ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "inline-flex flex-wrap items-baseline gap-x-8 gap-y-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "TOTAL"
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                    lineNumber: 820,
                                                    columnNumber: 29
                                                }, this),
                                                showPaymentSplit && paymentSplit ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "tabular-nums",
                                                            children: [
                                                                "Cash  ",
                                                                formatValue(paymentSplit.cash, 'currency')
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                            lineNumber: 823,
                                                            columnNumber: 33
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "tabular-nums",
                                                            children: [
                                                                "Online  ",
                                                                formatValue(paymentSplit.digital, 'currency')
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                            lineNumber: 824,
                                                            columnNumber: 33
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "tabular-nums",
                                                            children: [
                                                                "Funding  ",
                                                                formatValue(paymentSplit.funding, 'currency')
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                            lineNumber: 825,
                                                            columnNumber: 33
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "tabular-nums",
                                                            children: [
                                                                "Credit  ",
                                                                formatValue(paymentSplit.credit, 'currency')
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                            lineNumber: 826,
                                                            columnNumber: 33
                                                        }, this)
                                                    ]
                                                }, void 0, true) : null
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                            lineNumber: 819,
                                            columnNumber: 27
                                        }, this) : totalKeys.has(column.key) ? formatValue(footerTotals[column.key], column.type) : ''
                                    }, column.key, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 816,
                                        columnNumber: 21
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 814,
                                columnNumber: 17
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 813,
                            columnNumber: 15
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 773,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 772,
                columnNumber: 9
            }, this),
            tablePagination && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$ui$2f$pagination$2d$controls$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                pagination: tablePagination,
                loading: pageLoading,
                onPageChange: (page)=>{
                    if (usesServerPaging) onPageChange?.(page);
                    else setClientPage(page);
                },
                onPageSizeChange: (pageSize)=>{
                    if (usesServerPaging) onPageSizeChange?.(pageSize);
                    else {
                        setClientPageSize(pageSize);
                        setClientPage(1);
                    }
                }
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 843,
                columnNumber: 9
            }, this),
            detailRow && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$dom$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createPortal"])(/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(RecordDetailsModal, {
                tableTitle: title,
                columns: columns,
                row: detailRow,
                detail: detailData,
                loading: detailLoading,
                error: detailError,
                onClose: ()=>setDetailRow(null),
                onEntityClick: (link)=>{
                    const handled = onEntityClick?.(link);
                    if (handled) setDetailRow(null);
                    return handled;
                }
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 860,
                columnNumber: 9
            }, this), document.body)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 730,
        columnNumber: 5
    }, this);
}
function RecordDetailsModal({ tableTitle, columns, row, detail, loading, error, onClose, onEntityClick }) {
    const headingId = `record-details-${String(tableTitle).replace(/[^a-z0-9_-]/gi, '-')}`;
    const primaryColumn = columns[0];
    const primaryValue = primaryColumn ? formatValue(row[primaryColumn.key], primaryColumn.type) : null;
    const shownDetail = detail;
    const shownLoading = loading;
    const shownError = error;
    const title = shownDetail?.title || 'Record details';
    const subtitle = shownDetail?.subtitle || (primaryValue != null ? `${primaryColumn.label}: ${primaryValue}` : null);
    const accent = statusAccentClass(shownDetail?.status);
    const openLinkedEntity = (link)=>{
        if (!link?.type || link.id == null) return;
        onEntityClick?.(link);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/55 p-3 backdrop-blur-[2px] animate-in fade-in duration-150 motion-reduce:animate-none sm:p-6",
        role: "presentation",
        onMouseDown: onClose,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": headingId,
            onMouseDown: (event)=>event.stopPropagation(),
            className: "flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 ease-out motion-reduce:animate-none",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                    className: `flex shrink-0 items-start justify-between gap-4 border-b border-l-4 border-gray-200 px-5 py-4 sm:px-6 ${accent}`,
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "min-w-0",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "truncate text-xs font-semibold uppercase tracking-[0.12em] text-gray-400",
                                    children: shownDetail?.eyebrow || tableTitle
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 911,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-1 flex flex-wrap items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            id: headingId,
                                            className: "text-xl font-bold text-gray-950 sm:text-2xl",
                                            children: title
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                            lineNumber: 913,
                                            columnNumber: 15
                                        }, this),
                                        shownDetail?.status && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Badge, {
                                            value: String(shownDetail.status).replace(/_/g, ' ')
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                            lineNumber: 914,
                                            columnNumber: 39
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 912,
                                    columnNumber: 13
                                }, this),
                                subtitle && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "mt-1 truncate text-sm text-gray-500",
                                    children: subtitle
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 916,
                                    columnNumber: 26
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 910,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            autoFocus: true,
                            onClick: onClose,
                            className: "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-[color,background-color,transform] duration-150 ease-out hover:bg-gray-100 hover:text-gray-950 active:scale-[0.96]",
                            "aria-label": "Close details",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                className: "h-5 w-5"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 925,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 918,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 909,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "min-h-0 flex-1 overflow-y-auto bg-gray-50/70",
                    children: shownLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex min-h-72 flex-col items-center justify-center px-6 text-center",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LoaderCircle$3e$__["LoaderCircle"], {
                                className: "h-6 w-6 animate-spin text-gray-400 motion-reduce:animate-none"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 932,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-3 text-sm font-medium text-gray-700",
                                children: "Loading linked items, payments and activity…"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 933,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 931,
                        columnNumber: 13
                    }, this) : shownError ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700 sm:m-6",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                className: "mt-0.5 h-4 w-4 shrink-0"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 937,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "font-semibold",
                                        children: "Full details could not be loaded"
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 938,
                                        columnNumber: 20
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-0.5",
                                        children: shownError
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 938,
                                        columnNumber: 85
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 938,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 936,
                        columnNumber: 13
                    }, this) : shownDetail ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-5 p-4 sm:p-6",
                        children: [
                            shownDetail.summary?.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                                className: "grid overflow-hidden rounded-xl border border-gray-200 bg-white sm:grid-cols-2 lg:grid-cols-4",
                                children: shownDetail.summary.map((item, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0 border-b border-gray-100 px-4 py-3 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                className: "text-[11px] font-semibold uppercase tracking-wide text-gray-400",
                                                children: item.label
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                lineNumber: 946,
                                                columnNumber: 23
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                className: `mt-1 truncate text-sm font-semibold tabular-nums ${item.format === 'currency' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$financial$2d$tone$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["financialToneClass"])({
                                                    label: item.label,
                                                    value: item.value
                                                }) : 'text-gray-950'}`,
                                                title: String(item.value ?? ''),
                                                children: detailValue(item.value, item.format)
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                lineNumber: 947,
                                                columnNumber: 23
                                            }, this)
                                        ]
                                    }, `${item.label}-${index}`, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 945,
                                        columnNumber: 21
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 943,
                                columnNumber: 17
                            }, this),
                            (shownDetail.sections || []).map((section, index)=>section.type === 'table' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(RecordDetailTable, {
                                    section: section,
                                    onEntityClick: openLinkedEntity
                                }, `${section.title}-${index}`, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 959,
                                    columnNumber: 21
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(RecordDetailFields, {
                                    section: section,
                                    onEntityClick: openLinkedEntity
                                }, `${section.title}-${index}`, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 960,
                                    columnNumber: 21
                                }, this))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 941,
                        columnNumber: 13
                    }, this) : null
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 929,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
                    className: "flex shrink-0 items-center justify-between gap-4 border-t border-gray-200 bg-white px-5 py-3 sm:px-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs text-gray-500",
                            children: "Press Escape or click outside to close."
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 967,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: onClose,
                            className: "rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition-transform duration-150 ease-out hover:bg-gray-800 active:scale-[0.97]",
                            children: "Close"
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 968,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 966,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
            lineNumber: 902,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 897,
        columnNumber: 5
    }, this);
}
const NEGATIVE_STATUS = /\b(cancel+ed|void(?:ed)?|no_show|refund(?:ed)?|failed|out of stock)\b/i;
const POSITIVE_STATUS = /\b(paid|completed|ok|available|confirmed)\b/i;
/** Left-border accent on a detail modal's header, so a cancelled/voided record reads as trouble at a glance instead of looking identical to a normal one. */ function statusAccentClass(status) {
    const text = String(status || '');
    if (NEGATIVE_STATUS.test(text)) return 'border-l-red-400 bg-red-50/40';
    if (POSITIVE_STATUS.test(text)) return 'border-l-emerald-400 bg-emerald-50/30';
    return 'border-l-gray-200';
}
function detailValue(value, format) {
    if (format === 'datetime') return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatNepalDateTime"])(value);
    return formatValue(value, format === 'text' ? undefined : format);
}
function RecordDetailFields({ section, onEntityClick }) {
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    const cashier = pathname?.startsWith('/cashier');
    if (!section.items?.length) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-2 border-b border-gray-100 px-4 py-3 sm:px-5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2d$text$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ReceiptText$3e$__["ReceiptText"], {
                        className: "h-4 w-4 text-gray-400"
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 997,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        className: "text-sm font-semibold text-gray-950",
                        children: section.title
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 998,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 996,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                className: "divide-y divide-gray-100 px-4 sm:px-5",
                children: section.items.map((item, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid gap-1 py-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                className: "text-xs font-medium text-gray-500",
                                children: item.label
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 1003,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                className: `break-words text-sm ${[
                                    'currency',
                                    'number',
                                    'percent'
                                ].includes(item.format) ? 'font-semibold tabular-nums text-gray-950' : 'text-gray-700'}`,
                                children: item.link ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(RecordEntityLink, {
                                    link: item.link,
                                    cashier: cashier,
                                    onEntityClick: onEntityClick,
                                    children: detailValue(item.value, item.format)
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 1005,
                                    columnNumber: 28
                                }, this) : detailValue(item.value, item.format)
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 1004,
                                columnNumber: 13
                            }, this)
                        ]
                    }, `${item.label}-${index}`, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 1002,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 1000,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 995,
        columnNumber: 5
    }, this);
}
function RecordDetailTable({ section, onEntityClick }) {
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    const cashier = pathname?.startsWith('/cashier');
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 sm:px-5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageSearch$3e$__["PackageSearch"], {
                                className: "h-4 w-4 text-gray-400"
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 1020,
                                columnNumber: 50
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "text-sm font-semibold text-gray-950",
                                children: section.title
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 1020,
                                columnNumber: 101
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 1020,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "text-xs tabular-nums text-gray-400",
                        children: [
                            section.rows?.length || 0,
                            " ",
                            section.rows?.length === 1 ? 'record' : 'records'
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                        lineNumber: 1021,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 1019,
                columnNumber: 7
            }, this),
            !section.rows?.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "px-5 py-8 text-center text-sm text-gray-500",
                children: section.empty
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 1023,
                columnNumber: 32
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "overflow-x-auto",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    className: "w-full min-w-[680px] text-sm",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                className: "border-b border-gray-100 bg-gray-50/80 text-left text-[11px] uppercase tracking-wide text-gray-400",
                                children: section.columns.map((column)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        className: `whitespace-nowrap px-4 py-2.5 font-semibold ${column.align === 'right' ? 'text-right' : ''}`,
                                        children: column.label
                                    }, column.key, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                        lineNumber: 1027,
                                        columnNumber: 48
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                lineNumber: 1026,
                                columnNumber: 20
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 1026,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            className: "divide-y divide-gray-100",
                            children: section.rows.map((record, rowIndex)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    className: "align-top",
                                    children: section.columns.map((column)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: `px-4 py-3 ${column.align === 'right' ? 'text-right font-medium tabular-nums text-gray-950' : 'text-gray-600'}`,
                                            children: column.format === 'status' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Badge, {
                                                value: String(record[column.key] || '—').replace(/_/g, ' ')
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                lineNumber: 1032,
                                                columnNumber: 49
                                            }, this) : record._links?.[column.key] ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(RecordEntityLink, {
                                                link: record._links[column.key],
                                                cashier: cashier,
                                                onEntityClick: onEntityClick,
                                                children: detailValue(record[column.key], column.format)
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                                lineNumber: 1032,
                                                columnNumber: 152
                                            }, this) : detailValue(record[column.key], column.format)
                                        }, column.key, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                            lineNumber: 1031,
                                            columnNumber: 50
                                        }, this))
                                }, record.id || `${section.title}-${rowIndex}`, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                                    lineNumber: 1030,
                                    columnNumber: 55
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                            lineNumber: 1029,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                    lineNumber: 1025,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
                lineNumber: 1024,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 1018,
        columnNumber: 5
    }, this);
}
function recordEntityHref(link, cashier) {
    const root = cashier ? '/cashier' : '/admin';
    const id = encodeURIComponent(String(link.id ?? ''));
    switch(link.type){
        case 'sale':
            return `${root}/retail-sales-history/${id}`;
        case 'expense':
            return `${root}/expenses?expense=${id}`;
        case 'customer':
            return `/admin/retail-customers/${id}`;
        case 'employee':
            return `${root}/employees?employee=${id}`;
        case 'supplier':
            return '/admin/retail-suppliers';
        case 'product':
            return `${root}/products?item=${id}`;
        default:
            return null;
    }
}
function RecordEntityLink({ link, cashier, children, onEntityClick }) {
    if (onEntityClick && [
        'sale',
        'expense'
    ].includes(link.type)) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            type: "button",
            onClick: (event)=>{
                event.stopPropagation();
                onEntityClick(link);
            },
            className: "inline-flex rounded-sm font-semibold text-blue-700 underline decoration-blue-300 underline-offset-2 transition-[color,transform] duration-150 ease-out hover:text-blue-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
            children: children
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
            lineNumber: 1060,
            columnNumber: 7
        }, this);
    }
    const href = recordEntityHref(link, cashier);
    if (!href) return children;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
        href: href,
        className: "inline-flex rounded-sm font-semibold text-blue-700 underline decoration-blue-300 underline-offset-2 transition-[color,transform] duration-150 ease-out hover:text-blue-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
        children: children
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 1071,
        columnNumber: 10
    }, this);
}
function ChartGrid({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "grid min-w-0 gap-5 lg:grid-cols-2 [&>*]:min-w-0",
        children: children
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx",
        lineNumber: 1075,
        columnNumber: 10
    }, this);
}
}),
"[project]/Desktop/99shop-system-main/lib/time-utils.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Nepal timezone utilities
// SQLite CURRENT_TIMESTAMP is UTC without a Z suffix — parse carefully.
__turbopack_context__.s([
    "formatNepalClock",
    ()=>formatNepalClock,
    "formatNepalDate",
    ()=>formatNepalDate,
    "formatNepalTime",
    ()=>formatNepalTime,
    "formatOpenDuration",
    ()=>formatOpenDuration,
    "formatSittingDuration",
    ()=>formatSittingDuration,
    "getNepaliDateString",
    ()=>getNepaliDateString,
    "getNepaliDateTime",
    ()=>getNepaliDateTime,
    "getNepaliNow",
    ()=>getNepaliNow,
    "parseDbDate",
    ()=>parseDbDate
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-ssr] (ecmascript)");
;
function parseDbDate(value) {
    if (!value) return null;
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : value;
    }
    const s = String(value).trim();
    if (!s) return null;
    // Already ISO with timezone
    if (/Z$/i.test(s) || /[+-]\d{2}:\d{2}$/.test(s)) {
        const d = new Date(s);
        return Number.isNaN(d.getTime()) ? null : d;
    }
    // "2026-07-18 15:30:00" or "2026-07-18T15:30:00" → treat as UTC (SQLite default)
    const normalized = s.includes('T') ? s : s.replace(' ', 'T');
    const d = new Date(`${normalized}Z`);
    return Number.isNaN(d.getTime()) ? null : d;
}
function getNepaliDateTime(inputDate = null) {
    const d = inputDate ? parseDbDate(inputDate) || new Date(inputDate) : new Date();
    if (Number.isNaN(d.getTime())) return 'N/A';
    return d.toLocaleString('sv-SE', {
        timeZone: 'Asia/Kathmandu'
    }).replace(' ', 'T');
}
function getNepaliDateString(inputDate = null) {
    const d = inputDate ? parseDbDate(inputDate) || new Date(inputDate) : new Date();
    return d.toLocaleDateString('en-CA', {
        timeZone: 'Asia/Kathmandu'
    });
}
function getNepaliNow() {
    return new Date();
}
function formatNepalTime(dateString) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCalendarDateTime"])(dateString, {
        empty: 'N/A',
        adStyle: 'numeric',
        separator: ', '
    });
}
function formatNepalDate(dateString) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCalendarDate"])(dateString);
}
function formatNepalClock(dateString) {
    if (!dateString) return '—';
    const date = parseDbDate(dateString) || new Date(dateString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}
function formatOpenDuration(openedAt, now = Date.now()) {
    if (!openedAt) return null;
    const start = parseDbDate(openedAt);
    if (!start) return null;
    const minutes = Math.max(0, Math.floor((now - start.getTime()) / 60000));
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (hours < 24) return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return remainingHours ? `${days}d ${remainingHours}h` : `${days}d`;
}
function formatSittingDuration(openedAt, closedAt = null, now = Date.now()) {
    if (!openedAt) return null;
    if (!closedAt) return formatOpenDuration(openedAt, now);
    const end = parseDbDate(closedAt);
    return formatOpenDuration(openedAt, end ? end.getTime() : now);
}
}),
"[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>OwnerOverview
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-ssr] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$down$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowDownRight$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/arrow-down-right.js [app-ssr] (ecmascript) <export default as ArrowDownRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/arrow-up-right.js [app-ssr] (ecmascript) <export default as ArrowUpRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$banknote$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Banknote$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/banknote.js [app-ssr] (ecmascript) <export default as Banknote>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$boxes$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Boxes$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/boxes.js [app-ssr] (ecmascript) <export default as Boxes>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarClock$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/calendar-clock.js [app-ssr] (ecmascript) <export default as CalendarClock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-ssr] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$dollar$2d$sign$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleDollarSign$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/circle-dollar-sign.js [app-ssr] (ecmascript) <export default as CircleDollarSign>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$credit$2d$card$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CreditCard$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/credit-card.js [app-ssr] (ecmascript) <export default as CreditCard>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/info.js [app-ssr] (ecmascript) <export default as Info>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/moon.js [app-ssr] (ecmascript) <export default as Moon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageCheck$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/package-check.js [app-ssr] (ecmascript) <export default as PackageCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackagePlus$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/package-plus.js [app-ssr] (ecmascript) <export default as PackagePlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/receipt.js [app-ssr] (ecmascript) <export default as Receipt>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/rotate-ccw.js [app-ssr] (ecmascript) <export default as RotateCcw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/search.js [app-ssr] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$bag$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingBag$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/shopping-bag.js [app-ssr] (ecmascript) <export default as ShoppingBag>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/sun.js [app-ssr] (ecmascript) <export default as Sun>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sunrise$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sunrise$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/sunrise.js [app-ssr] (ecmascript) <export default as Sunrise>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sunset$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sunset$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/sunset.js [app-ssr] (ecmascript) <export default as Sunset>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/trending-up.js [app-ssr] (ecmascript) <export default as TrendingUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$truck$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Truck$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/truck.js [app-ssr] (ecmascript) <export default as Truck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/wallet.js [app-ssr] (ecmascript) <export default as Wallet>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$admin$2f$admin$2d$layout$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/admin/admin-layout.jsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$inventory$2f$low$2d$stock$2d$panel$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/inventory/low-stock-panel.jsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$admin$2f$report$2d$kit$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/admin/report-kit.jsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/authed-fetch.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2d$context$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/auth-context.jsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$currency$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/currency.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/time-utils.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$use$2d$capabilities$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/use-capabilities.js [app-ssr] (ecmascript)");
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
/*
 * Owner home. Reads /api/admin/retail-overview unchanged; the layout answers,
 * in order: how is today going, what needs me, what is running low, and where
 * the money sits.
 */ const TODAY = [
    {
        key: 'netSales',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$dollar$2d$sign$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleDollarSign$3e$__["CircleDollarSign"],
        tone: 'bg-indigo-50 text-indigo-600'
    },
    {
        key: 'grossProfit',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__["TrendingUp"],
        tone: 'bg-emerald-50 text-emerald-600'
    },
    {
        key: 'digitalPayments',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$credit$2d$card$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CreditCard$3e$__["CreditCard"],
        tone: 'bg-violet-50 text-violet-600'
    },
    {
        key: 'returns',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"],
        tone: 'bg-amber-50 text-amber-600'
    }
];
const MONEY = [
    {
        key: 'cashBalance',
        label: 'Cash in the drawer account',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$banknote$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Banknote$3e$__["Banknote"]
    },
    {
        key: 'receivables',
        label: 'Customers owe you',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__["Receipt"]
    },
    {
        key: 'payables',
        label: 'You owe suppliers',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$truck$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Truck$3e$__["Truck"]
    },
    {
        key: 'inventoryValue',
        label: 'Stock on the shelves',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$boxes$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Boxes$3e$__["Boxes"]
    }
];
const SEVERITY = {
    critical: {
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"],
        tone: 'bg-red-100 text-red-700',
        label: 'Urgent'
    },
    high: {
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"],
        tone: 'bg-amber-100 text-amber-700',
        label: 'Soon'
    },
    medium: {
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__["Info"],
        tone: 'bg-sky-100 text-sky-700',
        label: 'When you can'
    }
};
function greetingFor(hour) {
    if (hour < 5) return {
        text: 'Good evening',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__["Moon"]
    };
    if (hour < 12) return {
        text: 'Good morning',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sunrise$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sunrise$3e$__["Sunrise"]
    };
    if (hour < 17) return {
        text: 'Good afternoon',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__["Sun"]
    };
    return {
        text: 'Good evening',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sunset$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sunset$3e$__["Sunset"]
    };
}
/** Today's net sales against the plain daily average of the previous 13 days in the same chart. */ function versusAverage(trend = []) {
    if (trend.length < 2) return null;
    const today = Number(trend[trend.length - 1]?.value) || 0;
    const previous = trend.slice(0, -1).map((d)=>Number(d.value) || 0);
    const average = previous.reduce((sum, v)=>sum + v, 0) / previous.length;
    if (!(average > 0)) return null;
    return {
        pct: Math.round((today - average) / average * 100),
        average
    };
}
const money = (value)=>value == null ? 'Hidden for your role' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$currency$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCurrency"])(value);
function OwnerOverview() {
    const { can } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$use$2d$capabilities$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCapabilities"])();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2d$context$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [data, setData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const load = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setLoading(true);
        try {
            setData(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$authed$2d$fetch$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["apiJson"])('/api/admin/retail-overview'));
            setError('');
        } catch (cause) {
            setError(cause.error || cause.message || 'Overview is unavailable.');
        } finally{
            setLoading(false);
        }
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        load();
    }, [
        load
    ]);
    const greeting = greetingFor(new Date().getHours());
    const GreetingIcon = greeting.icon;
    const firstName = String(user?.full_name || user?.username || '').trim().split(/\s+/)[0];
    const metric = (key)=>data?.metrics.find((m)=>m.key === key);
    const compare = versusAverage(data?.charts?.salesTrend);
    const quick = [
        {
            label: 'Add a product',
            href: '/admin/products',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackagePlus$3e$__["PackagePlus"],
            show: can('catalog.manage')
        },
        {
            label: 'Receive stock',
            href: '/admin/retail-goods-receipts',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__PackageCheck$3e$__["PackageCheck"],
            show: can('retail_purchasing.grn.receive')
        },
        {
            label: 'Record an expense',
            href: '/admin/expenses',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__["Wallet"],
            show: can('expenses.manage')
        },
        {
            label: 'Find a bill',
            href: '/admin/retail-transactions',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"],
            show: can('retail_sale.view')
        }
    ].filter((item)=>item.show);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$admin$2f$admin$2d$layout$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-6 p-4 sm:p-6 lg:p-8",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                    className: "relative overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-start gap-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gray-100 text-gray-700",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(GreetingIcon, {
                                                className: "h-6 w-6",
                                                "aria-hidden": true
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                lineNumber: 94,
                                                columnNumber: 111
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 94,
                                            columnNumber: 13
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm font-medium text-gray-500",
                                                    children: data ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCalendarDate"])(data.businessDate) : ' '
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 96,
                                                    columnNumber: 15
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                                    className: "text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl",
                                                    children: [
                                                        greeting.text,
                                                        firstName ? `, ${firstName}` : ''
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 97,
                                                    columnNumber: 15
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "mt-1 text-sm text-gray-600",
                                                    children: "Here's how the shop is doing today."
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 98,
                                                    columnNumber: 15
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 95,
                                            columnNumber: 13
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 93,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-wrap items-center gap-2",
                                    children: [
                                        data && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${data.register.open ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-800'}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `h-2 w-2 rounded-full ${data.register.open ? 'bg-emerald-500' : 'bg-amber-500'}`,
                                                    "aria-hidden": true
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 103,
                                                    columnNumber: 15
                                                }, this),
                                                data.register.open ? 'Register open' : 'Register closed'
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 102,
                                            columnNumber: 22
                                        }, this),
                                        data && !data.register.open && can('business_days.view') && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            href: "/admin/business-days",
                                            className: "inline-flex h-11 items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 hover:bg-gray-50",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calendar$2d$clock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CalendarClock$3e$__["CalendarClock"], {
                                                    className: "h-4 w-4",
                                                    "aria-hidden": true
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 105,
                                                    columnNumber: 257
                                                }, this),
                                                "Open register"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 105,
                                            columnNumber: 74
                                        }, this),
                                        can('retail_pos.use') && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            href: "/admin/billing",
                                            className: "inline-flex h-11 items-center gap-2 rounded-xl bg-gray-900 px-5 text-sm font-bold text-white shadow-sm hover:bg-gray-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$bag$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingBag$3e$__["ShoppingBag"], {
                                                    className: "h-4 w-4",
                                                    "aria-hidden": true
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 106,
                                                    columnNumber: 200
                                                }, this),
                                                "New sale"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 106,
                                            columnNumber: 39
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: load,
                                            disabled: loading,
                                            "aria-label": "Refresh",
                                            title: "Refresh",
                                            className: "grid h-11 w-11 place-items-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-60",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                                className: `h-4 w-4 ${loading ? 'animate-spin' : ''}`,
                                                "aria-hidden": true
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                lineNumber: 108,
                                                columnNumber: 15
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 107,
                                            columnNumber: 13
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 101,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 92,
                            columnNumber: 9
                        }, this),
                        quick.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                            "aria-label": "Quick actions",
                            className: "mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4",
                            children: quick.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    href: item.href,
                                    className: "flex items-center gap-2.5 rounded-2xl border border-white bg-white/80 px-3.5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-800",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(item.icon, {
                                                className: "h-4 w-4",
                                                "aria-hidden": true
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                lineNumber: 114,
                                                columnNumber: 112
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 114,
                                            columnNumber: 13
                                        }, this),
                                        item.label
                                    ]
                                }, item.href, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 113,
                                    columnNumber: 32
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 112,
                            columnNumber: 30
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                    lineNumber: 91,
                    columnNumber: 7
                }, this),
                error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    role: "alert",
                    className: "rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800",
                    children: [
                        error,
                        " ",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: load,
                            className: "font-semibold underline",
                            children: "Try again"
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 119,
                            columnNumber: 122
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                    lineNumber: 119,
                    columnNumber: 17
                }, this),
                data && !data.register.open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                            className: "mt-0.5 h-4 w-4 shrink-0",
                            "aria-hidden": true
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 120,
                            columnNumber: 152
                        }, this),
                        "Billing, cash payments and expenses need an open register. Open it first thing, before the first customer."
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                    lineNumber: 120,
                    columnNumber: 39
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                    "aria-labelledby": "today-title",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: "today-title",
                            className: "mb-3 text-xs font-extrabold uppercase tracking-widest text-gray-500",
                            children: "Today"
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 124,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4",
                            children: TODAY.map(({ key, icon: Icon, tone }, index)=>{
                                const m = metric(key);
                                const Tile = m?.href ? __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"] : 'div';
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Tile, {
                                    href: m?.href || undefined,
                                    title: m?.definition,
                                    className: `group min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 sm:p-5 ${index === 0 || index === TODAY.length - 1 ? 'col-span-2 xl:col-span-1' : ''}`,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center justify-between gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `grid h-9 w-9 place-items-center rounded-xl ${tone}`,
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                                        className: "h-5 w-5",
                                                        "aria-hidden": true
                                                    }, void 0, false, {
                                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                        lineNumber: 132,
                                                        columnNumber: 88
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 132,
                                                    columnNumber: 17
                                                }, this),
                                                index === 0 && compare && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${compare.pct >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`,
                                                    title: `Daily average over the previous 13 days: ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$currency$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCurrency"])(compare.average)}`,
                                                    children: [
                                                        compare.pct >= 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__["ArrowUpRight"], {
                                                            className: "h-3.5 w-3.5",
                                                            "aria-hidden": true
                                                        }, void 0, false, {
                                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                            lineNumber: 134,
                                                            columnNumber: 39
                                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$down$2d$right$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowDownRight$3e$__["ArrowDownRight"], {
                                                            className: "h-3.5 w-3.5",
                                                            "aria-hidden": true
                                                        }, void 0, false, {
                                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                            lineNumber: 134,
                                                            columnNumber: 94
                                                        }, this),
                                                        Math.abs(compare.pct),
                                                        "% vs usual"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 133,
                                                    columnNumber: 44
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 131,
                                            columnNumber: 15
                                        }, this),
                                        loading && !data ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "mt-4 block h-7 w-28 animate-pulse rounded-lg bg-gray-100"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 137,
                                            columnNumber: 35
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-3 truncate text-2xl font-extrabold tabular-nums text-gray-900",
                                            children: m ? money(m.value) : '—'
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 137,
                                            columnNumber: 115
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-0.5 text-sm font-semibold text-gray-600",
                                            children: m?.label || ' '
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 138,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, key, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 129,
                                    columnNumber: 20
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 125,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                    lineNumber: 123,
                    columnNumber: 7
                }, this),
                data && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid gap-4 lg:grid-cols-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-4 lg:col-span-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$admin$2f$report$2d$kit$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ChartCard"], {
                                    title: "Sales, last 14 days",
                                    hint: "Net sales each day after discounts and returns",
                                    isEmpty: !data.charts?.hasSales,
                                    empty: "Your sales will draw a line here after the first few days of selling.",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$admin$2f$report$2d$kit$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TrendChart"], {
                                        data: data.charts?.salesTrend || [],
                                        color: "pink",
                                        height: 250
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                        lineNumber: 147,
                                        columnNumber: 13
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 146,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                    "aria-labelledby": "recent-title",
                                    className: "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mb-3 flex items-center justify-between gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                    id: "recent-title",
                                                    className: "text-base font-bold text-gray-900",
                                                    children: "Latest sales"
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 152,
                                                    columnNumber: 15
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                    href: "/admin/retail-sales-history",
                                                    className: "text-sm font-semibold text-indigo-700 hover:underline",
                                                    children: "All sales →"
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 153,
                                                    columnNumber: 15
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 151,
                                            columnNumber: 13
                                        }, this),
                                        data.activity.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                            className: "divide-y divide-gray-100",
                                            children: data.activity.map((sale)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                        href: sale.href,
                                                        className: "-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 hover:bg-indigo-50/60",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "flex min-w-0 items-center gap-3",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-50 text-indigo-600",
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$bag$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingBag$3e$__["ShoppingBag"], {
                                                                            className: "h-4 w-4",
                                                                            "aria-hidden": true
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                            lineNumber: 157,
                                                                            columnNumber: 168
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                        lineNumber: 157,
                                                                        columnNumber: 67
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "min-w-0",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "block truncate font-bold text-gray-900",
                                                                                children: sale.number
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                                lineNumber: 158,
                                                                                columnNumber: 45
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "block text-xs text-gray-500",
                                                                                children: sale.at ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatNepalTime"])(sale.at) : ''
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                                lineNumber: 158,
                                                                                columnNumber: 122
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                        lineNumber: 158,
                                                                        columnNumber: 19
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                lineNumber: 157,
                                                                columnNumber: 17
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "shrink-0 font-bold tabular-nums text-gray-900",
                                                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$currency$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCurrency"])(sale.total)
                                                            }, void 0, false, {
                                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                lineNumber: 159,
                                                                columnNumber: 17
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                        lineNumber: 156,
                                                        columnNumber: 62
                                                    }, this)
                                                }, sale.id, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 156,
                                                    columnNumber: 44
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 155,
                                            columnNumber: 37
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500",
                                            children: "No sales yet. Completed sales from Billing show up here."
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 161,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 150,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 145,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                    "aria-labelledby": "attention-title",
                                    className: "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mb-3 flex items-center justify-between gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                    id: "attention-title",
                                                    className: "text-base font-bold text-gray-900",
                                                    children: "Needs you"
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 168,
                                                    columnNumber: 15
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-xs font-semibold text-gray-500",
                                                    children: data.attention.length ? `${data.attention.length} to check` : ''
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 169,
                                                    columnNumber: 15
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 167,
                                            columnNumber: 13
                                        }, this),
                                        data.attention.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                            className: "space-y-2",
                                            children: data.attention.map((item)=>{
                                                const style = SEVERITY[item.severity] || SEVERITY.medium;
                                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                        href: item.href,
                                                        className: "flex items-start gap-3 rounded-xl border border-gray-100 p-3 hover:border-indigo-200 hover:bg-indigo-50/40",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: `grid h-8 w-8 shrink-0 place-items-center rounded-lg ${style.tone}`,
                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(style.icon, {
                                                                    className: "h-4 w-4",
                                                                    "aria-hidden": true
                                                                }, void 0, false, {
                                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                    lineNumber: 175,
                                                                    columnNumber: 105
                                                                }, this)
                                                            }, void 0, false, {
                                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                lineNumber: 175,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "min-w-0",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "block text-sm font-bold text-gray-900",
                                                                        children: item.title
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                        lineNumber: 176,
                                                                        columnNumber: 45
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "block text-xs text-gray-500",
                                                                        children: item.explanation
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                        lineNumber: 176,
                                                                        columnNumber: 120
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                                lineNumber: 176,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                        lineNumber: 174,
                                                        columnNumber: 42
                                                    }, this)
                                                }, item.id, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 174,
                                                    columnNumber: 24
                                                }, this);
                                            })
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 171,
                                            columnNumber: 38
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                    className: "h-5 w-5",
                                                    "aria-hidden": true
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 179,
                                                    columnNumber: 128
                                                }, this),
                                                "All clear. Nothing needs you right now."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 179,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 166,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$inventory$2f$low$2d$stock$2d$panel$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    limit: 5
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 182,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$admin$2f$report$2d$kit$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ChartCard"], {
                                    title: "Best-selling categories",
                                    hint: "Last 14 days",
                                    isEmpty: !data.charts?.categories?.length,
                                    empty: "Appears once products have sold.",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$admin$2f$report$2d$kit$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["RankBars"], {
                                        data: data.charts?.categories || [],
                                        color: "pink",
                                        limit: 6
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                        lineNumber: 185,
                                        columnNumber: 13
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 184,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 165,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                    lineNumber: 144,
                    columnNumber: 16
                }, this),
                data && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                    "aria-labelledby": "money-title",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: "money-title",
                            className: "mb-3 text-xs font-extrabold uppercase tracking-widest text-gray-500",
                            children: "Where the money sits"
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 191,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4",
                            children: MONEY.map(({ key, label, icon: Icon })=>{
                                const m = metric(key);
                                const Tile = m?.href ? __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"] : 'div';
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Tile, {
                                    href: m?.href || undefined,
                                    title: m?.definition,
                                    className: "flex min-w-0 items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-indigo-200",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gray-50 text-gray-600",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                                className: "h-5 w-5",
                                                "aria-hidden": true
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                lineNumber: 197,
                                                columnNumber: 112
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 197,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "min-w-0",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block truncate text-lg font-extrabold tabular-nums text-gray-900",
                                                    children: m ? money(m.value) : '—'
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 198,
                                                    columnNumber: 41
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "block truncate text-xs font-semibold text-gray-500",
                                                    children: label
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                                    lineNumber: 198,
                                                    columnNumber: 157
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 198,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, key, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 196,
                                    columnNumber: 20
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 192,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mt-4 flex flex-wrap items-center gap-2 text-xs text-gray-500",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    href: data.reconciliation.href,
                                    className: `inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-bold ${data.reconciliation.healthy ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`,
                                    children: [
                                        data.reconciliation.healthy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                            className: "h-3.5 w-3.5",
                                            "aria-hidden": true
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 204,
                                            columnNumber: 44
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                            className: "h-3.5 w-3.5",
                                            "aria-hidden": true
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                            lineNumber: 204,
                                            columnNumber: 99
                                        }, this),
                                        data.reconciliation.healthy ? 'Books and stock agree' : `${data.reconciliation.failedChecks} difference${data.reconciliation.failedChecks === 1 ? '' : 's'} to review`
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 203,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: [
                                        "Checked ",
                                        new Date(data.cutoff).toLocaleTimeString([], {
                                            hour: 'numeric',
                                            minute: '2-digit'
                                        })
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                                    lineNumber: 207,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                            lineNumber: 202,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
                    lineNumber: 190,
                    columnNumber: 16
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
            lineNumber: 89,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/app/admin/dashboard/page.jsx",
        lineNumber: 88,
        columnNumber: 10
    }, this);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__28218374._.js.map