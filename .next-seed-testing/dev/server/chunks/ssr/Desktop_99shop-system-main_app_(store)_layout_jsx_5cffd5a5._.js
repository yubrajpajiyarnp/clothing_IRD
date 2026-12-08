module.exports = [
"[project]/Desktop/99shop-system-main/app/(store)/layout.jsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "default",
    ()=>StoreLayout,
    "dynamic",
    ()=>dynamic,
    "generateMetadata",
    ()=>generateMetadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$storefront$2f$store$2d$site$2d$shell$2e$jsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/storefront/store-site-shell.jsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$site$2d$content$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/site-content.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$seo$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/seo.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$frame$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/storefront-frame.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/index.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$frame$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$frame$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const dynamic = 'force-dynamic';
async function generateMetadata() {
    const [content, origin] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$site$2d$content$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSiteContent"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].getInstance()),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$seo$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["siteOrigin"])()
    ]);
    const verification = String(content['seo.google_verification'] || '').replace(/[^A-Za-z0-9_-]/g, '');
    return {
        metadataBase: new URL(origin),
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$seo$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pageMetadata"])({
            origin,
            content,
            title: content['seo.home_title'],
            description: content['seo.home_description'],
            path: '/'
        }),
        applicationName: content['shop.name'],
        ...verification ? {
            verification: {
                google: verification
            }
        } : {}
    };
}
async function StoreLayout({ children }) {
    const [frame, origin] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$frame$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["loadStorefrontFrame"])(),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$seo$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["siteOrigin"])()
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$storefront$2f$store$2d$site$2d$shell$2e$jsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
        ...frame,
        origin: origin,
        children: children
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/app/(store)/layout.jsx",
        lineNumber: 26,
        columnNumber: 10
    }, this);
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
];

//# sourceMappingURL=Desktop_99shop-system-main_app_%28store%29_layout_jsx_5cffd5a5._.js.map