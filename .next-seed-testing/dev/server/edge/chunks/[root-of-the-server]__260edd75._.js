(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["chunks/[root-of-the-server]__260edd75._.js",
"[externals]/node:buffer [external] (node:buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:buffer", () => require("node:buffer"));

module.exports = mod;
}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/middleware.js [middleware-edge] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "config",
    ()=>config,
    "middleware",
    ()=>middleware
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/esm/api/server.js [middleware-edge] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/esm/server/web/exports/index.js [middleware-edge] (ecmascript)");
;
// The one public address search engines should see, once the real domain is configured.
const CANONICAL = (()=>{
    try {
        const url = new URL(("TURBOPACK compile-time value", "http://127.0.0.1:3005") || '');
        return /example\.(com|org)$/.test(url.hostname) ? null : url;
    } catch  {
        return null;
    }
})();
const bareHost = (host)=>host.replace(/^www\./, '');
/**
 * 301 www <-> non-www and http -> https onto the canonical origin. Only hosts
 * that are a variant of the canonical domain are touched, so internal proxy
 * hosts (localhost, the cPanel upstream) can never loop.
 */ function canonicalRedirect(request) {
    if ("TURBOPACK compile-time truthy", 1) return null;
    //TURBOPACK unreachable
    ;
    const host = undefined;
    const proto = undefined;
}
async function middleware(request) {
    const { pathname } = request.nextUrl;
    const canonical = canonicalRedirect(request);
    if (canonical) return canonical;
    // Shop and product addresses are lower-case; /Shop/Hair-Clips should not be a second copy.
    if (/^\/(shop|products)\//i.test(pathname) && pathname !== pathname.toLowerCase()) {
        const url = request.nextUrl.clone();
        url.pathname = pathname.toLowerCase();
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url, 301);
    }
    // The public landing is served by the route-group page at app/(public)/page.jsx.
    const response = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    response.headers.set('X-Content-Type-Options', 'nosniff');
    const websitePreview = pathname === '/website-preview';
    response.headers.set('X-Frame-Options', websitePreview ? 'SAMEORIGIN' : 'DENY');
    if (websitePreview) response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    // camera=(self) so the POS barcode scanner can use the device camera.
    response.headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
    response.headers.set('X-XSS-Protection', '0');
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    // Allow landing page images, fonts, Google Maps, and Vercel Live feedback script / analytics
    response.headers.set('Content-Security-Policy', [
        "default-src 'self' https://vercel.live https://*.vercel.com",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live https://*.vercel.com https://*.vercel-insights.com https://www.googletagmanager.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://vercel.live https://*.vercel.com",
        "img-src 'self' data: blob: https: https://vercel.live https://*.vercel.com",
        "font-src 'self' data: https://fonts.gstatic.com https://vercel.live https://*.vercel.com",
        "connect-src 'self' https://vercel.live https://*.vercel.com https://*.vercel-insights.com https://vitals.vercel-insights.com wss://*.vercel.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
        "frame-src 'self' https://www.google.com https://maps.google.com https://*.google.com https://www.youtube-nocookie.com https://player.vimeo.com https://vercel.live https://*.vercel.com",
        websitePreview ? "frame-ancestors 'self'" : "frame-ancestors 'self' https://vercel.live https://*.vercel.com",
        "base-uri 'self'",
        "form-action 'self'"
    ].join('; '));
    return response;
}
const config = {
    // Skip Next internals + static public assets (icons/images/html/manifest).
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:ico|png|jpg|jpeg|gif|webp|svg|html|txt|xml|webmanifest|js|css|map|woff2?)$).*)'
    ]
};
}),
]);

//# sourceMappingURL=%5Broot-of-the-server%5D__260edd75._.js.map