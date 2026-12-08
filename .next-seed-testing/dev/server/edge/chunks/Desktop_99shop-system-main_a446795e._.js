(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["chunks/Desktop_99shop-system-main_a446795e._.js",
"[project]/Desktop/99shop-system-main/instrumentation.js [instrumentation-edge] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/Desktop/99shop-system-main/edge-wrapper.js { MODULE => \"[project]/Desktop/99shop-system-main/instrumentation.js [instrumentation-edge] (ecmascript)\" } [instrumentation-edge] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
self._ENTRIES ||= {};
const modProm = Promise.resolve().then(()=>__turbopack_context__.i("[project]/Desktop/99shop-system-main/instrumentation.js [instrumentation-edge] (ecmascript)"));
modProm.catch(()=>{});
self._ENTRIES["middleware_instrumentation"] = new Proxy(modProm, {
    get (modProm, name) {
        if (name === "then") {
            return (res, rej)=>modProm.then(res, rej);
        }
        let result = (...args)=>modProm.then((mod)=>(0, mod[name])(...args));
        result.then = (res, rej)=>modProm.then((mod)=>mod[name]).then(res, rej);
        return result;
    }
});
}),
]);

//# sourceMappingURL=Desktop_99shop-system-main_a446795e._.js.map