module.exports = [
"[project]/Desktop/99shop-system-main/instrumentation.js [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Keep Next instrumentation side-effect free. The cPanel Node entrypoint
 * (server.js) runs the PostgreSQL startup diagnostic before it starts listening;
 * importing the Node-only `pg` driver here would also bundle it for Edge.
 */ __turbopack_context__.s([
    "register",
    ()=>register
]);
function register() {}
}),
];

//# sourceMappingURL=Desktop_99shop-system-main_instrumentation_8c4e3856.js.map