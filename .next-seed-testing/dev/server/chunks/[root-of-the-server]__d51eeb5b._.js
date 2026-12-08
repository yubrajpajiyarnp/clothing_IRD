module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/lib/retail-order-view.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** The legacy workflow status is kept for compatibility; dimensions stay independent. */ __turbopack_context__.s([
    "orderDimensions",
    ()=>orderDimensions,
    "staffOrderView",
    ()=>staffOrderView
]);
function orderDimensions(order) {
    const expired = !order.retail_sale_id && order.status !== 'CANCELLED' && order.reservation_expires_at && new Date(order.reservation_expires_at) <= new Date();
    const status = expired ? 'EXPIRED' : order.status;
    return {
        status,
        channel: 'ONLINE',
        order_status: status === 'DELIVERED' ? 'COMPLETED' : [
            'PENDING',
            'CANCELLED',
            'EXPIRED'
        ].includes(status) ? status : 'CONFIRMED',
        fulfillment_status: ({
            PENDING: 'UNFULFILLED',
            CONFIRMED: 'UNFULFILLED',
            PROCESSING: 'PREPARING',
            READY: order.fulfillment_type === 'PICKUP' ? 'READY_FOR_PICKUP' : 'READY_FOR_DELIVERY',
            SHIPPED: 'OUT_FOR_DELIVERY',
            DELIVERED: 'FULFILLED'
        })[status] || 'UNFULFILLED'
    };
}
function staffOrderView(order) {
    const { owner_hash, request_hash, idempotency_key, quote_json, ...safe } = order;
    return {
        ...safe,
        ...orderDimensions(order)
    };
}
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/module [external] (module, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("module", () => require("module"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/lib/db/sql.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Convert SQLite-style `?` placeholders to Postgres `$1, $2, ...`
 */ __turbopack_context__.s([
    "adaptSqlForPostgres",
    ()=>adaptSqlForPostgres,
    "isPostgresUrl",
    ()=>isPostgresUrl,
    "requirePostgresInProduction",
    ()=>requirePostgresInProduction,
    "toPgParams",
    ()=>toPgParams
]);
function toPgParams(sql, params = []) {
    let i = 0;
    const text = sql.replace(/\?/g, ()=>`$${++i}`);
    return {
        text,
        values: params
    };
}
/**
 * Rewrite SQLite `date(expr, '+5 hours', '+45 minutes')` (Nepal offset) for Postgres.
 * Must handle exprs with commas (e.g. COALESCE(a, b)) — a naive `[^,]+` regex cannot.
 */ function rewriteNepalDateSql(sql) {
    const marker = "'+5 hours'";
    const marker2 = "'+45 minutes'";
    let out = '';
    let i = 0;
    const lower = sql.toLowerCase();
    while(i < sql.length){
        const idx = lower.indexOf('date(', i);
        if (idx === -1) {
            out += sql.slice(i);
            break;
        }
        out += sql.slice(i, idx);
        let depth = 0;
        let j = idx + 4; // at '(' of date(
        let startArgs = j + 1;
        let args = null;
        for(; j < sql.length; j++){
            const ch = sql[j];
            if (ch === '(') depth += 1;
            else if (ch === ')') {
                depth -= 1;
                if (depth === 0) {
                    args = sql.slice(startArgs, j);
                    j += 1;
                    break;
                }
            }
        }
        if (args == null) {
            out += sql.slice(idx);
            break;
        }
        // Split top-level args: expr, '+5 hours', '+45 minutes'
        const parts = [];
        let buf = '';
        let d = 0;
        let inStr = null;
        for(let k = 0; k < args.length; k++){
            const ch = args[k];
            if (inStr) {
                buf += ch;
                if (ch === inStr) inStr = null;
                continue;
            }
            if (ch === "'" || ch === '"') {
                inStr = ch;
                buf += ch;
                continue;
            }
            if (ch === '(') d += 1;
            else if (ch === ')') d -= 1;
            if (ch === ',' && d === 0) {
                parts.push(buf.trim());
                buf = '';
                continue;
            }
            buf += ch;
        }
        if (buf.trim()) parts.push(buf.trim());
        if (parts.length === 3 && parts[1].replace(/\s+/g, ' ').toLowerCase() === marker && parts[2].replace(/\s+/g, ' ').toLowerCase() === marker2) {
            out += `((${parts[0]})::date)`;
        } else {
            out += sql.slice(idx, j);
        }
        i = j;
    }
    return out;
}
function adaptSqlForPostgres(sql) {
    let s = sql;
    s = s.replace(/\bIFNULL\s*\(/gi, 'COALESCE(');
    s = s.replace(/\bdatetime\s*\(\s*'now'\s*\)/gi, 'CURRENT_TIMESTAMP');
    s = s.replace(/\bdate\s*\(\s*'now'\s*\)/gi, 'CURRENT_DATE');
    // Nepal-shifted calendar day must come BEFORE the plain date(col) rewrite.
    s = rewriteNepalDateSql(s);
    s = s.replace(/\bdate\s*\(\s*(\?|[a-zA-Z_][\w.]*)\s*\)/gi, '(($1)::date)');
    // SQLite datetime(col) comparisons → plain timestamp
    s = s.replace(/\bdatetime\s*\(\s*(\?|[a-zA-Z_][\w.]*)\s*\)/gi, '(($1)::timestamp)');
    // SQLite char(10) newline → Postgres chr(10)
    s = s.replace(/\bchar\s*\(\s*10\s*\)/gi, 'chr(10)');
    // SQLite GROUP_CONCAT(col, sep) → string_agg
    s = s.replace(/\bGROUP_CONCAT\s*\(\s*([^,]+?)\s*,\s*'([^']*)'\s*\)/gi, "string_agg(($1)::text, '$2')");
    s = s.replace(/\bGROUP_CONCAT\s*\(\s*([^)]+?)\s*\)/gi, "string_agg(($1)::text, ',')");
    // julianday differences used for averages — approximate with epoch extract
    s = s.replace(/julianday\s*\(\s*([^)]+)\s*\)\s*-\s*julianday\s*\(\s*([^)]+)\s*\)/gi, '(EXTRACT(EPOCH FROM ($1)::timestamp) - EXTRACT(EPOCH FROM ($2)::timestamp)) / 86400.0');
    return s;
}
function isPostgresUrl(url = process.env.DATABASE_URL) {
    if (!url) return false;
    return /^postgres(ql)?:\/\//i.test(url);
}
function requirePostgresInProduction() {
    // Allow SQLite in production on Vercel or when explicitly configured as demo/sqlite
    if (process.env.VERCEL === '1' || process.env.DEMO_MODE === '1') return;
    // `next build` sets NODE_ENV=production while collecting route data — skip then.
    if (process.env.NEXT_PHASE === 'phase-production-build') return;
    if (process.env.SKIP_DB_ON_BUILD === '1') return;
    if (("TURBOPACK compile-time value", "development") === 'production' && !isPostgresUrl()) //TURBOPACK unreachable
    ;
}
}),
"[externals]/pg [external] (pg, esm_import)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

const mod = await __turbopack_context__.y("pg");

__turbopack_context__.n(mod);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, true);}),
"[externals]/async_hooks [external] (async_hooks, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("async_hooks", () => require("async_hooks"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/lib/logger.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Structured production logging with redaction.
 */ __turbopack_context__.s([
    "clientError",
    ()=>clientError,
    "logger",
    ()=>logger
]);
const SENSITIVE = /(password|pin|token|authorization|cookie|secret|hash|database_url)/i;
function redact(value) {
    if (value == null) return value;
    if (typeof value === 'string') {
        if (SENSITIVE.test(value) && value.length > 8) return '[redacted]';
        return value;
    }
    if (Array.isArray(value)) return value.map(redact);
    if (typeof value === 'object') {
        const out = {};
        for (const [k, v] of Object.entries(value)){
            out[k] = SENSITIVE.test(k) ? '[redacted]' : redact(v);
        }
        return out;
    }
    return value;
}
const LEVELS = {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3
};
function currentLevel() {
    const raw = (process.env.LOG_LEVEL || (("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : 'debug')).toLowerCase();
    return LEVELS[raw] ?? LEVELS.info;
}
function write(level, message, meta) {
    if ((LEVELS[level] ?? 2) > currentLevel()) return;
    const payload = {
        ts: new Date().toISOString(),
        level,
        message,
        ...meta ? {
            meta: redact(meta)
        } : {}
    };
    const line = JSON.stringify(payload);
    if (level === 'error') console.error(line);
    else if (level === 'warn') console.warn(line);
    else console.log(line);
}
const logger = {
    error: (message, meta)=>write('error', message, meta),
    warn: (message, meta)=>write('warn', message, meta),
    info: (message, meta)=>write('info', message, meta),
    debug: (message, meta)=>write('debug', message, meta)
};
function clientError(message = 'Something went wrong. Please try again.') {
    return {
        error: message
    };
}
}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/lib/db/tx-context.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Per-transaction context. Both database adapters run every db.transaction()
 * body inside one of these, so code deep in a service (the sync outbox) can tell
 * which database transaction it is in without threading an argument through.
 * Nested transactionScope() calls share the outer context because they do not
 * open a new transaction.
 */ __turbopack_context__.s([
    "currentTransactionContext",
    ()=>currentTransactionContext,
    "runInTransactionContext",
    ()=>runInTransactionContext
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$async_hooks__$5b$external$5d$__$28$node$3a$async_hooks$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:async_hooks [external] (node:async_hooks, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
;
const store = new __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$async_hooks__$5b$external$5d$__$28$node$3a$async_hooks$2c$__cjs$29$__["AsyncLocalStorage"]();
function runInTransactionContext(fn) {
    const existing = store.getStore();
    if (existing) return fn();
    return store.run({
        id: (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomUUID"])(),
        startedAt: Date.now()
    }, fn);
}
function currentTransactionContext() {
    return store.getStore() || null;
}
}),
"[project]/Desktop/99shop-system-main/lib/db/postgres.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "PG_DATE_OID",
    ()=>PG_DATE_OID,
    "PG_TIMESTAMP_WITHOUT_TIME_ZONE_OID",
    ()=>PG_TIMESTAMP_WITHOUT_TIME_ZONE_OID,
    "PG_TIMESTAMP_WITH_TIME_ZONE_OID",
    ()=>PG_TIMESTAMP_WITH_TIME_ZONE_OID,
    "closePool",
    ()=>closePool,
    "getPool",
    ()=>getPool,
    "logPostgresStartupDiagnostics",
    ()=>logPostgresStartupDiagnostics,
    "parseNepalWallClockTimestamp",
    ()=>parseNepalWallClockTimestamp,
    "pgAll",
    ()=>pgAll,
    "pgGet",
    ()=>pgGet,
    "pgQuery",
    ()=>pgQuery,
    "pgRun",
    ()=>pgRun,
    "pgTransaction",
    ()=>pgTransaction,
    "pgTxStore",
    ()=>pgTxStore,
    "pingDatabase",
    ()=>pingDatabase
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$async_hooks__$5b$external$5d$__$28$async_hooks$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/async_hooks [external] (async_hooks, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sql$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/sql.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/logger.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/tx-context.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
const { Pool, types } = __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$29$__["default"];
const PG_TIMESTAMP_WITHOUT_TIME_ZONE_OID = 1114;
const PG_TIMESTAMP_WITH_TIME_ZONE_OID = 1184;
const PG_DATE_OID = 1082;
function parseNepalWallClockTimestamp(value) {
    if (value == null || value === '') return value;
    const raw = String(value).trim();
    if (!/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(raw)) return value;
    const parsed = new Date(`${raw.replace(' ', 'T')}+05:45`);
    return Number.isNaN(parsed.getTime()) ? value : parsed;
}
types.setTypeParser(PG_TIMESTAMP_WITHOUT_TIME_ZONE_OID, parseNepalWallClockTimestamp);
types.setTypeParser(PG_DATE_OID, (value)=>value);
let pool = null;
const pgTxStore = new __TURBOPACK__imported__module__$5b$externals$5d2f$async_hooks__$5b$external$5d$__$28$async_hooks$2c$__cjs$29$__["AsyncLocalStorage"]();
const clientQueues = new WeakMap();
function queryClientSequentially(client, text, values) {
    const previous = clientQueues.get(client) || Promise.resolve();
    const next = previous.catch(()=>{}).then(()=>client.query(text, values));
    clientQueues.set(client, next);
    next.finally(()=>{
        if (clientQueues.get(client) === next) clientQueues.delete(client);
    }).catch(()=>{});
    return next;
}
function sslConfig() {
    if (process.env.PGSSL !== 'true') return undefined;
    if (process.env.PGSSL_REJECT_UNAUTHORIZED === 'true') {
        return {
            rejectUnauthorized: true
        };
    }
    // Shared / self-signed remote endpoints
    return {
        rejectUnauthorized: false
    };
}
function getPool() {
    if (!pool) {
        if (!process.env.DATABASE_URL) {
            throw new Error('DATABASE_URL is required for Postgres mode');
        }
        pool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: sslConfig(),
            max: Number(process.env.PG_POOL_MAX || 5),
            idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS || 30000),
            connectionTimeoutMillis: Number(process.env.PG_CONNECT_TIMEOUT_MS || 10000),
            // CURRENT_TIMESTAMP is assigned to legacy timestamp-without-time-zone
            // columns throughout the operational schema. Historical rows contain
            // Nepal wall clocks, so writers must keep using that same contract.
            // A UTC session here would create mixed semantics without a migration.
            options: '-c timezone=Asia/Kathmandu'
        });
        pool.on('error', (err)=>{
            __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].error('postgres_pool_error', {
                message: err.message
            });
        });
    // Startup diagnostics verify the session timezone after acquiring the
    // client. Running a query from Pool's connect event races the caller's
    // first query and is rejected by newer node-postgres releases.
    }
    return pool;
}
let startupDiagnosticsLogged = false;
const asIso = (value)=>value instanceof Date && !Number.isNaN(value.getTime()) ? value.toISOString() : String(value ?? '');
async function logPostgresStartupDiagnostics() {
    if (startupDiagnosticsLogged) return;
    startupDiagnosticsLogged = true;
    const client = await getPool().connect();
    try {
        // A pg Client executes one query at a time. Keep these sequential so the
        // diagnostic remains compatible with pg 9, which removes query queuing.
        const zone = await client.query('SHOW TimeZone');
        const clock = await client.query('SELECT CURRENT_TIMESTAMP AS current_timestamp');
        const sample = await client.query("SELECT TIMESTAMP '2026-08-29 21:28:00.552194' AS parser_sample");
        const parsedSample = sample.rows?.[0]?.parser_sample;
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].info('postgres_timezone_startup_diagnostic', {
            processEnvTZ: process.env.TZ || null,
            sessionTimeZone: zone.rows?.[0]?.TimeZone ?? zone.rows?.[0]?.timezone ?? null,
            currentTimestampIso: asIso(clock.rows?.[0]?.current_timestamp),
            timestampWithoutTimeZoneSample: '2026-08-29 21:28:00.552194',
            parserResultType: parsedSample instanceof Date ? 'Date' : typeof parsedSample,
            parserResultIso: asIso(parsedSample)
        });
    } catch (error) {
        startupDiagnosticsLogged = false;
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].error('postgres_timezone_startup_diagnostic_failed', {
            message: error.message
        });
        throw error;
    } finally{
        client.release();
    }
}
function activeClient() {
    return pgTxStore.getStore() || null;
}
async function pgQuery(sql, params = [], client = null) {
    const adapted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sql$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["adaptSqlForPostgres"])(sql);
    const { text, values } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sql$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toPgParams"])(adapted, params);
    const dedicatedClient = client || activeClient();
    if (process.env.DEBUG_SQL === '1') {
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].debug('pg_query', {
            text
        });
    }
    // Promise.all is used by reporting code. A Pool can dispatch those queries
    // concurrently, but transaction-scoped work shares one pg Client and must
    // be queued to remain safe with node-postgres 9.
    return dedicatedClient ? queryClientSequentially(dedicatedClient, text, values) : getPool().query(text, values);
}
async function pgRun(sql, params = [], client = null) {
    let statement = sql.trim();
    const isInsert = /^INSERT\s+/i.test(statement);
    if (isInsert && !/\bRETURNING\b/i.test(statement)) {
        // Not every table has an `id` column (for example inventory_costs is
        // keyed by variant_id). RETURNING * is valid for both shapes while still
        // letting the SQLite-compatible result expose row.id when one exists.
        statement = `${statement.replace(/;?\s*$/, '')} RETURNING *`;
    }
    const result = await pgQuery(statement, params, client);
    const row = result.rows?.[0];
    return {
        lastInsertRowid: row?.id ?? null,
        changes: result.rowCount ?? 0,
        rows: result.rows
    };
}
async function pgGet(sql, params = [], client = null) {
    const result = await pgQuery(sql, params, client);
    return result.rows[0] || undefined;
}
async function pgAll(sql, params = [], client = null) {
    const result = await pgQuery(sql, params, client);
    return result.rows;
}
async function pgTransaction(fn) {
    const client = await getPool().connect();
    try {
        await client.query('BEGIN');
        const tx = {
            driver: 'postgres',
            run: (sql, params)=>pgRun(sql, params, client),
            get: (sql, params)=>pgGet(sql, params, client),
            all: (sql, params)=>pgAll(sql, params, client),
            query: (sql, params)=>pgQuery(sql, params, client),
            prepare (sql) {
                return {
                    all: async (...args)=>pgAll(sql, normalizeParams(args), client),
                    get: async (...args)=>pgGet(sql, normalizeParams(args), client),
                    run: async (...args)=>pgRun(sql, normalizeParams(args), client)
                };
            }
        };
        const result = await pgTxStore.run(client, ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["runInTransactionContext"])(()=>fn(tx)));
        await client.query('COMMIT');
        return result;
    } catch (err) {
        try {
            await client.query('ROLLBACK');
        } catch  {
        /* ignore */ }
        throw err;
    } finally{
        client.release();
    }
}
function normalizeParams(args) {
    if (args.length === 0) return [];
    if (args.length === 1 && Array.isArray(args[0])) return args[0];
    return args;
}
async function pingDatabase() {
    const result = await pgQuery('SELECT 1 AS ok');
    return result.rows?.[0]?.ok === 1;
}
async function closePool() {
    if (pool) {
        await pool.end();
        pool = null;
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/lib/db/sqlite-seed.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SQLITE_SCHEMA_DDL",
    ()=>SQLITE_SCHEMA_DDL,
    "seedDemoData",
    ()=>seedDemoData
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/bcryptjs/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/logger.js [app-route] (ecmascript)");
;
;
const SQLITE_SCHEMA_DDL = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version TEXT UNIQUE NOT NULL,
  applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'cashier', 'inventory_staff', 'purchasing_staff', 'accountant', 'manager')),
  email TEXT,
  phone TEXT,
  is_active INTEGER DEFAULT 1,
  must_change_password INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS devices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT UNIQUE NOT NULL,
  device_name TEXT,
  device_type TEXT,
  ip_address TEXT,
  last_seen DATETIME,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  is_active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS product_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  icon TEXT,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  category_id INTEGER NOT NULL REFERENCES product_categories(id),
  base_price REAL NOT NULL CHECK (base_price >= 0),
  image_url TEXT,
  is_available INTEGER DEFAULT 1,
  display_order INTEGER DEFAULT 0,
  barcode TEXT UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_name TEXT NOT NULL,
  price_modifier REAL DEFAULT 0,
  is_default INTEGER DEFAULT 0,
  barcode TEXT UNIQUE
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  total_visits INTEGER DEFAULT 0,
  total_spent REAL DEFAULT 0,
  credit_limit REAL DEFAULT 0,
  current_credit REAL DEFAULT 0,
  is_vip INTEGER DEFAULT 0,
  is_blacklisted INTEGER DEFAULT 0,
  notes TEXT,
  phone_digits TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  description TEXT,
  category TEXT,
  amount REAL NOT NULL,
  expense_date DATE,
  purchase_date TEXT,
  supplier TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS system_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rate_limits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rate_key TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`;
function seedDemoData(db) {
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].info('seeding_sqlite_demo_data_start');
    // Starting staff, with hashed PINs. Change them after the first login.
    const users = [
        {
            username: 'admin',
            pin: '123456',
            name: 'Shop Admin',
            role: 'admin'
        },
        {
            username: 'sita',
            pin: '7890',
            name: 'Sita Cashier',
            role: 'cashier'
        }
    ];
    for (const u of users){
        const hash = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].hashSync(u.pin, 10);
        db.prepare(`
      INSERT INTO users (username, password_hash, full_name, role, is_active, must_change_password)
      VALUES (?, ?, ?, ?, 1, 0)
    `).run(u.username, hash, u.name, u.role);
    }
    const settings = [
        {
            key: 'shop_name',
            value: '99 Shop by Shahana'
        },
        {
            key: 'shop_address',
            value: 'Surkhet, Nepal'
        },
        {
            key: 'shop_phone',
            value: '+977 976-7896814'
        },
        {
            key: 'shop_email',
            value: ''
        },
        {
            key: 'currency_symbol',
            value: 'Rs'
        },
        // Tax defaults to 0% and remains editable in Settings.
        {
            key: 'vat_percentage',
            value: '0'
        },
        {
            key: 'owner_name',
            value: ''
        }
    ];
    for (const s of settings){
        db.prepare(`
      INSERT INTO system_settings (setting_key, setting_value)
      VALUES (?, ?)
    `).run(s.key, s.value);
    }
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].info('seeding_sqlite_demo_data_complete');
}
}),
"[externals]/better-sqlite3 [external] (better-sqlite3, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("better-sqlite3", () => require("better-sqlite3"));

module.exports = mod;
}),
"[project]/Desktop/99shop-system-main/lib/db/index.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "PosDatabase",
    ()=>SqlitePosDatabase,
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$url__$5b$external$5d$__$28$url$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/url [external] (url, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$module__$5b$external$5d$__$28$module$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/module [external] (module, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sql$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/sql.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/postgres.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/logger.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$os__$5b$external$5d$__$28$os$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/os [external] (os, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sqlite$2d$seed$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/sqlite-seed.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/tx-context.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
const __TURBOPACK__import$2e$meta__ = {
    get url () {
        return `file://${__turbopack_context__.P("Desktop/99shop-system-main/lib/db/index.js")}`;
    }
};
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
const __filename = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$url__$5b$external$5d$__$28$url$2c$__cjs$29$__["fileURLToPath"])(__TURBOPACK__import$2e$meta__.url);
const __dirname = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].dirname(__filename);
const require = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$module__$5b$external$5d$__$28$module$2c$__cjs$29$__["createRequire"])(__TURBOPACK__import$2e$meta__.url);
/** Local SQLite file name. */ const DEFAULT_SQLITE_FILE = 'shop99.db';
function normalizeParams(args) {
    if (args.length === 0) return [];
    if (args.length === 1 && Array.isArray(args[0])) return args[0];
    return args;
}
/**
 * SQLite backend — local/dev only. Not used when DATABASE_URL is set.
 * better-sqlite3 is loaded lazily so production Postgres installs need no native build.
 */ class SqlitePosDatabase {
    constructor(dbPath){
        let BetterSqlite3;
        let isNodeSqlite = false;
        try {
            BetterSqlite3 = __turbopack_context__.r("[externals]/better-sqlite3 [external] (better-sqlite3, cjs)");
        } catch  {
            try {
                BetterSqlite3 = (()=>{
                    const e = new Error("Cannot find module 'node:sqlite': Unsupported external type Url for commonjs reference");
                    e.code = 'MODULE_NOT_FOUND';
                    throw e;
                })().DatabaseSync;
                isNodeSqlite = true;
            } catch (err) {
                throw new Error('Neither better-sqlite3 nor node:sqlite is available. For production use DATABASE_URL (PostgreSQL).');
            }
        }
        if (!dbPath) {
            if (process.env.VERCEL === '1') {
                dbPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(__TURBOPACK__imported__module__$5b$externals$5d2f$os__$5b$external$5d$__$28$os$2c$__cjs$29$__["default"].tmpdir(), DEFAULT_SQLITE_FILE);
            } else {
                if (process.env.DB_NAME) {
                    dbPath = `databases/${process.env.DB_NAME}`;
                }
                const licensePath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(process.cwd(), 'databases', '.license');
                if (!dbPath && __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(licensePath)) {
                    try {
                        const licenseData = JSON.parse(__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(licensePath, 'utf8'));
                        dbPath = `databases/${licenseData.db_name}`;
                    } catch (error) {
                        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].warn('license_read_failed', {
                            message: error.message
                        });
                    }
                }
                if (!dbPath) dbPath = DEFAULT_SQLITE_FILE;
            }
        }
        const fullPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].isAbsolute(dbPath) ? dbPath : __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(process.cwd(), dbPath);
        const parentDir = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].dirname(fullPath);
        if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(parentDir)) {
            __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(parentDir, {
                recursive: true
            });
        }
        const dbExists = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(fullPath);
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].info('sqlite_open', {
            path: __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].basename(fullPath),
            driver: isNodeSqlite ? 'node:sqlite' : 'better-sqlite3'
        });
        this.driver = 'sqlite';
        this.isNodeSqlite = isNodeSqlite;
        if (isNodeSqlite) {
            this.db = new BetterSqlite3(fullPath);
            this.db.exec('PRAGMA journal_mode = WAL');
            this.db.exec('PRAGMA foreign_keys = ON');
        } else {
            this.db = new BetterSqlite3(fullPath, {
                verbose: process.env.DEBUG_SQL === '1' ? (msg)=>__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].debug('sql', {
                        msg
                    }) : null
            });
            this.db.pragma('journal_mode = WAL');
            this.db.pragma('foreign_keys = ON');
        }
        // Auto-init schema and seed demo data if users table doesn't exist
        let usersExist = false;
        try {
            const row = this.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();
            if (row) usersExist = true;
        } catch (e) {
        // Table doesn't exist
        }
        if (!usersExist) {
            __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].info('sqlite_initializing_schema_and_seeding');
            try {
                this.db.exec(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sqlite$2d$seed$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["SQLITE_SCHEMA_DDL"]);
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sqlite$2d$seed$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedDemoData"])(this.db);
                __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].info('sqlite_initializing_complete');
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].error('sqlite_initializing_failed', {
                    message: err.message,
                    stack: err.stack
                });
            }
        }
    }
    async run(sql, params = []) {
        const stmt = this.db.prepare(sql);
        const p = Array.isArray(params) ? params : [
            params
        ];
        return this.isNodeSqlite ? stmt.run(...p) : stmt.run(p);
    }
    async get(sql, params = []) {
        const stmt = this.db.prepare(sql);
        const p = Array.isArray(params) ? params : [
            params
        ];
        return this.isNodeSqlite ? stmt.get(...p) : stmt.get(p);
    }
    async all(sql, params = []) {
        const stmt = this.db.prepare(sql);
        const p = Array.isArray(params) ? params : [
            params
        ];
        return this.isNodeSqlite ? stmt.all(...p) : stmt.all(p);
    }
    async transaction(fn) {
        this.db.exec('BEGIN');
        try {
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["runInTransactionContext"])(()=>fn(this));
            this.db.exec('COMMIT');
            return result;
        } catch (err) {
            try {
                this.db.exec('ROLLBACK');
            } catch  {
            /* ignore */ }
            throw err;
        }
    }
    prepare(sql) {
        const stmt = this.db.prepare(sql);
        const isNode = this.isNodeSqlite;
        return {
            all: async (...args)=>{
                const p = normalizeParams(args);
                return isNode ? stmt.all(...p) : stmt.all(p);
            },
            get: async (...args)=>{
                const p = normalizeParams(args);
                return isNode ? stmt.get(...p) : stmt.get(p);
            },
            run: async (...args)=>{
                const p = normalizeParams(args);
                return isNode ? stmt.run(...p) : stmt.run(p);
            }
        };
    }
    close() {
        if (this.db && typeof this.db.close === 'function') {
            this.db.close();
        }
    }
}
class PostgresPosDatabase {
    constructor(){
        this.driver = 'postgres';
        this.pool = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPool"])();
        this.db = {
            prepare: (sql)=>this.prepare(sql)
        };
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].info('postgres_open', {
            poolMax: process.env.PG_POOL_MAX || '5'
        });
    }
    prepare(sql) {
        return {
            all: async (...args)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["pgAll"])(sql, normalizeParams(args)),
            get: async (...args)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["pgGet"])(sql, normalizeParams(args)),
            run: async (...args)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["pgRun"])(sql, normalizeParams(args))
        };
    }
    async run(sql, params = []) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["pgRun"])(sql, params);
    }
    async get(sql, params = []) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["pgGet"])(sql, params);
    }
    async all(sql, params = []) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["pgAll"])(sql, params);
    }
    async transaction(fn) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["pgTransaction"])(async (tx)=>fn(tx));
    }
    async close() {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["closePool"])();
    }
}
function createDatabase() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sql$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePostgresInProduction"])();
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sql$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPostgresUrl"])()) {
        return new PostgresPosDatabase();
    }
    // During production build without DATABASE_URL, return a stub that fails on use
    if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.SKIP_DB_ON_BUILD === '1') {
        return {
            driver: 'build-stub',
            async run () {
                throw new Error('Database unavailable during build');
            },
            async get () {
                throw new Error('Database unavailable during build');
            },
            async all () {
                throw new Error('Database unavailable during build');
            },
            async transaction () {
                throw new Error('Database unavailable during build');
            },
            prepare () {
                throw new Error('Database unavailable during build');
            },
            close () {}
        };
    }
    return new SqlitePosDatabase();
}
class Database {
    static instance = null;
    static getInstance() {
        if (!Database.instance) {
            Database.instance = createDatabase();
        }
        return Database.instance;
    }
    static isPostgres() {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$sql$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPostgresUrl"])();
    }
    static async close() {
        if (Database.instance?.close) {
            await Database.instance.close();
        }
        Database.instance = null;
    }
}
;
const __TURBOPACK__default__export__ = Database;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Driver-safe schema introspection helpers (SQLite + PostgreSQL).
 */ __turbopack_context__.s([
    "columnExists",
    ()=>columnExists,
    "ensureColumn",
    ()=>ensureColumn,
    "serialPkSql",
    ()=>serialPkSql
]);
async function columnExists(db, table, column) {
    if (!db || !table || !column) return false;
    try {
        const isPg = db.driver === 'postgres' || typeof process !== 'undefined' && process.env.DATABASE_URL && /^postgres(ql)?:\/\//i.test(process.env.DATABASE_URL);
        if (isPg) {
            const row = await db.get(`SELECT 1 AS ok
         FROM information_schema.columns
         WHERE table_name = ?
           AND column_name = ?
           AND table_schema = ANY (current_schemas(false))
         LIMIT 1`, [
                String(table).toLowerCase(),
                String(column).toLowerCase()
            ]);
            return !!row;
        }
        const cols = await db.all(`PRAGMA table_info(${table})`);
        return (cols || []).some((c)=>c.name === column);
    } catch  {
        return false;
    }
}
async function ensureColumn(db, table, column, typeSql) {
    if (await columnExists(db, table, column)) return false;
    try {
        await db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${typeSql}`);
        return true;
    } catch (e) {
        const msg = String(e?.message || e || '');
        // Another initializer may have added it after our introspection completed.
        if (/already exists|duplicate column/i.test(msg) && await columnExists(db, table, column)) return false;
        // Concurrent boot / already exists / cPanel non-owner DB user — never 500 list pages.
        if (/no such table|does not exist/i.test(msg)) return false;
        if (/already exists|duplicate column|must be owner|permission denied|insufficient privilege/i.test(msg)) {
            console.warn(`ensureColumn(${table}.${column}): ${msg}`);
            return false;
        }
        throw e;
    }
}
function serialPkSql(db) {
    return db?.driver === 'postgres' ? 'id SERIAL PRIMARY KEY' : 'id INTEGER PRIMARY KEY AUTOINCREMENT';
}
}),
"[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Skip SQLite DDL on Postgres (schema comes from migrations).
 * On SQLite, run the provided createSql.
 */ __turbopack_context__.s([
    "ensureSqliteTable",
    ()=>ensureSqliteTable
]);
async function ensureSqliteTable(db, createSql) {
    if (!db) return;
    if (db.driver === 'postgres') return;
    await db.run(createSql);
}
}),
"[project]/Desktop/99shop-system-main/lib/permissions.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Admin-configurable permissions for staff pages and actions. The catalog is
 * shared by navigation, direct-route guards and API guards so a control is not
 * merely hidden in the UI while remaining callable on the server.
 */ __turbopack_context__.s([
    "DYNAMIC_PERMISSION_KEYS",
    ()=>DYNAMIC_PERMISSION_KEYS,
    "MANAGED_ROLES",
    ()=>MANAGED_ROLES,
    "PERMISSION_CATALOG",
    ()=>PERMISSION_CATALOG,
    "ensurePermissionCache",
    ()=>ensurePermissionCache,
    "ensurePermissionsSchema",
    ()=>ensurePermissionsSchema,
    "invalidatePermissionCache",
    ()=>invalidatePermissionCache,
    "isPermissionAllowedSync",
    ()=>isPermissionAllowedSync,
    "listRolePermissions",
    ()=>listRolePermissions,
    "permissionAuditHistory",
    ()=>permissionAuditHistory,
    "setRolePermissions",
    ()=>setRolePermissions
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
;
;
const fail = (message, status = 400)=>{
    throw Object.assign(new Error(message), {
        status
    });
};
const MANAGED_ROLES = [
    'cashier',
    'inventory_staff',
    'purchasing_staff',
    'accountant',
    'manager'
];
const PERMISSION_CATALOG = [
    {
        key: 'warranty.view',
        label: 'Warranty: view',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.create',
        label: 'Warranty: create',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.inspect',
        label: 'Warranty: inspect',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.approve',
        label: 'Warranty: approve',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.repair',
        label: 'Warranty: repair',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.parts',
        label: 'Warranty: parts',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.replace',
        label: 'Warranty: replace',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.refund',
        label: 'Warranty: refund',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.rma',
        label: 'Warranty: rma',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.close',
        label: 'Warranty: close',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.cost',
        label: 'Warranty: cost',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'warranty.configure',
        label: 'Warranty: configure',
        category: 'After-Sales',
        roles: [
            'cashier'
        ],
        description: 'Explicit after-sales capability; disabled by default.'
    },
    {
        key: 'operations.view',
        label: 'Operations intelligence',
        category: 'Intelligence',
        roles: [
            'cashier'
        ],
        description: 'View demand and cost evidence.'
    },
    {
        key: 'operations.configure',
        label: 'Configure forecasting',
        category: 'Intelligence',
        roles: [
            'cashier'
        ],
        description: 'Edit bounded operations policies.'
    },
    {
        key: 'operations.draft',
        label: 'Replenishment draft',
        category: 'Intelligence',
        roles: [
            'cashier'
        ],
        description: 'Create a draft purchase order from evidence.'
    },
    {
        key: 'catalog.view',
        label: 'View products',
        category: 'Catalog',
        description: 'View products and categories while ringing up a sale.'
    },
    {
        key: 'credit.writeoff',
        label: 'Discount customer credit',
        category: 'Billing',
        roles: [
            'cashier'
        ],
        description: 'Reduce an existing customer credit balance with a recorded reason and audit trail.'
    },
    {
        key: 'customers.delete',
        label: 'Delete a customer',
        category: 'Cashier: Core',
        roles: [
            'cashier'
        ],
        description: 'Permanently remove a customer record. Off by default — customers with history should normally be kept.'
    },
    {
        key: 'purchases.view',
        label: 'View purchases',
        category: 'Purchases & Suppliers',
        roles: [
            'cashier'
        ],
        description: 'View purchase history, delivery lines and linked stock/expense records.'
    },
    {
        key: 'suppliers.view',
        label: 'View suppliers',
        category: 'Purchases & Suppliers',
        roles: [
            'cashier'
        ],
        description: 'View supplier contact details and purchase history.'
    },
    {
        key: 'suppliers.manage',
        label: 'Create or edit suppliers',
        category: 'Purchases & Suppliers',
        roles: [
            'cashier'
        ],
        description: 'Create suppliers and update their contact details. Supplier merging remains admin-only.'
    },
    {
        key: 'retail_purchasing.po.create',
        label: 'Create retail purchase orders',
        category: 'Retail Purchasing',
        roles: [
            'cashier'
        ],
        description: 'Create and edit draft retail purchase orders. A PO never moves stock by itself.'
    },
    {
        key: 'retail_purchasing.po.approve',
        label: 'Approve retail purchase orders',
        category: 'Retail Purchasing',
        roles: [
            'cashier'
        ],
        description: 'Approve a draft PO so it can be received against. Off for cashiers by default.'
    },
    {
        key: 'retail_purchasing.grn.receive',
        label: 'Record a goods receipt',
        category: 'Retail Purchasing',
        roles: [
            'cashier'
        ],
        description: 'Create and post a goods receipt, adding batch/expiry-tracked retail stock.'
    },
    {
        key: 'retail_purchasing.grn.over_receipt',
        label: 'Allow over-receipt',
        category: 'Retail Purchasing',
        roles: [
            'cashier'
        ],
        description: 'Post a goods receipt for more than the PO line has remaining. Off by default.'
    },
    {
        key: 'retail_purchasing.return.create',
        label: 'Create retail purchase returns',
        category: 'Retail Purchasing',
        roles: [
            'cashier'
        ],
        description: 'Return retail stock to a supplier and adjust the supplier balance.'
    },
    {
        key: 'retail_purchasing.view_cost',
        label: 'View retail purchase cost',
        category: 'Retail Purchasing',
        roles: [
            'cashier'
        ],
        description: 'See unit cost and supplier pricing on retail purchase orders and receipts.'
    },
    {
        key: 'retail_pos.use',
        label: 'Use the Retail POS',
        category: 'Retail Sales',
        roles: [
            'cashier'
        ],
        description: 'Build carts, hold/resume and check out retail sales.'
    },
    {
        key: 'retail_sale.view',
        label: 'View retail sales',
        category: 'Retail Sales',
        roles: [
            'cashier'
        ],
        description: 'View retail sale history and receipts.'
    },
    {
        key: 'retail_sale.discount',
        label: 'Apply a retail sale discount',
        category: 'Retail Sales',
        roles: [
            'cashier'
        ],
        description: 'Apply a discount on a retail sale.'
    },
    {
        key: 'retail_sale.price_override',
        label: 'Override retail sale price',
        category: 'Retail Sales',
        roles: [
            'cashier'
        ],
        description: 'Sell a line at other than its configured price. Off by default.'
    },
    {
        key: 'retail_sale.credit',
        label: 'Sell retail on customer credit',
        category: 'Retail Sales',
        roles: [
            'cashier'
        ],
        description: 'Complete a retail sale on Accounts Receivable instead of full payment.'
    },
    {
        key: 'retail_sale.credit_override',
        label: 'Override customer credit limit',
        category: 'Retail Sales',
        roles: [],
        description: 'Allow a Manager to exceed a customer credit limit with a reason recorded against the sale.'
    },
    {
        key: 'retail_sale.view_cost',
        label: 'View retail sale cost/COGS',
        category: 'Retail Sales',
        roles: [
            'cashier'
        ],
        description: 'See unit cost and COGS on retail sales. Off by default.'
    },
    {
        key: 'retail_sale.view_profit',
        label: 'View retail sale gross profit',
        category: 'Retail Sales',
        roles: [
            'cashier'
        ],
        description: 'See gross margin on retail sales. Off by default.'
    },
    {
        key: 'retail_return.create',
        label: 'Create retail returns',
        category: 'Retail Returns',
        roles: [
            'cashier'
        ],
        description: 'Start a return or exchange against a completed retail sale.'
    },
    {
        key: 'retail_return.post',
        label: 'Post retail returns',
        category: 'Retail Returns',
        roles: [
            'cashier'
        ],
        description: 'Finalize a return and issue its refund or store credit.'
    },
    {
        key: 'retail_return.non_resellable',
        label: 'Restock opened/damaged returns',
        category: 'Retail Returns',
        roles: [
            'cashier'
        ],
        description: 'Allow returning an opened, damaged or expired item back to sellable stock. Off by default.'
    },
    {
        key: 'retail_return.without_receipt',
        label: 'Return without receipt in hand',
        category: 'Retail Returns',
        roles: [
            'cashier'
        ],
        description: 'Allow a documented exception after the original completed sale has been identified. Off by default.'
    },
    {
        key: 'retail_store_credit.adjust',
        label: 'Adjust store credit',
        category: 'Retail Returns',
        roles: [
            'cashier'
        ],
        description: 'Manually issue or reduce a customer store credit balance with a reason. Off by default.'
    },
    {
        key: 'retail_inventory.view',
        label: 'View retail inventory operations',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'View transfers, stock counts, adjustments, movement ledger and inventory reports.'
    },
    {
        key: 'retail_inventory.view_cost',
        label: 'View retail inventory cost/value',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'See unit cost and inventory value on transfers, counts and adjustments. Off by default.'
    },
    {
        key: 'retail_inventory.transfer.create',
        label: 'Create stock transfers',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Create a draft transfer between retail locations.'
    },
    {
        key: 'retail_inventory.transfer.dispatch',
        label: 'Dispatch stock transfers',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Dispatch a draft transfer, moving stock out of the source location.'
    },
    {
        key: 'retail_inventory.transfer.receive',
        label: 'Receive stock transfers',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Receive a dispatched transfer at the destination location.'
    },
    {
        key: 'retail_inventory.count.create',
        label: 'Create stock counts',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Start a physical stock count and capture its snapshot.'
    },
    {
        key: 'retail_inventory.count.perform',
        label: 'Perform stock counts',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Enter physical counted quantities against an open count.'
    },
    {
        key: 'retail_inventory.count.approve',
        label: 'Approve & post stock counts',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Review variance and post a stock count, including seeing expected quantities on a blind count. Off by default.'
    },
    {
        key: 'retail_inventory.adjust',
        label: 'Manual inventory adjustment',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Post a found-stock or shortage correction with a reason. Off by default.'
    },
    {
        key: 'retail_inventory.damage',
        label: 'Write off damaged stock',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Record a damage write-off.'
    },
    {
        key: 'retail_inventory.expiry',
        label: 'Write off expired stock',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Record an expiry write-off for an expired batch.'
    },
    {
        key: 'retail_inventory.tester',
        label: 'Convert stock to tester',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Convert sellable stock to a tester unit.'
    },
    {
        key: 'retail_inventory.sample',
        label: 'Record sample/giveaway',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Record a promotional sample or giveaway.'
    },
    {
        key: 'retail_inventory.internal_use',
        label: 'Record internal use',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Record stock consumed internally by the business.'
    },
    {
        key: 'retail_inventory.quarantine_release',
        label: 'Release stock from quarantine',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Move stock into or back out of the quarantine location. Off by default.'
    },
    {
        key: 'retail_inventory.print_labels',
        label: 'Print barcode labels',
        category: 'Retail Inventory Ops',
        roles: [
            'cashier'
        ],
        description: 'Print product/variant barcode labels.'
    },
    {
        key: 'retail_loyalty.adjust',
        label: 'Adjust loyalty points',
        category: 'Retail Returns',
        roles: [
            'cashier'
        ],
        description: 'Manually issue or reduce a customer loyalty points balance with a reason. Off by default.'
    },
    {
        key: 'retail_online_orders.view',
        label: 'View online orders',
        category: 'Retail Online Orders',
        roles: [
            'cashier'
        ],
        description: 'View online/web orders.'
    },
    {
        key: 'retail_online_orders.create',
        label: 'Create online orders',
        category: 'Retail Online Orders',
        roles: [
            'cashier'
        ],
        description: 'Manually record an online/phone order.'
    },
    {
        key: 'retail_online_orders.fulfill',
        label: 'Fulfill online orders',
        category: 'Retail Online Orders',
        roles: [
            'cashier'
        ],
        description: 'Collect cash and post an online order through Retail sales.'
    },
    {
        key: 'retail_online_orders.verify_payment',
        label: 'Verify online bank payments',
        category: 'Retail Online Orders',
        roles: [
            'cashier'
        ],
        description: 'Verify manual bank or QR payments. Off for cashiers by default.'
    },
    {
        key: 'retail_online_orders.manage',
        label: 'Manage online orders',
        category: 'Retail Online Orders',
        roles: [
            'cashier'
        ],
        description: 'Confirm, fulfill, cancel and update the status of online orders.'
    },
    {
        key: 'retail_analytics.view',
        label: 'View retail analytics',
        category: 'Retail Analytics',
        roles: [
            'cashier'
        ],
        description: 'View the executive dashboard and sales/product/customer/returns/purchase reports. Off by default.'
    },
    {
        key: 'payroll.view',
        label: 'View salary & advances',
        category: 'Payroll',
        roles: [
            'cashier'
        ],
        description: 'View employee salary amounts, advance balances and payroll history.'
    },
    {
        key: 'payroll.advances.create',
        label: 'Give salary advances',
        category: 'Payroll',
        roles: [
            'cashier'
        ],
        description: 'Pay and record a salary advance for an employee.'
    },
    {
        key: 'payroll.payments.create',
        label: 'Record salary payments',
        category: 'Payroll',
        roles: [
            'cashier'
        ],
        description: 'Record a salary payment. Off for cashiers by default.'
    },
    {
        key: 'payroll.records.delete',
        label: 'Delete payroll records',
        category: 'Payroll',
        roles: [
            'cashier'
        ],
        description: 'Delete a salary payment or advance. Off for cashiers by default.'
    },
    {
        key: 'reports.view',
        label: 'Show Reports section',
        category: 'Reports: Access',
        roles: [
            'cashier'
        ],
        description: 'Show the Reports section in the cashier workspace. Individual reports can be allowed below.'
    },
    {
        key: 'report.sales.view',
        label: 'Sales report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View invoices, payment splits, categories and daily sales.'
    },
    {
        key: 'report.finance.view',
        label: 'Finance report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View expenses, profit, tax and VAT figures. Off by default.'
    },
    {
        key: 'report.expenses.view',
        label: 'Expenses report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View detailed operating expenses. Off by default.'
    },
    {
        key: 'report.purchases.view',
        label: 'Purchases report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View received purchase invoices. Off by default.'
    },
    {
        key: 'report.suppliers.view',
        label: 'Suppliers report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View supplier-level spending. Off by default.'
    },
    {
        key: 'report.orders.view',
        label: 'Sales progress report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View sale progress and sale records.'
    },
    {
        key: 'report.changes.view',
        label: 'Cancellations & changes report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View cancellations, voids, refunds, revisions and discounts.'
    },
    {
        key: 'report.inventory.view',
        label: 'Inventory report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View current stock, movements and low-stock records.'
    },
    {
        key: 'report.employees.view',
        label: 'Employees report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View employee performance figures. Off by default.'
    },
    {
        key: 'report.products.view',
        label: 'Product report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View item sales, cost, profit and margin.'
    },
    {
        key: 'report.categories.view',
        label: 'Category report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View sales, profit and share by category.'
    },
    {
        key: 'report.customers.view',
        label: 'Customers report',
        category: 'Reports: Individual',
        roles: [
            'cashier'
        ],
        description: 'View customer visits and lifetime value. Off by default.'
    },
    {
        key: 'dashboard.view',
        label: 'View dashboard',
        category: 'Manager Workspace',
        roles: [
            'cashier'
        ],
        description: 'View the counter dashboard and open or continue a sale.'
    },
    {
        key: 'summary.view',
        label: 'View owner summary',
        category: 'Manager Workspace',
        roles: [
            'cashier'
        ],
        description: 'View the owner-level period summary. Off by default.'
    },
    {
        key: 'catalog.manage',
        label: 'Manage catalog',
        category: 'Manager Workspace',
        roles: [
            'cashier'
        ],
        description: 'Create and edit products and product categories.'
    },
    {
        key: 'promotions.manage',
        label: 'Manage offers & discounts',
        category: 'Manager Workspace',
        roles: [
            'cashier'
        ],
        description: 'Create, edit and disable promotions. Off by default.'
    },
    {
        key: 'expenses.manage',
        label: 'Record and view expenses',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'View and record operating expenses.'
    },
    {
        key: 'expenses.payment_method_correct',
        label: 'Correct expense payment method',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'Reclassify how an existing expense was paid, with a required audit reason. Off by default.'
    },
    {
        key: 'expense_categories.manage',
        label: 'Manage expense categories',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'Create, rename and archive expense categories. Off by default.'
    },
    {
        key: 'business_funding.manage',
        label: 'Manage business funding',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'Record owner funding and financing activity. Off by default.'
    },
    {
        key: 'savings.manage',
        label: 'Manage savings deposits',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'View, create and void Savings & Deposits transfers with audit reasons.'
    },
    {
        key: 'cash_exchange.manage',
        label: 'Record cash exchange',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'View and record note-exchange transactions during an open business day.'
    },
    {
        key: 'cash_drawer.manage',
        label: 'Operate cash drawer',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'Open and close drawer sessions and record cash-in or cash-out movements.'
    },
    {
        key: 'business_days.view',
        label: 'View opening & closing',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'View current and historical business-day sessions.'
    },
    {
        key: 'business_days.open',
        label: 'Open business day',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'Open a new business day.'
    },
    {
        key: 'business_days.close',
        label: 'Close business day',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'Close a normal business day after its blockers are resolved. Forced closing remains admin-only.'
    },
    {
        key: 'business_days.force_close',
        label: 'Force-close business day',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'Close despite unresolved operational blockers. Off for cashiers by default.'
    },
    {
        key: 'general_ledger.view',
        label: 'View general ledger',
        category: 'Cash & Accounting',
        roles: [
            'cashier'
        ],
        description: 'View journal entries and account ledgers without changing the chart of accounts.'
    },
    {
        key: 'hrm.departments.manage',
        label: 'Manage departments',
        category: 'HRM',
        roles: [
            'cashier'
        ],
        description: 'Create, edit and remove departments.'
    },
    {
        key: 'hrm.designations.manage',
        label: 'Manage designations',
        category: 'HRM',
        roles: [
            'cashier'
        ],
        description: 'Create, edit and remove designations.'
    },
    {
        key: 'hrm.attendance.manage',
        label: 'Mark staff attendance',
        category: 'HRM',
        roles: [
            'cashier'
        ],
        description: 'View and mark the daily staff attendance register.'
    },
    {
        key: 'hrm.holidays.manage',
        label: 'Manage holidays',
        category: 'HRM',
        roles: [
            'cashier'
        ],
        description: 'Add and remove entries on the holiday calendar.'
    },
    {
        key: 'employees.manage',
        label: 'Manage staff accounts',
        category: 'HRM',
        roles: [
            'cashier'
        ],
        description: 'Create and update staff profiles and login access. Off by default.'
    },
    {
        key: 'employee_performance.view',
        label: 'View staff performance',
        category: 'HRM',
        roles: [
            'cashier'
        ],
        description: 'View staff performance and productivity reports. Off by default.'
    },
    {
        key: 'cms.manage',
        label: 'Manage website content',
        category: 'Administration',
        roles: [
            'cashier'
        ],
        description: 'Edit public website content and media. Off by default.'
    },
    {
        key: 'settings.manage',
        label: 'Manage shop settings',
        category: 'Administration',
        roles: [
            'cashier'
        ],
        description: 'Change shop and printer settings. Off by default.'
    },
    {
        key: 'pos.access',
        label: 'Access POS',
        category: 'Cashier: Core',
        roles: [
            'cashier'
        ],
        description: 'Open the cashier till and create or settle sales.'
    },
    {
        key: 'customers.access',
        label: 'Access Customers',
        category: 'Customer Records',
        description: 'View and manage customer records.'
    },
    {
        key: 'customer_ledger.access',
        label: 'Access Customer Ledger',
        category: 'Cashier: Core',
        roles: [
            'cashier'
        ],
        description: 'View and maintain customer receivables.'
    },
    {
        key: 'supplier_ledger.access',
        label: 'Access Supplier Ledger',
        category: 'Cashier: Core',
        roles: [
            'cashier'
        ],
        description: 'View and maintain supplier payables.'
    },
    {
        key: 'finance_dashboard.access',
        label: 'Access Finance Dashboard',
        category: 'Cashier: Accounting',
        roles: [
            'cashier'
        ],
        description: 'View the finance overview and balances.'
    },
    {
        key: 'chart_of_accounts.access',
        label: 'Access Chart of Accounts',
        category: 'Cashier: Accounting',
        roles: [
            'cashier'
        ],
        description: 'View and manage the chart of accounts.'
    },
    {
        key: 'bank_reconciliation.access',
        label: 'Access Bank Reconciliation',
        category: 'Cashier: Accounting',
        roles: [
            'cashier'
        ],
        description: 'Reconcile bank statements and ledger lines.'
    },
    {
        key: 'bank.access',
        label: 'Access Bank',
        category: 'Cashier: Accounting',
        roles: [
            'cashier'
        ],
        description: 'Manage bank accounts and bank transactions.'
    },
    {
        key: 'financial_reports.access',
        label: 'Access Financial Reports',
        category: 'Cashier: Accounting',
        roles: [
            'cashier'
        ],
        description: 'View financial statements and accounting reports.'
    }
];
const CATALOG_KEYS = new Set(PERMISSION_CATALOG.map((p)=>p.key));
const CATALOG_BY_KEY = new Map(PERMISSION_CATALOG.map((p)=>[
        p.key,
        p
    ]));
const DYNAMIC_PERMISSION_KEYS = CATALOG_KEYS;
/** Conservative starting capabilities for distinct Retail staff accounts.
 * Administrators may adjust these in the existing permission matrix. */ const ROLE_PRESETS = Object.freeze({
    inventory_staff: new Set([
        'retail_inventory.view',
        'retail_inventory.transfer.create',
        'retail_inventory.transfer.dispatch',
        'retail_inventory.transfer.receive',
        'retail_inventory.count.create',
        'retail_inventory.count.perform',
        'retail_inventory.damage',
        'retail_inventory.expiry',
        'retail_inventory.quarantine_release',
        'retail_inventory.adjust',
        'catalog.view'
    ]),
    purchasing_staff: new Set([
        'retail_inventory.view',
        'retail_purchasing.po.create',
        'retail_purchasing.grn.receive',
        'retail_purchasing.return.create',
        'retail_purchasing.view_cost',
        'suppliers.view',
        'suppliers.manage',
        'catalog.view'
    ]),
    accountant: new Set([
        'customers.access',
        'customer_ledger.access',
        'credit.writeoff',
        'retail_sale.view',
        'suppliers.view',
        'supplier_ledger.access',
        'retail_purchasing.view_cost',
        'expenses.manage',
        'finance_dashboard.access',
        'bank.access',
        'bank_reconciliation.access',
        'general_ledger.view',
        'chart_of_accounts.access',
        'financial_reports.access',
        'business_days.view',
        'retail_analytics.view'
    ]),
    manager: new Set([
        'dashboard.view',
        'catalog.view',
        'retail_pos.use',
        'retail_sale.view',
        'retail_sale.credit',
        'retail_sale.credit_override',
        'retail_return.create',
        'retail_return.post',
        'retail_inventory.view',
        'retail_inventory.count.create',
        'retail_inventory.count.perform',
        'retail_inventory.count.approve',
        'retail_purchasing.po.approve',
        'retail_purchasing.view_cost',
        'customers.access',
        'customer_ledger.access',
        'suppliers.view',
        'finance_dashboard.access',
        'business_days.view',
        'retail_analytics.view'
    ])
});
// Reproduces the role arrays / in-handler checks these actions were gated by
// before this feature existed. Used to seed new rows and as the fallback
// while the cache is cold. Cashier is the only managed role in this shop.
const DEFAULTS = {
    'catalog.view': {
        cashier: true
    },
    'credit.writeoff': {
        cashier: true
    },
    // Customer deletion remains off by default because it is destructive.
    'customers.delete': {
        cashier: false
    },
    'purchases.view': {
        cashier: true
    },
    'suppliers.view': {
        cashier: true
    },
    'suppliers.manage': {
        cashier: true
    },
    'retail_purchasing.po.create': {
        cashier: false
    },
    'retail_purchasing.po.approve': {
        cashier: false
    },
    'retail_purchasing.grn.receive': {
        cashier: false
    },
    'retail_purchasing.grn.over_receipt': {
        cashier: false
    },
    'retail_purchasing.return.create': {
        cashier: false
    },
    'retail_purchasing.view_cost': {
        cashier: false
    },
    'retail_pos.use': {
        cashier: true
    },
    'retail_sale.view': {
        cashier: true
    },
    'retail_sale.discount': {
        cashier: true
    },
    'retail_sale.price_override': {
        cashier: false
    },
    'retail_sale.credit': {
        cashier: false
    },
    'retail_sale.view_cost': {
        cashier: false
    },
    'retail_sale.view_profit': {
        cashier: false
    },
    'retail_return.create': {
        cashier: true
    },
    'retail_return.post': {
        cashier: true
    },
    'retail_return.non_resellable': {
        cashier: false
    },
    'retail_return.without_receipt': {
        cashier: false
    },
    'retail_store_credit.adjust': {
        cashier: false
    },
    'retail_inventory.view': {
        cashier: true
    },
    'retail_inventory.view_cost': {
        cashier: false
    },
    'retail_inventory.transfer.create': {
        cashier: true
    },
    'retail_inventory.transfer.dispatch': {
        cashier: true
    },
    'retail_inventory.transfer.receive': {
        cashier: true
    },
    'retail_inventory.count.create': {
        cashier: true
    },
    'retail_inventory.count.perform': {
        cashier: true
    },
    'retail_inventory.count.approve': {
        cashier: false
    },
    'retail_inventory.adjust': {
        cashier: false
    },
    'retail_inventory.damage': {
        cashier: true
    },
    'retail_inventory.expiry': {
        cashier: true
    },
    'retail_inventory.tester': {
        cashier: true
    },
    'retail_inventory.sample': {
        cashier: true
    },
    'retail_inventory.internal_use': {
        cashier: true
    },
    'retail_inventory.quarantine_release': {
        cashier: false
    },
    'retail_inventory.print_labels': {
        cashier: true
    },
    'retail_loyalty.adjust': {
        cashier: false
    },
    'retail_online_orders.view': {
        cashier: true
    },
    'retail_online_orders.create': {
        cashier: true
    },
    'retail_online_orders.fulfill': {
        cashier: true
    },
    'retail_online_orders.verify_payment': {
        cashier: false
    },
    'retail_online_orders.manage': {
        cashier: true
    },
    'retail_analytics.view': {
        cashier: false
    },
    'payroll.view': {
        cashier: true
    },
    'payroll.advances.create': {
        cashier: true
    },
    'payroll.payments.create': {
        cashier: false
    },
    'payroll.records.delete': {
        cashier: false
    },
    'reports.view': {
        cashier: true
    },
    'report.sales.view': {
        cashier: true
    },
    'report.finance.view': {
        cashier: false
    },
    'report.expenses.view': {
        cashier: false
    },
    'report.purchases.view': {
        cashier: false
    },
    'report.suppliers.view': {
        cashier: false
    },
    'report.orders.view': {
        cashier: true
    },
    'report.changes.view': {
        cashier: true
    },
    'report.inventory.view': {
        cashier: true
    },
    'report.employees.view': {
        cashier: false
    },
    'report.products.view': {
        cashier: true
    },
    'report.categories.view': {
        cashier: true
    },
    'report.customers.view': {
        cashier: false
    },
    'dashboard.view': {
        cashier: true
    },
    'summary.view': {
        cashier: false
    },
    'catalog.manage': {
        cashier: true
    },
    'promotions.manage': {
        cashier: false
    },
    'expenses.manage': {
        cashier: true
    },
    'expenses.payment_method_correct': {
        cashier: false
    },
    'expense_categories.manage': {
        cashier: false
    },
    'business_funding.manage': {
        cashier: false
    },
    'savings.manage': {
        cashier: true
    },
    'cash_exchange.manage': {
        cashier: true
    },
    'cash_drawer.manage': {
        cashier: true
    },
    'business_days.view': {
        cashier: true
    },
    'business_days.open': {
        cashier: true
    },
    'business_days.close': {
        cashier: true
    },
    'business_days.force_close': {
        cashier: false
    },
    'general_ledger.view': {
        cashier: true
    },
    'hrm.departments.manage': {
        cashier: false
    },
    'hrm.designations.manage': {
        cashier: false
    },
    'hrm.attendance.manage': {
        cashier: false
    },
    'hrm.holidays.manage': {
        cashier: false
    },
    'employees.manage': {
        cashier: false
    },
    'employee_performance.view': {
        cashier: false
    },
    'cms.manage': {
        cashier: false
    },
    'settings.manage': {
        cashier: false
    },
    'pos.access': {
        cashier: true
    },
    'customers.access': {
        cashier: true
    },
    'customer_ledger.access': {
        cashier: true
    },
    'supplier_ledger.access': {
        cashier: true
    },
    'finance_dashboard.access': {
        cashier: true
    },
    'chart_of_accounts.access': {
        cashier: true
    },
    'bank_reconciliation.access': {
        cashier: true
    },
    'bank.access': {
        cashier: true
    },
    'financial_reports.access': {
        cashier: true
    }
};
async function ensurePermissionsSchema(db) {
    if (db.driver === 'postgres') {
        const ready = await db.get(`SELECT to_regclass('public.role_permissions') AS t`);
        if (!ready?.t) throw Object.assign(new Error('Permissions schema is not installed. Run npm run db:migrate.'), {
            status: 503,
            code: 'schema_missing',
            expose: true
        });
        return;
    }
    const pk = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serialPkSql"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS role_permissions (
    role TEXT NOT NULL, permission_key TEXT NOT NULL, allowed INTEGER NOT NULL DEFAULT 0,
    updated_by INTEGER, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role, permission_key))`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS permission_audit (
    ${pk}, role TEXT NOT NULL, permission_key TEXT NOT NULL, previous_value INTEGER,
    new_value INTEGER NOT NULL, actor_id INTEGER, actor_name TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'role_permissions', 'updated_by', 'INTEGER');
}
function defaultFor(key, role) {
    if (ROLE_PRESETS[role]) return ROLE_PRESETS[role].has(key);
    return !!DEFAULTS[key]?.[role];
}
/* --------------------------------------------------------- sync read path */ // hasPermission() in lib/auth/auth.js must stay synchronous (it's called
// without await from a handful of unrelated routes) — so the DB-backed
// matrix is loaded into this module-level cache ahead of time (see
// ensurePermissionCache, awaited once per request in api-guard.js) and
// checked here without touching the database.
let CACHE = null;
async function ensurePermissionCache(db) {
    // A manager can change roles while another server worker is handling
    // cashier requests. Refresh the small matrix on each guarded request so
    // stale worker memory cannot keep access hidden (or granted) incorrectly.
    await ensurePermissionsSchema(db);
    const rows = await db.all(`SELECT role, permission_key, allowed FROM role_permissions`);
    const cache = {};
    for (const role of MANAGED_ROLES)cache[role] = {};
    for (const row of rows || []){
        if (!cache[row.role]) cache[row.role] = {};
        cache[row.role][row.permission_key] = !!row.allowed;
    }
    CACHE = cache;
    return CACHE;
}
function invalidatePermissionCache() {
    CACHE = null;
}
function isPermissionAllowedSync(role, key) {
    if (role === 'admin') return true;
    const cached = CACHE?.[role]?.[key];
    if (cached != null) return cached;
    return defaultFor(key, role);
}
async function listRolePermissions(db) {
    await ensurePermissionsSchema(db);
    const rows = await db.all(`SELECT role, permission_key, allowed FROM role_permissions`);
    const matrix = {};
    for (const role of MANAGED_ROLES){
        matrix[role] = {};
        for (const { key } of PERMISSION_CATALOG)matrix[role][key] = defaultFor(key, role);
    }
    for (const row of rows || []){
        if (matrix[row.role]) matrix[row.role][row.permission_key] = !!row.allowed;
    }
    return {
        catalog: PERMISSION_CATALOG,
        roles: MANAGED_ROLES,
        matrix
    };
}
async function setRolePermissions(db, updates, actor) {
    await ensurePermissionsSchema(db);
    const clean = (updates || []).filter((u)=>{
        if (!MANAGED_ROLES.includes(u?.role) || !CATALOG_KEYS.has(u?.key)) return false;
        const allowedRoles = CATALOG_BY_KEY.get(u.key)?.roles;
        return !allowedRoles || allowedRoles.includes(u.role) || u.role !== 'cashier' && allowedRoles.includes('cashier');
    });
    if (!clean.length) fail('No valid permission changes supplied.');
    await db.transaction(async (tx)=>{
        for (const { role, key, allowed } of clean){
            const prev = await tx.get(`SELECT allowed FROM role_permissions WHERE role=? AND permission_key=?`, [
                role,
                key
            ]);
            const nextValue = allowed ? 1 : 0;
            await tx.run(`INSERT INTO role_permissions (role, permission_key, allowed, updated_by, updated_at)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT (role, permission_key) DO UPDATE SET allowed = excluded.allowed, updated_by = excluded.updated_by, updated_at = CURRENT_TIMESTAMP`, [
                role,
                key,
                nextValue,
                actor?.id || null
            ]);
            const previousValue = prev ? prev.allowed ? 1 : 0 : defaultFor(key, role) ? 1 : 0;
            if (previousValue !== nextValue) {
                await tx.run(`INSERT INTO permission_audit (role, permission_key, previous_value, new_value, actor_id, actor_name)
           VALUES (?, ?, ?, ?, ?, ?)`, [
                    role,
                    key,
                    previousValue,
                    nextValue,
                    actor?.id || null,
                    actor?.full_name || actor?.username || null
                ]);
            }
        }
    });
    invalidatePermissionCache();
    return listRolePermissions(db);
}
async function permissionAuditHistory(db, { limit = 100 } = {}) {
    await ensurePermissionsSchema(db);
    return db.all(`SELECT * FROM permission_audit ORDER BY created_at DESC, id DESC LIMIT ${Math.min(500, Math.max(1, Number(limit) || 100))}`);
}
}),
"[project]/Desktop/99shop-system-main/lib/auth/auth.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "AuthService",
    ()=>AuthService,
    "pinMatchesHash",
    ()=>pinMatchesHash
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/bcryptjs/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/logger.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/permissions.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const TOKEN_BYTES = 32;
const tokenHash = (token)=>__TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].createHash('sha256').update(String(token)).digest('hex');
function pinMatchesHash(storedRaw, secretRaw) {
    const stored = String(storedRaw || '').trim();
    const secret = secretRaw == null ? '' : String(secretRaw);
    if (!stored || !secret) return false;
    const attempts = secret === secret.trim() ? [
        secret
    ] : [
        secret,
        secret.trim()
    ];
    if (/^\$2[aby]\$/.test(stored)) {
        return attempts.some((attempt)=>{
            try {
                return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].compareSync(attempt, stored);
            } catch  {
                return false;
            }
        });
    }
    return attempts.includes(stored);
}
async function ensureSessionTokenHash(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'sessions', 'token_hash', 'TEXT');
    try {
        await db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash)');
    } catch (error) {
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].warn('session_hash_index_unavailable', {
            message: error?.message,
            code: error?.code
        });
    }
}
function sessionExpirySqlValue() {
    // Postgres-friendly timestamp without trailing Z
    return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ');
}
class AuthService {
    constructor(){
        this.db = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].getInstance();
    }
    async authenticate(username, password) {
        const name = String(username || '').trim();
        const secret = password == null ? '' : String(password);
        const user = name ? await this.db.get(`SELECT * FROM users
         WHERE LOWER(username) = LOWER(?) AND COALESCE(is_active, 1) = 1
         ORDER BY CASE WHEN username = ? THEN 0 ELSE 1 END
         LIMIT 1`, [
            name,
            name
        ]) : null;
        const fail = {
            success: false,
            error: 'That PIN does not match this user.'
        };
        if (!user || !user.password_hash || !secret) {
            return fail;
        }
        const stored = String(user.password_hash).trim();
        const isValidPassword = pinMatchesHash(stored, secret);
        if (isValidPassword && !/^\$2[aby]\$/.test(stored)) {
            await this.db.run('UPDATE users SET password_hash = ? WHERE id = ?', [
                __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].hashSync(stored, 10),
                user.id
            ]);
        }
        if (!isValidPassword) {
            return fail;
        }
        // The bearer secret is random and is never stored verbatim. `token` remains
        // populated with the hash for compatibility with the legacy NOT NULL column.
        const sessionToken = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomBytes(TOKEN_BYTES).toString('hex');
        const storedTokenHash = tokenHash(sessionToken);
        const expiresAt = sessionExpirySqlValue();
        try {
            await ensureSessionTokenHash(this.db);
            await this.db.run(`
        INSERT INTO sessions (user_id, token, token_hash, expires_at)
        VALUES (?, ?, ?, ?)
      `, [
                user.id,
                storedTokenHash,
                storedTokenHash,
                expiresAt
            ]);
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].error('session_insert_failed', {
                message: err?.message,
                code: err?.code
            });
            const e = new Error('Could not create session. Please try again.');
            e.status = 500;
            e.cause = err;
            throw e;
        }
        return {
            success: true,
            user: {
                id: user.id,
                username: user.username,
                full_name: user.full_name,
                role: user.role,
                email: user.email,
                phone: user.phone,
                must_change_password: !!user.must_change_password
            },
            token: sessionToken
        };
    }
    async verifySession(token) {
        if (!token) return null;
        await ensureSessionTokenHash(this.db);
        const hash = tokenHash(token);
        // Session tokens are opaque — the ONLY valid proof of identity is a live
        // row in the sessions table. Never decode/trust the token's own bytes:
        // it used to fall back to base64-decoding {username} out of the token
        // and logging the caller in as whoever that named user was, with no
        // signature check — i.e. anyone could forge
        // Buffer.from(JSON.stringify({username:'admin'})).toString('base64')
        // and get an admin session. Do not reintroduce that.
        const session = await this.db.get(`
      SELECT s.*, u.id as user_id, u.username, u.full_name, u.role, u.email, u.phone,
             u.is_active, u.must_change_password
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE (s.token_hash = ? OR (s.token_hash IS NULL AND s.token = ?))
        AND s.expires_at > CURRENT_TIMESTAMP
    `, [
            hash,
            token
        ]);
        if (session && session.is_active) {
            return {
                id: session.user_id,
                username: session.username,
                full_name: session.full_name,
                role: session.role,
                email: session.email,
                phone: session.phone,
                must_change_password: !!session.must_change_password
            };
        }
        return null;
    }
    async logout(token) {
        if (!token) return;
        await ensureSessionTokenHash(this.db);
        return this.db.run(`DELETE FROM sessions WHERE token_hash = ? OR (token_hash IS NULL AND token = ?)`, [
            tokenHash(token),
            token
        ]);
    }
    async logoutAllForUser(userId) {
        return this.db.run(`DELETE FROM sessions WHERE user_id = ?`, [
            userId
        ]);
    }
    hasPermission(userRole, permission) {
        if (userRole === 'admin') return true;
        // Catalog permissions are admin-configurable at runtime — see
        // lib/permissions.js and /admin/permissions. Everything else keeps this
        // static role map.
        if (__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DYNAMIC_PERMISSION_KEYS"].has(permission)) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPermissionAllowedSync"])(userRole, permission);
        const permissions = {
            admin: [
                '*'
            ],
            cashier: [
                'business_days.view',
                'business_days.open',
                'business_days.close'
            ]
        };
        const userPermissions = permissions[userRole] || [];
        if (userPermissions.includes('*')) return true;
        return userPermissions.some((p)=>{
            if (p.endsWith('.*')) {
                return permission.startsWith(p.slice(0, -2));
            }
            return p === permission;
        });
    }
    async registerDevice(deviceId, userId, deviceType, ipAddress) {
        try {
            if (this.db.driver === 'postgres') {
                return await this.db.run(`
          INSERT INTO devices (device_id, user_id, device_type, ip_address, last_seen)
          VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT (device_id) DO UPDATE SET
            user_id = EXCLUDED.user_id,
            device_type = EXCLUDED.device_type,
            ip_address = EXCLUDED.ip_address,
            last_seen = CURRENT_TIMESTAMP
        `, [
                    deviceId,
                    userId,
                    deviceType,
                    ipAddress
                ]);
            }
            return await this.db.run(`
        INSERT OR REPLACE INTO devices (device_id, user_id, device_type, ip_address, last_seen)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      `, [
                deviceId,
                userId,
                deviceType,
                ipAddress
            ]);
        } catch (error) {
            __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].warn('register_device_failed', {
                message: error.message
            });
            throw error;
        }
    }
    async getActiveDevices() {
        return this.db.all(`
      SELECT d.*, u.full_name as user_name, u.role
      FROM devices d
      LEFT JOIN users u ON d.user_id = u.id
      WHERE d.is_active = 1
      ORDER BY d.last_seen DESC
    `);
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/csrf.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/**
 * Double-submit CSRF for cookie-authenticated mutations.
 * Bearer-token API clients (SPA localStorage) skip CSRF.
 */ __turbopack_context__.s([
    "CSRF_COOKIE",
    ()=>CSRF_COOKIE,
    "CSRF_HEADER",
    ()=>CSRF_HEADER,
    "assertCsrf",
    ()=>assertCsrf,
    "clearSessionCookies",
    ()=>clearSessionCookies,
    "createCsrfToken",
    ()=>createCsrfToken,
    "readCookie",
    ()=>readCookie,
    "setSessionCookies",
    ()=>setSessionCookies
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/api-guard.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const CSRF_COOKIE = 'pos_csrf';
const CSRF_HEADER = 'x-csrf-token';
function createCsrfToken() {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomBytes(24).toString('hex');
}
function readCookie(request, name) {
    const cookie = request.headers.get('cookie') || '';
    const match = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
    return match ? decodeURIComponent(match[1]) : null;
}
function assertCsrf(request) {
    const authHeader = request.headers.get('authorization') || '';
    if (authHeader.toLowerCase().startsWith('bearer ')) {
        return null; // SPA bearer path
    }
    const token = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractBearerToken"])(request);
    if (!token) return null; // unauthenticated; auth guard handles it
    const cookieToken = readCookie(request, CSRF_COOKIE);
    const headerToken = request.headers.get(CSRF_HEADER);
    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Invalid or missing CSRF token. Refresh and try again.',
            code: 'csrf'
        }, {
            status: 403
        });
    }
    return null;
}
function setSessionCookies(response, { sessionToken, csrfToken, maxAgeSec = 86400 }) {
    const secure = ("TURBOPACK compile-time value", "development") === 'production' || process.env.FORCE_SECURE_COOKIES === '1';
    const common = {
        path: '/',
        maxAge: maxAgeSec,
        sameSite: 'strict',
        secure
    };
    // NextResponse.cookies — works on cPanel/Node (Response.headers.append often throws)
    response.cookies.set('pos_session', sessionToken, {
        ...common,
        httpOnly: true
    });
    response.cookies.set(CSRF_COOKIE, csrfToken, {
        ...common,
        httpOnly: false
    });
    return response;
}
function clearSessionCookies(response) {
    const secure = ("TURBOPACK compile-time value", "development") === 'production' || process.env.FORCE_SECURE_COOKIES === '1';
    const common = {
        path: '/',
        maxAge: 0,
        sameSite: 'strict',
        secure
    };
    response.cookies.set('pos_session', '', {
        ...common,
        httpOnly: true
    });
    response.cookies.set(CSRF_COOKIE, '', {
        ...common,
        httpOnly: false
    });
    return response;
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/bikram-sambat/src/index.js [app-route] (ecmascript)");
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
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].toBik(adIso);
}
function adToBsIso(adIso) {
    const { year, month, day } = adToBsParts(adIso);
    return `${year}-${pad(month)}-${pad(day)}`;
}
function bsDaysInMonth(year, month) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].daysInMonth(Number(year), Number(month));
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
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].toGreg_text(year, month, day);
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
"[project]/Desktop/99shop-system-main/lib/time-utils.js [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-route] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["formatCalendarDateTime"])(dateString, {
        empty: 'N/A',
        adStyle: 'numeric',
        separator: ', '
    });
}
function formatNepalDate(dateString) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["formatCalendarDate"])(dateString);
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
"[project]/Desktop/99shop-system-main/lib/cash-closing-policy.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "assertCashClosingAllowed",
    ()=>assertCashClosingAllowed,
    "cashClosingPolicy",
    ()=>cashClosingPolicy,
    "cashSafePayload",
    ()=>cashSafePayload,
    "guardReconciliationRead",
    ()=>guardReconciliationRead,
    "redactCashReconciliation",
    ()=>redactCashReconciliation,
    "refreshCashClosingConfig",
    ()=>refreshCashClosingConfig,
    "setCashClosingConfig",
    ()=>setCashClosingConfig
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/time-utils.js [app-route] (ecmascript)");
;
const VALID_TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
let runtimeConfig = {
    enabled: true,
    cutoff: VALID_TIME.test(process.env.CASHIER_CLOSING_CUTOFF || '') ? process.env.CASHIER_CLOSING_CUTOFF : '20:30'
};
const enabledValue = (value, fallback = true)=>{
    if (value == null || value === '') return fallback;
    return ![
        'false',
        '0',
        'off',
        'no'
    ].includes(String(value).toLowerCase());
};
async function refreshCashClosingConfig(db) {
    try {
        const rows = await db.all(`SELECT setting_key, setting_value FROM system_settings
       WHERE setting_key IN ('cashier_expected_cash_schedule_enabled','cashier_expected_cash_reveal_time')`);
        const settings = Object.fromEntries((rows || []).map((row)=>[
                row.setting_key,
                row.setting_value
            ]));
        const candidate = String(settings.cashier_expected_cash_reveal_time || runtimeConfig.cutoff);
        runtimeConfig = {
            enabled: enabledValue(settings.cashier_expected_cash_schedule_enabled, true),
            cutoff: VALID_TIME.test(candidate) ? candidate : '20:30'
        };
    } catch  {
    // Older databases may not have settings yet. The safe legacy default remains active.
    }
    return {
        ...runtimeConfig
    };
}
function setCashClosingConfig(config = {}) {
    const candidate = String(config.cutoff || runtimeConfig.cutoff);
    runtimeConfig = {
        enabled: enabledValue(config.enabled, runtimeConfig.enabled),
        cutoff: VALID_TIME.test(candidate) ? candidate : runtimeConfig.cutoff
    };
}
function cashClosingPolicy(user, now = new Date()) {
    // Accountants need the posted ledger throughout the day. Cashiers and
    // operational Managers remain behind the blind-count reveal schedule.
    const restricted = ![
        'admin',
        'accountant'
    ].includes(user?.role) && runtimeConfig.enabled;
    const available = !restricted || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateTime"])(now).slice(11, 16) >= runtimeConfig.cutoff;
    return {
        cutoff: runtimeConfig.enabled ? runtimeConfig.cutoff : null,
        scheduleEnabled: runtimeConfig.enabled,
        timeZone: 'Asia/Kathmandu',
        expectedCashVisible: available,
        normalCloseAllowed: available
    };
}
function assertCashClosingAllowed(user, now = new Date()) {
    const policy = cashClosingPolicy(user, now);
    if (!policy.normalCloseAllowed) throw Object.assign(new Error(policy.cutoff ? `Cash reconciliation and normal closing are available from ${policy.cutoff} Nepal time.` : 'Cash reconciliation cutoff is invalid. Ask an administrator to review configuration.'), {
        status: 403,
        code: 'cash_reconciliation_locked',
        cashPolicy: policy
    });
}
function redactCashReconciliation(value) {
    if (Array.isArray(value)) return value.map(redactCashReconciliation);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value).filter(([key])=>!/expected|difference|variance|ledger_movement|cash_balance|cashBalance|closing_snapshot|reconciliation|post_close_adjustments/i.test(key)).map(([key, entry])=>{
        if (key === 'cash' && entry && typeof entry === 'object' && !Array.isArray(entry)) return [
            key,
            {
                hidden: true
            }
        ];
        if ([
            'previous_value',
            'new_value',
            'detail'
        ].includes(key) && typeof entry === 'string') {
            try {
                return [
                    key,
                    JSON.stringify(redactCashReconciliation(JSON.parse(entry)))
                ];
            } catch  {
                return [
                    key,
                    entry
                ];
            }
        }
        return [
            key,
            redactCashReconciliation(entry)
        ];
    }));
}
function cashSafePayload(value, user, now = new Date()) {
    const cashPolicy = cashClosingPolicy(user, now);
    return {
        ...cashPolicy.expectedCashVisible ? value : redactCashReconciliation(value),
        cashPolicy
    };
}
function guardReconciliationRead(request, user) {
    if (![
        'GET',
        'HEAD'
    ].includes(request.method || 'GET')) return;
    const path = new URL(request.url).pathname;
    if (/^\/api\/admin\/(ledger|accounts|finance-dashboard|financial-reports|summary-report)(\/|$)/.test(path)) assertCashClosingAllowed(user);
}
}),
"[project]/Desktop/99shop-system-main/lib/report-dates.js [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-route] (ecmascript)");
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["formatCalendarDate"])(dateStr, options);
}
function formatNepalDateTime(value) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["formatCalendarDateTime"])(value, {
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
    const calendarSystem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["normalizeCalendarSystem"])(options.calendarSystem || 'AD');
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
        const bs = calendarSystem === 'BS' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["adToBsParts"])(today) : null;
        const start = bs ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${bs.year}-${String(bs.month).padStart(2, '0')}-01`) : `${today.slice(0, 7)}-01`;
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
            const current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["adToBsParts"])(today);
            const year = current.month === 1 ? current.year - 1 : current.year;
            const month = current.month === 1 ? 12 : current.month - 1;
            start = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${year}-${String(month).padStart(2, '0')}-01`);
            end = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${year}-${String(month).padStart(2, '0')}-${String((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bsDaysInMonth"])(year, month)).padStart(2, '0')}`);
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
            const current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["adToBsParts"])(today);
            const month = Math.floor((current.month - 1) / 3) * 3 + 1;
            const start = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${current.year}-${String(month).padStart(2, '0')}-01`);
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
        const startStr = calendarSystem === 'BS' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["adToBsParts"])(today).year}-01-01`) : `${today.slice(0, 4)}-01-01`;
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
        const bs = calendarSystem === 'BS' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["adToBsParts"])(today) : null;
        const startStr = bs ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["bsToAdIso"])(`${bs.year}-${String(bs.month).padStart(2, '0')}-01`) : `${today.slice(0, 7)}-01`;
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
"[project]/Desktop/99shop-system-main/lib/sync/ids.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Globally unique identifiers for synchronised records and events.
 *
 * UUID version 7 (RFC 9562): 48-bit millisecond timestamp + 74 random bits.
 * The time prefix only makes ids index-friendly; nothing orders events by it,
 * because server clocks can disagree. Ordering uses per-origin sequence numbers.
 */ __turbopack_context__.s([
    "isUuid",
    ()=>isUuid,
    "uuidv7",
    ()=>uuidv7
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
let lastMs = 0;
let counter = 0;
function uuidv7(now = Date.now()) {
    // A 12-bit counter keeps ids from the same millisecond strictly increasing.
    if (now <= lastMs) {
        counter = counter + 1 & 0xfff;
        if (counter === 0) lastMs += 1;
        now = lastMs;
    } else {
        lastMs = now;
        counter = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(2).readUInt16BE(0) & 0x7ff;
    }
    const bytes = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(16);
    bytes.writeUIntBE(now, 0, 6);
    bytes[6] = 0x70 | counter >> 8;
    bytes[7] = counter & 0xff;
    bytes[8] = bytes[8] & 0x3f | 0x80;
    const hex = bytes.toString('hex');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const isUuid = (value)=>typeof value === 'string' && UUID.test(value);
}),
"[project]/Desktop/99shop-system-main/lib/sync/policy.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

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
 */ __turbopack_context__.s([
    "DATA_OWNERSHIP",
    ()=>DATA_OWNERSHIP,
    "DOCUMENT_SERIES",
    ()=>DOCUMENT_SERIES,
    "NODE_ROLES",
    ()=>NODE_ROLES,
    "OFFLINE_CAPABILITIES",
    ()=>OFFLINE_CAPABILITIES,
    "OFFLINE_POLICIES",
    ()=>OFFLINE_POLICIES,
    "OWNERS",
    ()=>OWNERS,
    "mayIssueDocumentNumber",
    ()=>mayIssueDocumentNumber,
    "mayWrite",
    ()=>mayWrite,
    "offlineCapability",
    ()=>offlineCapability,
    "offlineDecision",
    ()=>offlineDecision,
    "ownershipOf",
    ()=>ownershipOf
]);
const NODE_ROLES = [
    'standalone',
    'local',
    'cloud'
];
const OWNERS = [
    'local',
    'cloud',
    'central',
    'versioned',
    'derived',
    'node'
];
const OFFLINE_POLICIES = [
    'allowed',
    'safeguarded',
    'restricted'
];
const DATA_OWNERSHIP = [
    // Stock and selling
    {
        domain: 'inventory_movements',
        module: 'Inventory',
        owner: 'local',
        sync: 'ledger',
        tables: [
            'inventory_movements'
        ],
        note: 'Immutable signed ledger; every stock change is a movement event.'
    },
    {
        domain: 'inventory_projections',
        module: 'Inventory',
        owner: 'derived',
        sync: 'none',
        tables: [
            'inventory_balances',
            'inventory_costs'
        ],
        note: 'Rebuilt from applied movements; never sent as balances.'
    },
    {
        domain: 'inventory_operations',
        module: 'Inventory',
        owner: 'local',
        sync: 'document',
        tables: [
            'inventory_batches',
            'inventory_serials',
            'retail_stock_counts',
            'retail_transfers',
            'retail_inventory_adjustments'
        ],
        note: 'Counts, transfers, adjustments, batches and serials happen where the stock is.'
    },
    {
        domain: 'online_reservations',
        module: 'Online store',
        owner: 'local',
        sync: 'request',
        tables: [
            'inventory_reservations'
        ],
        note: 'The cloud asks the inventory authority; only the authority creates, expires, releases or consumes a reservation.'
    },
    {
        domain: 'pos_sales',
        module: 'Billing',
        owner: 'local',
        sync: 'document',
        tables: [
            'retail_sales',
            'retail_sale_lines',
            'retail_sale_payments'
        ],
        note: 'Includes online orders fulfilled through checkout, which consume stock at the authority.'
    },
    {
        domain: 'pos_returns',
        module: 'Returns',
        owner: 'local',
        sync: 'document',
        tables: [
            'retail_returns',
            'retail_return_lines',
            'retail_exchanges'
        ],
        note: 'Returns against online purchases are safeguarded.'
    },
    {
        domain: 'registers',
        module: 'Registers & cash',
        owner: 'local',
        sync: 'document',
        tables: [
            'business_days',
            'business_day_sessions',
            'cash_drawers',
            'drawer_sessions',
            'scheduled_cash_counts',
            'cash_variance_reviews'
        ],
        note: 'Physical cash never moves on the cloud.'
    },
    {
        domain: 'purchasing',
        module: 'Purchasing',
        owner: 'local',
        sync: 'document',
        tables: [
            'purchase_orders',
            'goods_receipts',
            'purchase_returns'
        ],
        note: 'Goods are received where they arrive.'
    },
    {
        domain: 'suppliers',
        module: 'Suppliers',
        owner: 'versioned',
        sync: 'versioned',
        tables: [
            'suppliers'
        ],
        note: 'Contact details merge field by field; balances come from journals.'
    },
    {
        domain: 'supplier_payments',
        module: 'Suppliers',
        owner: 'local',
        sync: 'ledger',
        tables: [
            'journal_entries'
        ],
        note: 'Spends shared money: safeguarded.'
    },
    // Customers and money owed
    {
        domain: 'customer_profiles',
        module: 'Customers',
        owner: 'versioned',
        sync: 'versioned',
        tables: [
            'customers'
        ],
        note: 'Name, phone, address merge by field; balances are never part of a profile update.'
    },
    {
        domain: 'customer_accounts',
        module: 'Online accounts',
        owner: 'cloud',
        sync: 'document',
        tables: [
            'retail_customer_accounts',
            'retail_customer_sessions',
            'retail_customer_invites'
        ],
        note: 'Logins, passwords and recovery are security-sensitive and live on the cloud.'
    },
    {
        domain: 'customer_collections',
        module: 'Receivables',
        owner: 'local',
        sync: 'document',
        tables: [
            'retail_credit_collections',
            'retail_credit_collection_allocations'
        ],
        note: 'Collected at the counter against balances the shop holds.'
    },
    {
        domain: 'store_credit',
        module: 'Store credit',
        owner: 'local',
        sync: 'ledger',
        tables: [
            'store_credit_transactions'
        ],
        note: 'One authority redeems, so two servers cannot spend the same credit.'
    },
    {
        domain: 'loyalty',
        module: 'Loyalty',
        owner: 'local',
        sync: 'ledger',
        tables: [
            'loyalty_transactions'
        ],
        note: 'Same single-authority rule as store credit.'
    },
    {
        domain: 'warranty',
        module: 'After-sales',
        owner: 'local',
        sync: 'document',
        tables: [
            'warranty_claims',
            'warranty_snapshots',
            'warranty_events',
            'warranty_inspections',
            'warranty_repairs',
            'warranty_economics',
            'warranty_rmas'
        ],
        note: 'Claims submitted online arrive as requests; inspection, repair and replacement happen in the shop.'
    },
    // Online commerce
    {
        domain: 'online_orders',
        module: 'Online store',
        owner: 'cloud',
        sync: 'document',
        tables: [
            'retail_online_orders',
            'retail_online_order_lines',
            'retail_online_events'
        ],
        note: 'Stock for an order is reserved and consumed only by the inventory authority.'
    },
    {
        domain: 'online_payment_verification',
        module: 'Online store',
        owner: 'cloud',
        sync: 'document',
        tables: [
            'retail_online_orders'
        ],
        note: 'Verified by an authorised user on the cloud; never approved offline.'
    },
    {
        domain: 'website',
        module: 'Website',
        owner: 'cloud',
        sync: 'versioned',
        tables: [
            'site_content',
            'product_reviews'
        ],
        note: 'Themes, copy and reviews.'
    },
    // Master data
    {
        domain: 'catalog',
        module: 'Catalog',
        owner: 'central',
        sync: 'versioned',
        tables: [
            'products',
            'product_variants',
            'product_categories',
            'retail_brands',
            'product_barcodes',
            'product_attributes',
            'product_attribute_values'
        ],
        note: 'Edited on the central authority; the shop keeps a read copy for billing and barcode lookup.'
    },
    {
        domain: 'pricing',
        module: 'Pricing',
        owner: 'central',
        sync: 'versioned',
        tables: [
            'retail_price_lists',
            'retail_price_list_items',
            'promotions',
            'retail_customer_groups'
        ],
        note: 'Historical sales keep the price they were sold at; a later price change never rewrites them.'
    },
    {
        domain: 'promotion_redemptions',
        module: 'Pricing',
        owner: 'local',
        sync: 'document',
        tables: [
            'promotion_redemptions'
        ],
        note: 'Recorded with the sale that used them.'
    },
    {
        domain: 'financial_configuration',
        module: 'Accounting',
        owner: 'central',
        sync: 'versioned',
        tables: [
            'accounts',
            'expense_categories',
            'system_settings'
        ],
        note: 'Chart of accounts, tax, payment methods.'
    },
    {
        domain: 'accounting_journals',
        module: 'Accounting',
        owner: 'local',
        sync: 'ledger',
        tables: [
            'journal_entries',
            'journal_lines'
        ],
        note: 'Each journal is posted once, by the server that owns its source event; the other server imports that copy and never re-posts it. Online-order journals are posted by the cloud.'
    },
    {
        domain: 'expenses',
        module: 'Expenses',
        owner: 'local',
        sync: 'document',
        tables: [
            'expenses'
        ],
        note: 'Cash expenses come out of the drawer.'
    },
    {
        domain: 'banking',
        module: 'Banking',
        owner: 'local',
        sync: 'ledger',
        tables: [
            'bank_accounts',
            'bank_reconciliations'
        ],
        note: 'Safeguarded: spending against bank balances needs a connection or an assigned allowance.'
    },
    {
        domain: 'funding',
        module: 'Funding & savings',
        owner: 'local',
        sync: 'ledger',
        tables: [
            'business_funding_transactions',
            'savings_deposits'
        ],
        note: 'Owner money in and out.'
    },
    // People
    {
        domain: 'users_and_roles',
        module: 'Team & roles',
        owner: 'central',
        sync: 'versioned',
        tables: [
            'role_permissions'
        ],
        note: 'Never changed offline. A revocation reaches a disconnected server only when it reconnects.'
    },
    {
        domain: 'employees',
        module: 'HR',
        owner: 'central',
        sync: 'versioned',
        tables: [
            'users',
            'departments',
            'designations',
            'holidays'
        ],
        note: 'Employee details are stored on users rows (department, designation, salary); versioned master data.'
    },
    {
        domain: 'attendance',
        module: 'HR',
        owner: 'local',
        sync: 'document',
        tables: [
            'attendance'
        ],
        note: 'Recorded where staff work.'
    },
    {
        domain: 'payroll',
        module: 'Payroll',
        owner: 'central',
        sync: 'document',
        tables: [
            'salary_payments',
            'salary_advances'
        ],
        note: 'Posted with a connection; salary advances paid from the drawer are local and safeguarded.'
    },
    // Per server
    {
        domain: 'sessions',
        module: 'Security',
        owner: 'node',
        sync: 'none',
        tables: [
            'sessions'
        ],
        note: 'Each server signs in its own users; offline validity is bounded.'
    },
    {
        domain: 'notifications',
        module: 'Notifications',
        owner: 'node',
        sync: 'none',
        tables: [
            'transaction_notifications'
        ],
        note: 'Raised where the event happened. Imported events are never announced again.'
    },
    {
        domain: 'reports',
        module: 'Reports',
        owner: 'derived',
        sync: 'none',
        tables: [],
        note: 'Computed from synchronised facts on each server.'
    },
    {
        domain: 'sync_metadata',
        module: 'Continuity',
        owner: 'node',
        sync: 'none',
        tables: [
            'sync_node_identity',
            'sync_origin_sequences',
            'sync_outbox',
            'sync_inbox',
            'sync_checkpoints',
            'sync_entity_map',
            'sync_incidents'
        ],
        note: 'Each server keeps its own queues and checkpoints.'
    },
    {
        domain: 'audit',
        module: 'Audit',
        owner: 'local',
        sync: 'ledger',
        tables: [
            'retail_sale_audit',
            'business_day_audit',
            'customer_master_audit',
            'expense_change_audit',
            'permission_audit'
        ],
        note: 'Append-only, kept by the server where it happened and copied to the other.'
    },
    {
        domain: 'diagnostics',
        module: 'Continuity',
        owner: 'node',
        sync: 'none',
        tables: [],
        note: 'Test events.'
    }
];
const DOCUMENT_SERIES = {
    retail_sale: {
        prefix: 'INV',
        owner: 'local'
    },
    retail_return: {
        prefix: 'CN',
        owner: 'local'
    },
    retail_exchange: {
        prefix: 'EX',
        owner: 'local'
    },
    retail_credit_collection: {
        prefix: 'COL',
        owner: 'local'
    },
    retail_inventory_adjustment: {
        prefix: 'ADJ',
        owner: 'local'
    },
    retail_stock_count: {
        prefix: 'SC',
        owner: 'local'
    },
    retail_transfer: {
        prefix: 'TR',
        owner: 'local'
    },
    purchase_order: {
        prefix: 'PO',
        owner: 'local'
    },
    goods_receipt: {
        prefix: 'GRN',
        owner: 'local'
    },
    purchase_return: {
        prefix: 'PR',
        owner: 'local'
    },
    warranty_claim: {
        prefix: 'WC',
        owner: 'local'
    },
    warranty_rma: {
        prefix: 'RMA',
        owner: 'local'
    },
    retail_online_order: {
        prefix: 'WEB',
        owner: 'cloud'
    }
};
const OFFLINE_CAPABILITIES = [
    {
        id: 'pos_sale',
        label: 'Sell at the counter (within stock on hand)',
        policy: 'allowed',
        requires: 'Stock checked by the local inventory authority.'
    },
    {
        id: 'cash_payment',
        label: 'Take cash, QR or card payments at the counter',
        policy: 'allowed'
    },
    {
        id: 'barcode_scan',
        label: 'Scan barcodes and look up products',
        policy: 'allowed',
        requires: 'The synchronised catalog copy.'
    },
    {
        id: 'receipt_print',
        label: 'Print or share receipts',
        policy: 'allowed'
    },
    {
        id: 'held_sale',
        label: 'Hold and resume sales',
        policy: 'allowed'
    },
    {
        id: 'local_return',
        label: 'Return items bought in the shop',
        policy: 'allowed',
        requires: 'The original sale is on this server.'
    },
    {
        id: 'customer_create',
        label: 'Add a customer',
        policy: 'allowed',
        requires: 'Created with a global id; duplicates are reviewed after sync.'
    },
    {
        id: 'local_expense',
        label: 'Record cash expenses from the drawer',
        policy: 'allowed'
    },
    {
        id: 'register_ops',
        label: 'Open and close the day and the cash drawer',
        policy: 'allowed'
    },
    {
        id: 'notifications',
        label: 'Notifications and voice announcements',
        policy: 'allowed'
    },
    {
        id: 'local_reports',
        label: 'Reports from this server\'s data',
        policy: 'allowed',
        requires: 'Marked with when the server last synchronised.'
    },
    {
        id: 'online_purchase_return',
        label: 'Return an online purchase',
        policy: 'safeguarded',
        requires: 'The online sale has already synchronised to the shop.'
    },
    {
        id: 'credit_sale',
        label: 'Sell on credit',
        policy: 'safeguarded',
        requires: 'The customer\'s credit limit and balance on this server.'
    },
    {
        id: 'store_credit_redeem',
        label: 'Pay with store credit',
        policy: 'safeguarded',
        requires: 'Store credit is redeemed only by the shop server, the single authority.'
    },
    {
        id: 'loyalty_redeem',
        label: 'Redeem loyalty points',
        policy: 'safeguarded',
        requires: 'Points are redeemed only by the shop server.'
    },
    {
        id: 'supplier_payment',
        label: 'Pay a supplier',
        policy: 'safeguarded',
        requires: 'Cash from the drawer, or a bank allowance assigned while online.'
    },
    {
        id: 'customer_collection',
        label: 'Collect money a customer owes',
        policy: 'safeguarded',
        requires: 'The customer\'s balance on this server.'
    },
    {
        id: 'goods_receiving',
        label: 'Purchase orders and goods receiving',
        policy: 'safeguarded',
        requires: 'Recorded locally; supplier balances reconcile after sync.'
    },
    {
        id: 'bank_transaction',
        label: 'Bank deposits and transfers',
        policy: 'safeguarded',
        requires: 'An allowance assigned while online.'
    },
    {
        id: 'permission_change',
        label: 'Change staff roles or permissions',
        policy: 'restricted',
        reason: 'Roles are central: a change made offline could conflict with one made online.'
    },
    {
        id: 'account_recovery',
        label: 'Customer account recovery',
        policy: 'restricted',
        reason: 'Security-sensitive and owned by the cloud.'
    },
    {
        id: 'online_payment_approval',
        label: 'Approve an online payment',
        policy: 'restricted',
        reason: 'Payment verification is done on the cloud.'
    },
    {
        id: 'price_change',
        label: 'Change prices',
        policy: 'restricted',
        reason: 'Prices are central master data. Drafts are allowed.'
    },
    {
        id: 'product_delete',
        label: 'Delete products permanently',
        policy: 'restricted',
        reason: 'The catalog is central.'
    },
    {
        id: 'financial_config',
        label: 'Change accounts, tax or payment settings',
        policy: 'restricted',
        reason: 'Shared financial configuration is central.'
    },
    {
        id: 'authority_transfer',
        label: 'Move inventory authority to another server',
        policy: 'restricted',
        reason: 'Needs both servers, or a fenced and verified failover.'
    },
    {
        id: 'destructive_db',
        label: 'Restore, reset or delete the database',
        policy: 'restricted',
        reason: 'Would break synchronisation checkpoints.'
    }
];
const byDomain = new Map(DATA_OWNERSHIP.map((row)=>[
        row.domain,
        row
    ]));
const byCapability = new Map(OFFLINE_CAPABILITIES.map((row)=>[
        row.id,
        row
    ]));
const ownershipOf = (domain)=>byDomain.get(domain) || null;
const offlineCapability = (id)=>byCapability.get(id) || null;
function mayWrite(role, domain) {
    if (role === 'standalone') return true;
    const row = byDomain.get(domain);
    if (!row) return false;
    if (row.owner === 'versioned' || row.owner === 'node' || row.owner === 'derived') return true;
    if (row.owner === 'central') return role === 'cloud';
    return row.owner === role;
}
function mayIssueDocumentNumber(role, type) {
    if (role === 'standalone') return true;
    const series = DOCUMENT_SERIES[type];
    return Boolean(series) && series.owner === role;
}
function offlineDecision(id) {
    const row = byCapability.get(id);
    if (!row) return {
        allowed: false,
        policy: 'restricted',
        reason: 'Unknown operation.'
    };
    if (row.policy === 'restricted') return {
        allowed: false,
        policy: row.policy,
        reason: row.reason
    };
    return {
        allowed: true,
        policy: row.policy,
        requires: row.requires || null
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/sync/store.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Synchronisation store: schema, this server's identity, global ids and the
 * per-origin sequence. PostgreSQL gets the tables from migration 010; SQLite
 * creates them here.
 *
 * Sync is off unless SYNC_NODE_ROLE is `local` or `cloud`. A standalone server
 * (today's single-server deployment) never touches these tables, so nothing
 * changes for it, and it needs no migration to keep billing.
 *
 * With sync on, recording is part of the business transaction and fails
 * closed: if the event cannot be stored, the sale or payment rolls back,
 * because a committed fact the other server never hears about is data loss.
 */ __turbopack_context__.s([
    "bindGlobalId",
    ()=>bindGlobalId,
    "configuredRole",
    ()=>configuredRole,
    "ensureSyncSchema",
    ()=>ensureSyncSchema,
    "getNodeIdentity",
    ()=>getNodeIdentity,
    "globalIdFor",
    ()=>globalIdFor,
    "localIdFor",
    ()=>localIdFor,
    "nextOriginSeq",
    ()=>nextOriginSeq,
    "nowIso",
    ()=>nowIso,
    "recordIncident",
    ()=>recordIncident,
    "resetSyncCaches",
    ()=>resetSyncCaches,
    "syncEnabled",
    ()=>syncEnabled
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$ids$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/ids.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/policy.js [app-route] (ecmascript)");
;
;
const SQLITE_DDL = [
    `CREATE TABLE IF NOT EXISTS sync_node_identity (id INTEGER PRIMARY KEY CHECK (id = 1), node_id TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('local','cloud')), display_name TEXT NOT NULL DEFAULT '',
    authority_epoch INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS sync_origin_sequences (origin_node TEXT PRIMARY KEY, last_seq INTEGER NOT NULL DEFAULT 0 CHECK (last_seq >= 0))`,
    `CREATE TABLE IF NOT EXISTS sync_outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id TEXT NOT NULL UNIQUE, transaction_id TEXT NOT NULL,
    origin_node TEXT NOT NULL, origin_seq INTEGER NOT NULL CHECK (origin_seq > 0), event_type TEXT NOT NULL, entity_type TEXT NOT NULL,
    entity_gid TEXT, schema_version INTEGER NOT NULL, envelope_version INTEGER NOT NULL, depends_on TEXT NOT NULL DEFAULT '[]',
    device_id TEXT, occurred_at TEXT NOT NULL, payload TEXT NOT NULL, payload_hash TEXT NOT NULL, idempotency_key TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACKED','QUARANTINED')), attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TEXT, last_error TEXT, acked_at TEXT, UNIQUE (origin_node, origin_seq))`,
    'CREATE INDEX IF NOT EXISTS idx_sync_outbox_pending ON sync_outbox (status, origin_seq)',
    'CREATE INDEX IF NOT EXISTS idx_sync_outbox_transaction ON sync_outbox (transaction_id)',
    `CREATE TABLE IF NOT EXISTS sync_inbox (event_id TEXT PRIMARY KEY, origin_node TEXT NOT NULL, origin_seq INTEGER NOT NULL CHECK (origin_seq > 0),
    transaction_id TEXT NOT NULL, event_type TEXT NOT NULL, entity_type TEXT NOT NULL, entity_gid TEXT, schema_version INTEGER NOT NULL,
    envelope_version INTEGER NOT NULL, payload_hash TEXT NOT NULL, envelope TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('APPLIED','DEFERRED','FAILED','QUARANTINED')), reason TEXT, attempts INTEGER NOT NULL DEFAULT 0,
    received_at TEXT NOT NULL, applied_at TEXT, UNIQUE (origin_node, origin_seq))`,
    'CREATE INDEX IF NOT EXISTS idx_sync_inbox_waiting ON sync_inbox (origin_node, status, origin_seq)',
    `CREATE TABLE IF NOT EXISTS sync_checkpoints (origin_node TEXT PRIMARY KEY, applied_through_seq INTEGER NOT NULL DEFAULT 0,
    last_event_id TEXT, updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS sync_entity_map (entity_type TEXT NOT NULL, local_id INTEGER NOT NULL, global_id TEXT NOT NULL UNIQUE,
    origin_node TEXT NOT NULL, introduced_by_event TEXT, created_at TEXT NOT NULL, PRIMARY KEY (entity_type, local_id))`,
    `CREATE TABLE IF NOT EXISTS sync_incidents (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'warning' CHECK (severity IN ('info','warning','critical')), origin_node TEXT, event_id TEXT,
    entity_type TEXT, entity_gid TEXT, detail TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','RESOLVED')),
    created_at TEXT NOT NULL, resolved_at TEXT, resolved_by INTEGER, resolution_note TEXT)`,
    'CREATE INDEX IF NOT EXISTS idx_sync_incidents_open ON sync_incidents (status, created_at)'
];
const schemaReady = new WeakSet();
const identityCache = new Map();
/** Underlying connection, so transactionScope() wrappers share the caches. */ const connectionKey = (db)=>db?.driver === 'postgres' ? 'postgres' : db?.db || db;
async function ensureSyncSchema(db) {
    if (!db || db.driver === 'postgres') return;
    const key = connectionKey(db);
    if (schemaReady.has(key)) return;
    for (const sql of SQLITE_DDL)await db.run(sql);
    schemaReady.add(key);
}
function configuredRole() {
    const role = String(process.env.SYNC_NODE_ROLE || 'standalone').trim().toLowerCase();
    if (!__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NODE_ROLES"].includes(role)) throw new Error(`SYNC_NODE_ROLE must be one of ${__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NODE_ROLES"].join(', ')}.`);
    return role;
}
const syncEnabled = ()=>configuredRole() !== 'standalone';
const nowIso = ()=>new Date().toISOString();
async function getNodeIdentity(db) {
    const role = configuredRole();
    if (role === 'standalone') return null;
    const key = connectionKey(db);
    const cached = identityCache.get(key);
    if (cached) return cached;
    await ensureSyncSchema(db);
    let row = await db.get('SELECT node_id, role, display_name, authority_epoch FROM sync_node_identity WHERE id = 1');
    if (!row) {
        const nodeId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$ids$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["uuidv7"])();
        const name = String(process.env.SYNC_NODE_NAME || (role === 'local' ? 'Shop server' : 'Cloud server')).slice(0, 80);
        await db.run(`INSERT INTO sync_node_identity (id, node_id, role, display_name, authority_epoch, created_at) VALUES (1, ?, ?, ?, 0, ?)
      ON CONFLICT (id) DO NOTHING`, [
            nodeId,
            role,
            name,
            nowIso()
        ]);
        row = await db.get('SELECT node_id, role, display_name, authority_epoch FROM sync_node_identity WHERE id = 1');
    }
    if (row.role !== role) {
        throw Object.assign(new Error(`This database belongs to the ${row.role} server, but this process is configured as ${role}. Writes are blocked until the configuration is corrected.`), {
            status: 503,
            code: 'sync_role_mismatch'
        });
    }
    const identity = {
        nodeId: row.node_id,
        role: row.role,
        name: row.display_name,
        authorityEpoch: Number(row.authority_epoch)
    };
    identityCache.set(key, identity);
    return identity;
}
function resetSyncCaches() {
    identityCache.clear();
}
async function nextOriginSeq(tx, originNode) {
    await tx.run('INSERT INTO sync_origin_sequences (origin_node, last_seq) VALUES (?, 0) ON CONFLICT (origin_node) DO NOTHING', [
        originNode
    ]);
    // The UPDATE takes the row lock on PostgreSQL, serialising this origin's events.
    await tx.run('UPDATE sync_origin_sequences SET last_seq = last_seq + 1 WHERE origin_node = ?', [
        originNode
    ]);
    const row = await tx.get('SELECT last_seq FROM sync_origin_sequences WHERE origin_node = ?', [
        originNode
    ]);
    return Number(row.last_seq);
}
async function globalIdFor(tx, node, entityType, localId) {
    if (localId == null || localId === '') return null;
    const id = Number(localId);
    if (!Number.isSafeInteger(id)) return null;
    const existing = await tx.get('SELECT global_id, origin_node, introduced_by_event FROM sync_entity_map WHERE entity_type = ? AND local_id = ?', [
        entityType,
        id
    ]);
    if (existing) return {
        gid: existing.global_id,
        origin: existing.origin_node,
        introducedBy: existing.introduced_by_event || null
    };
    const gid = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$ids$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["uuidv7"])();
    await tx.run('INSERT INTO sync_entity_map (entity_type, local_id, global_id, origin_node, introduced_by_event, created_at) VALUES (?, ?, ?, ?, NULL, ?)', [
        entityType,
        id,
        gid,
        node.nodeId,
        nowIso()
    ]);
    return {
        gid,
        origin: node.nodeId,
        introducedBy: null
    };
}
async function localIdFor(db, entityType, globalId) {
    const row = await db.get('SELECT local_id FROM sync_entity_map WHERE entity_type = ? AND global_id = ?', [
        entityType,
        globalId
    ]);
    return row ? Number(row.local_id) : null;
}
async function bindGlobalId(tx, { entityType, localId, globalId, originNode, eventId }) {
    await tx.run(`INSERT INTO sync_entity_map (entity_type, local_id, global_id, origin_node, introduced_by_event, created_at) VALUES (?, ?, ?, ?, ?, ?)`, [
        entityType,
        Number(localId),
        globalId,
        originNode,
        eventId || null,
        nowIso()
    ]);
}
async function recordIncident(db, { kind, severity = 'warning', originNode = null, eventId = null, entityType = null, entityGid = null, detail }) {
    await ensureSyncSchema(db);
    await db.run(`INSERT INTO sync_incidents (kind, severity, origin_node, event_id, entity_type, entity_gid, detail, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?)`, [
        kind,
        severity,
        originNode,
        eventId,
        entityType,
        entityGid,
        String(detail).slice(0, 2000),
        nowIso()
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/sync/envelope.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * The synchronisation event envelope: the one format every server and device
 * uses to exchange business facts. Pure module (no database).
 *
 * An event says "this happened at origin X as its Nth event". The receiver
 * applies an origin's events strictly in sequence order, so a missing number is
 * a detectable gap, and timestamps are informational only.
 */ __turbopack_context__.s([
    "ENVELOPE_VERSION",
    ()=>ENVELOPE_VERSION,
    "EVENT_TYPES",
    ()=>EVENT_TYPES,
    "SUPPORTED_ENVELOPE_VERSIONS",
    ()=>SUPPORTED_ENVELOPE_VERSIONS,
    "canonicalJson",
    ()=>canonicalJson,
    "compatibility",
    ()=>compatibility,
    "eventHash",
    ()=>eventHash,
    "validateEnvelope",
    ()=>validateEnvelope
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$ids$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/ids.js [app-route] (ecmascript)");
;
;
const ENVELOPE_VERSION = 1;
const SUPPORTED_ENVELOPE_VERSIONS = [
    1
];
const EVENT_TYPES = {
    'journal.posted': {
        entity: 'journal_entry',
        version: 1,
        kind: 'ledger',
        domain: 'accounting_journals'
    },
    'journal.source_cleared': {
        entity: 'journal_source',
        version: 1,
        kind: 'ledger',
        domain: 'accounting_journals'
    },
    'inventory.movement': {
        entity: 'inventory_movement',
        version: 1,
        kind: 'ledger',
        domain: 'inventory_movements'
    },
    'retail_sale.completed': {
        entity: 'retail_sale',
        version: 1,
        kind: 'document',
        domain: 'pos_sales'
    },
    'retail_sale.voided': {
        entity: 'retail_sale',
        version: 1,
        kind: 'document',
        domain: 'pos_sales'
    },
    'retail_return.posted': {
        entity: 'retail_return',
        version: 1,
        kind: 'document',
        domain: 'pos_returns'
    },
    'retail_exchange.completed': {
        entity: 'retail_exchange',
        version: 1,
        kind: 'document',
        domain: 'pos_returns'
    },
    'credit_collection.posted': {
        entity: 'credit_collection',
        version: 1,
        kind: 'document',
        domain: 'customer_collections'
    },
    'expense.recorded': {
        entity: 'expense',
        version: 1,
        kind: 'document',
        domain: 'expenses'
    },
    'store_credit.adjusted': {
        entity: 'store_credit_transaction',
        version: 1,
        kind: 'document',
        domain: 'store_credit'
    },
    'online_order.created': {
        entity: 'online_order',
        version: 1,
        kind: 'document',
        domain: 'online_orders'
    },
    'sync.test': {
        entity: 'test',
        version: 1,
        kind: 'document',
        domain: 'diagnostics'
    }
};
function canonicalJson(value) {
    if (value === undefined) return 'null';
    if (value === null || typeof value !== 'object') {
        if (typeof value === 'number' && !Number.isFinite(value)) throw new TypeError('Event payloads cannot contain NaN or Infinity.');
        if (typeof value === 'bigint') return JSON.stringify(value.toString());
        return JSON.stringify(value);
    }
    if (value instanceof Date) return JSON.stringify(value.toISOString());
    if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
    return `{${Object.keys(value).filter((key)=>value[key] !== undefined).sort().map((key)=>`${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
}
/** Fields covered by the integrity hash: everything that gives the event its meaning. */ const HASHED = [
    'event_id',
    'transaction_id',
    'origin_node',
    'origin_seq',
    'event_type',
    'entity_type',
    'entity_gid',
    'schema_version',
    'envelope_version',
    'depends_on',
    'payload'
];
function eventHash(envelope) {
    const subset = Object.fromEntries(HASHED.map((key)=>[
            key,
            envelope[key] ?? null
        ]));
    return (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(canonicalJson(subset)).digest('hex');
}
function validateEnvelope(envelope) {
    const errors = [];
    if (!envelope || typeof envelope !== 'object') return [
        'Event is not an object.'
    ];
    for (const key of [
        'event_id',
        'transaction_id',
        'origin_node'
    ])if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$ids$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isUuid"])(envelope[key])) errors.push(`${key} must be a UUID.`);
    if (!Number.isSafeInteger(envelope.origin_seq) || envelope.origin_seq < 1) errors.push('origin_seq must be a positive integer.');
    if (typeof envelope.event_type !== 'string' || !envelope.event_type) errors.push('event_type is required.');
    if (!Number.isInteger(envelope.schema_version) || envelope.schema_version < 1) errors.push('schema_version must be a positive integer.');
    if (!Number.isInteger(envelope.envelope_version) || envelope.envelope_version < 1) errors.push('envelope_version must be a positive integer.');
    if (!Array.isArray(envelope.depends_on) || envelope.depends_on.some((id)=>!(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$ids$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isUuid"])(id))) errors.push('depends_on must be a list of event ids.');
    if (envelope.payload == null || typeof envelope.payload !== 'object') errors.push('payload must be an object.');
    if (typeof envelope.payload_hash !== 'string' || !/^[0-9a-f]{64}$/.test(envelope.payload_hash)) errors.push('payload_hash is missing.');
    else if (!errors.length && eventHash(envelope) !== envelope.payload_hash) errors.push('Integrity check failed: the event was changed after it was recorded.');
    return errors;
}
function compatibility(envelope) {
    if (!SUPPORTED_ENVELOPE_VERSIONS.includes(envelope.envelope_version)) return {
        ok: false,
        reason: `Envelope version ${envelope.envelope_version} needs a newer application version.`
    };
    const type = EVENT_TYPES[envelope.event_type];
    if (!type) return {
        ok: false,
        reason: `Event type ${envelope.event_type} is not known to this application version.`
    };
    if (envelope.schema_version > type.version) return {
        ok: false,
        reason: `${envelope.event_type} version ${envelope.schema_version} needs a newer application version.`
    };
    return {
        ok: true
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Transactional outbox. Every synchronisable fact is written here inside the
 * same database transaction as the business operation that produced it, so it
 * exists if and only if that operation committed.
 *
 * Ledger facts (journals, stock movements) are captured at their single
 * writers, so no module can forget to synchronise money or stock. Documents
 * (sales, returns, collections, ...) are captured as snapshots by the service
 * that owns them. Events refer to records by global id, never by local id.
 */ __turbopack_context__.s([
    "DOCUMENTS",
    ()=>DOCUMENTS,
    "MAX_SEND_ATTEMPTS",
    ()=>MAX_SEND_ATTEMPTS,
    "backoffMs",
    ()=>backoffMs,
    "captureDocument",
    ()=>captureDocument,
    "captureJournal",
    ()=>captureJournal,
    "captureJournalSourceCleared",
    ()=>captureJournalSourceCleared,
    "captureMovement",
    ()=>captureMovement,
    "entityForType",
    ()=>entityForType,
    "markAcked",
    ()=>markAcked,
    "markSendFailed",
    ()=>markSendFailed,
    "outboxStats",
    ()=>outboxStats,
    "pendingOutbox",
    ()=>pendingOutbox,
    "recordSyncEvent",
    ()=>recordSyncEvent,
    "rowToEnvelope",
    ()=>rowToEnvelope
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/tx-context.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$ids$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/ids.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$envelope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/envelope.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/store.js [app-route] (ecmascript)");
;
;
;
;
/** Column name -> entity type, for turning local foreign keys into global references. */ const COLUMN_ENTITY = {
    location_id: 'inventory_location',
    customer_id: 'customer',
    variant_id: 'product_variant',
    product_id: 'product',
    batch_id: 'inventory_batch',
    business_day_id: 'business_day',
    supplier_id: 'supplier',
    account_id: 'account',
    bank_account_id: 'bank_account',
    drawer_id: 'cash_drawer',
    category_id: 'product_category',
    retail_sale_id: 'retail_sale',
    original_sale_id: 'retail_sale',
    new_sale_id: 'retail_sale',
    original_sale_line_id: 'retail_sale_line',
    retail_return_id: 'retail_return',
    return_id: 'retail_return',
    collection_id: 'credit_collection',
    journal_id: 'journal_entry',
    retail_online_order_id: 'online_order',
    cashier_id: 'user',
    created_by: 'user',
    logged_by: 'user',
    voided_by: 'user',
    posted_by: 'user',
    approved_by: 'user',
    approver_id: 'user',
    actor_id: 'user',
    verified_by: 'user'
};
/** Polymorphic pairs: the type column names the entity of the id column. */ const POLYMORPHIC = {
    source_id: 'source_type',
    reference_id: 'reference_type'
};
/** source_type / reference_type values that name the same entity as a document type. */ const TYPE_ALIASES = {
    retail_credit_collection: 'credit_collection',
    retail_online_order: 'online_order',
    store_credit_adjustment: 'store_credit_transaction',
    exchange: 'retail_exchange'
};
const entityForType = (type)=>TYPE_ALIASES[type] || type;
const DOCUMENTS = {
    retail_sale: {
        table: 'retail_sales',
        children: [
            [
                'retail_sale_lines',
                'retail_sale_id',
                'retail_sale_line'
            ],
            [
                'retail_sale_payments',
                'retail_sale_id',
                'retail_sale_payment'
            ]
        ]
    },
    retail_return: {
        table: 'retail_returns',
        children: [
            [
                'retail_return_lines',
                'retail_return_id',
                'retail_return_line'
            ]
        ]
    },
    retail_exchange: {
        table: 'retail_exchanges',
        children: []
    },
    credit_collection: {
        table: 'retail_credit_collections',
        children: [
            [
                'retail_credit_collection_allocations',
                'collection_id',
                'credit_collection_allocation'
            ]
        ]
    },
    expense: {
        table: 'expenses',
        children: []
    },
    store_credit_transaction: {
        table: 'store_credit_transactions',
        children: []
    },
    online_order: {
        table: 'retail_online_orders',
        children: [
            [
                'retail_online_order_lines',
                'retail_online_order_id',
                'online_order_line'
            ]
        ]
    }
};
/** This server's identity when sync is on, else null (and nothing is recorded). */ async function activeNode(tx) {
    const node = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNodeIdentity"])(tx);
    if (!node) return null;
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentTransactionContext"])()) {
        throw new Error('Synchronisation events must be recorded inside the business transaction that produced them.');
    }
    return node;
}
async function recordSyncEvent(tx, { eventType, entityGid = null, payload, idempotencyKey, dependsOn = [], deviceId = null }) {
    const node = await activeNode(tx);
    if (!node) return null;
    const type = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$envelope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["EVENT_TYPES"][eventType];
    if (!type) throw new Error(`Unknown synchronisation event type: ${eventType}`);
    if (!idempotencyKey) throw new Error('A synchronisation event needs an idempotency key.');
    const existing = await tx.get('SELECT * FROM sync_outbox WHERE idempotency_key = ?', [
        idempotencyKey
    ]);
    if (existing) return rowToEnvelope(existing);
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentTransactionContext"])();
    const envelope = {
        event_id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$ids$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["uuidv7"])(),
        transaction_id: context.id,
        origin_node: node.nodeId,
        origin_seq: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextOriginSeq"])(tx, node.nodeId),
        event_type: eventType,
        entity_type: type.entity,
        entity_gid: entityGid,
        schema_version: type.version,
        envelope_version: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$envelope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ENVELOPE_VERSION"],
        depends_on: [
            ...new Set(dependsOn.filter(Boolean))
        ].sort(),
        device_id: deviceId,
        occurred_at: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nowIso"])(),
        payload: JSON.parse((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$envelope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canonicalJson"])(payload))
    };
    envelope.payload_hash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$envelope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["eventHash"])(envelope);
    await tx.run(`INSERT INTO sync_outbox (event_id, transaction_id, origin_node, origin_seq, event_type, entity_type, entity_gid,
      schema_version, envelope_version, depends_on, device_id, occurred_at, payload, payload_hash, idempotency_key, status, attempts)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 0)`, [
        envelope.event_id,
        envelope.transaction_id,
        envelope.origin_node,
        envelope.origin_seq,
        eventType,
        envelope.entity_type,
        entityGid,
        envelope.schema_version,
        envelope.envelope_version,
        JSON.stringify(envelope.depends_on),
        deviceId,
        envelope.occurred_at,
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$envelope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canonicalJson"])(envelope.payload),
        envelope.payload_hash,
        idempotencyKey
    ]);
    return envelope;
}
function rowToEnvelope(row) {
    return {
        event_id: row.event_id,
        transaction_id: row.transaction_id,
        origin_node: row.origin_node,
        origin_seq: Number(row.origin_seq),
        event_type: row.event_type,
        entity_type: row.entity_type,
        entity_gid: row.entity_gid || null,
        schema_version: Number(row.schema_version),
        envelope_version: Number(row.envelope_version),
        depends_on: JSON.parse(row.depends_on || '[]'),
        device_id: row.device_id || null,
        occurred_at: row.occurred_at,
        payload: typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload,
        payload_hash: row.payload_hash
    };
}
/**
 * Global references for a row's foreign keys, plus the events this one must
 * follow: a reference to a record another server introduced depends on the
 * event that brought it here.
 */ async function referencesFor(tx, node, row) {
    const refs = {};
    const dependsOn = [];
    for (const [column, value] of Object.entries(row)){
        if (value == null) continue;
        let entity = COLUMN_ENTITY[column];
        if (!entity && POLYMORPHIC[column]) entity = row[POLYMORPHIC[column]] ? entityForType(String(row[POLYMORPHIC[column]])) : null;
        if (!entity) continue;
        const ref = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["globalIdFor"])(tx, node, entity, value);
        if (!ref) continue;
        refs[column] = ref.gid;
        if (ref.origin !== node.nodeId && ref.introducedBy) dependsOn.push(ref.introducedBy);
    }
    return {
        refs,
        dependsOn
    };
}
/** Plain JSON copy of a database row (Dates to ISO strings, bigint to string). */ const plain = (row)=>JSON.parse((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$envelope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canonicalJson"])(row));
async function captureJournal(tx, journalId) {
    const node = await activeNode(tx);
    if (!node) return null;
    const entry = await tx.get('SELECT * FROM journal_entries WHERE id = ?', [
        journalId
    ]);
    if (!entry) return null;
    const lines = await tx.all(`SELECT jl.*, a.code AS account_code FROM journal_lines jl JOIN accounts a ON a.id = jl.account_id
    WHERE jl.journal_id = ? ORDER BY jl.id`, [
        journalId
    ]);
    const self = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["globalIdFor"])(tx, node, 'journal_entry', journalId);
    const head = await referencesFor(tx, node, entry);
    const lineRefs = [];
    for (const line of lines)lineRefs.push(await referencesFor(tx, node, line));
    return recordSyncEvent(tx, {
        eventType: 'journal.posted',
        entityGid: self.gid,
        idempotencyKey: `journal:${self.gid}`,
        dependsOn: [
            ...head.dependsOn,
            ...lineRefs.flatMap((r)=>r.dependsOn)
        ],
        payload: {
            entry: plain(entry),
            refs: head.refs,
            lines: lines.map((line, i)=>({
                    ...plain(line),
                    refs: lineRefs[i].refs
                }))
        }
    });
}
async function captureJournalSourceCleared(tx, sourceType, sourceId, journalIds) {
    if (!journalIds.length) return null;
    const node = await activeNode(tx);
    if (!node) return null;
    const gids = [];
    for (const id of journalIds)gids.push((await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["globalIdFor"])(tx, node, 'journal_entry', id)).gid);
    const source = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["globalIdFor"])(tx, node, entityForType(String(sourceType)), sourceId);
    return recordSyncEvent(tx, {
        eventType: 'journal.source_cleared',
        entityGid: source?.gid || null,
        idempotencyKey: `journal_clear:${gids.sort().join(',')}`,
        payload: {
            source_type: sourceType,
            source_gid: source?.gid || null,
            journals: gids
        }
    });
}
async function captureMovement(tx, movement) {
    const node = await activeNode(tx);
    if (!node || !movement) return null;
    const self = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["globalIdFor"])(tx, node, 'inventory_movement', movement.id);
    const { refs, dependsOn } = await referencesFor(tx, node, movement);
    return recordSyncEvent(tx, {
        eventType: 'inventory.movement',
        entityGid: self.gid,
        idempotencyKey: `movement:${self.gid}`,
        dependsOn,
        payload: {
            movement: plain(movement),
            refs
        }
    });
}
async function captureDocument(tx, eventType, entityType, localId, { stage = null, deviceId = null } = {}) {
    const node = await activeNode(tx);
    if (!node) return null;
    const spec = DOCUMENTS[entityType];
    if (!spec) throw new Error(`No document snapshot is defined for ${entityType}.`);
    const root = await tx.get(`SELECT * FROM ${spec.table} WHERE id = ?`, [
        localId
    ]);
    if (!root) throw new Error(`${entityType} ${localId} was not found while recording its synchronisation event.`);
    const self = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["globalIdFor"])(tx, node, entityType, localId);
    const head = await referencesFor(tx, node, root);
    const dependsOn = [
        ...head.dependsOn
    ];
    const children = {};
    for (const [table, parentColumn, childEntity] of spec.children){
        const rows = await tx.all(`SELECT * FROM ${table} WHERE ${parentColumn} = ? ORDER BY id`, [
            localId
        ]);
        children[table] = [];
        for (const row of rows){
            const childSelf = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["globalIdFor"])(tx, node, childEntity, row.id);
            const { refs, dependsOn: childDeps } = await referencesFor(tx, node, row);
            dependsOn.push(...childDeps);
            children[table].push({
                ...plain(row),
                gid: childSelf.gid,
                refs
            });
        }
    }
    return recordSyncEvent(tx, {
        eventType,
        entityGid: self.gid,
        deviceId,
        dependsOn,
        idempotencyKey: `${eventType}:${self.gid}${stage ? `:${stage}` : ''}`,
        payload: {
            document: entityType,
            row: plain(root),
            refs: head.refs,
            children
        }
    });
}
/* ------------------------------------------------------------ send queue */ const BACKOFF_BASE_MS = 5_000;
const BACKOFF_MAX_MS = 15 * 60_000;
const MAX_SEND_ATTEMPTS = 50;
function backoffMs(attempts) {
    return Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * 2 ** Math.max(0, attempts - 1));
}
async function pendingOutbox(db, { limit = 100, now = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nowIso"])() } = {}) {
    const max = Math.max(1, Math.min(500, Number(limit) || 100));
    const rows = await db.all(`SELECT * FROM sync_outbox WHERE status = 'PENDING' ORDER BY origin_seq LIMIT ?`, [
        max
    ]);
    const due = [];
    for (const row of rows){
        if (row.next_attempt_at && row.next_attempt_at > now) break;
        due.push(row);
    }
    if (due.length === rows.length && due.length) {
        const lastTx = due[due.length - 1].transaction_id;
        const rest = await db.all(`SELECT * FROM sync_outbox WHERE status = 'PENDING' AND transaction_id = ? AND origin_seq > ? ORDER BY origin_seq`, [
            lastTx,
            due[due.length - 1].origin_seq
        ]);
        due.push(...rest);
    } else if (due.length) {
        // Cut at a transaction boundary.
        const lastTx = due[due.length - 1].transaction_id;
        const next = rows[due.length];
        if (next && next.transaction_id === lastTx) while(due.length && due[due.length - 1].transaction_id === lastTx)due.pop();
    }
    return due.map(rowToEnvelope);
}
async function markAcked(db, eventIds) {
    const at = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nowIso"])();
    for (const id of eventIds)await db.run(`UPDATE sync_outbox SET status = 'ACKED', acked_at = ?, last_error = NULL WHERE event_id = ? AND status = 'PENDING'`, [
        at,
        id
    ]);
}
async function markSendFailed(db, eventIds, error, { now = Date.now() } = {}) {
    const outcome = [];
    for (const eventId of eventIds){
        const row = await db.get('SELECT attempts FROM sync_outbox WHERE event_id = ? AND status = \'PENDING\'', [
            eventId
        ]);
        if (!row) continue;
        const attempts = Number(row.attempts) + 1;
        const status = attempts >= MAX_SEND_ATTEMPTS ? 'QUARANTINED' : 'PENDING';
        await db.run('UPDATE sync_outbox SET attempts = ?, status = ?, last_error = ?, next_attempt_at = ? WHERE event_id = ?', [
            attempts,
            status,
            String(error?.message || error).slice(0, 500),
            new Date(now + backoffMs(attempts)).toISOString(),
            eventId
        ]);
        outcome.push({
            eventId,
            attempts,
            status
        });
    }
    return outcome;
}
async function outboxStats(db) {
    const rows = await db.all('SELECT status, COUNT(*) AS n, MIN(occurred_at) AS oldest FROM sync_outbox GROUP BY status');
    const by = Object.fromEntries(rows.map((r)=>[
            r.status,
            {
                count: Number(r.n),
                oldest: r.oldest
            }
        ]));
    const last = await db.get(`SELECT MAX(acked_at) AS at FROM sync_outbox WHERE status = 'ACKED'`);
    return {
        pending: by.PENDING?.count || 0,
        oldestPending: by.PENDING?.oldest || null,
        acked: by.ACKED?.count || 0,
        quarantined: by.QUARANTINED?.count || 0,
        lastAckedAt: last?.at || null
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/accounting.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Double-entry accounting engine.
 *
 * The one rule: every economic event posts a balanced journal (sum of debits =
 * sum of credits) through postJournal(). Nothing stores a running balance — the
 * General Ledger, Cash Book and Bank Book are all derived from journal_lines.
 *
 * Journals carry (source_type, source_id) so a business event maps to exactly
 * one journal; reposting the same event replaces its journal rather than
 * duplicating it. That makes the auto-posting hooks safe to call more than once.
 *
 * The default Chart of Accounts is seeded here (idempotently) rather than in the
 * SQL migration, so Postgres and the SQLite dev fallback share one seed.
 */ __turbopack_context__.s([
    "DEBIT_NORMAL",
    ()=>DEBIT_NORMAL,
    "PAYMENT_ACCOUNT",
    ()=>PAYMENT_ACCOUNT,
    "SEED_ACCOUNTS",
    ()=>SEED_ACCOUNTS,
    "accountBalance",
    ()=>accountBalance,
    "accountBalanceAsOf",
    ()=>accountBalanceAsOf,
    "accountIdByCode",
    ()=>accountIdByCode,
    "bankBook",
    ()=>bankBook,
    "cashBook",
    ()=>cashBook,
    "createAccount",
    ()=>createAccount,
    "currentDrawerId",
    ()=>currentDrawerId,
    "deleteAccount",
    ()=>deleteAccount,
    "deleteJournalBySource",
    ()=>deleteJournalBySource,
    "ensureAccountingSchema",
    ()=>ensureAccountingSchema,
    "generalLedger",
    ()=>generalLedger,
    "journalList",
    ()=>journalList,
    "listAccountsWithBalances",
    ()=>listAccountsWithBalances,
    "paymentAccountCode",
    ()=>paymentAccountCode,
    "postExpenseJournal",
    ()=>postExpenseJournal,
    "postJournal",
    ()=>postJournal,
    "primaryBankAccountId",
    ()=>primaryBankAccountId,
    "updateAccount",
    ()=>updateAccount
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/tx-context.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/store.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/report-dates.js [app-route] (ecmascript)");
;
;
;
;
;
;
const SEED_ACCOUNTS = [
    [
        '1000',
        'Assets',
        'asset',
        null,
        null,
        1
    ],
    [
        '1010',
        'Cash on Hand',
        'asset',
        'cash',
        '1000',
        1
    ],
    [
        '1020',
        'Bank',
        'asset',
        'bank',
        '1000',
        1
    ],
    [
        '1030',
        'Cash Reserve / Safe',
        'asset',
        'cash_reserve',
        '1000',
        1
    ],
    [
        '1040',
        'Savings & Deposits',
        'asset',
        'savings',
        '1000',
        1
    ],
    [
        '1050',
        'Business Funding',
        'asset',
        'business_funding',
        '1000',
        1
    ],
    [
        '1090',
        'Suspense / Clearing',
        'asset',
        'suspense',
        '1000',
        1
    ],
    [
        '1100',
        'Card Clearing',
        'asset',
        'clearing',
        '1000',
        1
    ],
    [
        '1110',
        'eSewa Clearing',
        'asset',
        'clearing',
        '1000',
        1
    ],
    [
        '1120',
        'Khalti Clearing',
        'asset',
        'clearing',
        '1000',
        1
    ],
    [
        '1130',
        'QR / Fonepay Clearing',
        'asset',
        'clearing',
        '1000',
        1
    ],
    [
        '1140',
        'Online Clearing',
        'asset',
        'clearing',
        '1000',
        1
    ],
    // Perpetual inventory asset — see the schema migration.
    [
        '1210',
        'Retail Inventory',
        'asset',
        'retail_inventory',
        '1000',
        1
    ],
    [
        '1300',
        'Accounts Receivable',
        'asset',
        'receivable',
        '1000',
        1
    ],
    [
        '1310',
        'Employee Salary Advances',
        'asset',
        'employee_advance',
        '1000',
        1
    ],
    [
        '2000',
        'Liabilities',
        'liability',
        null,
        null,
        1
    ],
    [
        '2010',
        'Accounts Payable',
        'liability',
        'payable',
        '2000',
        1
    ],
    [
        '2020',
        'VAT / Tax Payable',
        'liability',
        'tax',
        '2000',
        1
    ],
    [
        '2030',
        'Store Credit Liability',
        'liability',
        'store_credit',
        '2000',
        1
    ],
    [
        '3000',
        'Equity',
        'equity',
        null,
        null,
        1
    ],
    [
        '3010',
        "Owner's Equity",
        'equity',
        null,
        '3000',
        1
    ],
    [
        '3020',
        'Opening Balance Equity',
        'equity',
        null,
        '3000',
        1
    ],
    [
        '4000',
        'Income',
        'income',
        null,
        null,
        1
    ],
    [
        '4010',
        'Sales Revenue',
        'income',
        'sales',
        '4000',
        1
    ],
    [
        '4011',
        'Sales Returns',
        'income',
        'contra_revenue',
        '4000',
        1
    ],
    [
        '4020',
        'Other Income',
        'income',
        null,
        '4000',
        1
    ],
    [
        '5000',
        'Expenses',
        'expense',
        null,
        null,
        1
    ],
    [
        '5020',
        'Operating Expenses',
        'expense',
        'operating',
        '5000',
        1
    ],
    [
        '5030',
        'Payroll',
        'expense',
        'payroll',
        '5000',
        1
    ],
    [
        '5040',
        'Inventory Loss / Damage',
        'expense',
        'inventory_loss',
        '5000',
        1
    ],
    // Phase 6: keeps tester/sample/internal-use consumption out of 5040 so
    // "shrinkage" reporting (damage/expiry/loss/theft) isn't diluted by
    // deliberate marketing/operational use of the same merchandise.
    [
        '5041',
        'Marketing & Sample Consumption',
        'expense',
        'marketing',
        '5000',
        1
    ],
    // Positive stock-count/adjustment variance — debited when found stock adds
    // value, same "variance" subtype convention as 5090 (bidirectional, never
    // a real trading expense).
    [
        '5042',
        'Inventory Gain / Adjustment',
        'expense',
        'variance',
        '5000',
        1
    ],
    [
        '5043',
        'Warranty & After-Sales Expense',
        'expense',
        'warranty',
        '5000',
        1
    ],
    [
        '5050',
        'Payment Processing Fees',
        'expense',
        'fees',
        '5000',
        1
    ],
    [
        '5060',
        'Cash Over / Short',
        'expense',
        'variance',
        '5000',
        1
    ],
    [
        '5070',
        'Discounts & Write-offs',
        'expense',
        'discount',
        '5000',
        1
    ],
    [
        '5080',
        'Cost of Goods Sold',
        'expense',
        'cogs',
        '5000',
        1
    ],
    [
        '5090',
        'Purchase Price Variance',
        'expense',
        'variance',
        '5000',
        1
    ]
];
const DEBIT_NORMAL = new Set([
    'asset',
    'expense'
]);
const PAYMENT_ACCOUNT = {
    cash: '1010',
    bank: '1020',
    bank_transfer: '1020',
    cheque: '1020',
    card: '1020',
    esewa: '1020',
    khalti: '1020',
    qr: '1020',
    fonepay: '1020',
    online: '1020',
    credit: '1300',
    due: '2010',
    store_credit: '2030'
};
function paymentAccountCode(method) {
    const key = String(method || '').toLowerCase().trim();
    const code = PAYMENT_ACCOUNT[key];
    if (!code) {
        throw Object.assign(new Error(`Unknown payment method "${method}". Map it to an account before posting.`), {
            status: 400
        });
    }
    return code;
}
/* --------------------------------------------------------------------- schema */ let SEEDED = false;
async function ensureAccountingSchema(db) {
    if (SEEDED) return;
    const pk = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serialPkSql"])(db);
    // SQLite fallback only — Postgres gets these from the schema migration.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS accounts (
    ${pk}, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, type TEXT NOT NULL, subtype TEXT,
    parent_id INTEGER, is_active INTEGER DEFAULT 1, is_system INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS cash_drawers (
    ${pk}, name TEXT NOT NULL, is_active INTEGER DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS bank_accounts (
    ${pk}, name TEXT NOT NULL, account_number TEXT, account_id INTEGER, opening_balance REAL DEFAULT 0,
    is_active INTEGER DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS journal_entries (
    ${pk}, entry_date DATE NOT NULL DEFAULT CURRENT_DATE, memo TEXT, source_type TEXT, source_id INTEGER,
    external_ref TEXT, created_by INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'journal_entries', 'external_ref', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'journal_entries', 'business_day_id', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS journal_lines (
    ${pk}, journal_id INTEGER NOT NULL, account_id INTEGER NOT NULL, debit REAL NOT NULL DEFAULT 0,
    credit REAL NOT NULL DEFAULT 0, memo TEXT, drawer_id INTEGER, bank_account_id INTEGER, supplier_id INTEGER,
    reconciled INTEGER DEFAULT 0, reconciled_at DATETIME)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'journal_lines', 'supplier_id', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'journal_lines', 'customer_id', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'journal_lines', 'reconciled', 'INTEGER DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'journal_lines', 'reconciled_at', 'DATETIME');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS bank_reconciliations (
    ${pk}, bank_account_id INTEGER, statement_date DATE NOT NULL, statement_balance REAL NOT NULL,
    book_balance REAL NOT NULL, difference REAL NOT NULL, note TEXT, created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS drawer_sessions (
    ${pk}, drawer_id INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'open', opening_amount REAL NOT NULL DEFAULT 0,
    opened_by INTEGER, opened_at DATETIME DEFAULT CURRENT_TIMESTAMP, expected_amount REAL, counted_amount REAL,
    difference REAL, note TEXT, closed_by INTEGER, closed_at DATETIME)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'drawer_sessions', 'business_day_id', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS payment_settlements (
    ${pk}, method TEXT NOT NULL, gross_amount REAL NOT NULL, fee_amount REAL DEFAULT 0, net_amount REAL NOT NULL,
    bank_account_id INTEGER, reference TEXT, note TEXT, settled_by INTEGER,
    settled_at DATETIME DEFAULT CURRENT_TIMESTAMP, journal_id INTEGER)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'payment_settlements', 'business_day_id', 'INTEGER');
    await seedAccounts(db);
    // A single default drawer and bank so day-one posting has somewhere to land.
    const drawer = await db.get(`SELECT id FROM cash_drawers WHERE is_active = 1 ORDER BY id LIMIT 1`);
    if (!drawer) await db.run(`INSERT INTO cash_drawers (name) VALUES (?)`, [
        'Main Drawer'
    ]);
    const bank = await db.get(`SELECT id FROM bank_accounts WHERE is_active = 1 ORDER BY id LIMIT 1`);
    if (!bank) {
        const acc = await db.get(`SELECT id FROM accounts WHERE code = ?`, [
            '1020'
        ]);
        await db.run(`INSERT INTO bank_accounts (name, account_id) VALUES (?, ?)`, [
            'Primary Bank',
            acc?.id || null
        ]);
    }
    await consolidateOnlineToPrimaryBank(db);
    SEEDED = true;
}
/**
 * One-bank migration. Repointing the historical journal lines preserves every
 * journal's debits/credits and does not create income; it only says that the
 * old QR/card/wallet clearing asset is the same Primary Bank asset.
 */ async function consolidateOnlineToPrimaryBank(db) {
    const primary = await db.get(`SELECT id, account_id FROM bank_accounts WHERE is_active = 1
     ORDER BY CASE WHEN lower(name) = 'primary bank' THEN 0 ELSE 1 END, id LIMIT 1`);
    const bankAccountId = primary?.id;
    const bankLedgerId = primary?.account_id || (await db.get(`SELECT id FROM accounts WHERE code='1020'`))?.id;
    if (!bankAccountId || !bankLedgerId) return;
    const clearing = await db.all(`SELECT id FROM accounts WHERE code IN ('1100','1110','1120','1130','1140')`);
    const clearingIds = clearing.map((row)=>row.id);
    if (clearingIds.length) {
        await db.run(`UPDATE journal_lines SET account_id = ?, bank_account_id = ?
       WHERE account_id IN (${clearingIds.map(()=>'?').join(',')})`, [
            bankLedgerId,
            bankAccountId,
            ...clearingIds
        ]);
    }
    await db.run(`UPDATE journal_lines SET bank_account_id = ? WHERE account_id = ?`, [
        bankAccountId,
        bankLedgerId
    ]);
    await db.run(`UPDATE accounts SET is_active = 0 WHERE code IN ('1100','1110','1120','1130','1140')`);
    await db.run(`UPDATE bank_accounts SET is_active = CASE WHEN id = ? THEN 1 ELSE 0 END`, [
        bankAccountId
    ]);
}
async function seedAccounts(db) {
    for (const [code, name, type, subtype] of SEED_ACCOUNTS){
        const exists = await db.get(`SELECT id FROM accounts WHERE code = ?`, [
            code
        ]);
        if (!exists) {
            try {
                await db.run(`INSERT INTO accounts (code, name, type, subtype, is_system) VALUES (?, ?, ?, ?, 1)`, [
                    code,
                    name,
                    type,
                    subtype
                ]);
            } catch (e) {
                // Concurrent seeder won the race on the UNIQUE(code) — that's fine.
                if (!/unique|duplicate/i.test(String(e?.message || e?.code || ''))) throw e;
            }
        }
    }
    // Link parents in a second pass (ids now exist).
    for (const [code, , , , parentCode] of SEED_ACCOUNTS){
        if (!parentCode) continue;
        await db.run(`UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE code = ?) WHERE code = ? AND parent_id IS NULL`, [
            parentCode,
            code
        ]);
    }
}
async function accountIdByCode(db, code) {
    const row = await db.get(`SELECT id FROM accounts WHERE code = ?`, [
        code
    ]);
    if (!row) throw new Error(`Accounting: no account with code ${code} (schema not seeded?)`);
    return row.id;
}
async function primaryBankAccountId(db) {
    const row = await db.get(`SELECT id FROM bank_accounts WHERE is_active = 1
     ORDER BY CASE WHEN lower(name) = 'primary bank' THEN 0 ELSE 1 END, id LIMIT 1`);
    return row?.id || null;
}
async function resolveLineAccounts(db, lines) {
    const out = [];
    for (const l of lines){
        const account_id = l.account_id ?? await accountIdByCode(db, l.code);
        out.push({
            ...l,
            account_id
        });
    }
    return out;
}
async function deleteJournalBySource(db, sourceType, sourceId) {
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["syncEnabled"])() && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentTransactionContext"])() && typeof db.transaction === 'function') {
        return db.transaction((tx)=>deleteJournalBySource(tx, sourceType, sourceId));
    }
    const rows = await db.all(`SELECT id FROM journal_entries WHERE source_type=? AND source_id=?`, [
        sourceType,
        sourceId
    ]);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["captureJournalSourceCleared"])(db, sourceType, sourceId, rows.map((row)=>row.id));
    for (const row of rows){
        await db.run(`DELETE FROM journal_lines WHERE journal_id=?`, [
            row.id
        ]);
        await db.run(`DELETE FROM journal_entries WHERE id=?`, [
            row.id
        ]);
    }
}
/* ----------------------------------------------------------------- posting */ const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
async function postJournal(db, args) {
    // With synchronisation on, the journal and its outbox event must commit together.
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["syncEnabled"])() && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentTransactionContext"])() && typeof db.transaction === 'function') {
        return db.transaction((tx)=>postJournalInTransaction(tx, args));
    }
    return postJournalInTransaction(db, args);
}
async function postJournalInTransaction(db, { entry_date, memo, source_type = null, source_id = null, external_ref = null, created_by = null, business_day_id = null, lines }) {
    // external_ref is the idempotency key for manual, source-less operations
    // (deposits, settlements, exchanges). A repeat with the same key is a no-op.
    if (external_ref) {
        const dup = await db.get(`SELECT id FROM journal_entries WHERE external_ref = ?`, [
            external_ref
        ]);
        if (dup) return dup.id;
    }
    const resolved = await resolveLineAccounts(db, lines.filter((l)=>round2(l.debit) > 0 || round2(l.credit) > 0));
    if (resolved.length < 2) throw new Error('Accounting: a journal needs at least two lines.');
    const debits = round2(resolved.reduce((s, l)=>s + (Number(l.debit) || 0), 0));
    const credits = round2(resolved.reduce((s, l)=>s + (Number(l.credit) || 0), 0));
    if (Math.abs(debits - credits) > 0.01) {
        throw new Error(`Accounting: unbalanced journal (debit ${debits} vs credit ${credits}).`);
    }
    if (source_type && source_id != null) {
        await deleteJournalBySource(db, source_type, source_id);
    }
    let resolvedBusinessDayId = business_day_id || null;
    if (!resolvedBusinessDayId) {
        try {
            resolvedBusinessDayId = (await db.get(`SELECT id FROM business_days WHERE status='open' ORDER BY id DESC LIMIT 1`))?.id || null;
        } catch  {
        // Migration compatibility: historical installations can still read before 032 is applied.
        }
    }
    // entry_date must default to the Nepal calendar day, not SQL CURRENT_DATE
    // (UTC) — Nepal is UTC+5:45, so anything posted between ~18:15 and 23:59
    // UTC is already tomorrow in Kathmandu. Every report/business-day boundary
    // elsewhere in the app is NPT-shifted; the ledger has to match or it silently
    // drops that whole overnight window from date-range reports (e.g. Summary
    // Report on the day itself, since it filters by this column directly).
    const res = await db.run(`INSERT INTO journal_entries (entry_date, memo, source_type, source_id, external_ref, created_by, business_day_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`, [
        entry_date || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalDateString"])(),
        memo || null,
        source_type,
        source_id,
        external_ref,
        created_by,
        resolvedBusinessDayId
    ]);
    const journalId = res?.lastInsertRowid ?? (await db.get(`SELECT id FROM journal_entries WHERE ${external_ref ? 'external_ref = ?' : source_type ? 'source_type = ? AND source_id = ?' : 'id = (SELECT MAX(id) FROM journal_entries)'}`, external_ref ? [
        external_ref
    ] : source_type ? [
        source_type,
        source_id
    ] : []))?.id;
    for (const l of resolved){
        await db.run(`INSERT INTO journal_lines (journal_id, account_id, debit, credit, memo, drawer_id, bank_account_id, supplier_id, customer_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
            journalId,
            l.account_id,
            round2(l.debit),
            round2(l.credit),
            l.memo || null,
            l.drawer_id || null,
            l.bank_account_id || null,
            l.supplier_id || null,
            l.customer_id || null
        ]);
    }
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["captureJournal"])(db, journalId);
    return journalId;
}
async function currentDrawerId(db, drawerId = null) {
    if (drawerId) return drawerId;
    const open = await db.get(`SELECT id FROM drawer_sessions WHERE status = 'open' ORDER BY id DESC LIMIT 1`).catch(()=>null);
    if (open) {
        const s = await db.get(`SELECT drawer_id FROM drawer_sessions WHERE id = ?`, [
            open.id
        ]);
        return s?.drawer_id || null;
    }
    const d = await db.get(`SELECT id FROM cash_drawers WHERE is_active = 1 ORDER BY id LIMIT 1`).catch(()=>null);
    return d?.id || null;
}
async function accountBalance(db, code, { drawerId = null, bankAccountId = null, supplierId = null } = {}) {
    const id = await accountIdByCode(db, code);
    const params = [
        id
    ];
    let where = '';
    if (drawerId) {
        where += ' AND drawer_id = ?';
        params.push(drawerId);
    }
    if (bankAccountId) {
        where += ' AND bank_account_id = ?';
        params.push(bankAccountId);
    }
    if (supplierId) {
        where += ' AND supplier_id = ?';
        params.push(supplierId);
    }
    const row = await db.get(`SELECT COALESCE(SUM(debit - credit), 0) AS bal FROM journal_lines WHERE account_id = ?${where}`, params);
    return Number(row?.bal || 0);
}
async function accountBalanceAsOf(db, code, asOf, { drawerId = null, bankAccountId = null, supplierId = null } = {}) {
    const id = await accountIdByCode(db, code);
    const params = [
        id,
        asOf
    ];
    let where = '';
    if (drawerId) {
        where += ' AND jl.drawer_id = ?';
        params.push(drawerId);
    }
    if (bankAccountId) {
        where += ' AND jl.bank_account_id = ?';
        params.push(bankAccountId);
    }
    if (supplierId) {
        where += ' AND jl.supplier_id = ?';
        params.push(supplierId);
    }
    const row = await db.get(`SELECT COALESCE(SUM(jl.debit-jl.credit),0) AS bal
     FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_id
     WHERE jl.account_id=? AND je.entry_date<=?${where}`, params);
    return Number(row?.bal || 0);
}
/* ------------------------------------------------ auto-posting: sales & expenses */ const EXPENSE_ACCOUNT_BY_SOURCE = {
    payroll: '5030'
};
async function postExpenseJournal(db, expense) {
    const amount = round2(expense.amount);
    if (!(amount > 0)) return null;
    const debitCode = EXPENSE_ACCOUNT_BY_SOURCE[expense.source_type] || '5020';
    const method = String(expense.payment_method || 'cash').toLowerCase();
    let creditCode;
    if (method === 'owner_pocket') {
        // The owner paid personally; no money entered the drawer or business bank.
        creditCode = '3010';
    } else if (method === 'business_funding') {
        // Spend the separately recorded Business Funding balance directly.
        creditCode = '1050';
    } else {
        creditCode = paymentAccountCode(method); // cash/bank/clearing — throws on unknown
    }
    const historicalDrawer = creditCode === '1010' && expense.business_day_id ? await db.get(`SELECT drawer_id FROM drawer_sessions WHERE business_day_id=? ORDER BY opened_at,id LIMIT 1`, [
        expense.business_day_id
    ]).catch(()=>null) : null;
    const drawerId = creditCode === '1010' ? historicalDrawer?.drawer_id || await currentDrawerId(db) : null;
    const bankAccountId = creditCode === '1020' ? await primaryBankAccountId(db) : null;
    // Drop the prior expense journal before checking its replacement. Otherwise
    // an edit would count the old payment against the historical balance twice.
    await deleteJournalBySource(db, 'expense', expense.id);
    const { prepareExpenseFunding, BUSINESS_FUNDING_CODE } = await __turbopack_context__.A("[project]/Desktop/99shop-system-main/lib/business-funding.js [app-route] (ecmascript, async loader)");
    const funding = await prepareExpenseFunding(db, expense, creditCode);
    const shortfall = round2(funding.amount || 0);
    if (creditCode === '1050') {
        // Current funding pool — staff may spend available Business Funding on a
        // previous-day purchase without requiring the fund to pre-exist on that date.
        const available = round2(await accountBalance(db, '1050'));
        if (available + 0.001 < amount) {
            throw Object.assign(new Error(`Business Funding has Rs ${available.toFixed(2)} available, but Rs ${amount.toFixed(2)} is required.`), {
                status: 409,
                code: 'business_funding_insufficient',
                available,
                shortfall: round2(amount - available)
            });
        }
    }
    // Cash/bank pays only what that medium can cover; Business Funding covers the
    // shortfall on the same expense date so past-day Cash Position is not overdrawn.
    const lines = [
        {
            code: debitCode,
            debit: amount,
            credit: 0,
            memo: expense.category || null
        }
    ];
    if ([
        '1010',
        '1020'
    ].includes(creditCode) && shortfall > 0.001) {
        const fromMedium = round2(amount - shortfall);
        if (fromMedium > 0.001) {
            lines.push({
                code: creditCode,
                debit: 0,
                credit: fromMedium,
                drawer_id: drawerId,
                bank_account_id: bankAccountId,
                memo: 'Paid from cash/bank'
            });
        }
        lines.push({
            code: BUSINESS_FUNDING_CODE,
            debit: 0,
            credit: shortfall,
            memo: 'Business Funding shortfall'
        });
    } else {
        lines.push({
            code: creditCode,
            debit: 0,
            credit: amount,
            drawer_id: drawerId,
            bank_account_id: bankAccountId
        });
    }
    const journalId = await postJournal(db, {
        entry_date: expense.expense_date || expense.date,
        memo: expense.description || 'Expense',
        source_type: 'expense',
        source_id: expense.id,
        created_by: expense.logged_by || null,
        business_day_id: expense.business_day_id || null,
        lines
    });
    return {
        journalId,
        businessFundingAmount: shortfall
    };
}
/* --------------------------------------------------------------- derived reads */ const signedBalance = "CASE WHEN a.type IN ('asset','expense') THEN COALESCE(SUM(jl.debit - jl.credit),0) ELSE COALESCE(SUM(jl.credit - jl.debit),0) END";
async function listAccountsWithBalances(db) {
    return db.all(`SELECT a.*, p.code AS parent_code, p.name AS parent_name,
       ${signedBalance} AS balance
     FROM accounts a
     LEFT JOIN accounts p ON a.parent_id = p.id
     LEFT JOIN journal_lines jl ON jl.account_id = a.id
     GROUP BY a.id, p.code, p.name
     ORDER BY a.code`);
}
function dateWhere(alias, from, to, params) {
    let sql = '';
    if (from) {
        sql += ` AND ${alias}.entry_date >= ?`;
        params.push(from);
    }
    if (to) {
        sql += ` AND ${alias}.entry_date <= ?`;
        params.push(to);
    }
    return sql;
}
async function generalLedger(db, { accountId, from, to }) {
    const params = [
        accountId
    ];
    const where = dateWhere('je', from, to, params);
    return db.all(`SELECT je.id AS journal_id,je.entry_date,je.memo,je.source_type,je.source_id,je.created_at,
            u.full_name AS created_by_name,jl.debit,jl.credit,jl.memo AS line_memo
     FROM journal_lines jl JOIN journal_entries je ON jl.journal_id = je.id
     LEFT JOIN users u ON u.id=je.created_by
     WHERE jl.account_id = ? ${where}
     ORDER BY je.entry_date, je.id, jl.id`, params);
}
async function cashBook(db, { drawerId, from, to }) {
    const cashId = await accountIdByCode(db, '1010');
    const params = [
        cashId
    ];
    let where = dateWhere('je', from, to, params);
    if (drawerId) {
        where += ' AND jl.drawer_id = ?';
        params.push(drawerId);
    }
    return db.all(`SELECT je.id AS journal_id,je.entry_date,je.memo,je.source_type,je.source_id,je.created_at,
            u.full_name AS created_by_name,jl.debit,jl.credit,jl.drawer_id
     FROM journal_lines jl JOIN journal_entries je ON jl.journal_id = je.id
     LEFT JOIN users u ON u.id=je.created_by
     WHERE jl.account_id = ? ${where}
     ORDER BY je.entry_date, je.id, jl.id`, params);
}
async function bankBook(db, { bankAccountId, from, to }) {
    const bankId = await accountIdByCode(db, '1020');
    const params = [
        bankId
    ];
    let where = dateWhere('je', from, to, params);
    if (bankAccountId) {
        where += ' AND jl.bank_account_id = ?';
        params.push(bankAccountId);
    }
    return db.all(`SELECT je.id AS journal_id,je.entry_date,je.memo,je.source_type,je.source_id,je.created_at,
            u.full_name AS created_by_name,jl.debit,jl.credit,jl.bank_account_id
     FROM journal_lines jl JOIN journal_entries je ON jl.journal_id = je.id
     LEFT JOIN users u ON u.id=je.created_by
     WHERE jl.account_id = ? ${where}
     ORDER BY je.entry_date, je.id, jl.id`, params);
}
async function journalList(db, { from, to, source_type, limit = 100 }) {
    const params = [];
    let where = '1=1';
    if (from) {
        where += ' AND je.entry_date >= ?';
        params.push(from);
    }
    if (to) {
        where += ' AND je.entry_date <= ?';
        params.push(to);
    }
    if (source_type && source_type !== 'all') {
        where += ' AND je.source_type = ?';
        params.push(source_type);
    }
    const entries = await db.all(`SELECT je.*, u.full_name AS created_by_name FROM journal_entries je
     LEFT JOIN users u ON je.created_by = u.id
     WHERE ${where} ORDER BY je.entry_date DESC, je.id DESC LIMIT ${Number(limit) || 100}`, params);
    if (!entries.length) return [];
    const ids = entries.map((e)=>e.id);
    const lines = await db.all(`SELECT jl.*, a.code AS account_code, a.name AS account_name, a.type AS account_type
     FROM journal_lines jl JOIN accounts a ON jl.account_id = a.id
     WHERE jl.journal_id IN (${ids.map(()=>'?').join(',')}) ORDER BY jl.id`, ids);
    const byJournal = new Map();
    for (const l of lines){
        if (!byJournal.has(l.journal_id)) byJournal.set(l.journal_id, []);
        byJournal.get(l.journal_id).push(l);
    }
    return entries.map((e)=>({
            ...e,
            lines: byJournal.get(e.id) || []
        }));
}
async function createAccount(db, data) {
    const code = String(data.code || '').trim();
    const name = String(data.name || '').trim();
    if (!code || !name) throw Object.assign(new Error('Code and name are required.'), {
        status: 400
    });
    if (![
        'asset',
        'liability',
        'equity',
        'income',
        'expense'
    ].includes(data.type)) throw Object.assign(new Error('Pick a valid account type.'), {
        status: 400
    });
    if (await db.get(`SELECT id FROM accounts WHERE code = ?`, [
        code
    ])) throw Object.assign(new Error('That account code already exists.'), {
        status: 409
    });
    await db.run(`INSERT INTO accounts (code, name, type, subtype, parent_id, is_active, is_system) VALUES (?, ?, ?, ?, ?, 1, 0)`, [
        code,
        name,
        data.type,
        data.subtype || null,
        data.parent_id || null
    ]);
    return db.get(`SELECT * FROM accounts WHERE code = ?`, [
        code
    ]);
}
async function updateAccount(db, id, data) {
    const before = await db.get(`SELECT * FROM accounts WHERE id = ?`, [
        id
    ]);
    if (!before) throw Object.assign(new Error('Account not found.'), {
        status: 404
    });
    const name = String(data.name ?? before.name).trim();
    // System accounts: name / active can change, code / type cannot (the engine keys off them).
    const code = before.is_system ? before.code : String(data.code ?? before.code).trim();
    const type = before.is_system ? before.type : data.type || before.type;
    if (code !== before.code && await db.get(`SELECT id FROM accounts WHERE code = ? AND id <> ?`, [
        code,
        id
    ])) throw Object.assign(new Error('That account code already exists.'), {
        status: 409
    });
    await db.run(`UPDATE accounts SET code = ?, name = ?, type = ?, subtype = ?, parent_id = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        code,
        name,
        type,
        data.subtype ?? before.subtype,
        data.parent_id ?? before.parent_id,
        data.is_active === false ? 0 : 1,
        id
    ]);
    return db.get(`SELECT * FROM accounts WHERE id = ?`, [
        id
    ]);
}
async function deleteAccount(db, id) {
    const acc = await db.get(`SELECT * FROM accounts WHERE id = ?`, [
        id
    ]);
    if (!acc) return;
    if (acc.is_system) throw Object.assign(new Error('System accounts cannot be deleted.'), {
        status: 409
    });
    const used = await db.get(`SELECT COUNT(*) AS n FROM journal_lines WHERE account_id = ?`, [
        id
    ]);
    if (Number(used?.n || 0) > 0) throw Object.assign(new Error('This account has journal entries and cannot be deleted. Deactivate it instead.'), {
        status: 409
    });
    await db.run(`DELETE FROM accounts WHERE id = ?`, [
        id
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/paginate.js [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/Desktop/99shop-system-main/lib/accounting-cash.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Cash & bank operations that each post a journal through the engine:
 * drawer open/close (with reconciliation), bank accounts, deposits /
 * withdrawals / transfers, payment settlement, and cash exchange.
 *
 * Nothing here stores a balance. "Expected cash" at close is derived from the
 * opening float plus the cash journal lines tagged to that drawer during the
 * session; the count difference is posted to Cash Over/Short so the ledger
 * always agrees with the physical drawer.
 */ __turbopack_context__.s([
    "CASH_IN_TYPES",
    ()=>CASH_IN_TYPES,
    "CASH_OUT_TYPES",
    ()=>CASH_OUT_TYPES,
    "closeSession",
    ()=>closeSession,
    "createBankAccount",
    ()=>createBankAccount,
    "createDrawer",
    ()=>createDrawer,
    "listBankAccounts",
    ()=>listBankAccounts,
    "listBankMovements",
    ()=>listBankMovements,
    "listCashExchanges",
    ()=>listCashExchanges,
    "listCashMovements",
    ()=>listCashMovements,
    "listDrawers",
    ()=>listDrawers,
    "listSessions",
    ()=>listSessions,
    "listSettlements",
    ()=>listSettlements,
    "openSession",
    ()=>openSession,
    "recordBankMovement",
    ()=>recordBankMovement,
    "recordCashExchange",
    ()=>recordCashExchange,
    "recordCashMovement",
    ()=>recordCashMovement,
    "settlePayments",
    ()=>settlePayments
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/paginate.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/report-dates.js [app-route] (ecmascript)");
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (m)=>Object.assign(new Error(m), {
        status: 400
    });
const conflict = (m)=>Object.assign(new Error(m), {
        status: 409
    });
async function listDrawers(db) {
    return db.all(`SELECT * FROM cash_drawers WHERE is_active = 1 ORDER BY id`);
}
async function createDrawer(db, name) {
    const clean = String(name || '').trim();
    if (!clean) throw bad('Drawer name is required.');
    await db.run(`INSERT INTO cash_drawers (name) VALUES (?)`, [
        clean
    ]);
    return db.get(`SELECT * FROM cash_drawers WHERE id = (SELECT MAX(id) FROM cash_drawers)`);
}
async function listSessions(db, { drawerId, page = 1, pageSize = 25, search = '', from = '', to = '', status = '', paged = false } = {}) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeSize = Math.min(200, Math.max(1, Number(pageSize) || 25));
    const params = [];
    let where = '1=1';
    if (drawerId) {
        where += ' AND s.drawer_id = ?';
        params.push(drawerId);
    }
    if (status === 'open' || status === 'closed') {
        where += ' AND s.status = ?';
        params.push(status);
    }
    if (from) {
        const { start } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalOperationalRangeBounds"])(db.driver, from, from);
        where += ' AND s.opened_at >= ?';
        params.push(start);
    }
    if (to) {
        const { endExclusive } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalOperationalRangeBounds"])(db.driver, to, to);
        where += ' AND s.opened_at < ?';
        params.push(endExclusive);
    }
    if (String(search).trim()) {
        const needle = `%${String(search).trim().toLowerCase()}%`;
        where += ` AND (lower(CAST(COALESCE(d.name, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(ou.full_name, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(cu.full_name, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(s.note, '') AS TEXT)) LIKE ?)`;
        params.push(needle, needle, needle, needle);
    }
    const fromSql = `drawer_sessions s
     JOIN cash_drawers d ON s.drawer_id = d.id
     LEFT JOIN users ou ON s.opened_by = ou.id
     LEFT JOIN users cu ON s.closed_by = cu.id`;
    const count = await db.get(`SELECT COUNT(*) AS total FROM ${fromSql} WHERE ${where}`, params);
    const rows = await db.all(`SELECT s.*, d.name AS drawer_name, ou.full_name AS opened_by_name, cu.full_name AS closed_by_name
     FROM ${fromSql}
     WHERE ${where} ORDER BY s.id DESC LIMIT ? OFFSET ?`, [
        ...params,
        safeSize,
        (safePage - 1) * safeSize
    ]);
    const result = {
        rows,
        pagination: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["makePagination"])({
            page: safePage,
            pageSize: safeSize,
            total: Number(count?.total || 0)
        })
    };
    return paged ? result : rows;
}
async function openSession(db, { drawer_id, opening_amount = 0, opened_by = null, note = null, business_day_id = null }, { withinTransaction = false } = {}) {
    const drawerId = drawer_id || (await db.get(`SELECT id FROM cash_drawers WHERE is_active = 1 ORDER BY id LIMIT 1`))?.id;
    if (!drawerId) throw bad('No drawer to open.');
    const opening = round2(opening_amount);
    const perform = async (tx)=>{
        // The partial unique index (one open session per drawer) is the real guard;
        // this check just returns a friendly error before hitting it.
        const open = await tx.get(`SELECT id FROM drawer_sessions WHERE drawer_id = ? AND status = 'open'`, [
            drawerId
        ]);
        if (open) throw conflict('This drawer already has an open session. Close it first.');
        let session;
        try {
            await tx.run(`INSERT INTO drawer_sessions (drawer_id, status, opening_amount, opened_by, note, business_day_id) VALUES (?, 'open', ?, ?, ?, ?)`, [
                drawerId,
                opening,
                opened_by,
                note,
                business_day_id
            ]);
            session = await tx.get(`SELECT * FROM drawer_sessions WHERE id = (SELECT MAX(id) FROM drawer_sessions WHERE drawer_id = ?)`, [
                drawerId
            ]);
        } catch (e) {
            if (/unique|duplicate|idx_drawer_one_open/i.test(String(e?.message || e?.code || ''))) {
                throw conflict('This drawer already has an open session. Close it first.');
            }
            throw e;
        }
        // Bring the ledger's cash for this drawer to the declared opening float.
        // Posting only the DIFFERENCE means carried-over cash is never duplicated,
        // while first-time/top-up floats show up in the GL, Cash Book and reconciliation.
        const currentCash = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(tx, '1010', {
            drawerId
        });
        const adjustment = round2(opening - currentCash);
        if (Math.abs(adjustment) >= 0.01) {
            const cashLine = adjustment > 0 ? {
                code: '1010',
                debit: Math.abs(adjustment),
                credit: 0,
                drawer_id: drawerId
            } : {
                code: '1010',
                debit: 0,
                credit: Math.abs(adjustment),
                drawer_id: drawerId
            };
            const equityLine = adjustment > 0 ? {
                code: '3020',
                debit: 0,
                credit: Math.abs(adjustment)
            } : {
                code: '3020',
                debit: Math.abs(adjustment),
                credit: 0
            };
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
                memo: `Opening float — drawer ${drawerId}`,
                source_type: 'drawer_open',
                source_id: session.id,
                created_by: opened_by,
                business_day_id,
                lines: [
                    cashLine,
                    equityLine
                ]
            });
        }
        return session;
    };
    return withinTransaction ? perform(db) : db.transaction(perform);
}
async function closeSession(db, { session_id, counted_amount, closed_by = null, note = null }) {
    const session = await db.get(`SELECT * FROM drawer_sessions WHERE id = ?`, [
        session_id
    ]);
    if (!session) throw bad('Session not found.');
    if (session.status === 'closed') throw conflict('This session is already closed.');
    // Opening float was posted at open, so the GL cash for this drawer already
    // equals opening + every movement since. Expected IS that ledger balance.
    const expected = round2(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1010', {
        drawerId: session.drawer_id
    }));
    const counted = round2(counted_amount);
    const difference = round2(counted - expected); // + over, - short
    return db.transaction(async (tx)=>{
        await tx.run(`UPDATE drawer_sessions SET status = 'closed', expected_amount = ?, counted_amount = ?, difference = ?,
         closed_by = ?, closed_at = CURRENT_TIMESTAMP, note = COALESCE(?, note) WHERE id = ?`, [
            expected,
            counted,
            difference,
            closed_by,
            note,
            session_id
        ]);
        // Post the count difference so the ledger matches the physical drawer.
        if (Math.abs(difference) >= 0.01) {
            const cashLine = difference > 0 ? {
                code: '1010',
                debit: Math.abs(difference),
                credit: 0,
                drawer_id: session.drawer_id
            } : {
                code: '1010',
                debit: 0,
                credit: Math.abs(difference),
                drawer_id: session.drawer_id
            };
            const varianceLine = difference > 0 ? {
                code: '5060',
                debit: 0,
                credit: Math.abs(difference)
            } // over -> reduces expense
             : {
                code: '5060',
                debit: Math.abs(difference),
                credit: 0
            }; // short -> expense
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
                memo: `Drawer close ${session.drawer_id} — ${difference > 0 ? 'over' : 'short'}`,
                source_type: 'drawer',
                source_id: session_id,
                created_by: closed_by,
                lines: [
                    cashLine,
                    varianceLine
                ]
            });
        }
        return tx.get(`SELECT * FROM drawer_sessions WHERE id = ?`, [
            session_id
        ]);
    });
}
async function listBankAccounts(db) {
    return db.all(`SELECT b.*,
    COALESCE((SELECT SUM(jl.debit-jl.credit) FROM journal_lines jl WHERE jl.bank_account_id=b.id),0) AS balance
    FROM bank_accounts b WHERE b.is_active = 1 ORDER BY b.id`);
}
async function listBankMovements(db, { page = 1, pageSize = 25, search = '', from = '', to = '', direction = '', bankId = null, paged = false } = {}) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeSize = Math.min(200, Math.max(1, Number(pageSize) || 25));
    const params = [];
    const conditions = [
        "a.code='1020'"
    ];
    if (bankId) {
        conditions.push('jl.bank_account_id = ?');
        params.push(bankId);
    }
    if (from) {
        const { start } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalOperationalRangeBounds"])(db.driver, from, from);
        conditions.push('je.created_at >= ?');
        params.push(start);
    }
    if (to) {
        const { endExclusive } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalOperationalRangeBounds"])(db.driver, to, to);
        conditions.push('je.created_at < ?');
        params.push(endExclusive);
    }
    if (direction === 'in') conditions.push('jl.debit > jl.credit');
    if (direction === 'out') conditions.push('jl.credit > jl.debit');
    if (String(search).trim()) {
        const needle = `%${String(search).trim().toLowerCase()}%`;
        conditions.push(`(lower(CAST(COALESCE(je.memo, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(b.name, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(u.full_name, '') AS TEXT)) LIKE ?
      OR lower(CAST(je.id AS TEXT)) LIKE ?)`);
        params.push(needle, needle, needle, needle);
    }
    const fromSql = `journal_entries je
       JOIN journal_lines jl ON jl.journal_id=je.id
       JOIN accounts a ON a.id=jl.account_id
       LEFT JOIN bank_accounts b ON b.id=jl.bank_account_id
       LEFT JOIN users u ON u.id=je.created_by
       LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id`;
    const where = conditions.join(' AND ');
    const count = await db.get(`SELECT COUNT(*) AS total FROM (
       SELECT je.id, b.id AS bank_account_id FROM ${fromSql}
       WHERE ${where} GROUP BY je.id, b.id
     ) bank_rows`, params);
    const rows = await db.all(`SELECT je.id AS journal_id,je.entry_date,je.memo,je.source_type,je.source_id,je.created_at,
            u.full_name AS created_by_name,b.id AS bank_account_id,b.name AS bank_name,
            COALESCE(SUM(jl.debit-jl.credit),0) AS bank_delta,
            original.id AS reversed_journal_id,original.memo AS original_memo
       FROM journal_entries je
       JOIN journal_lines jl ON jl.journal_id=je.id
       JOIN accounts a ON a.id=jl.account_id
       LEFT JOIN bank_accounts b ON b.id=jl.bank_account_id
       LEFT JOIN users u ON u.id=je.created_by
       LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id
      WHERE ${where}
      GROUP BY je.id,je.entry_date,je.memo,je.source_type,je.source_id,je.created_at,u.full_name,b.id,b.name,original.id,original.memo
      ORDER BY je.id DESC LIMIT ? OFFSET ?`, [
        ...params,
        safeSize,
        (safePage - 1) * safeSize
    ]);
    const pagination = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["makePagination"])({
        page: safePage,
        pageSize: safeSize,
        total: Number(count?.total || 0)
    });
    if (!rows.length) return paged ? {
        rows: [],
        pagination
    } : [];
    const ids = [
        ...new Set(rows.map((row)=>Number(row.journal_id)))
    ];
    const lines = await db.all(`SELECT jl.journal_id,a.code,a.name,a.type,jl.debit,jl.credit,ba.name AS bank_name
       FROM journal_lines jl JOIN accounts a ON a.id=jl.account_id
       LEFT JOIN bank_accounts ba ON ba.id=jl.bank_account_id
      WHERE jl.journal_id IN (${ids.map(()=>'?').join(',')}) ORDER BY jl.id`, ids);
    const byJournal = new Map();
    for (const line of lines){
        if (!byJournal.has(Number(line.journal_id))) byJournal.set(Number(line.journal_id), []);
        byJournal.get(Number(line.journal_id)).push(line);
    }
    const result = {
        rows: rows.map((row)=>({
                ...row,
                bank_delta: round2(row.bank_delta),
                lines: byJournal.get(Number(row.journal_id)) || []
            })),
        pagination
    };
    return paged ? result : result.rows;
}
async function createBankAccount(db, { name, account_number }) {
    const clean = String(name || '').trim();
    if (!clean) throw bad('Bank name is required.');
    const acc = await db.get(`SELECT id FROM accounts WHERE code = '1020'`);
    await db.run(`INSERT INTO bank_accounts (name, account_number, account_id) VALUES (?, ?, ?)`, [
        clean,
        account_number || null,
        acc?.id || null
    ]);
    return db.get(`SELECT * FROM bank_accounts WHERE id = (SELECT MAX(id) FROM bank_accounts)`);
}
async function recordBankMovement(db, { kind, amount, bank_account_id, to_bank_account_id, drawer_id, note, movement_type, created_by, external_ref = null, allow_negative = false, business_day_id = null }) {
    const amt = round2(amount);
    if (!(amt > 0)) throw bad('Amount must be greater than zero.');
    const cleanNote = String(note || '').trim();
    const drawerId = drawer_id || (await db.get(`SELECT id FROM cash_drawers WHERE is_active = 1 ORDER BY id LIMIT 1`))?.id;
    let lines;
    let memo;
    if (kind === 'deposit') {
        if (!bank_account_id) throw bad('Choose the bank account to deposit into.');
        if (!allow_negative) {
            const cash = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1010', {
                drawerId
            });
            if (amt > round2(cash) + 0.001) throw bad(`Not enough cash in the drawer (have ${round2(cash)}).`);
        }
        memo = 'Cash deposit to bank';
        lines = [
            {
                code: '1020',
                debit: amt,
                credit: 0,
                bank_account_id
            },
            {
                code: '1010',
                debit: 0,
                credit: amt,
                drawer_id: drawerId
            }
        ];
    } else if (kind === 'withdrawal') {
        if (!bank_account_id) throw bad('Choose the bank account to withdraw from.');
        if (!allow_negative) {
            const bal = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1020', {
                bankAccountId: bank_account_id
            });
            if (amt > round2(bal) + 0.001) throw bad(`Not enough in this bank account (have ${round2(bal)}).`);
        }
        memo = 'Bank withdrawal to cash';
        lines = [
            {
                code: '1010',
                debit: amt,
                credit: 0,
                drawer_id: drawerId
            },
            {
                code: '1020',
                debit: 0,
                credit: amt,
                bank_account_id
            }
        ];
    } else if (kind === 'transfer') {
        if (!bank_account_id || !to_bank_account_id || bank_account_id === to_bank_account_id) throw bad('Choose two different bank accounts.');
        if (!allow_negative) {
            const bal = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1020', {
                bankAccountId: bank_account_id
            });
            if (amt > round2(bal) + 0.001) throw bad(`Not enough in the source bank account (have ${round2(bal)}).`);
        }
        memo = 'Bank to bank transfer';
        lines = [
            {
                code: '1020',
                debit: amt,
                credit: 0,
                bank_account_id: to_bank_account_id
            },
            {
                code: '1020',
                debit: 0,
                credit: amt,
                bank_account_id
            }
        ];
    } else if (kind === 'online_in') {
        if (!bank_account_id) throw bad('Choose the bank account receiving the money.');
        if (cleanNote.length < 3) throw bad('Reason / note is required (at least 3 characters).');
        const counterCode = movement_type === 'business_funding' ? '1050' : movement_type === 'other' ? '1090' : movement_type === 'owner_contribution' ? '3010' : null;
        if (!counterCode) throw bad('Choose where the online money came from.');
        if (counterCode === '1050' && !allow_negative) {
            const bal = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1050');
            if (amt > round2(bal) + 0.001) throw bad(`Business Funding only has ${round2(bal)} available.`);
        }
        memo = `Online In: ${movement_type === 'business_funding' ? 'Business Funding' : movement_type === 'owner_contribution' ? 'Owner Contribution' : 'Other'} — ${cleanNote}`;
        lines = [
            {
                code: '1020',
                debit: amt,
                credit: 0,
                bank_account_id
            },
            {
                code: counterCode,
                debit: 0,
                credit: amt
            }
        ];
    } else if (kind === 'online_out') {
        if (!bank_account_id) throw bad('Choose the bank account paying the money.');
        if (cleanNote.length < 3) throw bad('Reason / note is required (at least 3 characters).');
        const counterCode = movement_type === 'return_to_funding' ? '1050' : movement_type === 'other' ? '1090' : movement_type === 'owner_withdrawal' ? '3010' : null;
        if (!counterCode) throw bad('Choose where the online money went.');
        if (!allow_negative) {
            const bal = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1020', {
                bankAccountId: bank_account_id
            });
            if (amt > round2(bal) + 0.001) throw bad(`Not enough in this bank account (have ${round2(bal)}).`);
        }
        memo = `Online Out: ${movement_type === 'return_to_funding' ? 'Return to Business Funding' : movement_type === 'owner_withdrawal' ? 'Owner Withdrawal' : 'Other'} — ${cleanNote}`;
        lines = [
            {
                code: counterCode,
                debit: amt,
                credit: 0
            },
            {
                code: '1020',
                debit: 0,
                credit: amt,
                bank_account_id
            }
        ];
    } else {
        throw bad('Unknown movement type.');
    }
    return db.transaction(async (tx)=>{
        const journalId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            memo: cleanNote && ![
                'online_in',
                'online_out'
            ].includes(kind) ? cleanNote : memo,
            source_type: 'bank_movement',
            external_ref,
            created_by,
            business_day_id,
            lines
        });
        return {
            journalId
        };
    });
}
async function settlePayments(db, { method, gross_amount, fee_amount = 0, bank_account_id, reference, note, settled_by, external_ref = null, allow_over = false }) {
    const gross = round2(gross_amount);
    const fee = round2(fee_amount);
    const net = round2(gross - fee);
    if (!(gross > 0)) throw bad('Settlement amount must be greater than zero.');
    if (net < 0) throw bad('Fee cannot exceed the settled amount.');
    if (!bank_account_id) throw bad('Choose the bank account the money landed in.');
    const clearingCode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paymentAccountCode"])(method);
    if (clearingCode === '1010' || clearingCode === '1020') throw bad('Cash and bank do not need settlement.');
    // Idempotency: a repeat with the same key returns the existing settlement.
    if (external_ref) {
        const dup = await db.get(`SELECT id FROM journal_entries WHERE external_ref = ?`, [
            external_ref
        ]);
        if (dup) return db.get(`SELECT * FROM payment_settlements WHERE journal_id = ?`, [
            dup.id
        ]);
    }
    // Cannot settle more than is actually pending in that clearing account.
    if (!allow_over) {
        const pending = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, clearingCode);
        if (gross > round2(pending) + 0.001) throw bad(`Only ${round2(pending)} is pending for ${method}.`);
    }
    return db.transaction(async (tx)=>{
        let businessDayId = null;
        try {
            businessDayId = (await tx.get(`SELECT id FROM business_days WHERE status='open' ORDER BY id DESC LIMIT 1`))?.id || null;
        } catch  {}
        const lines = [
            {
                code: '1020',
                debit: net,
                credit: 0,
                bank_account_id,
                memo: `${method} settled`
            },
            {
                code: clearingCode,
                debit: 0,
                credit: gross,
                memo: `${method} clearing`
            }
        ];
        if (fee > 0) lines.push({
            code: '5050',
            debit: fee,
            credit: 0,
            memo: `${method} fee`
        });
        const journalId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            memo: note || `Settle ${method}`,
            source_type: 'settlement',
            source_id: null,
            external_ref,
            created_by: settled_by,
            business_day_id: businessDayId,
            lines
        });
        await tx.run(`INSERT INTO payment_settlements (method, gross_amount, fee_amount, net_amount, bank_account_id, reference, note, settled_by, journal_id, business_day_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
            method,
            gross,
            fee,
            net,
            bank_account_id,
            reference || null,
            note || null,
            settled_by,
            journalId,
            businessDayId
        ]);
        return tx.get(`SELECT * FROM payment_settlements WHERE id = (SELECT MAX(id) FROM payment_settlements)`);
    });
}
async function listSettlements(db, { page = 1, pageSize = 25, search = '', from = '', to = '', method = '', paged = false } = {}) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeSize = Math.min(200, Math.max(1, Number(pageSize) || 25));
    const params = [];
    let where = '1=1';
    if (method) {
        where += ' AND s.method = ?';
        params.push(method);
    }
    if (from) {
        const { start } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalOperationalRangeBounds"])(db.driver, from, from);
        where += ' AND s.settled_at >= ?';
        params.push(start);
    }
    if (to) {
        const { endExclusive } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalOperationalRangeBounds"])(db.driver, to, to);
        where += ' AND s.settled_at < ?';
        params.push(endExclusive);
    }
    if (String(search).trim()) {
        const needle = `%${String(search).trim().toLowerCase()}%`;
        where += ` AND (lower(CAST(COALESCE(s.reference, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(s.note, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(b.name, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(u.full_name, '') AS TEXT)) LIKE ?)`;
        params.push(needle, needle, needle, needle);
    }
    const fromSql = `payment_settlements s
     LEFT JOIN bank_accounts b ON s.bank_account_id = b.id
     LEFT JOIN users u ON s.settled_by = u.id`;
    const count = await db.get(`SELECT COUNT(*) AS total FROM ${fromSql} WHERE ${where}`, params);
    const rows = await db.all(`SELECT s.*, b.name AS bank_name, u.full_name AS settled_by_name
     FROM ${fromSql}
     WHERE ${where} ORDER BY s.id DESC LIMIT ? OFFSET ?`, [
        ...params,
        safeSize,
        (safePage - 1) * safeSize
    ]);
    const result = {
        rows,
        pagination: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["makePagination"])({
            page: safePage,
            pageSize: safeSize,
            total: Number(count?.total || 0)
        })
    };
    return paged ? result : rows;
}
const CASH_IN_TYPES = {
    owner_contribution: {
        label: 'Owner Contribution',
        creditCode: '3010'
    },
    transfer_from_safe: {
        label: 'Transfer from Safe',
        creditCode: '1030'
    },
    bank_withdrawal: {
        label: 'Bank Withdrawal',
        creditCode: '1020',
        needsBank: true
    },
    change_float_added: {
        label: 'Change/Float Added',
        creditCode: '3020'
    },
    other: {
        label: 'Other',
        creditCode: '1090'
    }
};
const CASH_OUT_TYPES = {
    transfer_to_safe: {
        label: 'Transfer to Safe',
        debitCode: '1030'
    },
    bank_deposit: {
        label: 'Bank Deposit',
        debitCode: '1020',
        needsBank: true
    },
    expense_purchase: {
        label: 'Expense/Purchase',
        debitCode: '5020'
    },
    owner_withdrawal: {
        label: 'Owner Withdrawal',
        debitCode: '3010'
    },
    other: {
        label: 'Other',
        debitCode: '1090'
    }
};
async function recordCashMovement(db, { direction, movement_type, amount, reason, created_by, drawer_id = null, bank_account_id = null, external_ref = null, allow_negative = false, business_day_id = null }) {
    const amt = round2(amount);
    if (!(amt > 0)) throw bad('Amount must be greater than zero.');
    const note = String(reason || '').trim();
    if (note.length < 3) throw bad('Reason / note is required (at least 3 characters).');
    const isIn = direction === 'in' || direction === 'cash_in';
    const isOut = direction === 'out' || direction === 'cash_out';
    if (!isIn && !isOut) throw bad('Direction must be cash in or cash out.');
    const catalog = isIn ? CASH_IN_TYPES : CASH_OUT_TYPES;
    const meta = catalog[movement_type];
    if (!meta) throw bad('Invalid cash movement type.');
    const counterCode = isIn ? meta.creditCode : meta.debitCode;
    const needsBank = Boolean(meta.needsBank);
    if (needsBank && !bank_account_id) throw bad('Select a bank account.');
    const drawerId = drawer_id || (await db.get(`SELECT id FROM cash_drawers WHERE is_active = 1 ORDER BY id LIMIT 1`))?.id;
    if (!drawerId) throw bad('No active cash drawer.');
    if (!isIn && !allow_negative) {
        const bal = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1010', {
            drawerId
        });
        if (amt > round2(bal) + 0.001) throw bad(`Not enough cash in drawer (have ${round2(bal)}).`);
    }
    if (needsBank && isIn && !allow_negative) {
        const bankBal = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1020', {
            bankAccountId: bank_account_id
        });
        if (amt > round2(bankBal) + 0.001) throw bad(`Not enough in this bank account (have ${round2(bankBal)}).`);
    }
    if (!needsBank && isIn && counterCode === '1030' && !allow_negative) {
        const safeBal = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1030');
        if (amt > round2(safeBal) + 0.001) throw bad(`Not enough in safe / reserve (have ${round2(safeBal)}).`);
    }
    const label = meta.label;
    const memo = `Cash ${isIn ? 'In' : 'Out'}: ${label} — ${note}`;
    const cashLine = {
        code: '1010',
        debit: isIn ? amt : 0,
        credit: isIn ? 0 : amt,
        drawer_id: drawerId,
        memo: label
    };
    const counterLine = {
        code: counterCode,
        debit: isIn ? 0 : amt,
        credit: isIn ? amt : 0,
        bank_account_id: needsBank ? bank_account_id : null,
        memo: note
    };
    return db.transaction(async (tx)=>{
        const journalId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            memo,
            source_type: 'cash_movement',
            source_id: null,
            external_ref,
            created_by,
            business_day_id,
            lines: [
                cashLine,
                counterLine
            ]
        });
        return {
            journalId,
            direction: isIn ? 'in' : 'out',
            movement_type,
            amount: amt,
            drawer_id: drawerId,
            label
        };
    });
}
async function listCashMovements(db, { page = 1, pageSize = 25, drawerId = null, search = '', from = '', to = '', direction = '', paged = false } = {}) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeSize = Math.min(200, Math.max(1, Number(pageSize) || 25));
    const params = [];
    const filters = [];
    if (drawerId) {
        filters.push(`EXISTS (
      SELECT 1 FROM journal_lines jl2
      WHERE jl2.journal_id = je.id AND jl2.drawer_id = ?
    )`);
        params.push(drawerId);
    }
    if (from) {
        const { start } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalOperationalRangeBounds"])(db.driver, from, from);
        filters.push('je.created_at >= ?');
        params.push(start);
    }
    if (to) {
        const { endExclusive } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalOperationalRangeBounds"])(db.driver, to, to);
        filters.push('je.created_at < ?');
        params.push(endExclusive);
    }
    if (direction === 'in' || direction === 'out') {
        filters.push(`EXISTS (SELECT 1 FROM journal_lines jl3 JOIN accounts a3 ON a3.id=jl3.account_id
      WHERE jl3.journal_id=je.id AND a3.code='1010' AND ${direction === 'in' ? 'jl3.debit > jl3.credit' : 'jl3.credit > jl3.debit'})`);
    }
    if (String(search).trim()) {
        const needle = `%${String(search).trim().toLowerCase()}%`;
        filters.push(`(lower(CAST(COALESCE(je.memo, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(je.external_ref, '') AS TEXT)) LIKE ?
      OR lower(CAST(COALESCE(u.full_name, '') AS TEXT)) LIKE ?
      OR lower(CAST(je.id AS TEXT)) LIKE ?)`);
        params.push(needle, needle, needle, needle);
    }
    const where = `(je.source_type = 'cash_movement'
       OR (je.source_type='reversal' AND original.source_type='cash_movement'))
       ${filters.length ? `AND ${filters.join(' AND ')}` : ''}`;
    const fromSql = `journal_entries je
     LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id
     LEFT JOIN journal_entries reversal ON reversal.source_type='reversal' AND reversal.source_id=je.id
     LEFT JOIN users u ON u.id = je.created_by
     JOIN journal_lines jl ON jl.journal_id = je.id
     JOIN accounts a ON a.id = jl.account_id`;
    const count = await db.get(`SELECT COUNT(DISTINCT je.id) AS total FROM ${fromSql} WHERE ${where}`, params);
    const rows = await db.all(`SELECT je.id, je.entry_date, je.memo, je.external_ref, je.created_at, je.created_by,
            u.full_name AS by_name,
            CASE WHEN je.source_type='reversal' THEN 1 ELSE 0 END AS is_reversal,
            original.id AS reversed_journal_id, original.memo AS original_memo,
            reversal.id AS reversal_id,
            COALESCE(SUM(CASE WHEN a.code = '1010' THEN jl.debit - jl.credit ELSE 0 END), 0) AS cash_delta
     FROM journal_entries je
     LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id
     LEFT JOIN journal_entries reversal ON reversal.source_type='reversal' AND reversal.source_id=je.id
     LEFT JOIN users u ON u.id = je.created_by
     JOIN journal_lines jl ON jl.journal_id = je.id
     JOIN accounts a ON a.id = jl.account_id
     WHERE ${where}
     GROUP BY je.id, je.entry_date, je.memo, je.external_ref, je.created_at, je.created_by,
       u.full_name, original.id, original.memo, reversal.id
     ORDER BY je.id DESC
     LIMIT ? OFFSET ?`, [
        ...params,
        safeSize,
        (safePage - 1) * safeSize
    ]);
    const result = {
        rows,
        pagination: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["makePagination"])({
            page: safePage,
            pageSize: safeSize,
            total: Number(count?.total || 0)
        })
    };
    return paged ? result : rows;
}
async function listCashExchanges(db, { limit = 50 } = {}) {
    return db.all(`SELECT je.id,je.entry_date,je.memo,je.created_at,u.full_name AS by_name,
       CASE WHEN je.source_type='reversal' THEN 1 ELSE 0 END AS is_reversal,
       original.id AS reversed_journal_id,original.memo AS original_memo,reversal.id AS reversal_id,
       COALESCE(SUM(CASE WHEN a.code='1010' THEN jl.debit ELSE 0 END),0) AS cash_in,
       COALESCE(SUM(CASE WHEN a.code='1010' THEN jl.credit ELSE 0 END),0) AS cash_out,
       COALESCE(SUM(CASE WHEN a.code IN ('1020','1100','1110','1120','1130','1140') THEN jl.debit ELSE 0 END),0) AS online_in,
       COALESCE(SUM(CASE WHEN a.code IN ('1020','1100','1110','1120','1130','1140') THEN jl.credit ELSE 0 END),0) AS online_out,
       COALESCE(SUM(CASE WHEN a.code='4020' THEN jl.credit-jl.debit ELSE 0 END),0) AS charge
     FROM journal_entries je
     LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id
     LEFT JOIN journal_entries reversal ON reversal.source_type='reversal' AND reversal.source_id=je.id
     LEFT JOIN users u ON u.id=je.created_by
     JOIN journal_lines jl ON jl.journal_id=je.id
     JOIN accounts a ON a.id=jl.account_id
     WHERE je.source_type='exchange' OR (je.source_type='reversal' AND original.source_type='exchange')
     GROUP BY je.id,je.entry_date,je.memo,je.created_at,u.full_name,original.id,original.memo,reversal.id
     ORDER BY je.id DESC LIMIT ${Number(limit) || 50}`);
}
async function recordCashExchange(db, { from_method, to_method, amount, charge = 0, note, created_by, drawer_id, external_ref = null, allow_negative = false, business_day_id = null }) {
    const amt = round2(amount);
    const chg = round2(charge);
    if (!(amt > 0)) throw bad('Amount must be greater than zero.');
    if (chg < 0 || chg > amt) throw bad('Charge must be between zero and the amount.');
    if (!from_method || !to_method || from_method === to_method) throw bad('Pick two different methods.');
    if (![
        from_method,
        to_method
    ].every((method)=>[
            'cash',
            'online'
        ].includes(String(method).toLowerCase()))) {
        throw bad('Money exchange currently supports Cash and Online only.');
    }
    const fromCode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paymentAccountCode"])(from_method);
    const toCode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paymentAccountCode"])(to_method);
    const drawerId = drawer_id || (await db.get(`SELECT id FROM cash_drawers WHERE is_active = 1 ORDER BY id LIMIT 1`))?.id;
    const bankAccountId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["primaryBankAccountId"])(db);
    const payout = round2(amt - chg);
    // The medium you pay out of must actually hold the funds (cash from the
    // drawer, bank from the bank pool). Clearing/receivable payouts are unusual
    // but allowed since they represent an obligation, not held cash.
    if (!allow_negative && (toCode === '1010' || toCode === '1020')) {
        const bal = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, toCode, toCode === '1010' ? {
            drawerId
        } : {
            bankAccountId
        });
        if (payout > round2(bal) + 0.001) throw bad(`Not enough ${to_method} to pay out (have ${round2(bal)}).`);
    }
    const lines = [
        {
            code: fromCode,
            debit: amt,
            credit: 0,
            drawer_id: fromCode === '1010' ? drawerId : null,
            bank_account_id: fromCode === '1020' ? bankAccountId : null,
            memo: `received ${from_method}`
        },
        {
            code: toCode,
            debit: 0,
            credit: payout,
            drawer_id: toCode === '1010' ? drawerId : null,
            bank_account_id: toCode === '1020' ? bankAccountId : null,
            memo: `paid out ${to_method}`
        }
    ];
    if (chg > 0) lines.push({
        code: '4020',
        debit: 0,
        credit: chg,
        memo: 'Exchange charge'
    });
    return db.transaction(async (tx)=>{
        const journalId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            memo: note || `Cash exchange ${from_method} → ${to_method}`,
            source_type: 'exchange',
            source_id: null,
            external_ref,
            created_by,
            business_day_id,
            lines
        });
        return {
            journalId
        };
    });
}
}),
"[project]/Desktop/99shop-system-main/lib/report-scope.js [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/Desktop/99shop-system-main/lib/business-days.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "activeStoreSession",
    ()=>activeStoreSession,
    "businessDayContext",
    ()=>businessDayContext,
    "businessDayDetail",
    ()=>businessDayDetail,
    "businessDayIdForCalendarDate",
    ()=>businessDayIdForCalendarDate,
    "businessDaySummary",
    ()=>businessDaySummary,
    "closeBusinessDay",
    ()=>closeBusinessDay,
    "closingBlockers",
    ()=>closingBlockers,
    "currentBusinessDay",
    ()=>currentBusinessDay,
    "currentBusinessDayId",
    ()=>currentBusinessDayId,
    "ensureBusinessDaySchema",
    ()=>ensureBusinessDaySchema,
    "isStaleAcknowledged",
    ()=>isStaleAcknowledged,
    "isStaleBusinessDay",
    ()=>isStaleBusinessDay,
    "listBusinessDaySessions",
    ()=>listBusinessDaySessions,
    "listBusinessDays",
    ()=>listBusinessDays,
    "openBusinessDay",
    ()=>openBusinessDay
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$cash$2d$closing$2d$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/cash-closing-policy.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/time-utils.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/report-dates.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2d$cash$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting-cash.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$scope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/report-scope.js [app-route] (ecmascript)");
;
;
;
;
;
;
;
;
const round2 = (value)=>Math.round((Number(value) || 0) * 100) / 100;
const fail = (message, status = 400, extra = {})=>{
    throw Object.assign(new Error(message), {
        status,
        ...extra
    });
};
const safe = async (promise, fallback)=>{
    try {
        return await promise;
    } catch  {
        return fallback;
    }
};
const json = (value)=>JSON.stringify(value ?? null);
const businessDateKey = (value)=>{
    if (!value) return '';
    if (value instanceof Date) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalDateString"])(value);
    const raw = String(value).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalDateString"])(parsed);
    const match = raw.match(/\d{4}-\d{2}-\d{2}/);
    return match ? match[0] : raw.slice(0, 10);
};
const addDays = (dateValue, days)=>{
    const date = new Date(`${businessDateKey(dateValue)}T12:00:00+05:45`);
    date.setUTCDate(date.getUTCDate() + days);
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kathmandu'
    }).format(date);
};
const OPENING_CASH_REASONS = new Set([
    'cash_reserve',
    'bank_deposit',
    'owner_withdrawal',
    'bank_withdrawal',
    'owner_contribution',
    'other'
]);
const CASH_DENOMINATIONS = [
    1000,
    500,
    100,
    50,
    20,
    10,
    5,
    1
];
function normalizeCashDenominations(input, countedCash) {
    // Optional for older clients/closed records, but when supplied it must
    // reconcile exactly to the submitted physical cash total.
    if (input == null) return null;
    if (typeof input !== 'object' || Array.isArray(input)) fail('Cash denominations must be a note-count object.');
    const counts = {};
    let total = 0;
    for (const denomination of CASH_DENOMINATIONS){
        const raw = input[denomination] ?? input[String(denomination)];
        if (raw === '' || raw == null) continue;
        const quantity = Number(raw);
        if (!Number.isInteger(quantity) || quantity < 0) {
            fail(`Enter a whole, non-negative quantity for Rs ${denomination} notes.`);
        }
        if (quantity > 0) counts[denomination] = quantity;
        total += denomination * quantity;
    }
    if (Math.abs(round2(total) - countedCash) >= 0.005) {
        fail('The note count does not match the counted cash total.', 422);
    }
    return counts;
}
const ASSOCIATIONS = [
    [
        'customer_ledger',
        'business_day_id',
        'INTEGER'
    ],
    [
        'expenses',
        'business_day_id',
        'INTEGER'
    ],
    [
        'journal_entries',
        'business_day_id',
        'INTEGER'
    ],
    [
        'drawer_sessions',
        'business_day_id',
        'INTEGER'
    ],
    [
        'payment_settlements',
        'business_day_id',
        'INTEGER'
    ],
    [
        'salary_payments',
        'business_day_id',
        'INTEGER'
    ],
    [
        'salary_advances',
        'business_day_id',
        'INTEGER'
    ]
];
async function ensureBusinessDaySchema(db) {
    if (db.driver === 'postgres') {
        const ready = await db.get(`SELECT to_regclass('public.business_days') AS business_days`);
        if (!ready?.business_days) fail('Business day schema is not installed. Run npm run db:migrate.', 503, {
            code: 'schema_missing',
            expose: true
        });
        return;
    }
    const pk = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serialPkSql"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'expenses', 'status', "TEXT DEFAULT 'active'").catch(()=>{});
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS business_days (
    ${pk}, business_date TEXT NOT NULL UNIQUE, status TEXT NOT NULL DEFAULT 'open',
    opened_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, opened_by INTEGER,
    opening_cash REAL NOT NULL DEFAULT 0, opening_note TEXT, closed_at DATETIME,
    closed_by INTEGER, expected_cash REAL, counted_cash REAL, cash_difference REAL,
    closing_note TEXT, force_closed INTEGER NOT NULL DEFAULT 0, force_close_reason TEXT,
    approved_by INTEGER, closing_snapshot TEXT, stale_ack_date TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS business_day_audit (
    ${pk}, business_day_id INTEGER NOT NULL, action TEXT NOT NULL, actor_id INTEGER,
    actor_name TEXT, previous_value TEXT, new_value TEXT, reason TEXT, detail TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS business_day_sessions (
    ${pk}, business_day_id INTEGER NOT NULL, session_number INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'open', opened_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    opened_by INTEGER, opening_cash REAL NOT NULL DEFAULT 0, opening_note TEXT,
    closed_at DATETIME, closed_by INTEGER, expected_cash REAL, counted_cash REAL,
    cash_difference REAL, closing_note TEXT, force_closed INTEGER NOT NULL DEFAULT 0,
    force_close_reason TEXT, closing_snapshot TEXT, drawer_session_id INTEGER,
    opening_journal_id INTEGER,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
    await db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_business_days_one_open ON business_days(status) WHERE status = 'open'`);
    await db.run(`CREATE INDEX IF NOT EXISTS idx_business_day_audit_day ON business_day_audit(business_day_id, created_at, id)`);
    await db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_business_day_sessions_one_open ON business_day_sessions(business_day_id, status) WHERE status = 'open'`);
    await db.run(`CREATE INDEX IF NOT EXISTS idx_business_day_sessions_day ON business_day_sessions(business_day_id, session_number)`);
    for (const [table, column, ddl] of ASSOCIATIONS){
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, table, column, ddl).catch(()=>false);
    }
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'business_day_sessions', 'opening_journal_id', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'business_days', 'stale_ack_date', 'TEXT');
    // One-time continuity bridge for local databases that already had an open shift.
    const anyDay = await db.get(`SELECT id FROM business_days LIMIT 1`);
    if (!anyDay) {
        const shift = await safe(db.get(`SELECT * FROM drawer_sessions WHERE status = 'open' ORDER BY opened_at DESC, id DESC LIMIT 1`), null);
        if (shift) {
            const businessDate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])(shift.opened_at);
            const inserted = await db.run(`INSERT INTO business_days (business_date, status, opened_at, opened_by, opening_cash, opening_note)
         VALUES (?, 'open', ?, ?, ?, ?)`, [
                businessDate,
                shift.opened_at,
                shift.opened_by || null,
                round2(shift.opening_amount),
                'Continued from the drawer session active when business days were installed.'
            ]);
            await db.run(`UPDATE drawer_sessions SET business_day_id = ? WHERE id = ?`, [
                inserted.lastInsertRowid,
                shift.id
            ]);
            await db.run(`INSERT INTO business_day_sessions (business_day_id, session_number, status, opened_at, opened_by, opening_cash, opening_note, drawer_session_id)
         VALUES (?, 1, 'open', ?, ?, ?, ?, ?)`, [
                inserted.lastInsertRowid,
                shift.opened_at,
                shift.opened_by || null,
                round2(shift.opening_amount),
                'Continued from the drawer session active when business days were installed.',
                shift.id
            ]);
        }
    }
    await backfillSqliteSessions(db);
    await backfillSqliteAssociations(db);
}
async function backfillSqliteSessions(db) {
    const days = await safe(db.all(`SELECT * FROM business_days WHERE id NOT IN (SELECT business_day_id FROM business_day_sessions)`), []);
    for (const day of days || []){
        const drawer = await safe(db.get(`SELECT * FROM drawer_sessions WHERE business_day_id=? ORDER BY opened_at,id LIMIT 1`, [
            day.id
        ]), null);
        const isOpen = day.status === 'open' && !day.closed_at;
        await db.run(`INSERT INTO business_day_sessions
       (business_day_id, session_number, status, opened_at, opened_by, opening_cash, opening_note,
        closed_at, closed_by, expected_cash, counted_cash, cash_difference, closing_note,
        force_closed, force_close_reason, closing_snapshot, drawer_session_id, opening_journal_id)
       VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
            day.id,
            isOpen ? 'open' : 'closed',
            day.opened_at,
            day.opened_by || null,
            round2(day.opening_cash),
            day.opening_note || null,
            isOpen ? null : day.closed_at,
            day.closed_by || null,
            day.expected_cash,
            day.counted_cash,
            day.cash_difference,
            day.closing_note || null,
            day.force_closed || 0,
            day.force_close_reason || null,
            day.closing_snapshot || null,
            drawer?.id || null,
            null
        ]);
    }
}
async function backfillSqliteAssociations(db) {
    const open = await db.get(`SELECT * FROM business_days WHERE status = 'open' LIMIT 1`);
    const dates = await safe(db.all(`
    SELECT DISTINCT date(created_at, '+5 hours', '+45 minutes') AS d FROM expenses WHERE business_day_id IS NULL
    UNION SELECT DISTINCT entry_date FROM journal_entries WHERE business_day_id IS NULL`), []);
    for (const row of dates){
        // Never manufacture a closed historical day *after* an older day that is
        // still open. That contradictory state makes the old day look as though it
        // reopened and lets newly entered cash activity fall into the wrong drawer
        // session. Explicit business-day actions must resolve the open day first.
        if (!row?.d || row.d === open?.business_date || row.d === (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])()) continue;
        if (open && businessDateKey(row.d) > businessDateKey(open.business_date)) continue;
        await db.run(`INSERT OR IGNORE INTO business_days
       (business_date, status, opened_at, closed_at, opening_cash, opening_note)
       VALUES (?, 'closed', ?, ?, 0, ?)`, [
            row.d,
            `${row.d} 00:00:00`,
            `${row.d} 23:59:59`,
            'Historical calendar-date backfill; no opening count was available.'
        ]);
    }
    await safe(db.run(`UPDATE expenses SET business_day_id = (
    SELECT id FROM business_days WHERE status='closed' AND business_date = COALESCE(expenses.purchase_date, expenses.expense_date))
    WHERE business_day_id IS NULL`), null);
    await safe(db.run(`UPDATE journal_entries SET business_day_id = (SELECT id FROM business_days WHERE status='closed' AND business_date = journal_entries.entry_date) WHERE business_day_id IS NULL`), null);
    // Only the one-time open-drawer continuity bridge may adopt pre-existing rows.
    // A day opened explicitly through the new workflow must always begin empty.
    if (open?.opening_note?.startsWith('Continued from the drawer session')) {
        await safe(db.run(`UPDATE expenses SET business_day_id=? WHERE business_day_id IS NULL AND created_at>=?`, [
            open.id,
            open.opened_at
        ]), null);
        await safe(db.run(`UPDATE journal_entries SET business_day_id=? WHERE business_day_id IS NULL AND created_at>=?`, [
            open.id,
            open.opened_at
        ]), null);
    }
}
async function currentBusinessDay(db, { required = false } = {}) {
    await ensureBusinessDaySchema(db);
    const day = await db.get(`
    SELECT bd.*, ou.full_name AS opened_by_name, cu.full_name AS closed_by_name
    FROM business_days bd
    LEFT JOIN users ou ON ou.id = bd.opened_by
    LEFT JOIN users cu ON cu.id = bd.closed_by
    WHERE bd.status = 'open' ORDER BY bd.id DESC LIMIT 1`);
    if (!day && required) fail('Open a business day before recording shop activity.', 409, {
        code: 'business_day_required'
    });
    return day ? {
        ...day,
        business_date: businessDateKey(day.business_date)
    } : null;
}
async function activeStoreSession(db, businessDayId = null) {
    await ensureBusinessDaySchema(db);
    const dayId = businessDayId || (await currentBusinessDay(db))?.id || null;
    if (!dayId) return null;
    return db.get(`SELECT s.*, ou.full_name AS opened_by_name
     FROM business_day_sessions s
     LEFT JOIN users ou ON ou.id = s.opened_by
     WHERE s.business_day_id=? AND s.status='open'
     ORDER BY s.session_number DESC, s.id DESC LIMIT 1`, [
        dayId
    ]);
}
async function latestStoreSession(db, businessDayId) {
    if (!businessDayId) return null;
    return db.get(`SELECT s.*, ou.full_name AS opened_by_name, cu.full_name AS closed_by_name
    FROM business_day_sessions s
    LEFT JOIN users ou ON ou.id=s.opened_by LEFT JOIN users cu ON cu.id=s.closed_by
    WHERE s.business_day_id=? ORDER BY s.session_number DESC,s.id DESC LIMIT 1`, [
        businessDayId
    ]);
}
async function listBusinessDaySessions(db, businessDayId) {
    if (!businessDayId) return [];
    await ensureBusinessDaySchema(db);
    const rows = await db.all(`SELECT s.*, ou.full_name AS opened_by_name, cu.full_name AS closed_by_name
     FROM business_day_sessions s
     LEFT JOIN users ou ON ou.id=s.opened_by
     LEFT JOIN users cu ON cu.id=s.closed_by
     WHERE s.business_day_id=?
     ORDER BY s.session_number ASC, s.id ASC`, [
        businessDayId
    ]);
    return (rows || []).map((row)=>{
        let snapshot = null;
        if (row.closing_snapshot) {
            try {
                snapshot = JSON.parse(row.closing_snapshot);
            } catch  {
                snapshot = null;
            }
        }
        const cash = snapshot?.cash || null;
        const reconciliation = snapshot?.reconciliation || null;
        return {
            id: row.id,
            session_number: Number(row.session_number || 0),
            status: row.status,
            opening_cash: round2(row.opening_cash),
            expected_cash: row.expected_cash == null ? null : round2(row.expected_cash),
            counted_cash: row.counted_cash == null ? null : round2(row.counted_cash),
            cash_difference: row.cash_difference == null ? null : round2(row.cash_difference),
            opened_at: row.opened_at,
            closed_at: row.closed_at,
            opening_note: row.opening_note || null,
            closing_note: row.closing_note || null,
            opened_by_name: row.opened_by_name || null,
            closed_by_name: row.closed_by_name || null,
            cash_breakdown: cash?.breakdown || null,
            cash_collections: cash?.breakdown?.cash_collections == null ? null : round2(cash.breakdown.cash_collections),
            reconciliation
        };
    });
}
function isStaleBusinessDay(day) {
    return !!day && day.status === 'open' && businessDateKey(day.business_date) < (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])();
}
function isStaleAcknowledged(day) {
    return !!day && day.stale_ack_date === (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])();
}
async function currentBusinessDayId(db, { required = false, allowStale = false } = {}) {
    const day = await currentBusinessDay(db, {
        required
    });
    if (!day) return null;
    if (required && !allowStale && isStaleBusinessDay(day) && !isStaleAcknowledged(day)) {
        fail('This business day is still open from a previous Nepal date. Continue it or start the next business day before recording new activity.', 409, {
            code: 'business_day_stale',
            business_day_id: day.id
        });
    }
    const session = await activeStoreSession(db, day.id);
    if (!session && required) fail('Reopen the store session before recording shop activity.', 409, {
        code: 'store_session_required',
        business_day_id: day.id
    });
    return session ? day.id : null;
}
async function businessDayIdForCalendarDate(db, calendarDate, { note = 'Historical day created for a late-entered dated record.' } = {}) {
    await ensureBusinessDaySchema(db);
    const date = businessDateKey(calendarDate || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        fail('Choose a valid date.');
    }
    if (date > (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])()) {
        fail('That date cannot be in the future.');
    }
    let currentId = null;
    try {
        currentId = await currentBusinessDayId(db, {
            required: true,
            allowStale: true
        });
    } catch  {
        currentId = null;
    }
    if (currentId) {
        const current = await db.get(`SELECT id, business_date FROM business_days WHERE id=?`, [
            currentId
        ]);
        if (businessDateKey(current?.business_date) === date) return currentId;
    }
    const existing = await db.get(`SELECT id FROM business_days WHERE business_date=?`, [
        date
    ]);
    if (existing?.id) return existing.id;
    try {
        const inserted = await db.run(`INSERT INTO business_days
         (business_date, status, opened_at, closed_at, opening_cash, opening_note)
       VALUES (?, 'closed', ?, ?, 0, ?)`, [
            date,
            `${date} 00:00:00`,
            `${date} 23:59:59`,
            note
        ]);
        if (inserted?.lastInsertRowid) return inserted.lastInsertRowid;
    } catch (error) {
        if (!/unique|duplicate/i.test(String(error?.message || error?.code || ''))) throw error;
    }
    return (await db.get(`SELECT id FROM business_days WHERE business_date=?`, [
        date
    ]))?.id || null;
}
function isHistoricalPlaceholder(day) {
    const note = String(day?.opening_note || '');
    return day?.status === 'closed' && day?.opened_by == null && day?.closed_by == null && Number(day?.opening_cash || 0) === 0 && !day?.force_closed && !day?.closing_snapshot && /^Historical (day created|calendar-date backfill)/i.test(note);
}
async function attachDayJournals(db, dayId) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAccountingSchema"])(db);
    await safe(db.run(`
    UPDATE journal_entries SET business_day_id = ?
    WHERE source_type = 'expense'
      AND source_id IN (SELECT id FROM expenses WHERE business_day_id = ?)`, [
        dayId,
        dayId
    ]), null);
    await safe(db.run(`
    UPDATE journal_entries SET business_day_id = ?
    WHERE business_day_id IS NULL AND source_type = 'supplier_payment'
      AND created_at >= (SELECT opened_at FROM business_days WHERE id = ?)`, [
        dayId,
        dayId
    ]), null);
}
async function businessDayContext(db) {
    await ensureBusinessDaySchema(db);
    const current = await currentBusinessDay(db);
    const activeSession = current ? await activeStoreSession(db, current.id) : null;
    const latestSession = current ? await latestStoreSession(db, current.id) : null;
    const previous = await db.get(`
    SELECT bd.*, ou.full_name AS opened_by_name, cu.full_name AS closed_by_name
    FROM business_days bd
    LEFT JOIN users ou ON ou.id = bd.opened_by
    LEFT JOIN users cu ON cu.id = bd.closed_by
    WHERE bd.status = 'closed' ORDER BY bd.business_date DESC, bd.id DESC LIMIT 1`);
    const laterBusinessDay = current ? await db.get(`
    SELECT id,business_date,status,opened_at,closed_at,opening_note
      FROM business_days
     WHERE business_date > ?
     ORDER BY business_date DESC,id DESC LIMIT 1`, [
        businessDateKey(current.business_date)
    ]) : null;
    const stale = isStaleBusinessDay(current);
    const staleAcknowledged = stale && isStaleAcknowledged(current);
    return {
        current: current ? {
            ...current,
            isStale: stale,
            staleAcknowledged
        } : null,
        activeSession,
        latestSession,
        previous: previous ? {
            ...previous,
            business_date: businessDateKey(previous.business_date)
        } : null,
        requiresOpening: !current || !activeSession,
        storeClosed: !!current && !activeSession,
        isStale: stale,
        staleAcknowledged,
        laterBusinessDay: laterBusinessDay ? {
            ...laterBusinessDay,
            business_date: businessDateKey(laterBusinessDay.business_date)
        } : null
    };
}
async function writeAudit(db, day, action, actor, { previous = null, next = null, reason = null, detail = null } = {}) {
    await db.run(`INSERT INTO business_day_audit
     (business_day_id, action, actor_id, actor_name, previous_value, new_value, reason, detail)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
        day.id,
        action,
        actor?.id || null,
        actor?.full_name || actor?.username || null,
        previous == null ? null : json(previous),
        next == null ? null : json(next),
        reason,
        detail == null ? null : json(detail)
    ]);
}
async function openStoreSession(tx, day, data, actor, { action = 'store_session_opened' } = {}) {
    const latest = await latestStoreSession(tx, day.id);
    const sessionNumber = Number(latest?.session_number || 0) + 1;
    const openingCash = round2(data.opening_cash);
    const priorCash = latest?.counted_cash == null ? data.previous_counted_cash == null ? null : round2(data.previous_counted_cash) : round2(latest.counted_cash);
    const drawerId = data.drawer_id || (await tx.get(`SELECT id FROM cash_drawers WHERE is_active = 1 ORDER BY id LIMIT 1`))?.id;
    if (priorCash != null && Math.abs(openingCash - priorCash) >= 0.01) {
        await recordOpeningCashMovement(tx, {
            businessDayId: day.id,
            drawerId,
            priorCash,
            openingCash,
            reason: data.opening_cash_reason,
            note: data.opening_cash_note,
            createdBy: actor?.id || null,
            action
        });
    }
    const drawerSession = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2d$cash$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["openSession"])(tx, {
        drawer_id: drawerId || null,
        opening_amount: openingCash,
        opened_by: actor?.id || null,
        note: `Business day ${day.business_date} session ${sessionNumber}${data.opening_note ? `: ${String(data.opening_note).trim()}` : ''}`,
        business_day_id: day.id
    }, {
        withinTransaction: true
    });
    // A zero opening float may not create a journal entry. Keep the nullable
    // FK null in that case; 0 is not a valid journal_entries.id in PostgreSQL.
    const latestJournalId = Number((await tx.get(`SELECT MAX(id) AS id FROM journal_entries`))?.id || 0);
    const openingJournalId = latestJournalId > 0 ? latestJournalId : null;
    const inserted = await tx.run(`INSERT INTO business_day_sessions
     (business_day_id, session_number, status, opened_by, opening_cash, opening_note, drawer_session_id, opening_journal_id)
     VALUES (?, ?, 'open', ?, ?, ?, ?, ?)`, [
        day.id,
        sessionNumber,
        actor?.id || null,
        openingCash,
        String(data.opening_note || '').trim() || null,
        drawerSession?.id || null,
        openingJournalId
    ]);
    const session = await tx.get(`SELECT * FROM business_day_sessions WHERE id=?`, [
        inserted.lastInsertRowid
    ]);
    await writeAudit(tx, day, action, actor, {
        next: {
            status: 'open',
            session_number: sessionNumber,
            opening_cash: openingCash
        }
    });
    return session;
}
async function primaryBankAccountId(tx) {
    const bank = await tx.get(`SELECT id FROM bank_accounts WHERE is_active = 1 ORDER BY id LIMIT 1`);
    if (!bank?.id) fail('Create an active bank account before recording a bank opening-cash movement.');
    return bank.id;
}
async function recordOpeningCashMovement(tx, { businessDayId, drawerId, priorCash, openingCash, reason, note, createdBy, action }) {
    const delta = round2(openingCash - priorCash);
    const abs = Math.abs(delta);
    const cleanReason = String(reason || '').trim();
    const cleanNote = String(note || '').trim();
    if (!OPENING_CASH_REASONS.has(cleanReason)) fail('Choose where the opening cash difference came from or went.');
    if (cleanReason === 'other' && !cleanNote) fail('Add a note for Other opening cash movement.');
    const bankAccountId = [
        'bank_deposit',
        'bank_withdrawal'
    ].includes(cleanReason) ? await primaryBankAccountId(tx) : null;
    const label = {
        cash_reserve: 'Cash Reserve / Safe',
        bank_deposit: 'Bank Deposit',
        bank_withdrawal: 'Bank Withdrawal',
        owner_withdrawal: 'Owner Withdrawal',
        owner_contribution: 'Owner Contribution',
        other: 'Other'
    }[cleanReason];
    const memo = `Opening cash movement - ${label}${cleanNote ? `: ${cleanNote}` : ''}`;
    const contra = (()=>{
        if (cleanReason === 'cash_reserve') return {
            code: '1030'
        };
        if (cleanReason === 'bank_deposit' || cleanReason === 'bank_withdrawal') return {
            code: '1020',
            bank_account_id: bankAccountId
        };
        if (cleanReason === 'owner_withdrawal' || cleanReason === 'owner_contribution') return {
            code: '3010'
        };
        return {
            code: '3020'
        };
    })();
    if (delta < 0) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            memo,
            source_type: 'opening_cash_movement',
            external_ref: `opening-cash:${businessDayId}:${action}:${priorCash}:${openingCash}:${cleanReason}`,
            created_by: createdBy,
            business_day_id: businessDayId,
            lines: [
                {
                    ...contra,
                    debit: abs,
                    credit: 0,
                    memo: label
                },
                {
                    code: '1010',
                    debit: 0,
                    credit: abs,
                    drawer_id: drawerId,
                    memo: 'Removed from drawer'
                }
            ]
        });
    } else {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            memo,
            source_type: 'opening_cash_movement',
            external_ref: `opening-cash:${businessDayId}:${action}:${priorCash}:${openingCash}:${cleanReason}`,
            created_by: createdBy,
            business_day_id: businessDayId,
            lines: [
                {
                    code: '1010',
                    debit: abs,
                    credit: 0,
                    drawer_id: drawerId,
                    memo: 'Added to drawer'
                },
                {
                    ...contra,
                    debit: 0,
                    credit: abs,
                    memo: label
                }
            ]
        });
    }
    const actualCash = round2(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(tx, '1010', {
        drawerId
    }));
    if (Math.abs(actualCash - openingCash) >= 0.01) {
        // Count differences are recorded on close without silently posting variance;
        // align the drawer to the declared opening only after the classified movement.
        const adjust = round2(openingCash - actualCash);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            memo: `Opening count alignment - ${label}${cleanNote ? `: ${cleanNote}` : ''}`,
            source_type: 'opening_cash_alignment',
            external_ref: `opening-cash-align:${businessDayId}:${action}:${actualCash}:${openingCash}:${cleanReason}`,
            created_by: createdBy,
            business_day_id: businessDayId,
            lines: adjust > 0 ? [
                {
                    code: '1010',
                    debit: Math.abs(adjust),
                    credit: 0,
                    drawer_id: drawerId,
                    memo: 'Opening cash alignment'
                },
                {
                    code: '3020',
                    debit: 0,
                    credit: Math.abs(adjust),
                    memo: 'Opening balance alignment'
                }
            ] : [
                {
                    code: '3020',
                    debit: Math.abs(adjust),
                    credit: 0,
                    memo: 'Opening balance alignment'
                },
                {
                    code: '1010',
                    debit: 0,
                    credit: Math.abs(adjust),
                    drawer_id: drawerId,
                    memo: 'Opening cash alignment'
                }
            ]
        });
    }
}
async function finalizeBusinessDay(tx, day, actor, { reason = null } = {}) {
    const summary = await businessDaySummary(tx, day);
    const latest = await latestStoreSession(tx, day.id);
    const expected = round2(latest?.expected_cash ?? summary.cash.expected_cash);
    const counted = latest?.counted_cash == null ? null : round2(latest.counted_cash);
    const difference = counted == null ? null : round2(counted - expected);
    // Recomputing the operational summary here must not erase the physical note
    // count captured when the store session was closed. The session snapshot is
    // the durable source for reconciliation data; carry it into the finalized
    // business-day snapshot so history and reports can still display it later.
    let reconciliation = null;
    try {
        reconciliation = latest?.closing_snapshot ? JSON.parse(latest.closing_snapshot)?.reconciliation || null : null;
    } catch  {
        reconciliation = null;
    }
    const finalSnapshot = reconciliation ? {
        ...summary,
        reconciliation
    } : summary;
    await tx.run(`UPDATE business_days SET status='closed', closed_at=CURRENT_TIMESTAMP, closed_by=?,
    expected_cash=?, counted_cash=?, cash_difference=?, closing_note=COALESCE(closing_note,?),
    closing_snapshot=?, updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='open'`, [
        actor?.id || null,
        expected,
        counted,
        difference,
        reason,
        json(finalSnapshot),
        day.id
    ]);
    await writeAudit(tx, day, 'business_day_finalized', actor, {
        previous: {
            status: 'open'
        },
        next: {
            status: 'closed',
            expected_cash: expected,
            counted_cash: counted,
            cash_difference: difference
        },
        reason
    });
}
async function openBusinessDay(db, data, actor) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAccountingSchema"])(db);
    await ensureBusinessDaySchema(db);
    const action = String(data.action || '').trim();
    // The next business day is always today in Nepal. Deriving this on the
    // server avoids browser locale strings (for example 08/15/2026) being
    // compared lexicographically with the stored ISO business date.
    const businessDate = action === 'start_next' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])() : businessDateKey(data.business_date || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])());
    const openingCash = round2(data.opening_cash);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(businessDate)) fail('Choose a valid business date.');
    if (openingCash < 0) fail('Opening cash cannot be negative.');
    if (action !== 'continue_stale' && businessDate > (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])()) fail('Business date cannot be in the future.', 400);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const existing = await tx.get(`SELECT * FROM business_days WHERE status = 'open'${lock}`);
        if (existing) {
            const today = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])();
            const stale = isStaleBusinessDay(existing);
            if (action === 'continue_stale') {
                if (!stale) fail('This business day is not stale.', 409);
                const laterDay = await tx.get(`SELECT id,business_date,status FROM business_days WHERE business_date > ? ORDER BY business_date DESC,id DESC LIMIT 1`, [
                    businessDateKey(existing.business_date)
                ]);
                if (laterDay) {
                    fail(`Business Day ${existing.business_date} cannot be continued because a later Business Day ${laterDay.business_date} already exists. Close the old store session and start the current day instead.`, 409, {
                        code: 'later_business_day_exists',
                        business_day_id: existing.id,
                        later_business_day_id: laterDay.id,
                        later_business_date: laterDay.business_date
                    });
                }
                if (!data.confirm_continue_stale) fail('Confirm before continuing the stale business day.', 400, {
                    code: 'stale_continue_confirmation_required'
                });
                const reason = String(data.reason || '').trim();
                if (!reason) fail('A reason is required to continue a stale business day.', 400);
                await tx.run(`UPDATE business_days SET stale_ack_date=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`, [
                    today,
                    existing.id
                ]);
                const updated = await tx.get(`SELECT * FROM business_days WHERE id=?`, [
                    existing.id
                ]);
                await writeAudit(tx, updated, 'business_day_stale_acknowledged', actor, {
                    reason,
                    next: {
                        stale_ack_date: today
                    }
                });
                const session = await activeStoreSession(tx, existing.id);
                return {
                    ...updated,
                    active_session: session,
                    stale_acknowledged: true
                };
            }
            if (stale && action !== 'start_next' && !isStaleAcknowledged(existing)) {
                fail('This business day is still open from a previous Nepal date. Continue it or start the next business day.', 409, {
                    code: 'business_day_stale',
                    business_day_id: existing.id,
                    business_date: existing.business_date
                });
            }
            const session = await activeStoreSession(tx, existing.id);
            if (session) fail('A store session is already open. Close it before opening another.', 409);
            if (action === 'start_next') {
                if (!data.confirm_next_day) fail('Confirm before starting the next business day.', 400, {
                    code: 'next_business_day_confirmation_required'
                });
                if (businessDate <= businessDateKey(existing.business_date)) {
                    fail('Choose a later business date for the next business day.', 400);
                }
                await finalizeBusinessDay(tx, existing, actor, {
                    reason: 'Started next business day.'
                });
            } else {
                if (businessDate !== businessDateKey(existing.business_date)) {
                    fail('Reopen the current business day or confirm starting the next business day.', 409, {
                        code: 'business_day_still_current',
                        current_business_date: existing.business_date
                    });
                }
                const reopened = await openStoreSession(tx, existing, data, actor, {
                    action: 'store_session_reopened'
                });
                return {
                    ...existing,
                    active_session: reopened,
                    reopened: true
                };
            }
        }
        const sameDate = await tx.get(`SELECT * FROM business_days WHERE business_date = ?${lock}`, [
            businessDate
        ]);
        if (sameDate && businessDate === (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])() && isHistoricalPlaceholder(sameDate)) {
            // A dated expense may have reserved today's calendar date before the shop
            // opened. Promote that synthetic row in-place so attached history keeps
            // its business_day_id and today remains openable exactly once.
            await tx.run(`DELETE FROM business_day_sessions
          WHERE business_day_id=? AND opened_by IS NULL AND closed_by IS NULL
            AND drawer_session_id IS NULL AND opening_journal_id IS NULL
            AND opening_note LIKE 'Historical %'`, [
                sameDate.id
            ]);
            await tx.run(`UPDATE business_days SET status='open', opened_at=CURRENT_TIMESTAMP, opened_by=?,
          opening_cash=?, opening_note=?, closed_at=NULL, closed_by=NULL,
          expected_cash=NULL, counted_cash=NULL, cash_difference=NULL, closing_note=NULL,
          force_closed=0, force_close_reason=NULL, approved_by=NULL, closing_snapshot=NULL,
          stale_ack_date=NULL, updated_at=CURRENT_TIMESTAMP WHERE id=?`, [
                actor?.id || null,
                openingCash,
                String(data.opening_note || '').trim() || null,
                sameDate.id
            ]);
            const promoted = await tx.get(`SELECT * FROM business_days WHERE id=?`, [
                sameDate.id
            ]);
            const previousClosed = await tx.get(`SELECT * FROM business_days WHERE status='closed' AND id<>? ORDER BY business_date DESC,id DESC LIMIT 1`, [
                promoted.id
            ]);
            const previousSession = previousClosed ? await latestStoreSession(tx, previousClosed.id) : null;
            const session = await openStoreSession(tx, promoted, {
                ...data,
                previous_counted_cash: previousSession?.counted_cash ?? previousClosed?.counted_cash ?? null
            }, actor, {
                action: 'business_day_opened_from_historical_placeholder'
            });
            await writeAudit(tx, promoted, 'historical_placeholder_promoted', actor, {
                previous: {
                    status: 'closed',
                    opening_note: sameDate.opening_note
                },
                next: {
                    status: 'open',
                    business_date: businessDate,
                    opening_cash: openingCash
                }
            });
            return {
                ...promoted,
                active_session: session,
                promoted_historical_placeholder: true
            };
        }
        if (sameDate) {
            const latest = await tx.get(`SELECT business_date FROM business_days ORDER BY business_date DESC LIMIT 1`);
            const suggestedDate = addDays(latest?.business_date || businessDate, 1);
            fail(`That business date already exists in history. Open ${suggestedDate} instead.`, 409, {
                code: 'business_date_exists',
                suggested_business_date: suggestedDate
            });
        }
        const inserted = await tx.run(`INSERT INTO business_days (business_date, status, opened_by, opening_cash, opening_note)
       VALUES (?, 'open', ?, ?, ?)`, [
            businessDate,
            actor?.id || null,
            openingCash,
            String(data.opening_note || '').trim() || null
        ]);
        const day = await tx.get(`SELECT * FROM business_days WHERE id = ?`, [
            inserted.lastInsertRowid
        ]);
        const previousClosed = await tx.get(`SELECT * FROM business_days WHERE status='closed' AND id<>? ORDER BY business_date DESC,id DESC LIMIT 1`, [
            day.id
        ]);
        const previousSession = previousClosed ? await latestStoreSession(tx, previousClosed.id) : null;
        const session = await openStoreSession(tx, {
            ...day
        }, {
            ...data,
            previous_counted_cash: previousSession?.counted_cash ?? previousClosed?.counted_cash ?? null
        }, actor, {
            action: 'store_session_opened'
        });
        await writeAudit(tx, day, 'business_day_opened', actor, {
            next: {
                status: 'open',
                business_date: businessDate,
                opening_cash: openingCash
            }
        });
        return {
            ...day,
            active_session: session
        };
    });
}
async function closingBlockers(db, dayId) {
    const [openSessions, foreignSessions] = await Promise.all([
        db.get(`SELECT COUNT(*) AS n FROM drawer_sessions WHERE business_day_id=? AND status='open'`, [
            dayId
        ]),
        db.get(`SELECT COUNT(*) AS n FROM drawer_sessions WHERE status='open' AND COALESCE(business_day_id,0)<>?`, [
            dayId
        ])
    ]);
    const items = [
        {
            key: 'multiple_drawers',
            count: Math.max(0, Number(openSessions?.n || 0) - 1),
            label: 'additional open drawer sessions',
            href: '/admin/cash-drawer'
        },
        {
            key: 'foreign_drawers',
            count: Number(foreignSessions?.n || 0),
            label: 'open drawer sessions from another day',
            href: '/admin/cash-drawer'
        }
    ].filter((item)=>item.count > 0);
    return {
        canCloseNormally: items.length === 0,
        items,
        openDrawerSessions: Number(openSessions?.n || 0)
    };
}
async function businessDaySummary(db, dayOrId) {
    await ensureBusinessDaySchema(db);
    const day = typeof dayOrId === 'object' ? dayOrId : await db.get(`SELECT * FROM business_days WHERE id=?`, [
        dayOrId
    ]);
    if (!day) fail('Business day not found.', 404);
    let closedSnapshot = null;
    if (day.status === 'closed' && day.closing_snapshot) {
        try {
            closedSnapshot = JSON.parse(day.closing_snapshot);
        } catch  {}
    }
    const id = day.id;
    if (!closedSnapshot) await attachDayJournals(db, id);
    const session = await activeStoreSession(db, id) || await latestStoreSession(db, id);
    const cashRange = session ? {
        sql: session.opening_journal_id ? `AND je.id > ? ${session.closed_at ? 'AND je.created_at <= ?' : ''}` : `AND je.created_at >= ? ${session.closed_at ? 'AND je.created_at <= ?' : ''}`,
        params: session.opening_journal_id ? session.closed_at ? [
            session.opening_journal_id,
            session.closed_at
        ] : [
            session.opening_journal_id
        ] : session.closed_at ? [
            session.opened_at,
            session.closed_at
        ] : [
            session.opened_at
        ]
    } : {
        sql: '',
        params: []
    };
    const cashBusinessDayScope = {
        sql: 'AND je.business_day_id=?',
        params: [
            id
        ]
    };
    const [expenses, itemTotals, topItems, cashRows, allDayCashRows, postCloseCashSalesRow, onlineRows, sessionStats, blockers, sessions, retailSales, retailReturns, retailPayments] = await Promise.all([
        safe(db.get(`SELECT COALESCE(SUM(amount),0) AS operating,
      COALESCE(SUM(CASE WHEN LOWER(COALESCE(payment_method,'cash'))='cash' THEN amount ELSE 0 END),0) AS cash,
      COALESCE(SUM(CASE WHEN LOWER(COALESCE(payment_method,'cash'))<>'cash' THEN amount ELSE 0 END),0) AS online
      FROM expenses WHERE business_day_id=? AND LOWER(COALESCE(status,'active'))<>'voided'`, [
            id
        ]), {}),
        safe(db.get(`SELECT COALESCE(SUM(l.quantity),0) AS quantity FROM retail_sale_lines l JOIN retail_sales s ON s.id=l.retail_sale_id
      WHERE s.business_day_id=? AND s.status='COMPLETED'`, [
            id
        ]), {}),
        safe(db.all(`SELECT name, SUM(quantity) AS quantity, COALESCE(SUM(amount),0) AS amount FROM (
      SELECT l.product_name_snapshot || CASE WHEN COALESCE(l.variant_name_snapshot,'') IN ('','Standard') THEN '' ELSE ' · ' || l.variant_name_snapshot END AS name,
             l.quantity AS quantity, l.quantity*l.unit_price AS amount
        FROM retail_sale_lines l JOIN retail_sales s ON s.id=l.retail_sale_id
        WHERE s.business_day_id=? AND s.status='COMPLETED'
      ) items GROUP BY name ORDER BY quantity DESC LIMIT 5`, [
            id
        ]), []),
        db.all(`SELECT COALESCE(je.source_type,'other') AS source_type, je.memo,
      original.source_type AS reversed_source_type,
      COALESCE(SUM(jl.debit),0) AS cash_in, COALESCE(SUM(jl.credit),0) AS cash_out
      FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_id JOIN accounts a ON a.id=jl.account_id
      LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id
      WHERE a.code='1010' ${cashBusinessDayScope.sql}
        ${cashRange.sql}
        AND COALESCE(je.source_type,'') NOT IN ('drawer_open','drawer','opening_cash_movement','opening_cash_alignment','business_day_close')
      GROUP BY COALESCE(je.source_type,'other'), je.memo, original.source_type`, [
            ...cashBusinessDayScope.params,
            ...cashRange.params
        ]),
        db.all(`SELECT COALESCE(je.source_type,'other') AS source_type,
      original.source_type AS reversed_source_type,
      COALESCE(SUM(jl.debit),0) AS cash_in, COALESCE(SUM(jl.credit),0) AS cash_out
      FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_id JOIN accounts a ON a.id=jl.account_id
      LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id
      WHERE je.business_day_id=? AND a.code='1010'
        AND COALESCE(je.source_type,'') NOT IN ('drawer_open','drawer','opening_cash_movement','opening_cash_alignment','business_day_close')
      GROUP BY COALESCE(je.source_type,'other'), original.source_type`, [
            id
        ]),
        session?.closed_at ? db.get(`SELECT COALESCE(SUM(
      CASE WHEN COALESCE(original.source_type,je.source_type,'')='retail_sale'
        THEN jl.debit-jl.credit ELSE 0 END),0) AS amount
      FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_id JOIN accounts a ON a.id=jl.account_id
      LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id
      WHERE je.business_day_id=? AND a.code='1010' AND je.created_at>?`, [
            id,
            session.closed_at
        ]) : Promise.resolve({
            amount: 0
        }),
        db.all(`SELECT a.code, a.name,
      COALESCE(SUM(CASE WHEN je.source_type='reversal' THEN -jl.credit ELSE jl.debit END),0) AS inflow,
      COALESCE(SUM(CASE WHEN je.source_type='reversal' THEN -jl.debit ELSE jl.credit END),0) AS outflow
      FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_id
      LEFT JOIN journal_entries original ON je.source_type='reversal' AND original.id=je.source_id
      JOIN accounts a ON a.id=jl.account_id
      WHERE je.business_day_id=? AND a.code IN ('1020','1100','1110','1120','1130','1140')
      GROUP BY a.code,a.name ORDER BY a.code`, [
            id
        ]),
        db.get(`SELECT COUNT(*) AS sessions, MAX(session_number) AS session_number
      FROM business_day_sessions WHERE business_day_id=?`, [
            id
        ]),
        closingBlockers(db, id),
        listBusinessDaySessions(db, id),
        safe(db.get(`SELECT COUNT(*) AS sales,COALESCE(SUM(grand_total),0) AS gross,COALESCE(SUM(discount_amount),0) AS discounts,
      COALESCE(SUM(tax_amount),0) AS tax,COALESCE(SUM(amount_due),0) AS open_credit
      FROM retail_sales WHERE business_day_id=? AND status='COMPLETED'`, [
            id
        ]), {}),
        safe(db.get(`SELECT COUNT(*) AS returns,COALESCE(SUM(refund_total),0) AS refunds
      FROM retail_returns WHERE business_day_id=? AND status='POSTED'`, [
            id
        ]), {}),
        safe(db.all(`SELECT LOWER(p.method) AS method,COALESCE(SUM(p.amount),0) AS amount
      FROM retail_sale_payments p JOIN retail_sales s ON s.id=p.retail_sale_id
      WHERE s.business_day_id=? AND s.status='COMPLETED' GROUP BY LOWER(p.method)`, [
            id
        ]), [])
    ]);
    const cashBreakdown = {
        opening_cash: round2(session?.opening_cash ?? day.opening_cash),
        cash_collections: 0,
        credit_collections: 0,
        cash_in: 0,
        business_funding_in: 0,
        cash_expenses: 0,
        cash_refunds: 0,
        supplier_payments: 0,
        cash_withdrawals: 0,
        money_exchange_in: 0,
        money_exchange_out: 0,
        void_returns: 0,
        other_cash_out: 0
    };
    for (const row of cashRows || []){
        const source = String(row.source_type || 'other');
        const incoming = round2(row.cash_in);
        const outgoing = round2(row.cash_out);
        if (source === 'retail_sale') cashBreakdown.cash_collections += incoming - outgoing;
        else if (source === 'retail_credit_collection') cashBreakdown.credit_collections += incoming - outgoing;
        else if (source === 'expense') cashBreakdown.cash_expenses += outgoing - incoming;
        else if (source === 'retail_return') cashBreakdown.cash_refunds += outgoing - incoming;
        else if (source === 'supplier_payment') cashBreakdown.supplier_payments += outgoing - incoming;
        else if (source === 'business_funding_use') cashBreakdown.business_funding_in += incoming - outgoing;
        else if (source === 'reversal') {
            const reversedSource = String(row.reversed_source_type || 'other');
            if (reversedSource === 'retail_credit_collection') cashBreakdown.credit_collections += incoming - outgoing;
            else if (reversedSource === 'retail_sale') cashBreakdown.void_returns += outgoing - incoming;
            else if (reversedSource === 'retail_return') cashBreakdown.cash_refunds += outgoing - incoming;
            else if (reversedSource === 'expense') cashBreakdown.cash_expenses += outgoing - incoming;
            else if (reversedSource === 'supplier_payment') cashBreakdown.supplier_payments += outgoing - incoming;
            else if (reversedSource === 'business_funding_use') cashBreakdown.business_funding_in += incoming - outgoing;
            else if (reversedSource === 'cash_movement') {
                if (outgoing > incoming) cashBreakdown.cash_in -= outgoing - incoming;
                else if (incoming > outgoing) cashBreakdown.other_cash_out -= incoming - outgoing;
            } else if (reversedSource === 'exchange') {
                if (outgoing > incoming) cashBreakdown.money_exchange_in -= outgoing - incoming;
                else if (incoming > outgoing) cashBreakdown.money_exchange_out -= incoming - outgoing;
            } else if (incoming > outgoing) cashBreakdown.cash_in += incoming - outgoing;
            else if (outgoing > incoming) cashBreakdown.other_cash_out += outgoing - incoming;
        } else if (source === 'cash_movement') {
            if (incoming > outgoing) cashBreakdown.cash_in += incoming - outgoing;
            else if (outgoing > incoming) cashBreakdown.other_cash_out += outgoing - incoming;
        } else if (source === 'exchange') {
            if (incoming > outgoing) cashBreakdown.money_exchange_in += incoming - outgoing;
            else if (outgoing > incoming) cashBreakdown.money_exchange_out += outgoing - incoming;
        } else {
            if (incoming > outgoing) cashBreakdown.cash_in += incoming - outgoing;
            else if (outgoing > incoming) cashBreakdown.other_cash_out += outgoing - incoming;
        }
    }
    for (const key of Object.keys(cashBreakdown))cashBreakdown[key] = round2(cashBreakdown[key]);
    const movementNet = round2((cashRows || []).reduce((sum, row)=>sum + Number(row.cash_in || 0) - Number(row.cash_out || 0), 0));
    const expectedCash = round2(Number(cashBreakdown.opening_cash || 0) + movementNet);
    if (expectedCash < -0.009) {
        blockers.items.push({
            key: 'negative_expected_cash',
            count: 1,
            label: 'cash-source correction required',
            message: `Expected drawer cash is Rs ${Math.abs(expectedCash).toFixed(2)} below zero. Correct any cash expense or purchase paid from Business Funding / Owner Pocket, or record the missing cash-in.`,
            href: '/admin/expenses'
        });
        blockers.canCloseNormally = false;
    }
    const bucketMethods = {
        cash: 0,
        digital: 0,
        credit: 0
    };
    for (const row of retailPayments || []){
        const bucket = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$scope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paymentBucket"])(row.method);
        if (bucket in bucketMethods) bucketMethods[bucket] += Number(row.amount || 0);
    }
    const methods = {
        cash: round2(bucketMethods.cash),
        online: round2(bucketMethods.digital),
        credit: round2(bucketMethods.credit)
    };
    const dayCashBySource = (allDayCashRows || []).reduce((totals, row)=>{
        const source = String(row.source_type || 'other');
        const effectiveSource = source === 'reversal' ? String(row.reversed_source_type || 'other') : source;
        const net = Number(row.cash_in || 0) - Number(row.cash_out || 0);
        if (effectiveSource === 'retail_sale') totals.sales += net;
        else if (effectiveSource === 'retail_credit_collection') totals.credit += net;
        return totals;
    }, {
        sales: 0,
        credit: 0
    });
    const dayCreditCollections = round2(dayCashBySource.credit);
    const dayCashSales = round2(dayCashBySource.sales);
    const cashSalesOutsideSession = round2(dayCashSales - Number(cashBreakdown.cash_collections || 0));
    const postCloseCashSales = round2(postCloseCashSalesRow?.amount);
    const earlierSessionCashSales = round2(cashSalesOutsideSession - postCloseCashSales);
    const totalCollected = round2(methods.cash + methods.online);
    const itemsSold = Number(itemTotals?.quantity || 0);
    const refundTotal = round2(retailReturns?.refunds);
    const summary = {
        business_day: day,
        retail: {
            completed_sales: Number(retailSales?.sales || 0),
            gross_sales: round2(retailSales?.gross),
            discounts: round2(retailSales?.discounts),
            tax: round2(retailSales?.tax),
            open_credit: round2(retailSales?.open_credit),
            posted_returns: Number(retailReturns?.returns || 0),
            refunds: refundTotal,
            net_sales: round2(Number(retailSales?.gross || 0) - refundTotal),
            payments: (retailPayments || []).map((row)=>({
                    method: row.method,
                    amount: round2(row.amount)
                }))
        },
        store_session: session || null,
        sales: {
            items_sold: itemsSold
        },
        collections: {
            methods,
            cash: methods.cash,
            cash_sales: dayCashSales,
            cash_credit_collections: dayCreditCollections,
            online: methods.online,
            credit_sales: methods.credit,
            total_collected: totalCollected,
            refunds: refundTotal,
            void_returns: round2(cashBreakdown.void_returns),
            net_collected: round2(totalCollected - refundTotal)
        },
        cash: {
            expected_cash: expectedCash,
            breakdown: cashBreakdown,
            ledger_movement: movementNet,
            scope: session ? 'store_session' : 'business_day',
            session_number: Number(session?.session_number || sessionStats?.session_number || 0),
            session_count: Number(sessionStats?.sessions || 0),
            business_day_cash_sales: dayCashSales,
            cash_sales_outside_session: cashSalesOutsideSession,
            earlier_session_cash_sales: earlierSessionCashSales,
            post_close_cash_sales: postCloseCashSales
        },
        sessions: sessions || [],
        online: (onlineRows || []).map((row)=>({
                ...row,
                inflow: round2(row.inflow),
                outflow: round2(row.outflow),
                net: round2(Number(row.inflow) - Number(row.outflow))
            })),
        outflows: {
            operating_expenses: round2(expenses?.operating),
            cash_expenses: round2(expenses?.cash),
            online_expenses: round2(expenses?.online),
            refunds: refundTotal,
            cash_void_returns: round2(cashBreakdown.void_returns)
        },
        operations: {
            top_items: (topItems || []).map((row)=>({
                    ...row,
                    quantity: Number(row.quantity || 0),
                    amount: round2(row.amount)
                }))
        },
        blockers
    };
    if (!closedSnapshot) return summary;
    const adjustment = await db.get(`SELECT COUNT(DISTINCT r.id) AS entries,
            COALESCE(SUM(jl.debit-jl.credit),0) AS cash_delta
     FROM journal_entries r
     LEFT JOIN journal_entries original ON original.id=r.source_id
     JOIN journal_lines jl ON jl.journal_id=r.id
     JOIN accounts a ON a.id=jl.account_id
     WHERE a.code='1010' AND (
       (r.source_type='reversal' AND original.business_day_id=?
         AND (COALESCE(r.business_day_id,0)<>? OR r.created_at>?))
       OR
       (r.source_type IN ('expense','expense_payment_method_correction','expense_edit_correction')
         AND r.business_day_id=? AND r.created_at>?)
     )`, [
        day.id,
        day.id,
        day.closed_at,
        day.id,
        day.closed_at
    ]).catch(()=>({
            entries: 0,
            cash_delta: 0
        }));
    const originalExpected = round2(closedSnapshot?.cash?.expected_cash ?? summary.cash.expected_cash);
    const cashDelta = round2(adjustment?.cash_delta);
    const adjustedExpected = round2(originalExpected + cashDelta);
    const counted = closedSnapshot?.reconciliation?.counted_cash ?? day.counted_cash;
    return {
        ...summary,
        cash: {
            ...summary.cash,
            original_expected_cash: originalExpected,
            adjusted_expected_cash: adjustedExpected
        },
        post_close_adjustments: {
            entries: Number(adjustment?.entries || 0),
            cash_delta: cashDelta
        },
        reconciliation: {
            ...closedSnapshot.reconciliation,
            original_difference: closedSnapshot?.reconciliation?.difference ?? day.cash_difference,
            adjusted_difference: counted == null ? null : round2(Number(counted) - adjustedExpected)
        }
    };
}
async function closeBusinessDay(db, data, actor, { force = false, now = new Date() } = {}) {
    if (force && actor?.role !== 'admin') fail('Only administrators can force close.', 403);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$cash$2d$closing$2d$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["assertCashClosingAllowed"])(actor, now);
    await ensureBusinessDaySchema(db);
    const counted = round2(data.counted_cash);
    if (data.counted_cash === '' || data.counted_cash == null || counted < 0) fail('Enter the physical cash counted in the drawer.');
    const cashDenominations = normalizeCashDenominations(data.cash_denominations, counted);
    const reason = String(data.force_close_reason || '').trim();
    if (force && !reason) fail('A reason is required to force close the business day.');
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const day = await tx.get(`SELECT * FROM business_days WHERE status='open' ORDER BY id DESC LIMIT 1${lock}`);
        if (!day) fail('There is no open business day to close.', 409);
        const session = await activeStoreSession(tx, day.id);
        if (!session) fail('There is no open store session to close.', 409, {
            code: 'store_session_closed',
            business_day_id: day.id
        });
        const summary = await businessDaySummary(tx, day);
        if (!force && !summary.blockers.canCloseNormally) {
            fail('Resolve the open shop activity before closing normally.', 409, {
                code: 'business_day_blocked',
                blockers: summary.blockers
            });
        }
        const expected = round2(summary.cash.expected_cash);
        const difference = round2(counted - expected);
        const closingNote = String(data.closing_note || '').trim();
        if (Math.abs(difference) >= 0.01 && !closingNote) {
            fail('A closing note is required when counted cash does not match expected cash.', 422, {
                code: 'closing_note_required',
                expected_cash: expected,
                counted_cash: counted,
                cash_difference: difference
            });
        }
        const snapshot = {
            ...summary,
            reconciliation: {
                expected_cash: expected,
                counted_cash: counted,
                difference,
                cash_denominations: cashDenominations
            }
        };
        // Align ledger cash to the physical count so GL, drawer, and P&L stay in sync.
        const openSessions = await tx.all(`SELECT * FROM drawer_sessions WHERE business_day_id=? AND status='open' ORDER BY id`, [
            day.id
        ]);
        const drawerSession = openSessions.length === 1 ? openSessions[0] : null;
        if (drawerSession) {
            await tx.run(`UPDATE drawer_sessions SET status='closed', expected_amount=?, counted_amount=?, difference=?,
        closed_by=?, closed_at=CURRENT_TIMESTAMP, note=COALESCE(?,note) WHERE id=?`, [
                expected,
                counted,
                difference,
                actor?.id || null,
                String(data.closing_note || '').trim() || null,
                drawerSession.id
            ]);
        }
        if (Math.abs(difference) >= 0.01) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAccountingSchema"])(tx);
            const drawerId = drawerSession?.drawer_id || (await tx.get(`SELECT drawer_id FROM drawer_sessions WHERE business_day_id=? ORDER BY opened_at,id LIMIT 1`, [
                day.id
            ]))?.drawer_id || null;
            const abs = Math.abs(difference);
            const cashLine = difference > 0 ? {
                code: '1010',
                debit: abs,
                credit: 0,
                drawer_id: drawerId
            } : {
                code: '1010',
                debit: 0,
                credit: abs,
                drawer_id: drawerId
            };
            const varianceLine = difference > 0 ? {
                code: '5060',
                debit: 0,
                credit: abs
            } : {
                code: '5060',
                debit: abs,
                credit: 0
            };
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
                entry_date: businessDateKey(day.business_date),
                memo: `Business day close ${day.business_date} — cash ${difference > 0 ? 'over' : 'short'}`,
                source_type: 'business_day_close',
                source_id: session.id,
                external_ref: `business-day-close:${day.id}:${session.id}`,
                created_by: actor?.id || null,
                business_day_id: day.id,
                lines: [
                    cashLine,
                    varianceLine
                ]
            });
        }
        await tx.run(`UPDATE business_day_sessions SET status='closed', closed_at=CURRENT_TIMESTAMP, closed_by=?,
      expected_cash=?, counted_cash=?, cash_difference=?, closing_note=?, force_closed=?, force_close_reason=?,
      closing_snapshot=?, updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='open'`, [
            actor?.id || null,
            expected,
            counted,
            difference,
            String(data.closing_note || '').trim() || null,
            force ? 1 : 0,
            force ? reason : null,
            json(snapshot),
            session.id
        ]);
        await tx.run(`UPDATE business_days SET expected_cash=?, counted_cash=?, cash_difference=?,
      closing_note=?, force_closed=?, force_close_reason=?, closing_snapshot=?, updated_at=CURRENT_TIMESTAMP
      WHERE id=? AND status='open'`, [
            expected,
            counted,
            difference,
            String(data.closing_note || '').trim() || null,
            force ? 1 : 0,
            force ? reason : null,
            json(snapshot),
            day.id
        ]);
        await writeAudit(tx, day, force ? 'store_session_force_closed' : 'store_session_closed', actor, {
            previous: {
                status: 'open'
            },
            next: {
                status: 'closed',
                session_number: session.session_number,
                expected_cash: expected,
                counted_cash: counted,
                cash_difference: difference
            },
            reason: force ? reason : null,
            detail: {
                blockers: summary.blockers.items,
                cash_denominations: cashDenominations
            }
        });
        return {
            ...snapshot,
            business_day: {
                ...day,
                expected_cash: expected,
                counted_cash: counted,
                cash_difference: difference,
                force_closed: force ? 1 : 0,
                force_close_reason: force ? reason : null
            },
            store_session: {
                ...session,
                status: 'closed',
                closed_at: new Date().toISOString(),
                closed_by: actor?.id || null,
                expected_cash: expected,
                counted_cash: counted,
                cash_difference: difference,
                closing_note: closingNote || null,
                force_closed: force ? 1 : 0,
                force_close_reason: force ? reason : null
            }
        };
    });
}
async function listBusinessDays(db, { page = 1, pageSize = 25 } = {}) {
    await ensureBusinessDaySchema(db);
    const p = Math.max(1, Number(page) || 1);
    const size = Math.min(100, Math.max(10, Number(pageSize) || 25));
    const total = Number((await db.get(`SELECT COUNT(*) AS n FROM business_days`))?.n || 0);
    const rows = await db.all(`SELECT bd.*,
      COALESCE(s.opened_at,bd.opened_at) AS opened_at,
      COALESCE(s.closed_at,bd.closed_at) AS closed_at,
      COALESCE(s.opening_cash,bd.opening_cash) AS opening_cash,
      COALESCE(s.expected_cash,bd.expected_cash) AS expected_cash,
      COALESCE(s.counted_cash,bd.counted_cash) AS counted_cash,
      COALESCE(s.cash_difference,bd.cash_difference) AS cash_difference,
      COALESCE(s.closing_note,bd.closing_note) AS closing_note,
      COALESCE(s.closing_snapshot,bd.closing_snapshot) AS closing_snapshot,
      COALESCE(sou.full_name,ou.full_name) AS opened_by_name,
      COALESCE(scu.full_name,cu.full_name) AS closed_by_name
    FROM business_days bd
    LEFT JOIN business_day_sessions s ON s.business_day_id=bd.id
      AND s.session_number=(SELECT MAX(s2.session_number) FROM business_day_sessions s2 WHERE s2.business_day_id=bd.id)
    LEFT JOIN users ou ON ou.id=bd.opened_by LEFT JOIN users cu ON cu.id=bd.closed_by
    LEFT JOIN users sou ON sou.id=s.opened_by LEFT JOIN users scu ON scu.id=s.closed_by
    ORDER BY bd.business_date DESC, bd.id DESC LIMIT ${size} OFFSET ${(p - 1) * size}`);
    return {
        rows,
        pagination: {
            page: p,
            pageSize: size,
            total,
            totalPages: Math.max(1, Math.ceil(total / size))
        }
    };
}
async function businessDayDetail(db, id) {
    await ensureBusinessDaySchema(db);
    const day = await db.get(`SELECT bd.*, ou.full_name AS opened_by_name, cu.full_name AS closed_by_name
    FROM business_days bd LEFT JOIN users ou ON ou.id=bd.opened_by LEFT JOIN users cu ON cu.id=bd.closed_by WHERE bd.id=?`, [
        id
    ]);
    if (!day) fail('Business day not found.', 404);
    const [summary, audit, latestSession] = await Promise.all([
        businessDaySummary(db, day),
        db.all(`SELECT a.*, u.full_name AS actor_full_name FROM business_day_audit a LEFT JOIN users u ON u.id=a.actor_id
      WHERE a.business_day_id=? ORDER BY a.created_at DESC,a.id DESC`, [
            id
        ]),
        latestStoreSession(db, day.id)
    ]);
    // businessDaySummary recomputes live figures and has no reconciliation field;
    // the counted cash + note breakdown recorded at close time only exist in the
    // snapshot. Prefer the latest session because older day finalization code
    // could replace the day-level snapshot while leaving the session copy safe.
    const closingSnapshot = latestSession?.closing_snapshot || day.closing_snapshot;
    if (closingSnapshot) {
        try {
            const reconciliation = JSON.parse(closingSnapshot)?.reconciliation;
            if (reconciliation) summary.reconciliation = reconciliation;
        } catch  {}
    }
    return {
        day: latestSession ? {
            ...day,
            opened_at: latestSession.opened_at || day.opened_at,
            closed_at: latestSession.closed_at || day.closed_at,
            opened_by_name: latestSession.opened_by_name || day.opened_by_name,
            closed_by_name: latestSession.closed_by_name || day.closed_by_name,
            opening_cash: latestSession.opening_cash ?? day.opening_cash,
            expected_cash: latestSession.expected_cash ?? day.expected_cash,
            counted_cash: latestSession.counted_cash ?? day.counted_cash,
            cash_difference: latestSession.cash_difference ?? day.cash_difference
        } : day,
        summary,
        audit
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/scheduled-cash-counts.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CASH_COUNT_DENOMINATIONS",
    ()=>CASH_COUNT_DENOMINATIONS,
    "ensureScheduledCashCountSchema",
    ()=>ensureScheduledCashCountSchema,
    "listScheduledCashCounts",
    ()=>listScheduledCashCounts,
    "scheduledCashCountStatus",
    ()=>scheduledCashCountStatus,
    "submitScheduledCashCount",
    ()=>submitScheduledCashCount
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/time-utils.js [app-route] (ecmascript)");
;
;
;
;
const CASH_COUNT_DENOMINATIONS = [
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
const VALID_TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const round2 = (value)=>Math.round((Number(value) || 0) * 100) / 100;
const fail = (message, status = 400, extra = {})=>{
    throw Object.assign(new Error(message), {
        status,
        ...extra
    });
};
async function ensureScheduledCashCountSchema(db) {
    if (db.driver === 'postgres') {
        const ready = await db.get(`SELECT to_regclass('public.scheduled_cash_counts') AS table_name`);
        if (!ready?.table_name) {
            fail('Scheduled cash count schema is not installed. Run npm run db:migrate.', 503, {
                code: 'schema_missing',
                expose: true
            });
        }
        return;
    }
    const pk = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serialPkSql"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS scheduled_cash_counts (
    ${pk}, count_date TEXT NOT NULL, scheduled_time TEXT NOT NULL,
    cashier_id INTEGER NOT NULL, business_day_id INTEGER,
    counted_cash REAL NOT NULL, expected_cash REAL NOT NULL, cash_difference REAL NOT NULL,
    denominations TEXT NOT NULL, expected_breakdown TEXT,
    submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(count_date, cashier_id)
  )`);
    await db.run(`CREATE INDEX IF NOT EXISTS idx_scheduled_cash_counts_date ON scheduled_cash_counts(count_date, submitted_at)`);
    await db.run(`CREATE INDEX IF NOT EXISTS idx_scheduled_cash_counts_cashier ON scheduled_cash_counts(cashier_id, count_date)`);
}
async function countSettings(db) {
    const rows = await db.all(`SELECT setting_key, setting_value FROM system_settings
    WHERE setting_key IN ('cashier_cash_count_schedule_enabled','cashier_cash_count_time')`).catch(()=>[]);
    const settings = Object.fromEntries((rows || []).map((row)=>[
            row.setting_key,
            row.setting_value
        ]));
    const enabled = ![
        'false',
        '0',
        'off',
        'no'
    ].includes(String(settings.cashier_cash_count_schedule_enabled ?? 'false').toLowerCase());
    const candidate = String(settings.cashier_cash_count_time || '14:00');
    return {
        enabled,
        scheduledTime: VALID_TIME.test(candidate) ? candidate : '14:00'
    };
}
async function scheduledCashCountStatus(db, user, now = new Date()) {
    const countDate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateString"])(now);
    // This is a cashier drawer control, not a store-wide operational lock.
    // Bypass before touching settings/schema so every other role's work
    // remains available even if the cash-count subsystem is unavailable.
    if (user?.role !== 'cashier') {
        return {
            enabled: false,
            due: false,
            completed: false,
            scheduledTime: null,
            countDate,
            timeZone: 'Asia/Kathmandu'
        };
    }
    await ensureScheduledCashCountSchema(db);
    const { enabled, scheduledTime } = await countSettings(db);
    if (!enabled) {
        return {
            enabled,
            due: false,
            completed: false,
            scheduledTime,
            countDate,
            timeZone: 'Asia/Kathmandu'
        };
    }
    const completed = await db.get(`SELECT id, counted_cash, submitted_at FROM scheduled_cash_counts WHERE cashier_id=? AND count_date=?`, [
        user.id,
        countDate
    ]);
    const due = !completed && (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$time$2d$utils$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getNepaliDateTime"])(now).slice(11, 16) >= scheduledTime;
    return {
        enabled,
        due,
        completed: !!completed,
        scheduledTime,
        countDate,
        timeZone: 'Asia/Kathmandu',
        submission: completed ? {
            id: completed.id,
            countedCash: round2(completed.counted_cash),
            submittedAt: completed.submitted_at
        } : null
    };
}
function normalizeDenominations(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) fail('Enter the quantity for each cash denomination.');
    const counts = {};
    let total = 0;
    for (const denomination of CASH_COUNT_DENOMINATIONS){
        const raw = input[denomination] ?? input[String(denomination)] ?? 0;
        const quantity = raw === '' ? 0 : Number(raw);
        if (!Number.isInteger(quantity) || quantity < 0 || quantity > 100000) {
            fail(`Enter a whole, non-negative quantity for Rs ${denomination}.`);
        }
        counts[denomination] = quantity;
        total += denomination * quantity;
    }
    return {
        counts,
        total: round2(total)
    };
}
async function submitScheduledCashCount(db, user, input, now = new Date()) {
    if (user?.role !== 'cashier') fail('Only a cashier can submit the scheduled drawer count.', 403);
    const status = await scheduledCashCountStatus(db, user, now);
    if (!status.enabled) fail('Scheduled cash counting is not enabled.', 409);
    if (status.completed) fail('Today\'s scheduled cash count has already been submitted.', 409, {
        code: 'cash_count_completed'
    });
    if (!status.due) fail(`The cash count is available at ${status.scheduledTime} Nepal time.`, 409, {
        code: 'cash_count_not_due'
    });
    const { counts, total } = normalizeDenominations(input?.denominations);
    const day = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentBusinessDay"])(db);
    const summary = day ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["businessDaySummary"])(db, day) : null;
    const expected = round2(summary?.cash?.expected_cash || 0);
    const difference = round2(total - expected);
    const expectedBreakdown = summary ? {
        cash: summary.cash,
        collections: summary.collections,
        outflows: summary.outflows,
        businessDate: day.business_date,
        businessDayStatus: day.status
    } : {
        cash: {
            expected_cash: 0,
            breakdown: {
                opening_cash: 0
            },
            ledger_movement: 0
        },
        note: 'No open business day existed when this count was submitted.'
    };
    try {
        const inserted = await db.run(`INSERT INTO scheduled_cash_counts
      (count_date, scheduled_time, cashier_id, business_day_id, counted_cash, expected_cash,
       cash_difference, denominations, expected_breakdown)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
            status.countDate,
            status.scheduledTime,
            user.id,
            day?.id || null,
            total,
            expected,
            difference,
            JSON.stringify(counts),
            JSON.stringify(expectedBreakdown)
        ]);
        return {
            id: inserted.lastInsertRowid,
            countDate: status.countDate,
            countedCash: total,
            submittedAt: new Date().toISOString()
        };
    } catch (error) {
        if (/unique|duplicate/i.test(String(error?.message || ''))) {
            fail('Today\'s scheduled cash count has already been submitted.', 409, {
                code: 'cash_count_completed'
            });
        }
        throw error;
    }
}
const parseJson = (value, fallback)=>{
    try {
        return value ? JSON.parse(value) : fallback;
    } catch  {
        return fallback;
    }
};
async function listScheduledCashCounts(db, { page = 1, pageSize = 30, date = '' } = {}) {
    await ensureScheduledCashCountSchema(db);
    const p = Math.max(1, Number(page) || 1);
    const size = Math.min(100, Math.max(10, Number(pageSize) || 30));
    const where = date ? 'WHERE c.count_date=?' : '';
    const params = date ? [
        date
    ] : [];
    const total = Number((await db.get(`SELECT COUNT(*) AS n FROM scheduled_cash_counts c ${where}`, params))?.n || 0);
    const rows = await db.all(`SELECT c.*, u.full_name AS cashier_name, u.username AS cashier_username,
      bd.business_date
    FROM scheduled_cash_counts c
    JOIN users u ON u.id=c.cashier_id
    LEFT JOIN business_days bd ON bd.id=c.business_day_id
    ${where}
    ORDER BY c.count_date DESC, c.submitted_at DESC, c.id DESC
    LIMIT ${size} OFFSET ${(p - 1) * size}`, params);
    return {
        rows: rows.map((row)=>({
                id: row.id,
                countDate: String(row.count_date || '').slice(0, 10),
                scheduledTime: row.scheduled_time,
                submittedAt: row.submitted_at,
                cashier: row.cashier_name || row.cashier_username || `Cashier #${row.cashier_id}`,
                businessDayId: row.business_day_id,
                businessDate: row.business_date ? String(row.business_date).slice(0, 10) : null,
                countedCash: round2(row.counted_cash),
                expectedCash: round2(row.expected_cash),
                difference: round2(row.cash_difference),
                denominations: parseJson(row.denominations, {}),
                expectedBreakdown: parseJson(row.expected_breakdown, {})
            })),
        pagination: {
            page: p,
            pageSize: size,
            total,
            totalPages: Math.max(1, Math.ceil(total / size))
        }
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/api-guard.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/**
 * Shared API authentication / authorization helpers.
 */ __turbopack_context__.s([
    "extractBearerToken",
    ()=>extractBearerToken,
    "goneLegacy",
    ()=>goneLegacy,
    "handleRouteError",
    ()=>handleRouteError,
    "jsonError",
    ()=>jsonError,
    "requireAuth",
    ()=>requireAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2f$auth$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/auth/auth.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/logger.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$csrf$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/csrf.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/permissions.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$cash$2d$closing$2d$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/cash-closing-policy.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$scheduled$2d$cash$2d$counts$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/scheduled-cash-counts.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2f$auth$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$csrf$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2f$auth$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$csrf$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
const authService = new __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2f$auth$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["AuthService"]();
function extractBearerToken(request) {
    const header = request.headers.get('authorization') || '';
    if (header.toLowerCase().startsWith('bearer ')) {
        return header.slice(7).trim();
    }
    // Cookie fallback (production cookie sessions)
    const cookie = request.headers.get('cookie') || '';
    const match = cookie.match(/(?:^|;\s*)pos_session=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
}
async function requireAuth(request, { roles = null, permission = null, anyPermissions = null, csrf = null } = {}) {
    const method = (request.method || 'GET').toUpperCase();
    const needsCsrf = csrf === true || csrf !== false && ![
        'GET',
        'HEAD',
        'OPTIONS'
    ].includes(method);
    if (needsCsrf) {
        const csrfError = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$csrf$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["assertCsrf"])(request);
        if (csrfError) return {
            error: csrfError
        };
    }
    const token = extractBearerToken(request);
    if (!token) {
        return {
            error: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["clientError"])('Please sign in again to continue.'), {
                status: 401
            })
        };
    }
    const user = await authService.verifySession(token);
    if (!user) {
        return {
            error: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["clientError"])('Please sign in again to continue.'), {
                status: 401
            })
        };
    }
    const specialist = [
        'inventory_staff',
        'purchasing_staff',
        'accountant',
        'manager'
    ].includes(user.role);
    const capabilityGatedStaffRoute = specialist && roles?.includes('cashier') && (permission || anyPermissions?.length);
    if (roles && roles.length && !roles.includes(user.role) && user.role !== 'admin' && !capabilityGatedStaffRoute) {
        return {
            error: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["clientError"])('You do not have access to this action.'), {
                status: 403
            })
        };
    }
    if (permission) {
        if (__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DYNAMIC_PERMISSION_KEYS"].has(permission)) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensurePermissionCache"])(authService.db);
        if (!authService.hasPermission(user.role, permission)) {
            return {
                error: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["clientError"])('You do not have access to this action.'), {
                    status: 403
                })
            };
        }
    }
    if (anyPermissions?.length) {
        if (anyPermissions.some((key)=>__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DYNAMIC_PERMISSION_KEYS"].has(key))) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensurePermissionCache"])(authService.db);
        }
        if (!anyPermissions.some((key)=>authService.hasPermission(user.role, key))) {
            return {
                error: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["clientError"])('You do not have access to this action.'), {
                    status: 403
                })
            };
        }
    }
    const pathname = new URL(request.url).pathname;
    if (user.role === 'cashier' && pathname.startsWith('/api/admin/')) {
        const readOnlyPosDependency = [
            'GET',
            'HEAD'
        ].includes(method) && /^\/api\/admin\/(settings|products)(\/|$)/.test(pathname);
        const emergencyWorkspaceApi = /^\/api\/admin\/cash-counts(\/|$)/.test(pathname) || [
            'GET',
            'HEAD'
        ].includes(method) && /^\/api\/admin\/(dashboard|business-days)(\/|$)/.test(pathname);
        if (!readOnlyPosDependency && !emergencyWorkspaceApi) {
            const cashCount = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$scheduled$2d$cash$2d$counts$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["scheduledCashCountStatus"])(authService.db, user);
            if (cashCount.due) {
                return {
                    error: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        error: 'Complete the scheduled drawer cash count to continue. Dashboard and POS remain available.',
                        code: 'cash_count_required',
                        cashCount: {
                            due: true,
                            scheduledTime: cashCount.scheduledTime,
                            countDate: cashCount.countDate,
                            timeZone: cashCount.timeZone
                        }
                    }, {
                        status: 423
                    })
                };
            }
        }
    }
    if (/^\/api\/admin\/(dashboard|reports|business-days|cash-drawer|ledger|accounts|finance-dashboard|financial-reports|summary-report)(\/|$)/.test(pathname)) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$cash$2d$closing$2d$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["refreshCashClosingConfig"])(authService.db);
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$cash$2d$closing$2d$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["guardReconciliationRead"])(request, user);
    return {
        user,
        token
    };
}
function jsonError(message, status = 400, extra = {}) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: message,
        ...extra
    }, {
        status
    });
}
function handleRouteError(error, fallback = 'Request failed. Please try again.') {
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].error('api_error', {
        message: error?.message,
        code: error?.code,
        status: error?.status,
        stack: error?.stack
    });
    const status = error?.status && Number.isInteger(error.status) ? error.status : 500;
    /*
   * Masking every 5xx message protects the ones that leak internals, but it
   * also swallowed the few that are the ONLY useful thing we can say — a
   * "schema is not installed, run migration NNN" 503 reached the operator as
   * "Failed to load designations", which names neither the cause nor the fix.
   * An error may opt out by carrying `expose: true`, which is only set on
   * messages written FOR the operator and containing no internals.
   */ const exposed = error?.expose === true;
    const message = !exposed && (status >= 500 || /sqlite|postgres|constraint|pragma|undefined/i.test(String(error?.message || ''))) ? fallback : error.message || fallback;
    // Errors thrown as Object.assign(new Error(msg), {status, code, ...extra}) carry
    // machine-readable fields (code, business_day_id, blockers, ...) the client needs
    // to branch on (e.g. a stale business day vs. a missing store session).
    const extra = {};
    if (status < 500 || exposed) {
        for (const key of Object.keys(error || {})){
            if (key !== 'status' && key !== 'expose') extra[key] = error[key];
        }
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["clientError"])(message.replace(/\s*\(have\s+-?[\d.,]+\)/gi, '')),
        ...extra
    }, {
        status: status >= 400 && status < 600 ? status : 500
    });
}
function goneLegacy(feature = 'This endpoint') {
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: `${feature} was removed from this production build. Use the shop POS APIs instead.`,
        code: 'legacy_removed'
    }, {
        status: 410
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/suppliers.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Supplier master: the table every goods receipt, purchase order and return
 * points at, plus find-or-create and the paged list the Purchases screens use.
 */ __turbopack_context__.s([
    "ensureSupplierSchema",
    ()=>ensureSupplierSchema,
    "listSuppliers",
    ()=>listSuppliers,
    "normalizeName",
    ()=>normalizeName,
    "resolveSupplier",
    ()=>resolveSupplier
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/paginate.js [app-route] (ecmascript)");
;
;
function normalizeName(name = '') {
    return String(name).toLowerCase().replace(/\s+/g, ' ').trim();
}
async function ensureSupplierSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      normalized_name TEXT NOT NULL UNIQUE,
      phone TEXT, email TEXT, address TEXT, notes TEXT,
      is_archived INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
}
async function resolveSupplier(db, name, extra = {}) {
    const clean = String(name || '').trim();
    if (!clean) return null;
    const key = normalizeName(clean);
    const existing = await db.get(`SELECT * FROM suppliers WHERE normalized_name = ?`, [
        key
    ]);
    if (existing) return existing;
    await db.run(`INSERT INTO suppliers (name, normalized_name, phone, email, address, notes)
     VALUES (?, ?, ?, ?, ?, ?)`, [
        clean,
        key,
        extra.phone || null,
        extra.email || null,
        extra.address || null,
        extra.notes || null
    ]);
    return db.get(`SELECT * FROM suppliers WHERE normalized_name = ?`, [
        key
    ]);
}
const SUPPLIER_SORTS = {
    name: 's.name',
    phone: 's.phone',
    email: 's.email',
    created_at: 's.created_at'
};
const SUPPLIER_SEARCH_COLUMNS = [
    's.name',
    's.phone',
    's.email',
    's.address',
    's.notes'
];
async function listSuppliers(db, { includeArchived = false, page = 1, pageSize = 50, exportAll = false, sort = '', dir = 'ASC', search = '' } = {}) {
    const conditions = [
        includeArchived ? '1=1' : 'COALESCE(s.is_archived, 0) = 0'
    ];
    const params = [];
    const searchClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildSearch"])(search, SUPPLIER_SEARCH_COLUMNS);
    if (searchClause.clause) {
        conditions.push(searchClause.clause);
        params.push(...searchClause.params);
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paginateQuery"])(db, {
        columns: `s.*,
      (SELECT COUNT(*) FROM goods_receipts g WHERE g.supplier_id = s.id AND g.status = 'POSTED') AS purchase_count,
      (SELECT COALESCE(SUM(l.net_amount), 0) FROM goods_receipt_lines l
        JOIN goods_receipts g ON g.id = l.goods_receipt_id
        WHERE g.supplier_id = s.id AND g.status = 'POSTED') AS total_spend,
      (SELECT MAX(g.posted_at) FROM goods_receipts g WHERE g.supplier_id = s.id AND g.status = 'POSTED') AS last_purchase_at`,
        from: 'suppliers s',
        where: conditions.join(' AND '),
        params,
        orderBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveOrderBy"])(sort, dir, SUPPLIER_SORTS, 'name', 's.id'),
        page,
        pageSize,
        exportAll
    });
}
}),
"[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Monetary allocation uses integer cents and thousandths of a stock unit. */ __turbopack_context__.s([
    "allocateValue",
    ()=>allocateValue,
    "cents",
    ()=>cents,
    "money",
    ()=>money,
    "movementTotal",
    ()=>movementTotal,
    "proportionalValue",
    ()=>proportionalValue,
    "summarizeMovements",
    ()=>summarizeMovements,
    "units",
    ()=>units
]);
function scaled(value, digits) {
    let text = String(value ?? 0);
    if (/e/i.test(text)) text = Number(value).toFixed(12);
    const match = /^(-?)(\d+)(?:\.(\d*))?$/.exec(text);
    if (!match) throw new Error('Invalid inventory monetary/quantity value');
    const fraction = (match[3] || '').padEnd(digits + 1, '0');
    let result = BigInt(match[2]) * 10n ** BigInt(digits) + BigInt(fraction.slice(0, digits) || 0);
    if (Number(fraction[digits]) >= 5) result++;
    if (match[1]) result = -result;
    if (result > BigInt(Number.MAX_SAFE_INTEGER) || result < -BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Inventory amount exceeds safe range');
    return result;
}
const cents = (value)=>scaled(value, 2);
const units = (value)=>scaled(value, 3);
const money = (value)=>Number(value) / 100;
function proportionalValue(total, part, whole, { floor = false } = {}) {
    const value = cents(total), numerator = units(part), denominator = units(whole);
    if (value < 0n || numerator < 0n || denominator <= 0n || numerator > denominator) throw new Error('Invalid inventory allocation');
    return money((value * numerator + (floor ? 0n : denominator / 2n)) / denominator);
}
function allocateValue(total, quantities) {
    const weights = quantities.map(units);
    if (weights.some((q)=>q < 0n)) throw new Error('Negative allocation quantity');
    const whole = weights.reduce((sum, q)=>sum + q, 0n);
    if (whole <= 0n) throw new Error('Allocation needs positive quantity');
    const value = cents(total);
    if (value < 0n) throw new Error('Negative inventory value');
    let cumulative = 0n, allocated = 0n;
    return weights.map((q)=>{
        cumulative += q;
        const target = value * cumulative / whole;
        const result = target - allocated;
        allocated = target;
        return money(result);
    });
}
function movementTotal(applied) {
    return money(applied.reduce((sum, entry)=>sum + cents(entry.movement.total_cost || 0), 0n));
}
function summarizeMovements(applied) {
    const total = movementTotal(applied);
    const quantity = applied.reduce((sum, row)=>sum + Math.abs(Number(row.movement.quantity)), 0);
    return {
        ...applied[0],
        movement: {
            ...applied[0].movement,
            total_cost: total,
            unit_cost: quantity ? total / quantity : 0
        }
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/inventory-valuation-view.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Read-only allocation of the global SKU pool in stable location/balance order.
__turbopack_context__.s([
    "inventoryValuationView",
    ()=>inventoryValuationView
]);
const inventoryValuationView = `CREATE VIEW IF NOT EXISTS inventory_balance_valuation AS
SELECT b.*,CASE WHEN b.pool_quantity>0 THEN
  (FLOOR(ROUND(COALESCE(c.carrying_value,0)*100,0)*ROUND(b.cumulative_quantity*1000,0)/ROUND(b.pool_quantity*1000,0))
  -FLOOR(ROUND(COALESCE(c.carrying_value,0)*100,0)*ROUND((b.cumulative_quantity-b.quantity_on_hand)*1000,0)/ROUND(b.pool_quantity*1000,0)))/100.0
  ELSE 0 END AS allocated_value
FROM (SELECT ib.*,
  SUM(quantity_on_hand) OVER (PARTITION BY variant_id) AS pool_quantity,
  SUM(quantity_on_hand) OVER (PARTITION BY variant_id ORDER BY location_id,id ROWS UNBOUNDED PRECEDING) AS cumulative_quantity
  FROM inventory_balances ib) b
LEFT JOIN inventory_costs c ON c.variant_id=b.variant_id`;
}),
"[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Retail inventory: variant + location + batch stock.
 *
 * inventory_locations, inventory_batches, inventory_balances (current state)
 * and inventory_movements (audit ledger) — see the schema migration. Expiry-tracked
 * batches and more than one stockroom are both supported.
 *
 * Every exported mutator here never opens its own transaction. Callers wrap
 * in db.transaction().
 */ __turbopack_context__.s([
    "MOVEMENT_TYPES",
    ()=>MOVEMENT_TYPES,
    "TRACKING_MODES",
    ()=>TRACKING_MODES,
    "adjustStock",
    ()=>adjustStock,
    "createLocation",
    ()=>createLocation,
    "ensureRetailInventorySchema",
    ()=>ensureRetailInventorySchema,
    "getAvailableStock",
    ()=>getAvailableStock,
    "getDefaultLocation",
    ()=>getDefaultLocation,
    "getExpiredStock",
    ()=>getExpiredStock,
    "getExpiringStock",
    ()=>getExpiringStock,
    "getInTransitLocation",
    ()=>getInTransitLocation,
    "getInventoryValuation",
    ()=>getInventoryValuation,
    "getMovementHistory",
    ()=>getMovementHistory,
    "getMovingAverageCost",
    ()=>getMovingAverageCost,
    "getOrCreateBatch",
    ()=>getOrCreateBatch,
    "getQuarantineLocation",
    ()=>getQuarantineLocation,
    "getSellableBatches",
    ()=>getSellableBatches,
    "getSellableStock",
    ()=>getSellableStock,
    "getSellableStockBulk",
    ()=>getSellableStockBulk,
    "getStockByBatch",
    ()=>getStockByBatch,
    "getStockByLocation",
    ()=>getStockByLocation,
    "getSuggestedFEFOBatch",
    ()=>getSuggestedFEFOBatch,
    "issueStock",
    ()=>issueStock,
    "listLocations",
    ()=>listLocations,
    "needsReorder",
    ()=>needsReorder,
    "openingStock",
    ()=>openingStock,
    "receiveStock",
    ()=>receiveStock
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/tx-context.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/store.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$suppliers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/suppliers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$valuation$2d$view$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-valuation-view.js [app-route] (ecmascript)");
;
;
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const TRACKING_MODES = [
    'none',
    'batch',
    'serial'
];
const MOVEMENT_TYPES = [
    'OPENING_STOCK',
    'PURCHASE_RECEIPT',
    'SALE',
    'CUSTOMER_RETURN',
    'PURCHASE_RETURN',
    'TRANSFER_OUT',
    'TRANSFER_IN',
    'STOCK_ADJUSTMENT_IN',
    'STOCK_ADJUSTMENT_OUT',
    'DAMAGE',
    'EXPIRY',
    'LOSS',
    'SHRINKAGE',
    'TESTER',
    'SAMPLE',
    'INTERNAL_USE'
];
// Movement types whose quantity must be positive (stock in) vs negative (stock out).
const INBOUND_TYPES = new Set([
    'OPENING_STOCK',
    'PURCHASE_RECEIPT',
    'CUSTOMER_RETURN',
    'TRANSFER_IN',
    'STOCK_ADJUSTMENT_IN'
]);
const OUTBOUND_TYPES = new Set([
    'SALE',
    'PURCHASE_RETURN',
    'TRANSFER_OUT',
    'STOCK_ADJUSTMENT_OUT',
    'DAMAGE',
    'EXPIRY',
    'LOSS',
    'SHRINKAGE',
    'TESTER',
    'SAMPLE',
    'INTERNAL_USE'
]);
let ENSURED = false;
async function ensureRetailInventorySchema(db) {
    // inventory_batches references suppliers — guarantee the table exists on
    // SQLite (Postgres already has it from the migrations).
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$suppliers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSupplierSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      branch_id INTEGER,
      name TEXT NOT NULL,
      code TEXT,
      location_type TEXT NOT NULL DEFAULT 'shop',
      is_default INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_locations_one_default
       ON inventory_locations((1)) WHERE is_default = 1`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
      batch_number TEXT NOT NULL,
      manufactured_date DATE,
      expiry_date DATE,
      supplier_id INTEGER REFERENCES suppliers(id),
      unit_cost NUMERIC(14,2),
      status TEXT NOT NULL DEFAULT 'active',
      received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(variant_id, batch_number)
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_balances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
      location_id INTEGER NOT NULL REFERENCES inventory_locations(id),
      batch_id INTEGER REFERENCES inventory_batches(id),
      quantity_on_hand NUMERIC(14,3) NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_balances_with_batch
       ON inventory_balances(variant_id, location_id, batch_id) WHERE batch_id IS NOT NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_balances_no_batch
       ON inventory_balances(variant_id, location_id) WHERE batch_id IS NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
      location_id INTEGER NOT NULL REFERENCES inventory_locations(id),
      batch_id INTEGER REFERENCES inventory_batches(id),
      movement_type TEXT NOT NULL,
      quantity NUMERIC(14,3) NOT NULL,
      balance_after NUMERIC(14,3),
      unit_cost NUMERIC(14,2),
      total_cost NUMERIC(14,2),
      reference_type TEXT,
      reference_id INTEGER,
      reason TEXT,
      business_day_id INTEGER,
      created_by INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_movements_dedupe_batch
       ON inventory_movements(variant_id, location_id, batch_id, movement_type, reference_type, reference_id)
       WHERE batch_id IS NOT NULL AND reference_type IS NOT NULL AND reference_id IS NOT NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_movements_dedupe_nobatch
       ON inventory_movements(variant_id, location_id, movement_type, reference_type, reference_id)
       WHERE batch_id IS NULL AND reference_type IS NOT NULL AND reference_id IS NOT NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_costs (
      variant_id INTEGER PRIMARY KEY REFERENCES product_variants(id) ON DELETE CASCADE,
      average_cost NUMERIC(14,4) NOT NULL DEFAULT 0,
      quantity_on_hand NUMERIC(14,3) NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'tracking_mode', "TEXT NOT NULL DEFAULT 'none'");
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_costs', 'carrying_value', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_costs', 'baseline_value', 'NUMERIC(14,2) NOT NULL DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_costs', 'baseline_movement_id', 'INTEGER NOT NULL DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_movements', 'carrying_value_delta', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$valuation$2d$view$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["inventoryValuationView"]);
    if (db.driver !== 'postgres') await db.run(`UPDATE inventory_costs SET carrying_value=ROUND(quantity_on_hand*average_cost,2),
    baseline_value=ROUND(quantity_on_hand*average_cost,2),baseline_movement_id=COALESCE((SELECT MAX(id) FROM inventory_movements),0) WHERE carrying_value IS NULL`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'reorder_point', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'reorder_quantity', 'NUMERIC(14,2)');
    // Phase 5: getSellableStock()/getSellableBatches() below only ever checked
    // batch status — a location itself could never be excluded. A quarantine/
    // returns-holding location needs real on-hand quantity (honest inventory)
    // but must never count as sellable or be offered to FEFO.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_locations', 'is_sellable', 'INTEGER NOT NULL DEFAULT 1');
    if (!ENSURED) {
        const existingDefault = await db.get(`SELECT id FROM inventory_locations WHERE is_default = 1 LIMIT 1`);
        if (!existingDefault) {
            await db.run(`INSERT INTO inventory_locations (name, code, location_type, is_default, is_active) VALUES (?, ?, ?, 1, 1)`, [
                'Main Store',
                'MAIN',
                'shop'
            ]);
        }
        const existingQuarantine = await db.get(`SELECT id FROM inventory_locations WHERE code = 'QUARANTINE'`);
        if (!existingQuarantine) {
            await db.run(`INSERT INTO inventory_locations (name, code, location_type, is_sellable, is_active) VALUES (?, ?, ?, 0, 1)`, [
                'Returns Quarantine',
                'QUARANTINE',
                'damaged'
            ]);
        }
        // Phase 6: a shared holding location for dispatched-but-not-yet-received
        // transfer stock. Movements are tagged with reference_type/reference_id
        // back to the specific transfer, so pooling non-batch quantity here is
        // safe (fungible) and batch-tracked stock is always drawn back out by its
        // exact batch_id — never FEFO — so concurrent transfers of the same
        // variant never cross-contaminate each other's receipt.
        const existingTransit = await db.get(`SELECT id FROM inventory_locations WHERE code = 'IN_TRANSIT'`);
        if (!existingTransit) {
            await db.run(`INSERT INTO inventory_locations (name, code, location_type, is_sellable, is_active) VALUES (?, ?, ?, 0, 1)`, [
                'In Transit',
                'IN_TRANSIT',
                'in_transit'
            ]);
        }
        ENSURED = true;
    }
}
async function getQuarantineLocation(db) {
    await ensureRetailInventorySchema(db);
    return db.get(`SELECT * FROM inventory_locations WHERE code = 'QUARANTINE' LIMIT 1`);
}
async function getInTransitLocation(db) {
    await ensureRetailInventorySchema(db);
    return db.get(`SELECT * FROM inventory_locations WHERE code = 'IN_TRANSIT' LIMIT 1`);
}
async function getDefaultLocation(db) {
    await ensureRetailInventorySchema(db);
    return db.get(`SELECT * FROM inventory_locations WHERE is_default = 1 LIMIT 1`);
}
async function listLocations(db, { activeOnly = true } = {}) {
    await ensureRetailInventorySchema(db);
    return db.all(`SELECT * FROM inventory_locations ${activeOnly ? 'WHERE is_active = 1' : ''} ORDER BY is_default DESC, name`);
}
async function createLocation(db, { name, code = null, locationType = 'shop', branchId = null }) {
    await ensureRetailInventorySchema(db);
    const clean = String(name || '').trim();
    if (!clean) throw new Error('Location name required');
    const result = await db.run(`INSERT INTO inventory_locations (name, code, location_type, branch_id) VALUES (?, ?, ?, ?)`, [
        clean,
        code || null,
        locationType,
        branchId
    ]);
    return db.get(`SELECT * FROM inventory_locations WHERE id = ?`, [
        result.lastInsertRowid
    ]);
}
async function getVariant(db, variantId) {
    const variant = await db.get(`SELECT * FROM product_variants WHERE id = ?`, [
        variantId
    ]);
    if (!variant) throw Object.assign(new Error(`Variant ${variantId} not found`), {
        status: 404
    });
    return variant;
}
async function getOrCreateBatch(db, { variantId, batchNumber, manufacturedDate = null, expiryDate = null, supplierId = null, unitCost = null }) {
    await ensureRetailInventorySchema(db);
    const number = String(batchNumber || '').trim();
    if (!number) throw new Error('batchNumber required for a batch-tracked variant');
    const existing = await db.get(`SELECT * FROM inventory_batches WHERE variant_id = ? AND batch_number = ?`, [
        variantId,
        number
    ]);
    if (existing) return existing;
    const result = await db.run(`INSERT INTO inventory_batches
       (variant_id, batch_number, manufactured_date, expiry_date, supplier_id, unit_cost)
     VALUES (?, ?, ?, ?, ?, ?)`, [
        variantId,
        number,
        manufacturedDate,
        expiryDate,
        supplierId,
        unitCost
    ]);
    return db.get(`SELECT * FROM inventory_batches WHERE id = ?`, [
        result.lastInsertRowid
    ]);
}
/**
 * The one write path for inventory_balances + inventory_movements. Every
 * exported mutator below funnels through this. Never opens its own
 * transaction — pass a tx-scoped db when the caller has one open.
 */ async function postMovement(db, opts) {
    // With synchronisation on, the movement and its outbox event must commit together.
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$store$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["syncEnabled"])() && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$tx$2d$context$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentTransactionContext"])() && typeof db.transaction === 'function') {
        return db.transaction((tx)=>postMovement(tx, opts));
    }
    const { variantId, locationId, batchId = null, movementType, quantity, unitCost = null, totalValue = null, referenceType = null, referenceId = null, reason = null, businessDayId = null, createdBy = null, allowNegative = false } = opts;
    if (!MOVEMENT_TYPES.includes(movementType)) throw new Error(`Unknown movement_type "${movementType}"`);
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty === 0) throw new Error('quantity must be a non-zero number');
    if (INBOUND_TYPES.has(movementType) && qty < 0) throw new Error(`${movementType} requires a positive quantity`);
    if (OUTBOUND_TYPES.has(movementType) && qty > 0) throw new Error(`${movementType} requires a negative quantity`);
    if (referenceType && referenceId != null) {
        const dupQuery = batchId == null ? `SELECT * FROM inventory_movements
          WHERE variant_id = ? AND location_id = ? AND batch_id IS NULL AND movement_type = ?
            AND reference_type = ? AND reference_id = ?` : `SELECT * FROM inventory_movements
          WHERE variant_id = ? AND location_id = ? AND batch_id = ? AND movement_type = ?
            AND reference_type = ? AND reference_id = ?`;
        const dupParams = batchId == null ? [
            variantId,
            locationId,
            movementType,
            referenceType,
            referenceId
        ] : [
            variantId,
            locationId,
            batchId,
            movementType,
            referenceType,
            referenceId
        ];
        const dup = await db.get(dupQuery, dupParams);
        if (dup) return {
            movement: dup,
            balance: null,
            idempotentReplay: true
        };
    }
    const isPg = db.driver === 'postgres';
    const lock = isPg ? ' FOR UPDATE' : '';
    const balanceQuery = batchId == null ? `SELECT * FROM inventory_balances WHERE variant_id = ? AND location_id = ? AND batch_id IS NULL${lock}` : `SELECT * FROM inventory_balances WHERE variant_id = ? AND location_id = ? AND batch_id = ?${lock}`;
    const balanceParams = batchId == null ? [
        variantId,
        locationId
    ] : [
        variantId,
        locationId,
        batchId
    ];
    const existingBalance = await db.get(balanceQuery, balanceParams);
    const from = Number(existingBalance?.quantity_on_hand ?? 0);
    const to = from + qty;
    if (to < 0 && !allowNegative) {
        throw Object.assign(new Error(`Insufficient stock: ${from} on hand, cannot apply ${qty}.`), {
            status: 409,
            code: 'insufficient_stock'
        });
    }
    if (existingBalance) {
        await db.run(`UPDATE inventory_balances SET quantity_on_hand = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            to,
            existingBalance.id
        ]);
    } else {
        await db.run(`INSERT INTO inventory_balances (variant_id, location_id, batch_id, quantity_on_hand) VALUES (?, ?, ?, ?)`, [
            variantId,
            locationId,
            batchId,
            to
        ]);
    }
    // The monetary pool is authoritative; average cost is derived after each
    // exact currency movement. Never reconstruct value from the cached average.
    const costLock = isPg ? ' FOR UPDATE' : '';
    const existingCost = await db.get(`SELECT * FROM inventory_costs WHERE variant_id = ?${costLock}`, [
        variantId
    ]);
    const costQtyBefore = Number(existingCost?.quantity_on_hand ?? 0);
    const valueBefore = Number(existingCost?.carrying_value ?? 0);
    const avgBefore = costQtyBefore > 0 ? valueBefore / costQtyBefore : 0;
    const costQtyAfter = Math.round((costQtyBefore + qty) * 1000) / 1000;
    if (costQtyAfter < 0) throw Object.assign(new Error('Cannot allocate carrying value to negative stock.'), {
        status: 409
    });
    let totalCost;
    if (qty < 0) {
        totalCost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["proportionalValue"])(valueBefore, Math.abs(qty), costQtyBefore);
    } else if (movementType === 'TRANSFER_IN') {
        // Matching immutable outbound evidence is the sole source of transfer value.
        const source = await db.get(`SELECT SUM(total_cost) AS value,SUM(-quantity) AS quantity FROM inventory_movements
      WHERE variant_id=? AND movement_type='TRANSFER_OUT' AND reference_type=? AND reference_id=?
      AND ${batchId == null ? 'batch_id IS NULL' : 'batch_id=?'}`, [
            variantId,
            referenceType,
            referenceId,
            ...batchId == null ? [] : [
                batchId
            ]
        ]);
        if (!source || Math.abs(Number(source.quantity) - qty) > 0.0005 || source.value == null) throw new Error('Transfer inbound requires matching outbound monetary evidence');
        totalCost = Number(source.value);
    } else {
        totalCost = totalValue == null ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["money"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cents"])((unitCost == null ? avgBefore : Number(unitCost)) * qty)) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["money"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cents"])(totalValue));
    }
    if (totalCost < 0) throw new Error('Inventory value must be nonnegative');
    const delta = qty > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cents"])(totalCost) : -(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cents"])(totalCost);
    const valueAfter = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["money"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cents"])(valueBefore) + delta);
    const avgAfter = costQtyAfter > 0 ? valueAfter / costQtyAfter : 0;
    const postedUnitCost = totalCost / Math.abs(qty);
    if (existingCost) {
        await db.run(`UPDATE inventory_costs SET average_cost = ?, quantity_on_hand = ?, carrying_value=?, updated_at = CURRENT_TIMESTAMP WHERE variant_id = ?`, [
            avgAfter,
            costQtyAfter,
            valueAfter,
            variantId
        ]);
    } else {
        await db.run(`INSERT INTO inventory_costs (variant_id, average_cost, quantity_on_hand,carrying_value) VALUES (?, ?, ?,?)`, [
            variantId,
            avgAfter,
            costQtyAfter,
            valueAfter
        ]);
    }
    const result = await db.run(`INSERT INTO inventory_movements
       (variant_id, location_id, batch_id, movement_type, quantity, balance_after, unit_cost, total_cost,
        reference_type, reference_id, reason, business_day_id, created_by,carrying_value_delta)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)`, [
        variantId,
        locationId,
        batchId,
        movementType,
        qty,
        to,
        postedUnitCost,
        totalCost,
        referenceType,
        referenceId,
        reason,
        businessDayId,
        createdBy,
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["money"])(delta)
    ]);
    const movement = await db.get(`SELECT * FROM inventory_movements WHERE id = ?`, [
        result.lastInsertRowid
    ]);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["captureMovement"])(db, movement);
    return {
        movement,
        balance: {
            variantId,
            locationId,
            batchId,
            from,
            to
        },
        averageCost: {
            before: avgBefore,
            after: avgAfter
        },
        idempotentReplay: false
    };
}
async function getMovingAverageCost(db, variantId) {
    await ensureRetailInventorySchema(db);
    const row = await db.get(`SELECT * FROM inventory_costs WHERE variant_id = ?`, [
        variantId
    ]);
    return {
        averageCost: Number(row?.quantity_on_hand) > 0 ? Number(row.carrying_value) / Number(row.quantity_on_hand) : 0,
        quantityOnHand: Number(row?.quantity_on_hand ?? 0)
    };
}
async function getInventoryValuation(db) {
    await ensureRetailInventorySchema(db);
    const rows = await db.all(`SELECT variant_id, average_cost, quantity_on_hand,carrying_value FROM inventory_costs`);
    let total = 0;
    const byVariant = [];
    for (const r of rows){
        const value = Number(r.carrying_value);
        total = round2(total + value);
        byVariant.push({
            variantId: r.variant_id,
            averageCost: Number(r.average_cost),
            quantityOnHand: Number(r.quantity_on_hand),
            value
        });
    }
    return {
        total,
        byVariant
    };
}
async function receiveStock(db, opts) {
    const { variantId, locationId = null, quantity, unitCost = null, totalValue = null, movementType = 'PURCHASE_RECEIPT', referenceType = null, referenceId = null, reason = null, businessDayId = null, createdBy = null, batchId = null, batchNumber = null, manufacturedDate = null, expiryDate = null, supplierId = null } = opts;
    await ensureRetailInventorySchema(db);
    const variant = await getVariant(db, variantId);
    const location = locationId || (await getDefaultLocation(db))?.id;
    if (!location) throw new Error('No inventory location available');
    if (batchId && variant.tracking_mode !== 'batch') {
        throw Object.assign(new Error(`"${variant.variant_name}" is not batch-tracked — cannot receive against a batch.`), {
            status: 400
        });
    }
    let resolvedBatchId = batchId;
    if (variant.tracking_mode === 'batch' && !resolvedBatchId) {
        if (!batchNumber) throw new Error(`"${variant.variant_name}" is batch-tracked — batchNumber is required to receive stock.`);
        const batch = await getOrCreateBatch(db, {
            variantId,
            batchNumber,
            manufacturedDate,
            expiryDate,
            supplierId,
            unitCost: unitCost ?? null
        });
        resolvedBatchId = batch.id;
    } else if (resolvedBatchId) {
        const batch = await db.get(`SELECT id FROM inventory_batches WHERE id = ? AND variant_id = ?`, [
            resolvedBatchId,
            variantId
        ]);
        if (!batch) throw Object.assign(new Error('Batch does not belong to this variant'), {
            status: 400
        });
    }
    return postMovement(db, {
        variantId,
        locationId: location,
        batchId: resolvedBatchId,
        movementType,
        quantity: Math.abs(Number(quantity)),
        unitCost,
        totalValue,
        referenceType,
        referenceId,
        reason,
        businessDayId,
        createdBy
    });
}
async function openingStock(db, opts) {
    return receiveStock(db, {
        ...opts,
        movementType: 'OPENING_STOCK'
    });
}
async function issueStock(db, opts) {
    const { variantId, locationId = null, quantity, unitCost = null, movementType = 'SALE', referenceType = null, referenceId = null, reason = null, businessDayId = null, createdBy = null, batchId = null, allowNegative = false } = opts;
    await ensureRetailInventorySchema(db);
    const variant = await getVariant(db, variantId);
    const location = locationId || (await getDefaultLocation(db))?.id;
    if (!location) throw new Error('No inventory location available');
    const need = Math.abs(Number(quantity));
    if (!Number.isFinite(need) || need <= 0) throw new Error('quantity must be positive');
    if (batchId && variant.tracking_mode !== 'batch') {
        throw Object.assign(new Error(`"${variant.variant_name}" is not batch-tracked — cannot issue against a batch.`), {
            status: 400
        });
    }
    if (variant.tracking_mode !== 'batch') {
        const applied = await postMovement(db, {
            variantId,
            locationId: location,
            batchId: null,
            movementType,
            quantity: -need,
            unitCost,
            referenceType,
            referenceId,
            reason,
            businessDayId,
            createdBy,
            allowNegative
        });
        return [
            applied
        ];
    }
    // Batch-tracked: explicit batch, or FEFO across sellable batches.
    if (batchId) {
        const batch = await db.get(`SELECT * FROM inventory_batches WHERE id = ? AND variant_id = ?`, [
            batchId,
            variantId
        ]);
        if (!batch) throw Object.assign(new Error('Batch does not belong to this variant'), {
            status: 400
        });
        const applied = await postMovement(db, {
            variantId,
            locationId: location,
            batchId,
            movementType,
            quantity: -need,
            unitCost: unitCost ?? batch.unit_cost,
            referenceType,
            referenceId,
            reason,
            businessDayId,
            createdBy,
            allowNegative
        });
        return [
            applied
        ];
    }
    const sellable = await getSellableBatches(db, variantId, location);
    const totalSellable = sellable.reduce((sum, b)=>sum + Number(b.quantity_on_hand || 0), 0);
    if (totalSellable < need && !allowNegative) {
        throw Object.assign(new Error(`Insufficient sellable stock for "${variant.variant_name}": need ${need}, ${totalSellable} available (expired/written-off batches excluded).`), {
            status: 409,
            code: 'insufficient_stock'
        });
    }
    const applied = [];
    let remaining = need;
    for (const batch of sellable){
        if (remaining <= 0) break;
        const draw = Math.min(remaining, Number(batch.quantity_on_hand || 0));
        if (draw <= 0) continue;
        applied.push(await postMovement(db, {
            variantId,
            locationId: location,
            batchId: batch.batch_id,
            movementType,
            quantity: -draw,
            unitCost: unitCost ?? batch.unit_cost,
            referenceType,
            referenceId,
            reason,
            businessDayId,
            createdBy
        }));
        remaining -= draw;
    }
    if (remaining > 0) {
        // allowNegative: draw the rest from the earliest sellable batch (or, with
        // none sellable, the variant has no batch to attach to — reject).
        const fallbackBatch = sellable[0];
        if (!fallbackBatch) throw Object.assign(new Error('No batch available to record negative stock against.'), {
            status: 409
        });
        applied.push(await postMovement(db, {
            variantId,
            locationId: location,
            batchId: fallbackBatch.batch_id,
            movementType,
            quantity: -remaining,
            unitCost: unitCost ?? fallbackBatch.unit_cost,
            referenceType,
            referenceId,
            reason,
            businessDayId,
            createdBy,
            allowNegative: true
        }));
    }
    return applied;
}
async function adjustStock(db, opts) {
    const { quantity, movementType } = opts;
    if (!movementType) throw new Error('movementType required');
    const qty = Number(quantity);
    if (INBOUND_TYPES.has(movementType)) return receiveStock(db, {
        ...opts,
        quantity: Math.abs(qty),
        movementType
    });
    return issueStock(db, {
        ...opts,
        quantity: Math.abs(qty),
        movementType
    });
}
async function getAvailableStock(db, variantId, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const row = await db.get(`SELECT COALESCE(SUM(quantity_on_hand), 0) AS total
       FROM inventory_balances
      WHERE variant_id = ? ${locationId ? 'AND location_id = ?' : ''}`, locationId ? [
        variantId,
        locationId
    ] : [
        variantId
    ]);
    return Number(row?.total || 0);
}
async function getSellableStock(db, variantId, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const today = new Date().toISOString().slice(0, 10);
    const row = await db.get(`SELECT COALESCE(SUM(b.quantity_on_hand), 0) AS total
       FROM inventory_balances b
       JOIN inventory_locations loc ON loc.id = b.location_id
       LEFT JOIN inventory_batches ib ON ib.id = b.batch_id
      WHERE b.variant_id = ? AND loc.is_sellable = 1
        ${locationId ? 'AND b.location_id = ?' : ''}
        AND (b.batch_id IS NULL OR (ib.status = 'active' AND (ib.expiry_date IS NULL OR ib.expiry_date >= ?)))`, locationId ? [
        variantId,
        locationId,
        today
    ] : [
        variantId,
        today
    ]);
    return Number(row?.total || 0);
}
async function getSellableStockBulk(db, variantIds, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const ids = (variantIds || []).map(Number).filter(Boolean);
    if (!ids.length) return {};
    const today = new Date().toISOString().slice(0, 10);
    const placeholders = ids.map(()=>'?').join(',');
    const rows = await db.all(`SELECT b.variant_id, COALESCE(SUM(b.quantity_on_hand), 0) AS total
       FROM inventory_balances b
       JOIN inventory_locations loc ON loc.id = b.location_id
       LEFT JOIN inventory_batches ib ON ib.id = b.batch_id
      WHERE b.variant_id IN (${placeholders}) AND loc.is_sellable = 1
        ${locationId ? 'AND b.location_id = ?' : ''}
        AND (b.batch_id IS NULL OR (ib.status = 'active' AND (ib.expiry_date IS NULL OR ib.expiry_date >= ?)))
      GROUP BY b.variant_id`, locationId ? [
        ...ids,
        locationId,
        today
    ] : [
        ...ids,
        today
    ]);
    const map = {};
    for (const r of rows)map[r.variant_id] = Number(r.total);
    return map;
}
async function getStockByBatch(db, variantId, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    return db.all(`SELECT b.*, ib.batch_number, ib.expiry_date, ib.manufactured_date, ib.status AS batch_status
       FROM inventory_balances b
       JOIN inventory_batches ib ON ib.id = b.batch_id
      WHERE b.variant_id = ? ${locationId ? 'AND b.location_id = ?' : ''}
      ORDER BY ib.expiry_date IS NULL, ib.expiry_date, ib.received_at`, locationId ? [
        variantId,
        locationId
    ] : [
        variantId
    ]);
}
async function getStockByLocation(db, variantId) {
    await ensureRetailInventorySchema(db);
    return db.all(`SELECT l.id AS location_id, l.name AS location_name, COALESCE(SUM(b.quantity_on_hand), 0) AS quantity
       FROM inventory_locations l
       LEFT JOIN inventory_balances b ON b.location_id = l.id AND b.variant_id = ?
      WHERE l.is_active = 1
      GROUP BY l.id, l.name
      ORDER BY l.is_default DESC, l.name`, [
        variantId
    ]);
}
async function getSellableBatches(db, variantId, locationId) {
    await ensureRetailInventorySchema(db);
    const today = new Date().toISOString().slice(0, 10);
    return db.all(`SELECT b.id AS balance_id, b.batch_id, b.quantity_on_hand, ib.batch_number, ib.expiry_date, ib.unit_cost
       FROM inventory_balances b
       JOIN inventory_batches ib ON ib.id = b.batch_id
       JOIN inventory_locations loc ON loc.id = b.location_id
      WHERE b.variant_id = ? AND b.location_id = ? AND b.quantity_on_hand > 0 AND loc.is_sellable = 1
        AND ib.status = 'active' AND (ib.expiry_date IS NULL OR ib.expiry_date >= ?)
      ORDER BY ib.expiry_date IS NULL, ib.expiry_date, ib.received_at`, [
        variantId,
        locationId,
        today
    ]);
}
async function getSuggestedFEFOBatch(db, variantId, locationId, quantityNeeded = 1) {
    const sellable = await getSellableBatches(db, variantId, locationId);
    let remaining = Number(quantityNeeded) || 0;
    const plan = [];
    for (const batch of sellable){
        if (remaining <= 0) break;
        const draw = Math.min(remaining, Number(batch.quantity_on_hand));
        if (draw <= 0) continue;
        plan.push({
            batchId: batch.batch_id,
            batchNumber: batch.batch_number,
            expiryDate: batch.expiry_date,
            quantity: draw
        });
        remaining -= draw;
    }
    return {
        plan,
        fullyCovered: remaining <= 0
    };
}
async function getExpiredStock(db, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const today = new Date().toISOString().slice(0, 10);
    return db.all(`SELECT b.*, ib.batch_number, ib.expiry_date, v.variant_name, v.product_id, mi.name AS product_name
       FROM inventory_balances b
       JOIN inventory_batches ib ON ib.id = b.batch_id
       JOIN product_variants v ON v.id = b.variant_id
       JOIN products mi ON mi.id = v.product_id
      WHERE b.quantity_on_hand > 0 AND ib.status = 'active' AND ib.expiry_date IS NOT NULL AND ib.expiry_date < ?
        ${locationId ? 'AND b.location_id = ?' : ''}
      ORDER BY ib.expiry_date`, locationId ? [
        today,
        locationId
    ] : [
        today
    ]);
}
async function getExpiringStock(db, days = 30, { locationId = null } = {}) {
    await ensureRetailInventorySchema(db);
    const today = new Date();
    const until = new Date(today.getTime() + Number(days) * 86400000).toISOString().slice(0, 10);
    const todayStr = today.toISOString().slice(0, 10);
    return db.all(`SELECT b.*, ib.batch_number, ib.expiry_date, v.variant_name, v.product_id, mi.name AS product_name
       FROM inventory_balances b
       JOIN inventory_batches ib ON ib.id = b.batch_id
       JOIN product_variants v ON v.id = b.variant_id
       JOIN products mi ON mi.id = v.product_id
      WHERE b.quantity_on_hand > 0 AND ib.status = 'active'
        AND ib.expiry_date IS NOT NULL AND ib.expiry_date BETWEEN ? AND ?
        ${locationId ? 'AND b.location_id = ?' : ''}
      ORDER BY ib.expiry_date`, locationId ? [
        todayStr,
        until,
        locationId
    ] : [
        todayStr,
        until
    ]);
}
async function getMovementHistory(db, variantId, { limit = 100 } = {}) {
    await ensureRetailInventorySchema(db);
    return db.all(`SELECT * FROM inventory_movements WHERE variant_id = ? ORDER BY created_at DESC, id DESC LIMIT ?`, [
        variantId,
        limit
    ]);
}
async function needsReorder(db, variantId) {
    const variant = await getVariant(db, variantId);
    const point = variant.reorder_point;
    if (point == null) return false;
    const sellable = await getSellableStock(db, variantId);
    return sellable <= Number(point);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Called only inside a transaction. Sorted locks serialize POS and online demand,
 * including a SKU with no balance rows yet. No separate stock projection. */ __turbopack_context__.s([
    "lockRetailStock",
    ()=>lockRetailStock
]);
async function lockRetailStock(db, variantIds, locationId) {
    const ids = [
        ...new Set(variantIds.map(Number))
    ].sort((a, b)=>a - b);
    if (db.driver === 'postgres') for (const id of ids)await db.get('SELECT pg_advisory_xact_lock(?,?)', [
        Number(locationId),
        id
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-reservations.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Reservations hold canonical sellable stock without physical or financial postings. */ __turbopack_context__.s([
    "consumeReservations",
    ()=>consumeReservations,
    "createReservation",
    ()=>createReservation,
    "ensureRetailReservationSchema",
    ()=>ensureRetailReservationSchema,
    "getAvailableToSell",
    ()=>getAvailableToSell,
    "getReservedQuantity",
    ()=>getReservedQuantity,
    "listReservationsForSource",
    ()=>listReservationsForSource,
    "releaseReservations",
    ()=>releaseReservations
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
;
;
;
;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
async function ensureRetailReservationSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailInventorySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    variant_id INTEGER NOT NULL,
    location_id INTEGER NOT NULL,
    quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    source_type TEXT NOT NULL,
    source_id INTEGER NOT NULL,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'inventory_reservations', 'expires_at', 'TIMESTAMP');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE INDEX IF NOT EXISTS idx_inventory_reservations_variant ON inventory_reservations(variant_id, location_id, status)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE INDEX IF NOT EXISTS idx_inventory_reservations_source ON inventory_reservations(source_type, source_id)`);
}
async function getReservedQuantity(db, variantId, locationId) {
    await ensureRetailReservationSchema(db);
    const row = await db.get(`SELECT COALESCE(SUM(quantity), 0) AS total FROM inventory_reservations WHERE variant_id = ? AND location_id = ? AND status = 'ACTIVE' AND (expires_at IS NULL OR expires_at>CURRENT_TIMESTAMP)`, [
        variantId,
        locationId
    ]);
    return Number(row?.total || 0);
}
async function getAvailableToSell(db, variantId, locationId) {
    const [sellable, reserved] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSellableStock"])(db, variantId, {
            locationId
        }),
        getReservedQuantity(db, variantId, locationId)
    ]);
    return Math.max(0, sellable - reserved);
}
/**
 * Locks the inventory_balances row (same lock issueStock's postMovement
 * takes) before checking available_to_sell — this is the serialization
 * point described in the file header.
 */ async function lockBalanceRow(db, variantId, locationId) {
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    await db.get(`SELECT id FROM inventory_balances WHERE variant_id = ? AND location_id = ?${lock}`, [
        variantId,
        locationId
    ]);
}
async function createReservation(db, { variantId, locationId, quantity, sourceType, sourceId, createdBy = null, expiresAt = null }) {
    await ensureRetailReservationSchema(db);
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || !(qty > 0)) throw bad('Reservation quantity must be positive.');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(db, [
        variantId
    ], locationId);
    await lockBalanceRow(db, variantId, locationId);
    const available = await getAvailableToSell(db, variantId, locationId);
    if (qty > available + 0.0005) {
        throw Object.assign(new Error(`Only ${available} available to sell — cannot reserve ${qty}.`), {
            status: 409,
            code: 'insufficient_stock'
        });
    }
    const result = await db.run(`INSERT INTO inventory_reservations (variant_id, location_id, quantity, status, source_type, source_id, created_by, expires_at)
     VALUES (?, ?, ?, 'ACTIVE', ?, ?, ?, ?)`, [
        variantId,
        locationId,
        qty,
        sourceType,
        sourceId,
        createdBy,
        expiresAt
    ]);
    return db.get(`SELECT * FROM inventory_reservations WHERE id = ?`, [
        result.lastInsertRowid
    ]);
}
async function releaseReservations(db, { sourceType, sourceId }) {
    await ensureRetailReservationSchema(db);
    await db.run(`UPDATE inventory_reservations SET status = 'RELEASED', updated_at = CURRENT_TIMESTAMP WHERE source_type = ? AND source_id = ? AND status = 'ACTIVE'`, [
        sourceType,
        sourceId
    ]);
}
async function consumeReservations(db, { sourceType, sourceId }) {
    await ensureRetailReservationSchema(db);
    await db.run(`UPDATE inventory_reservations SET status = 'CONSUMED', updated_at = CURRENT_TIMESTAMP WHERE source_type = ? AND source_id = ? AND status = 'ACTIVE'`, [
        sourceType,
        sourceId
    ]);
}
async function listReservationsForSource(db, sourceType, sourceId) {
    await ensureRetailReservationSchema(db);
    return db.all(`SELECT * FROM inventory_reservations WHERE source_type = ? AND source_id = ? ORDER BY id`, [
        sourceType,
        sourceId
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/db/transaction-scope.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Explicit adapter for orchestration already running inside db.transaction.
 * All nested services share the outer commit/rollback; this never opens a connection. */ __turbopack_context__.s([
    "transactionScope",
    ()=>transactionScope
]);
function transactionScope(tx) {
    const scoped = Object.create(tx);
    scoped.transaction = async (work)=>work(scoped);
    return scoped;
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-after-sales-schema.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ensureAfterSalesSchema",
    ()=>ensureAfterSalesSchema
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
;
;
const schema = "-- Phase 2D: additive documents and immutable commercial/analytical evidence.\nCREATE TABLE IF NOT EXISTS warranty_policies (\n id SERIAL PRIMARY KEY, name TEXT NOT NULL, scope TEXT NOT NULL CHECK(scope IN ('BUSINESS','BRAND','PRODUCT','SKU')),\n scope_key TEXT NOT NULL DEFAULT '', duration INTEGER NOT NULL CHECK(duration BETWEEN 1 AND 3650),\n duration_unit TEXT NOT NULL CHECK(duration_unit IN ('DAYS','MONTHS')), start_event TEXT NOT NULL DEFAULT 'FULFILLED_SALE' CHECK(start_event='FULFILLED_SALE'),\n coverage TEXT NOT NULL, exclusions TEXT NOT NULL DEFAULT '', proof_required INTEGER NOT NULL DEFAULT 1,\n serial_required INTEGER NOT NULL DEFAULT 0, customer_required INTEGER NOT NULL DEFAULT 0,\n replacement_rule TEXT NOT NULL CHECK(replacement_rule IN ('ORIGINAL_EXPIRY','NEW_FULL','SPECIFIED')),\n replacement_days INTEGER CHECK(replacement_days BETWEEN 1 AND 3650), active INTEGER NOT NULL DEFAULT 1,\n version INTEGER NOT NULL DEFAULT 1, created_by INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_policy_active_scope ON warranty_policies(scope,scope_key) WHERE active=1;\nCREATE TABLE IF NOT EXISTS warranty_snapshots (\n id SERIAL PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES retail_sales(id), sale_line_id INTEGER NOT NULL REFERENCES retail_sale_lines(id),\n variant_id INTEGER NOT NULL REFERENCES product_variants(id), customer_id INTEGER REFERENCES customers(id),\n serial_number TEXT NOT NULL DEFAULT '', quantity NUMERIC(14,3) NOT NULL CHECK(quantity>0),\n policy_id INTEGER REFERENCES warranty_policies(id), terms TEXT NOT NULL, starts_at TIMESTAMP NOT NULL, expires_at TIMESTAMP,\n origin_claim_id INTEGER, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_snapshot_original ON warranty_snapshots(sale_line_id,serial_number) WHERE origin_claim_id IS NULL;\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_snapshot_replacement ON warranty_snapshots(origin_claim_id) WHERE origin_claim_id IS NOT NULL;\nCREATE INDEX IF NOT EXISTS warranty_snapshot_customer ON warranty_snapshots(customer_id,id);\nCREATE INDEX IF NOT EXISTS warranty_snapshot_serial ON warranty_snapshots(serial_number);\nCREATE TABLE IF NOT EXISTS warranty_claims (\n id SERIAL PRIMARY KEY, claim_number TEXT NOT NULL UNIQUE, snapshot_id INTEGER REFERENCES warranty_snapshots(id),\n sale_id INTEGER NOT NULL REFERENCES retail_sales(id), sale_line_id INTEGER NOT NULL REFERENCES retail_sale_lines(id),\n variant_id INTEGER NOT NULL REFERENCES product_variants(id), customer_id INTEGER REFERENCES customers(id),\n serial_number TEXT NOT NULL DEFAULT '', quantity NUMERIC(14,3) NOT NULL CHECK(quantity>0),\n issue TEXT NOT NULL, description TEXT NOT NULL, condition TEXT NOT NULL DEFAULT '', accessories TEXT NOT NULL DEFAULT '',\n status TEXT NOT NULL DEFAULT 'SUBMITTED', eligibility TEXT NOT NULL, resolution TEXT,\n disposition TEXT, custody TEXT NOT NULL DEFAULT 'CUSTOMER', assigned_to INTEGER REFERENCES users(id),\n channel TEXT NOT NULL, idempotency_key TEXT NOT NULL UNIQUE, request_hash TEXT NOT NULL,\n return_id INTEGER REFERENCES retail_returns(id), replacement_serial TEXT, replacement_variant_id INTEGER REFERENCES product_variants(id),\n created_by INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, resolved_at TIMESTAMP, closed_at TIMESTAMP\n);\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_claim_open_serial ON warranty_claims(serial_number) WHERE serial_number<>'' AND status NOT IN ('CLOSED','CANCELLED');\nCREATE INDEX IF NOT EXISTS warranty_claim_worklist ON warranty_claims(status,created_at);\nCREATE INDEX IF NOT EXISTS warranty_claim_sale ON warranty_claims(sale_line_id);\nCREATE INDEX IF NOT EXISTS warranty_claim_customer ON warranty_claims(customer_id,id);\nCREATE TABLE IF NOT EXISTS warranty_events (\n id SERIAL PRIMARY KEY, claim_id INTEGER REFERENCES warranty_claims(id), kind TEXT NOT NULL, actor_id INTEGER REFERENCES users(id),\n internal_note TEXT NOT NULL DEFAULT '', customer_note TEXT NOT NULL DEFAULT '', evidence TEXT NOT NULL DEFAULT '{}',\n request_key TEXT, request_hash TEXT, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n UNIQUE(claim_id,request_key)\n);\nCREATE TABLE IF NOT EXISTS warranty_inspections (\n id SERIAL PRIMARY KEY, claim_id INTEGER NOT NULL REFERENCES warranty_claims(id), received_condition TEXT NOT NULL,\n observed_fault TEXT NOT NULL, test_result TEXT NOT NULL, customer_damage INTEGER NOT NULL DEFAULT 0,\n eligibility TEXT NOT NULL, recommended_resolution TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '',\n inspector_id INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS warranty_repairs (\n id SERIAL PRIMARY KEY, claim_id INTEGER NOT NULL UNIQUE REFERENCES warranty_claims(id), status TEXT NOT NULL DEFAULT 'IN_PROGRESS',\n technician_id INTEGER REFERENCES users(id), diagnosis TEXT NOT NULL, work_performed TEXT NOT NULL DEFAULT '',\n started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, completed_at TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS warranty_economics (\n id SERIAL PRIMARY KEY, claim_id INTEGER NOT NULL REFERENCES warranty_claims(id), kind TEXT NOT NULL CHECK(kind IN ('PART','REPLACEMENT')),\n variant_id INTEGER NOT NULL REFERENCES product_variants(id), quantity NUMERIC(14,3) NOT NULL CHECK(quantity>0),\n serial_numbers TEXT NOT NULL DEFAULT '[]', carrying_value NUMERIC(14,2) NOT NULL DEFAULT 0,\n created_by INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE UNIQUE INDEX IF NOT EXISTS warranty_one_replacement ON warranty_economics(claim_id) WHERE kind='REPLACEMENT';\nCREATE TABLE IF NOT EXISTS warranty_rmas (\n id SERIAL PRIMARY KEY, rma_number TEXT NOT NULL UNIQUE, claim_id INTEGER NOT NULL UNIQUE REFERENCES warranty_claims(id),\n supplier_id INTEGER NOT NULL REFERENCES suppliers(id), grn_id INTEGER REFERENCES goods_receipts(id),\n supplier_reference TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'SENT', expected_date DATE,\n outcome TEXT, notes TEXT NOT NULL DEFAULT '', sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, completed_at TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS operations_policies (\n variant_id INTEGER PRIMARY KEY REFERENCES product_variants(id), config TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,\n updated_by INTEGER REFERENCES users(id), updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS operations_snapshots (\n id SERIAL PRIMARY KEY, variant_id INTEGER NOT NULL REFERENCES product_variants(id), horizon INTEGER NOT NULL,\n fingerprint TEXT NOT NULL UNIQUE, evidence TEXT NOT NULL, generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE INDEX IF NOT EXISTS operations_snapshot_variant ON operations_snapshots(variant_id,generated_at);\nCREATE TABLE IF NOT EXISTS operations_decisions (\n id SERIAL PRIMARY KEY, snapshot_id INTEGER NOT NULL REFERENCES operations_snapshots(id), action TEXT NOT NULL,\n suggested_quantity NUMERIC(14,3) NOT NULL, final_quantity NUMERIC(14,3), supplier_id INTEGER REFERENCES suppliers(id),\n reason TEXT NOT NULL, actor_id INTEGER REFERENCES users(id), po_id INTEGER REFERENCES purchase_orders(id),\n request_key TEXT NOT NULL UNIQUE, request_hash TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE TABLE IF NOT EXISTS operations_policy_audit (\n id SERIAL PRIMARY KEY, variant_id INTEGER NOT NULL REFERENCES product_variants(id), before_config TEXT, after_config TEXT NOT NULL,\n actor_id INTEGER REFERENCES users(id), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\nCREATE INDEX IF NOT EXISTS phase2d_demand_lines ON retail_sale_lines(variant_id,retail_sale_id);\nCREATE INDEX IF NOT EXISTS phase2d_demand_sales ON retail_sales(completed_at,id) WHERE status='COMPLETED';\nCREATE INDEX IF NOT EXISTS phase2d_stock_history ON inventory_movements(variant_id,created_at);\nINSERT INTO accounts(code,name,type,subtype,is_active,is_system)\nVALUES ('5043','Warranty & After-Sales Expense','expense','warranty',1,1) ON CONFLICT(code) DO NOTHING;\n";
async function ensureAfterSalesSchema(db) {
    if (db.driver === 'postgres') return;
    for (const statement of schema.replaceAll('SERIAL PRIMARY KEY', 'INTEGER PRIMARY KEY AUTOINCREMENT').split(';').map((s)=>s.trim()).filter(Boolean))await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, statement);
    for (const [name, type] of [
        [
            'ownership',
            "TEXT NOT NULL DEFAULT 'CUSTOMER'"
        ],
        [
            'source_location_id',
            'INTEGER'
        ],
        [
            'rma_location_id',
            'INTEGER'
        ],
        [
            'replacement_serial',
            'TEXT'
        ],
        [
            'purchase_return_id',
            'INTEGER'
        ]
    ])await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'warranty_rmas', name, type);
    await db.run("INSERT INTO inventory_locations(name,code,location_type,is_sellable,is_active) SELECT 'Supplier warranty custody','SUPPLIER_RMA','damaged',0,1 WHERE NOT EXISTS(SELECT 1 FROM inventory_locations WHERE code='SUPPLIER_RMA')");
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'warranty_claims', 'batch_id', 'INTEGER');
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-warranty-rules.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CLAIM_FLOW",
    ()=>CLAIM_FLOW,
    "CUSTOMER_CLAIM_STATES",
    ()=>CUSTOMER_CLAIM_STATES,
    "assertClaimTransition",
    ()=>assertClaimTransition,
    "evaluateWarranty",
    ()=>evaluateWarranty,
    "warrantyError",
    ()=>warrantyError,
    "warrantyExpiry",
    ()=>warrantyExpiry
]);
const warrantyError = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const CLAIM_FLOW = Object.freeze({
    SUBMITTED: [
        'AWAITING_ITEM',
        'RECEIVED',
        'CANCELLED'
    ],
    AWAITING_ITEM: [
        'RECEIVED',
        'CANCELLED'
    ],
    RECEIVED: [
        'INSPECTION'
    ],
    INSPECTION: [
        'APPROVED',
        'REJECTED'
    ],
    APPROVED: [
        'REPAIR_IN_PROGRESS',
        'SENT_TO_SUPPLIER',
        'READY_FOR_PICKUP'
    ],
    REPAIR_IN_PROGRESS: [
        'AWAITING_PARTS',
        'READY_FOR_PICKUP',
        'SENT_TO_SUPPLIER'
    ],
    AWAITING_PARTS: [
        'REPAIR_IN_PROGRESS'
    ],
    SENT_TO_SUPPLIER: [
        'READY_FOR_PICKUP'
    ],
    REJECTED: [
        'READY_FOR_PICKUP'
    ],
    READY_FOR_PICKUP: [
        'RESOLVED'
    ],
    RESOLVED: [
        'CLOSED'
    ],
    CLOSED: [],
    CANCELLED: []
});
const CUSTOMER_CLAIM_STATES = {
    SUBMITTED: 'Request received',
    AWAITING_ITEM: 'Item needed',
    RECEIVED: 'Item received',
    INSPECTION: 'Under review',
    APPROVED: 'Service approved',
    REJECTED: 'Review completed',
    REPAIR_IN_PROGRESS: 'Repair in progress',
    AWAITING_PARTS: 'Waiting for parts',
    SENT_TO_SUPPLIER: 'Waiting for supplier',
    READY_FOR_PICKUP: 'Ready for pickup',
    RESOLVED: 'Completed',
    CLOSED: 'Completed',
    CANCELLED: 'Cancelled'
};
function warrantyExpiry(start, duration, unit) {
    const date = new Date(start);
    if (!Number.isFinite(date.getTime()) || !Number.isInteger(Number(duration)) || duration < 1 || duration > 3650) throw warrantyError('Invalid warranty duration or start date.');
    if (unit === 'DAYS') date.setUTCDate(date.getUTCDate() + Number(duration));
    else if (unit === 'MONTHS') {
        date.setTime(date.getTime() + 345 * 60000);
        const day = date.getUTCDate();
        date.setUTCDate(1);
        date.setUTCMonth(date.getUTCMonth() + Number(duration));
        const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
        date.setUTCDate(Math.min(day, end));
        date.setTime(date.getTime() - 345 * 60000);
    } else throw warrantyError('Duration unit must be DAYS or MONTHS.');
    return date.toISOString();
}
function evaluateWarranty({ snapshot, now = new Date(), customerId, serialValid = true, refunded = false, replaced = false, proof = false }) {
    if (refunded) return 'ALREADY_REFUNDED';
    if (replaced) return 'ALREADY_REPLACED';
    if (!serialValid) return 'INVALID_SERIAL';
    if (!snapshot) return 'MANUAL_REVIEW_REQUIRED';
    if (!snapshot.policy_id) return 'NO_WARRANTY';
    const terms = typeof snapshot.terms === 'string' ? JSON.parse(snapshot.terms) : snapshot.terms;
    if (terms.customer_required && (!customerId || Number(customerId) !== Number(snapshot.customer_id))) return 'PROOF_ISSUE';
    if (terms.proof_required && !proof) return 'PROOF_ISSUE';
    if (terms.serial_required && !snapshot.serial_number) return 'INVALID_SERIAL';
    if (new Date(now) < new Date(snapshot.starts_at)) return 'MANUAL_REVIEW_REQUIRED';
    return new Date(now) >= new Date(snapshot.expires_at) ? 'EXPIRED' : 'COVERED';
}
function assertClaimTransition(from, to) {
    if (!CLAIM_FLOW[from]?.includes(to)) throw warrantyError(`Cannot move ${from} to ${to}.`, 409);
}
}),
"[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Short, staff-facing document numbers: INV-001, GRN-001, CN-001 and so on.
 *
 * One counter per document type, so numbers run 001, 002, 003 for each kind of
 * document and never restart or collide. These are display/search/print
 * identifiers; internal row ids are unaffected.
 */ __turbopack_context__.s([
    "ensureDocumentNumberSchema",
    ()=>ensureDocumentNumberSchema,
    "formatDocumentNumber",
    ()=>formatDocumentNumber,
    "nextDocumentNumber",
    ()=>nextDocumentNumber
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
;
const WIDTH = 3;
async function ensureDocumentNumberSchema(db) {
    const pk = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["serialPkSql"])(db);
    await db.run(`CREATE TABLE IF NOT EXISTS document_counters (
    ${pk},
    document_type TEXT NOT NULL UNIQUE,
    last_value INTEGER NOT NULL DEFAULT 0,
    updated_at ${db.driver === 'postgres' ? 'TIMESTAMP' : 'DATETIME'} DEFAULT CURRENT_TIMESTAMP
  )`).catch(()=>{});
}
function formatDocumentNumber(prefix, value) {
    const cleanPrefix = String(prefix || '').toUpperCase();
    return `${cleanPrefix}-${String(Number(value) || 0).padStart(WIDTH, '0')}`;
}
async function nextDocumentNumber(db, { type, prefix, seed = 0 }) {
    if (!type || !prefix) throw new Error('Document number type and prefix are required.');
    await ensureDocumentNumberSchema(db);
    const cleanType = String(type).toLowerCase();
    const seedValue = Math.max(0, Number(seed) || 0);
    if (db.driver === 'postgres') {
        await db.run(`INSERT INTO document_counters (document_type, last_value)
       VALUES (?, ?)
       ON CONFLICT (document_type) DO NOTHING`, [
            cleanType,
            seedValue
        ]);
        const row = await db.get(`SELECT last_value FROM document_counters WHERE document_type = ? FOR UPDATE`, [
            cleanType
        ]);
        const next = Math.max(Number(row?.last_value || 0), seedValue) + 1;
        await db.run(`UPDATE document_counters
       SET last_value = ?, updated_at = CURRENT_TIMESTAMP
       WHERE document_type = ?`, [
            next,
            cleanType
        ]);
        return formatDocumentNumber(prefix, next);
    }
    await db.run(`INSERT OR IGNORE INTO document_counters (document_type, last_value)
     VALUES (?, ?)`, [
        cleanType,
        seedValue
    ]);
    const row = await db.get(`SELECT last_value FROM document_counters WHERE document_type = ?`, [
        cleanType
    ]);
    const next = Math.max(Number(row?.last_value || 0), seedValue) + 1;
    await db.run(`UPDATE document_counters
     SET last_value = ?, updated_at = CURRENT_TIMESTAMP
     WHERE document_type = ?`, [
        next,
        cleanType
    ]);
    return formatDocumentNumber(prefix, next);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Serial-number lifecycle for tracking_mode='serial' variants (high-value
 * accessories/electronics/warranty items) — NONE/BATCH were already live;
 * this completes SERIAL. Layered on top of lib/retail-inventory.js exactly
 * the way inventory_batches is: `inventory_balances`/`inventory_movements`
 * stay the ONE quantity source of truth (receiveStock/issueStock, called
 * unmodified, batch_id left NULL for serial mode); `inventory_serials` adds
 * per-unit IDENTITY on top, never a second quantity ledger. A serial-tracked
 * variant's on-hand count and its count of IN_STOCK serial rows must always
 * agree — that agreement is a derived fact from this layering, not
 * separately maintained state.
 *
 * Serial numbers are unique across the whole business (not just within a
 * variant) — spec explicit. Cosmetics/general retail is untouched: nothing
 * here runs unless a variant is actually tracking_mode='serial'.
 */ __turbopack_context__.s([
    "SERIAL_STATUSES",
    ()=>SERIAL_STATUSES,
    "allocateSerialsForSale",
    ()=>allocateSerialsForSale,
    "applySerialStockChange",
    ()=>applySerialStockChange,
    "ensureRetailSerialsSchema",
    ()=>ensureRetailSerialsSchema,
    "getSerial",
    ()=>getSerial,
    "listSerialsForVariant",
    ()=>listSerialsForVariant,
    "reclassifySerials",
    ()=>reclassifySerials,
    "registerSerialsOnReceipt",
    ()=>registerSerialsOnReceipt,
    "replaceCustomerServiceSerial",
    ()=>replaceCustomerServiceSerial,
    "returnSerial",
    ()=>returnSerial,
    "returnSerialToSupplier",
    ()=>returnSerialToSupplier,
    "setWarranty",
    ()=>setWarranty,
    "transferSerial",
    ()=>transferSerial
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
;
;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const SERIAL_STATUSES = [
    'IN_STOCK',
    'RESERVED',
    'SOLD',
    'RETURNED',
    'QUARANTINE',
    'DAMAGED',
    'MISSING',
    'CONSUMED',
    'RETURNED_TO_SUPPLIER',
    'WARRANTY_SERVICE',
    'WARRANTY_SUPPLIER'
];
async function ensureRetailSerialsSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_return_serial_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    return_line_id INTEGER NOT NULL,
    serial_id INTEGER NOT NULL,
    UNIQUE (return_line_id, serial_id)
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS inventory_serials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    variant_id INTEGER NOT NULL,
    serial_number TEXT NOT NULL UNIQUE,
    location_id INTEGER,
    status TEXT NOT NULL DEFAULT 'IN_STOCK',
    supplier_id INTEGER,
    reference_type TEXT,
    reference_id INTEGER,
    unit_cost NUMERIC(14,4),
    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sold_at TIMESTAMP,
    sale_line_id INTEGER,
    returned_at TIMESTAMP,
    warranty_months INTEGER,
    warranty_end_date DATE,
    warranty_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE INDEX IF NOT EXISTS idx_inventory_serials_variant ON inventory_serials(variant_id)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE INDEX IF NOT EXISTS idx_inventory_serials_status ON inventory_serials(status)`);
    // Captured at GRN DRAFT time, same as goods_receipt_line_batches — the
    // actual inventory_serials rows are only created when the GRN posts.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS goods_receipt_line_serials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    goods_receipt_line_id INTEGER NOT NULL,
    serial_number TEXT NOT NULL
  )`);
}
function dedupe(serials) {
    const clean = (serials || []).map((s)=>String(s).trim()).filter(Boolean);
    const unique = [
        ...new Set(clean)
    ];
    if (unique.length !== clean.length) throw bad('Duplicate serial numbers were entered.');
    return unique;
}
async function applySerialStockChange(db, { variantId, locationId, serialNumbers, direction, movementType, referenceType, referenceId, unitCost = null, endingStatus = 'MISSING', createdBy = null, reason = null }) {
    await ensureRetailSerialsSchema(db);
    const serials = dedupe(serialNumbers);
    if (!serials.length) throw bad('Select the exact serial identities.');
    const location = await db.get(`SELECT code FROM inventory_locations WHERE id=?`, [
        locationId
    ]);
    if (!location) throw bad('Inventory location not found.', 404);
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    for (const serial of serials){
        const row = await db.get(`SELECT id,variant_id,location_id,status FROM inventory_serials WHERE serial_number=?${lock}`, [
            serial
        ]);
        if (direction === 'in') {
            if (row) throw bad(`Serial "${serial}" already exists. Resolve its existing history before adding stock.`, 409);
        } else {
            if (!row || Number(row.variant_id) !== Number(variantId) || Number(row.location_id) !== Number(locationId) || ![
                'IN_STOCK',
                'QUARANTINE'
            ].includes(row.status)) throw bad(`Serial "${serial}" is not available at this location.`, 409);
        }
    }
    if (direction === 'in') {
        const applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
            variantId,
            locationId,
            quantity: serials.length,
            unitCost,
            movementType,
            referenceType,
            referenceId,
            createdBy,
            reason
        });
        for (const serial of serials)await db.run(`INSERT INTO inventory_serials
      (variant_id,serial_number,location_id,status,unit_cost,reference_type,reference_id)
      VALUES (?,?,?,?,?,?,?)`, [
            variantId,
            serial,
            locationId,
            location.code === 'QUARANTINE' ? 'QUARANTINE' : 'IN_STOCK',
            applied.movement.unit_cost,
            referenceType,
            referenceId
        ]);
        return applied;
    }
    const [applied] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId,
        locationId,
        quantity: serials.length,
        movementType,
        referenceType,
        referenceId,
        createdBy,
        reason
    });
    for (const serial of serials)await db.run(`UPDATE inventory_serials SET status=?,updated_at=CURRENT_TIMESTAMP WHERE serial_number=?`, [
        endingStatus,
        serial
    ]);
    return applied;
}
async function reclassifySerials(db, { variantId, fromLocationId, toLocationId, serialNumbers, referenceType, referenceId, createdBy = null, reason = null }) {
    await ensureRetailSerialsSchema(db);
    const serials = dedupe(serialNumbers);
    if (!serials.length) throw bad('Select the exact serial identities.');
    const source = await db.get(`SELECT code FROM inventory_locations WHERE id=?`, [
        fromLocationId
    ]);
    const destination = await db.get(`SELECT code FROM inventory_locations WHERE id=?`, [
        toLocationId
    ]);
    if (!source || !destination || source.code === destination.code) throw bad('Choose distinct valid locations.');
    const requiredStatus = source.code === 'QUARANTINE' ? 'QUARANTINE' : 'IN_STOCK';
    const endingStatus = destination.code === 'QUARANTINE' ? 'QUARANTINE' : 'IN_STOCK';
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    for (const serial of serials){
        const row = await db.get(`SELECT variant_id,location_id,status FROM inventory_serials WHERE serial_number=?${lock}`, [
            serial
        ]);
        if (!row || Number(row.variant_id) !== Number(variantId) || Number(row.location_id) !== Number(fromLocationId) || row.status !== requiredStatus) throw bad(`Serial "${serial}" is not available at the source location.`, 409);
    }
    const [out] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId,
        locationId: fromLocationId,
        quantity: serials.length,
        movementType: 'TRANSFER_OUT',
        referenceType,
        referenceId,
        createdBy,
        reason
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
        variantId,
        locationId: toLocationId,
        quantity: serials.length,
        movementType: 'TRANSFER_IN',
        referenceType,
        referenceId,
        createdBy,
        reason
    });
    for (const serial of serials)await db.run(`UPDATE inventory_serials SET status=?,location_id=?,updated_at=CURRENT_TIMESTAMP WHERE serial_number=?`, [
        endingStatus,
        toLocationId,
        serial
    ]);
    return out;
}
async function registerSerialsOnReceipt(db, { variantId, locationId, serialNumbers, unitCost = null, totalValue = null, supplierId = null, referenceType = null, referenceId = null, businessDayId = null, createdBy = null, reason = null }) {
    await ensureRetailSerialsSchema(db);
    const serials = dedupe(serialNumbers);
    if (!serials.length) throw bad('At least one serial number is required.');
    for (const s of serials){
        const existing = await db.get(`SELECT id FROM inventory_serials WHERE serial_number = ?`, [
            s
        ]);
        if (existing) throw bad(`Serial "${s}" already exists in the system — serial numbers must be globally unique.`, 409);
    }
    const applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
        variantId,
        locationId,
        quantity: serials.length,
        unitCost,
        totalValue,
        movementType: 'PURCHASE_RECEIPT',
        referenceType,
        referenceId,
        reason,
        businessDayId,
        createdBy
    });
    for (const s of serials){
        await db.run(`INSERT INTO inventory_serials (variant_id, serial_number, location_id, status, supplier_id, reference_type, reference_id, unit_cost)
       VALUES (?, ?, ?, 'IN_STOCK', ?, ?, ?, ?)`, [
            variantId,
            s,
            locationId,
            supplierId,
            referenceType,
            referenceId,
            unitCost
        ]);
    }
    return {
        serials,
        movement: applied.movement
    };
}
async function allocateSerialsForSale(db, { variantId, locationId, serialNumbers, saleLineId, movementType = 'SALE', referenceType = 'retail_sale_line', referenceId = null, businessDayId = null, createdBy = null, reason = null }) {
    await ensureRetailSerialsSchema(db);
    const serials = dedupe(serialNumbers);
    if (!serials.length) throw bad('Select the exact serial(s) being sold.');
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    for (const s of serials){
        const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?${lock}`, [
            s
        ]);
        if (!row) throw bad(`Serial "${s}" not found.`, 404);
        if (Number(row.variant_id) !== Number(variantId)) throw bad(`Serial "${s}" does not belong to this product.`, 400);
        if (row.status !== 'IN_STOCK') throw bad(`Serial "${s}" is not available for sale (status: ${row.status}).`, 409);
        if (locationId && Number(row.location_id) !== Number(locationId)) throw bad(`Serial "${s}" is not at the selling location.`, 409);
    }
    const applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId,
        locationId,
        quantity: serials.length,
        movementType,
        referenceType,
        referenceId: referenceId ?? saleLineId,
        businessDayId,
        createdBy,
        reason
    });
    for (const s of serials){
        await db.run(`UPDATE inventory_serials SET status = 'SOLD', sale_line_id = ?, sold_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE serial_number = ?`, [
            saleLineId,
            s
        ]);
    }
    return {
        serials,
        applied
    };
}
async function returnSerial(db, { serialNumber, originalSaleLineId, returnLineId, disposition = 'IN_STOCK', locationId, unitCost = null, totalValue = null, businessDayId = null, createdBy = null }) {
    await ensureRetailSerialsSchema(db);
    if (!Number.isSafeInteger(Number(returnLineId)) || Number(returnLineId) <= 0) throw bad('A stable return line identity is required.');
    // The caller owns the transaction. Lock identity before replay detection so
    // concurrent retries cannot insert two events or mutate a later sale's state.
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?${lock}`, [
        String(serialNumber).trim()
    ]);
    if (!row) throw bad(`Serial "${serialNumber}" not found.`, 404);
    const line = await db.get(`SELECT original_sale_line_id,variant_id FROM retail_return_lines WHERE id=?`, [
        returnLineId
    ]);
    if (!line || Number(line.original_sale_line_id) !== Number(originalSaleLineId) || Number(line.variant_id) !== Number(row.variant_id)) {
        throw bad('Serial return event does not match the original sale line.');
    }
    const event = await db.get(`SELECT id FROM retail_return_serial_events WHERE return_line_id=? AND serial_id=?`, [
        returnLineId,
        row.id
    ]);
    if (event) return row;
    if (Number(row.sale_line_id) !== Number(originalSaleLineId)) {
        throw bad(`Serial "${serialNumber}" was not sold on this sale line.`, 400);
    }
    if (![
        'IN_STOCK',
        'QUARANTINE',
        'DAMAGED'
    ].includes(disposition)) throw bad(`Unknown return disposition "${disposition}".`);
    if (row.status !== 'SOLD') throw bad(`Serial "${serialNumber}" is not sold (status: ${row.status}).`, 409);
    const inserted = await db.run(`INSERT INTO retail_return_serial_events (return_line_id,serial_id) VALUES (?,?)`, [
        returnLineId,
        row.id
    ]);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
        variantId: row.variant_id,
        locationId,
        quantity: 1,
        unitCost,
        totalValue,
        movementType: 'CUSTOMER_RETURN',
        referenceType: 'retail_return_serial_event',
        referenceId: inserted.lastInsertRowid,
        businessDayId,
        createdBy
    });
    await db.run(`UPDATE inventory_serials SET status = ?, location_id = ?, returned_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        disposition,
        locationId,
        row.id
    ]);
    return row;
}
async function returnSerialToSupplier(db, { serialNumber, receiptLineId = null, returnLineId = null, locationId = null, businessDayId = null, createdBy = null }) {
    await ensureRetailSerialsSchema(db);
    const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?`, [
        String(serialNumber).trim()
    ]);
    if (!row) throw bad(`Serial "${serialNumber}" not found.`, 404);
    if (row.status !== 'IN_STOCK') throw bad(`Serial "${serialNumber}" is not in stock (status: ${row.status}).`, 409);
    if (receiptLineId && (row.reference_type !== 'goods_receipt_line' || Number(row.reference_id) !== Number(receiptLineId))) {
        throw bad(`Serial "${serialNumber}" was not received on this receipt line.`, 409);
    }
    if (locationId && Number(row.location_id) !== Number(locationId)) throw bad(`Serial "${serialNumber}" is not at the return location.`, 409);
    const applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId: row.variant_id,
        locationId: row.location_id,
        quantity: 1,
        movementType: 'PURCHASE_RETURN',
        referenceType: returnLineId ? 'purchase_return_line_serial' : 'purchase_return_serial',
        referenceId: returnLineId ? (await db.get(`SELECT id FROM purchase_return_line_serials WHERE purchase_return_line_id=? AND serial_number=?`, [
            returnLineId,
            serialNumber
        ]))?.id : row.id,
        businessDayId,
        createdBy
    });
    await db.run(`UPDATE inventory_serials SET status = 'RETURNED_TO_SUPPLIER', updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        row.id
    ]);
    return {
        ...row,
        applied
    };
}
async function transferSerial(db, { serialNumber, fromLocationId, toLocationId, referenceType = 'retail_transfer_serial', referenceId = null, businessDayId = null, createdBy = null }) {
    await ensureRetailSerialsSchema(db);
    const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?`, [
        String(serialNumber).trim()
    ]);
    if (!row) throw bad(`Serial "${serialNumber}" not found.`, 404);
    if (row.status !== 'IN_STOCK') throw bad(`Serial "${serialNumber}" is not available to transfer (status: ${row.status}).`, 409);
    if (Number(row.location_id) !== Number(fromLocationId)) throw bad(`Serial "${serialNumber}" is not at the source location.`, 409);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(db, {
        variantId: row.variant_id,
        locationId: fromLocationId,
        quantity: 1,
        movementType: 'TRANSFER_OUT',
        referenceType,
        referenceId: referenceId ?? row.id,
        businessDayId,
        createdBy
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(db, {
        variantId: row.variant_id,
        locationId: toLocationId,
        quantity: 1,
        movementType: 'TRANSFER_IN',
        referenceType,
        referenceId: referenceId ?? row.id,
        businessDayId,
        createdBy
    });
    await db.run(`UPDATE inventory_serials SET location_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        toLocationId,
        row.id
    ]);
    return row;
}
async function setWarranty(db, { serialNumber, warrantyMonths, warrantyNotes }) {
    await ensureRetailSerialsSchema(db);
    const row = await db.get(`SELECT * FROM inventory_serials WHERE serial_number = ?`, [
        String(serialNumber).trim()
    ]);
    if (!row) throw bad(`Serial "${serialNumber}" not found.`, 404);
    const months = Math.max(0, parseInt(warrantyMonths, 10) || 0);
    const base = row.sold_at || new Date().toISOString();
    const end = months > 0 ? new Date(new Date(base).getTime() + months * 30 * 86400000).toISOString().slice(0, 10) : null;
    await db.run(`UPDATE inventory_serials SET warranty_months = ?, warranty_end_date = ?, warranty_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
        months || null,
        end,
        warrantyNotes || null,
        row.id
    ]);
    return db.get(`SELECT * FROM inventory_serials WHERE id = ?`, [
        row.id
    ]);
}
async function getSerial(db, serialNumber) {
    await ensureRetailSerialsSchema(db);
    return db.get(`SELECT s.*, v.variant_name, mi.name AS product_name, sl.product_name_snapshot, sl.retail_sale_id,
            rs.sale_number, rs.customer_id, c.name AS customer_name
       FROM inventory_serials s
       LEFT JOIN product_variants v ON v.id = s.variant_id
       LEFT JOIN products mi ON mi.id = v.product_id
       LEFT JOIN retail_sale_lines sl ON sl.id = s.sale_line_id
       LEFT JOIN retail_sales rs ON rs.id = sl.retail_sale_id
       LEFT JOIN customers c ON c.id = rs.customer_id
      WHERE s.serial_number = ?`, [
        String(serialNumber).trim()
    ]);
}
async function replaceCustomerServiceSerial(db, { oldSerial, newSerial, claimId, supplierId }) {
    const suffix = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    const original = await db.get(`SELECT * FROM inventory_serials WHERE serial_number=?${suffix}`, [
        oldSerial
    ]);
    const serial = String(newSerial || '').trim();
    if (!original || original.status !== 'WARRANTY_SUPPLIER' || !serial || serial.length > 120) throw bad('An outstanding customer-owned supplier serial and a new serial are required.', 409);
    if (await db.get('SELECT id FROM inventory_serials WHERE serial_number=?', [
        serial
    ])) throw bad('Replacement serial already exists.', 409);
    await db.run("INSERT INTO inventory_serials(variant_id,serial_number,status,supplier_id,sale_line_id,reference_type,reference_id) VALUES (?,?,'WARRANTY_SERVICE',?,?,'warranty_supplier_customer',?)", [
        original.variant_id,
        serial,
        supplierId,
        original.sale_line_id,
        claimId
    ]);
    await db.run("UPDATE inventory_serials SET status='RETURNED_TO_SUPPLIER',updated_at=CURRENT_TIMESTAMP WHERE id=?", [
        original.id
    ]);
    return serial;
}
async function listSerialsForVariant(db, variantId, { status = null, locationId = null } = {}) {
    await ensureRetailSerialsSchema(db);
    const clauses = [
        'variant_id = ?'
    ];
    const params = [
        variantId
    ];
    if (status) {
        clauses.push('status = ?');
        params.push(status);
    }
    if (locationId) {
        clauses.push('location_id = ?');
        params.push(locationId);
    }
    return db.all(`SELECT * FROM inventory_serials WHERE ${clauses.join(' AND ')} ORDER BY received_at`, params);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-purchasing.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Retail purchasing: Purchase Order -> Goods Receipt -> Accounts Payable ->
 * Supplier Payment -> Purchase Return.
 *
 * Lines are keyed to product_variants (the schema migration) and move stock
 * through lib/retail-inventory.js (receiveStock / issueStock).
 *
 * ── ACCOUNTING MODEL (see the schema migration) ─────────────────────────────────
 * Perpetual inventory: a receipt debits 1210 "Retail Inventory" and a sale
 * later debits 5080 "Cost of Goods Sold", so goods still on the shelf are
 * never expensed. Purchase tax is capitalized into the 1210 debit along with
 * the goods cost (net landed cost); there is no separate recoverable
 * input-tax account.
 *
 * A purchase return removes value at the CURRENT MOVING-AVERAGE cost, never
 * the line's entered price or the batch's original receipt cost — enforced by
 * lib/retail-inventory.js's postMovement(), which always prices an outbound
 * movement (including PURCHASE_RETURN) at the average, so this file reads the
 * actual cost back off the posted movements rather than trusting its own
 * purchase_return_lines.unit_cost input for the journal.
 *
 * Every mutator below is transaction-safe: postGoodsReceipt / postPurchaseReturn
 * wrap the whole operation (lines, inventory movements, PO/GRN status, journal)
 * in one db.transaction() and roll back completely on any failure.
 */ __turbopack_context__.s([
    "approvePurchaseOrder",
    ()=>approvePurchaseOrder,
    "cancelPurchaseOrder",
    ()=>cancelPurchaseOrder,
    "createGoodsReceipt",
    ()=>createGoodsReceipt,
    "createPurchaseOrder",
    ()=>createPurchaseOrder,
    "createPurchaseReturn",
    ()=>createPurchaseReturn,
    "ensureRetailPurchasingSchema",
    ()=>ensureRetailPurchasingSchema,
    "getGoodsReceipt",
    ()=>getGoodsReceipt,
    "getPurchaseOrder",
    ()=>getPurchaseOrder,
    "getPurchaseReturn",
    ()=>getPurchaseReturn,
    "postGoodsReceipt",
    ()=>postGoodsReceipt,
    "postPurchaseReturn",
    ()=>postPurchaseReturn,
    "reconcileRetailInventoryValuation",
    ()=>reconcileRetailInventoryValuation,
    "rejectPurchaseOrder",
    ()=>rejectPurchaseOrder,
    "submitPurchaseOrder",
    ()=>submitPurchaseOrder
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/report-dates.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-route] (ecmascript)");
;
;
;
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
// Same set as lib/accounting.js's private CREDIT_TO_AP — a purchase left
// unpaid is a payable, not cash out. Duplicated locally rather than reaching
// into that module's internals for one constant.
const CREDIT_METHODS = new Set([
    'credit',
    'due',
    'unpaid',
    'on_credit',
    'payable'
]);
function resolvePurchasePaymentAccount(method) {
    const m = String(method || 'credit').toLowerCase();
    if (CREDIT_METHODS.has(m)) return '2010';
    if (m === 'business_funding') return '1050';
    if (m === 'owner_pocket') return '3010';
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paymentAccountCode"])(m); // cash -> 1010, bank/card/qr/esewa/khalti/fonepay/online -> 1020
}
let ENSURED = false;
async function ensureRetailPurchasingSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailInventorySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureDocumentNumberSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    po_number TEXT NOT NULL UNIQUE,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    location_id INTEGER REFERENCES inventory_locations(id),
    order_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expected_date DATE,
    currency TEXT NOT NULL DEFAULT 'NPR',
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    created_by INTEGER,
    approved_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_order_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_order_id INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    supplier_product_code TEXT,
    ordered_quantity NUMERIC(14,3) NOT NULL,
    purchase_unit TEXT NOT NULL DEFAULT 'unit',
    conversion_factor NUMERIC(14,4) NOT NULL DEFAULT 1,
    unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    quantity_received NUMERIC(14,3) NOT NULL DEFAULT 0,
    notes TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS goods_receipts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    grn_number TEXT NOT NULL UNIQUE,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    purchase_order_id INTEGER REFERENCES purchase_orders(id),
    location_id INTEGER NOT NULL REFERENCES inventory_locations(id),
    receipt_date DATE NOT NULL DEFAULT CURRENT_DATE,
    received_by INTEGER,
    invoice_number TEXT,
    invoice_date DATE,
    payment_method TEXT NOT NULL DEFAULT 'credit',
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    posted_at TIMESTAMP,
    voided_at TIMESTAMP,
    void_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_goods_receipts_supplier_invoice_unique
    ON goods_receipts(supplier_id, invoice_number)
    WHERE invoice_number IS NOT NULL AND invoice_number <> '' AND status <> 'VOIDED'`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS goods_receipt_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    goods_receipt_id INTEGER NOT NULL REFERENCES goods_receipts(id) ON DELETE CASCADE,
    purchase_order_line_id INTEGER REFERENCES purchase_order_lines(id),
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    quantity_received NUMERIC(14,3) NOT NULL,
    purchase_unit TEXT NOT NULL DEFAULT 'unit',
    conversion_factor NUMERIC(14,4) NOT NULL DEFAULT 1,
    stock_quantity NUMERIC(14,3) NOT NULL,
    unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    notes TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS goods_receipt_line_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    goods_receipt_line_id INTEGER NOT NULL REFERENCES goods_receipt_lines(id) ON DELETE CASCADE,
    batch_number TEXT NOT NULL,
    manufactured_date DATE,
    expiry_date DATE,
    quantity NUMERIC(14,3) NOT NULL
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_returns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    return_number TEXT NOT NULL UNIQUE,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    goods_receipt_id INTEGER REFERENCES goods_receipts(id),
    location_id INTEGER NOT NULL REFERENCES inventory_locations(id),
    return_date DATE NOT NULL DEFAULT CURRENT_DATE,
    reason TEXT,
    refund_method TEXT NOT NULL DEFAULT 'credit_note',
    status TEXT NOT NULL DEFAULT 'DRAFT',
    created_by INTEGER,
    posted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_return_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_return_id INTEGER NOT NULL REFERENCES purchase_returns(id) ON DELETE CASCADE,
    goods_receipt_line_id INTEGER REFERENCES goods_receipt_lines(id),
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    batch_id INTEGER REFERENCES inventory_batches(id),
    quantity NUMERIC(14,3) NOT NULL,
    unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    inventory_unit_cost NUMERIC(14,4),
    inventory_value NUMERIC(14,2),
    variance_amount NUMERIC(14,2),
    reason TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS purchase_return_line_serials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_return_line_id INTEGER NOT NULL REFERENCES purchase_return_lines(id) ON DELETE CASCADE,
    serial_number TEXT NOT NULL,
    UNIQUE (purchase_return_line_id, serial_number)
  )`);
    if (!ENSURED) {
        // GRN posting remembers the last purchase cost on the variant.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'purchase_cost', 'NUMERIC(14,2)');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'tracking_mode', "TEXT NOT NULL DEFAULT 'none'");
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'submitted_by', 'INTEGER');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'submitted_at', 'TIMESTAMP');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'approved_at', 'TIMESTAMP');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'rejected_by', 'INTEGER');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'rejected_at', 'TIMESTAMP');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'purchase_orders', 'rejection_reason', 'TEXT');
        ENSURED = true;
    }
}
function lineNet(qty, unitCost, discount, tax) {
    return round2(qty * unitCost - Number(discount || 0) + Number(tax || 0));
}
async function createPurchaseOrder(db, data) {
    const lines = (data.lines || []).map((l)=>{
        const orderedQuantity = Number(l.ordered_quantity ?? l.orderedQuantity);
        const unitCost = Number(l.unit_cost ?? l.unitCost ?? 0);
        if (!l.variant_id && !l.variantId) throw bad('Every PO line needs a variant.');
        if (!(orderedQuantity > 0)) throw bad('Ordered quantity must be greater than zero.');
        const discount = Number(l.discount_amount ?? l.discountAmount ?? 0);
        const tax = Number(l.tax_amount ?? l.taxAmount ?? 0);
        return {
            variant_id: Number(l.variant_id ?? l.variantId),
            supplier_product_code: l.supplier_product_code ?? l.supplierProductCode ?? null,
            ordered_quantity: orderedQuantity,
            purchase_unit: l.purchase_unit ?? l.purchaseUnit ?? 'unit',
            conversion_factor: Number(l.conversion_factor ?? l.conversionFactor ?? 1) || 1,
            unit_cost: unitCost,
            discount_amount: discount,
            tax_amount: tax,
            net_amount: lineNet(orderedQuantity, unitCost, discount, tax),
            notes: l.notes || null
        };
    });
    if (!lines.length) throw bad('Add at least one purchase order line.');
    if (!data.supplier_id && !data.supplierId) throw bad('Choose a supplier.');
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const poNumber = data.po_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'purchase_order',
            prefix: 'PO'
        });
        const locationId = data.location_id || data.locationId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx))?.id || null;
        const result = await tx.run(`INSERT INTO purchase_orders
         (po_number, supplier_id, location_id, order_date, expected_date, currency, notes, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'DRAFT', ?)`, [
            poNumber,
            Number(data.supplier_id ?? data.supplierId),
            locationId,
            data.order_date || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalDateString"])(),
            data.expected_date || null,
            data.currency || 'NPR',
            data.notes || null,
            data.created_by ?? data.createdBy ?? null
        ]);
        const poId = result.lastInsertRowid;
        for (const l of lines){
            await tx.run(`INSERT INTO purchase_order_lines
           (purchase_order_id, variant_id, supplier_product_code, ordered_quantity, purchase_unit,
            conversion_factor, unit_cost, discount_amount, tax_amount, net_amount, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                poId,
                l.variant_id,
                l.supplier_product_code,
                l.ordered_quantity,
                l.purchase_unit,
                l.conversion_factor,
                l.unit_cost,
                l.discount_amount,
                l.tax_amount,
                l.net_amount,
                l.notes
            ]);
        }
        return getPurchaseOrder(tx, poId);
    });
}
async function getPurchaseOrder(db, id) {
    const po = await db.get(`SELECT * FROM purchase_orders WHERE id = ?`, [
        id
    ]);
    if (!po) return null;
    const lines = await db.all(`SELECT pol.*, v.variant_name, v.sku, mi.name AS product_name, v.tracking_mode FROM purchase_order_lines pol
     LEFT JOIN product_variants v ON v.id = pol.variant_id
     LEFT JOIN products mi ON mi.id = v.product_id
     WHERE pol.purchase_order_id = ? ORDER BY pol.id`, [
        id
    ]);
    return {
        ...po,
        lines
    };
}
async function submitPurchaseOrder(db, id, { submittedBy = null } = {}) {
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const po = await tx.get(`SELECT id,status FROM purchase_orders WHERE id=?${lock}`, [
            id
        ]);
        if (!po) throw bad('Purchase order not found.', 404);
        if (po.status !== 'DRAFT') throw bad(`Cannot submit a PO in status ${po.status}.`, 409);
        await tx.run(`UPDATE purchase_orders SET status='PENDING_APPROVAL',submitted_by=?,submitted_at=CURRENT_TIMESTAMP,
      updated_at=CURRENT_TIMESTAMP WHERE id=?`, [
            submittedBy,
            id
        ]);
        return getPurchaseOrder(tx, id);
    });
}
async function rejectPurchaseOrder(db, id, { rejectedBy = null, reason } = {}) {
    await ensureRetailPurchasingSchema(db);
    const cleanReason = String(reason || '').trim();
    if (!cleanReason) throw bad('A rejection reason is required.');
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const po = await tx.get(`SELECT id,status FROM purchase_orders WHERE id=?${lock}`, [
            id
        ]);
        if (!po) throw bad('Purchase order not found.', 404);
        if (po.status !== 'PENDING_APPROVAL') throw bad(`Cannot reject a PO in status ${po.status}.`, 409);
        await tx.run(`UPDATE purchase_orders SET status='REJECTED',rejected_by=?,rejected_at=CURRENT_TIMESTAMP,
      rejection_reason=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`, [
            rejectedBy,
            cleanReason,
            id
        ]);
        return getPurchaseOrder(tx, id);
    });
}
async function approvePurchaseOrder(db, id, { approvedBy = null } = {}) {
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const po = await tx.get(`SELECT * FROM purchase_orders WHERE id = ?${lock}`, [
            id
        ]);
        if (!po) throw bad('Purchase order not found.', 404);
        if (po.status !== 'PENDING_APPROVAL') throw bad(`Cannot approve a PO in status ${po.status}. Submit it for approval first.`, 409);
        await tx.run(`UPDATE purchase_orders SET status = 'APPROVED', approved_by = ?, approved_at=CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            approvedBy,
            id
        ]);
        return getPurchaseOrder(tx, id);
    });
}
async function cancelPurchaseOrder(db, id, { reason = null } = {}) {
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const po = await tx.get(`SELECT * FROM purchase_orders WHERE id = ?`, [
            id
        ]);
        if (!po) throw bad('Purchase order not found.', 404);
        if (po.status === 'CANCELLED') throw bad('Already cancelled.', 409);
        const received = await tx.get(`SELECT COALESCE(SUM(quantity_received), 0) AS total FROM purchase_order_lines WHERE purchase_order_id = ?`, [
            id
        ]);
        if (Number(received?.total || 0) > 0) {
            throw bad('Stock has already been received against this PO — use a purchase return, not cancellation.', 409);
        }
        await tx.run(`UPDATE purchase_orders SET status = 'CANCELLED', notes = COALESCE(notes || ' | ', '') || ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            reason ? `Cancelled: ${reason}` : 'Cancelled',
            id
        ]);
        return getPurchaseOrder(tx, id);
    });
}
/* -------------------------------------------------------------- goods receipts */ function computeGrnLine(l) {
    const quantityReceived = Number(l.quantity_received ?? l.quantityReceived);
    if (!(quantityReceived > 0)) throw bad('Each GRN line needs a positive received quantity.');
    const conversionFactor = Number(l.conversion_factor ?? l.conversionFactor ?? 1) || 1;
    const unitCost = Number(l.unit_cost ?? l.unitCost ?? 0);
    const discount = Number(l.discount_amount ?? l.discountAmount ?? 0);
    const tax = Number(l.tax_amount ?? l.taxAmount ?? 0);
    const stockQuantity = round2(quantityReceived * conversionFactor);
    const batches = (l.batches || []).map((b)=>({
            batch_number: String(b.batch_number ?? b.batchNumber ?? '').trim(),
            manufactured_date: b.manufactured_date ?? b.manufacturedDate ?? null,
            expiry_date: b.expiry_date ?? b.expiryDate ?? null,
            quantity: Number(b.quantity)
        }));
    if (batches.length) {
        const sum = round2(batches.reduce((s, b)=>s + b.quantity, 0));
        if (Math.abs(sum - stockQuantity) > 0.005) {
            throw bad(`Batch quantities (${sum}) must add up to the line's stock quantity (${stockQuantity}).`);
        }
        if (batches.some((b)=>!b.batch_number)) throw bad('Every batch split needs a batch number.');
        if (batches.some((b)=>b.manufactured_date && b.expiry_date && b.expiry_date < b.manufactured_date)) {
            throw bad('Expiry date cannot be before the manufacturing date.');
        }
    }
    // Serial-tracked lines: exact count enforced at POST time (needs the
    // variant's tracking_mode, not known here) — captured now, validated there.
    const serialNumbers = [
        ...new Set((l.serial_numbers ?? l.serialNumbers ?? []).map((s)=>String(s).trim()).filter(Boolean))
    ];
    return {
        purchase_order_line_id: l.purchase_order_line_id ?? l.purchaseOrderLineId ?? null,
        variant_id: Number(l.variant_id ?? l.variantId),
        quantity_received: quantityReceived,
        purchase_unit: l.purchase_unit ?? l.purchaseUnit ?? 'unit',
        conversion_factor: conversionFactor,
        stock_quantity: stockQuantity,
        unit_cost: unitCost,
        discount_amount: discount,
        tax_amount: tax,
        net_amount: lineNet(quantityReceived, unitCost, discount, tax),
        notes: l.notes || null,
        batches,
        serialNumbers
    };
}
async function createGoodsReceipt(db, data) {
    const lines = (data.lines || []).map(computeGrnLine);
    if (!lines.length) throw bad('Add at least one goods receipt line.');
    if (!data.supplier_id && !data.supplierId) throw bad('Choose a supplier.');
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const grnNumber = data.grn_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'goods_receipt',
            prefix: 'GRN'
        });
        const locationId = data.location_id || data.locationId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx))?.id;
        if (!locationId) throw bad('No destination location available.');
        const result = await tx.run(`INSERT INTO goods_receipts
         (grn_number, supplier_id, purchase_order_id, location_id, receipt_date, received_by,
          invoice_number, invoice_date, payment_method, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT')`, [
            grnNumber,
            Number(data.supplier_id ?? data.supplierId),
            data.purchase_order_id ?? data.purchaseOrderId ?? null,
            locationId,
            data.receipt_date || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalDateString"])(),
            data.received_by ?? data.receivedBy ?? null,
            data.invoice_number ?? data.invoiceNumber ?? null,
            data.invoice_date ?? data.invoiceDate ?? null,
            data.payment_method ?? data.paymentMethod ?? 'credit',
            data.notes || null
        ]);
        const grnId = result.lastInsertRowid;
        for (const l of lines){
            const lineResult = await tx.run(`INSERT INTO goods_receipt_lines
           (goods_receipt_id, purchase_order_line_id, variant_id, quantity_received, purchase_unit,
            conversion_factor, stock_quantity, unit_cost, discount_amount, tax_amount, net_amount, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                grnId,
                l.purchase_order_line_id,
                l.variant_id,
                l.quantity_received,
                l.purchase_unit,
                l.conversion_factor,
                l.stock_quantity,
                l.unit_cost,
                l.discount_amount,
                l.tax_amount,
                l.net_amount,
                l.notes
            ]);
            const lineId = lineResult.lastInsertRowid;
            for (const b of l.batches){
                await tx.run(`INSERT INTO goods_receipt_line_batches (goods_receipt_line_id, batch_number, manufactured_date, expiry_date, quantity)
           VALUES (?, ?, ?, ?, ?)`, [
                    lineId,
                    b.batch_number,
                    b.manufactured_date,
                    b.expiry_date,
                    b.quantity
                ]);
            }
            if (l.serialNumbers.length) {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailSerialsSchema"])(tx);
                for (const serial of l.serialNumbers){
                    await tx.run(`INSERT INTO goods_receipt_line_serials (goods_receipt_line_id, serial_number) VALUES (?, ?)`, [
                        lineId,
                        serial
                    ]);
                }
            }
        }
        return getGoodsReceipt(tx, grnId);
    });
}
async function getGoodsReceipt(db, id) {
    const grn = await db.get(`SELECT * FROM goods_receipts WHERE id = ?`, [
        id
    ]);
    if (!grn) return null;
    const lines = await db.all(`SELECT grl.*, v.variant_name, v.tracking_mode, mi.name AS product_name FROM goods_receipt_lines grl
     LEFT JOIN product_variants v ON v.id = grl.variant_id
     LEFT JOIN products mi ON mi.id = v.product_id
     WHERE grl.goods_receipt_id = ? ORDER BY grl.id`, [
        id
    ]);
    for (const line of lines){
        line.batches = await db.all(`SELECT * FROM goods_receipt_line_batches WHERE goods_receipt_line_id = ? ORDER BY id`, [
            line.id
        ]);
        line.serial_numbers = (await db.all(`SELECT serial_number FROM goods_receipt_line_serials WHERE goods_receipt_line_id = ? ORDER BY id`, [
            line.id
        ]).catch(()=>[])).map((r)=>r.serial_number);
        const returned = await db.get(`SELECT COALESCE(SUM(prl.quantity),0) AS quantity FROM purchase_return_lines prl
      JOIN purchase_returns pr ON pr.id=prl.purchase_return_id WHERE prl.goods_receipt_line_id=? AND pr.status='POSTED'`, [
            line.id
        ]);
        line.returned_quantity = Number(returned?.quantity || 0);
        if (line.tracking_mode === 'batch') {
            line.inventory_batches = await db.all(`SELECT DISTINCT ib.id,ib.batch_number,ib.expiry_date,b.quantity_on_hand
        FROM inventory_movements m JOIN inventory_batches ib ON ib.id=m.batch_id
        LEFT JOIN inventory_balances b ON b.batch_id=ib.id AND b.location_id=?
        WHERE m.reference_type='goods_receipt_line' AND m.reference_id=? AND m.movement_type='PURCHASE_RECEIPT'`, [
                grn.location_id,
                line.id
            ]);
        }
        if (line.tracking_mode === 'serial') {
            line.available_serial_numbers = (await db.all(`SELECT serial_number FROM inventory_serials WHERE reference_type='goods_receipt_line'
        AND reference_id=? AND status='IN_STOCK' AND location_id=? ORDER BY serial_number`, [
                line.id,
                grn.location_id
            ])).map((r)=>r.serial_number);
        }
    }
    return {
        ...grn,
        lines
    };
}
async function recomputePurchaseOrderStatus(db, purchaseOrderId) {
    if (!purchaseOrderId) return;
    const lines = await db.all(`SELECT ordered_quantity, quantity_received FROM purchase_order_lines WHERE purchase_order_id = ?`, [
        purchaseOrderId
    ]);
    if (!lines.length) return;
    const allReceived = lines.every((l)=>Number(l.quantity_received) >= Number(l.ordered_quantity) - 0.0005);
    const anyReceived = lines.some((l)=>Number(l.quantity_received) > 0.0005);
    const status = allReceived ? 'RECEIVED' : anyReceived ? 'PARTIALLY_RECEIVED' : null;
    if (status) {
        await db.run(`UPDATE purchase_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status NOT IN ('CANCELLED','CLOSED')`, [
            status,
            purchaseOrderId
        ]);
    }
}
async function postGoodsReceipt(db, id, { postedBy = null, allowOverReceipt = false, businessDayId = null, priceUpdates = [] } = {}) {
    for (const update of priceUpdates){
        for (const key of [
            'price',
            'wholesalePrice'
        ]){
            if (update[key] != null && update[key] !== '' && !(Number(update[key]) >= 0)) throw bad('Selling prices must be non-negative numbers.');
        }
    }
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const grn = await tx.get(`SELECT * FROM goods_receipts WHERE id = ?${lock}`, [
            id
        ]);
        if (!grn) throw bad('Goods receipt not found.', 404);
        if (grn.status === 'POSTED') return getGoodsReceipt(tx, id); // idempotent replay
        if (grn.status === 'VOIDED') throw bad('This goods receipt was voided.', 409);
        const lines = await tx.all(`SELECT * FROM goods_receipt_lines WHERE goods_receipt_id = ?`, [
            id
        ]);
        if (grn.purchase_order_id) {
            const po = await tx.get(`SELECT id,supplier_id,status FROM purchase_orders WHERE id=?${lock}`, [
                grn.purchase_order_id
            ]);
            if (!po || Number(po.supplier_id) !== Number(grn.supplier_id) || ![
                'APPROVED',
                'PARTIALLY_RECEIVED'
            ].includes(po.status)) {
                throw bad('Receipt must belong to an approved purchase order for the same supplier.', 409);
            }
        }
        let totalNet = 0;
        for (const line of lines){
            const variant = await tx.get(`SELECT * FROM product_variants WHERE id = ?`, [
                line.variant_id
            ]);
            if (!variant) throw bad(`Variant ${line.variant_id} not found.`);
            if (line.purchase_order_line_id) {
                const poLine = await tx.get(`SELECT * FROM purchase_order_lines WHERE id = ?${lock}`, [
                    line.purchase_order_line_id
                ]);
                if (!poLine || Number(poLine.purchase_order_id) !== Number(grn.purchase_order_id) || Number(poLine.variant_id) !== Number(line.variant_id)) {
                    throw bad('Receipt line does not match the selected purchase order and product.', 409);
                }
                if (poLine) {
                    const remaining = round2(Number(poLine.ordered_quantity) - Number(poLine.quantity_received));
                    if (line.quantity_received - remaining > 0.005 && !allowOverReceipt) {
                        throw bad(`Over-receipt: PO line ${poLine.id} has ${remaining} ${poLine.purchase_unit} remaining, this GRN line receives ${line.quantity_received}.`, 409);
                    }
                    await tx.run(`UPDATE purchase_order_lines SET quantity_received = quantity_received + ? WHERE id = ?`, [
                        line.quantity_received,
                        poLine.id
                    ]);
                }
            } else if (grn.purchase_order_id) {
                throw bad('Every purchase order receipt line must reference its order line.', 409);
            }
            const batches = await tx.all(`SELECT * FROM goods_receipt_line_batches WHERE goods_receipt_line_id = ?`, [
                line.id
            ]);
            if (variant.tracking_mode === 'batch' && !batches.length) {
                throw bad(`"${variant.variant_name}" is batch-tracked — this GRN line needs at least one batch.`);
            }
            if (variant.tracking_mode === 'serial') {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailSerialsSchema"])(tx);
                const serialRows = await tx.all(`SELECT serial_number FROM goods_receipt_line_serials WHERE goods_receipt_line_id = ?`, [
                    line.id
                ]);
                const serials = serialRows.map((r)=>r.serial_number);
                if (serials.length !== Number(line.quantity_received)) {
                    throw bad(`"${variant.variant_name}" received quantity is ${line.quantity_received} but ${serials.length} serial number(s) were entered — they must match exactly.`, 400);
                }
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["registerSerialsOnReceipt"])(tx, {
                    variantId: line.variant_id,
                    locationId: grn.location_id,
                    serialNumbers: serials,
                    unitCost: line.unit_cost,
                    totalValue: line.net_amount,
                    supplierId: grn.supplier_id,
                    referenceType: 'goods_receipt_line',
                    referenceId: line.id,
                    reason: `GRN ${grn.grn_number}`,
                    businessDayId,
                    createdBy: postedBy
                });
                totalNet = round2(totalNet + Number(line.net_amount));
                continue; // registerSerialsOnReceipt already called receiveStock — skip the generic paths below.
            }
            if (batches.length) {
                const values = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["allocateValue"])(line.net_amount, batches.map((b)=>b.quantity));
                for (const [index, b] of batches.entries()){
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                        variantId: line.variant_id,
                        locationId: grn.location_id,
                        quantity: b.quantity,
                        unitCost: line.unit_cost,
                        totalValue: values[index],
                        movementType: 'PURCHASE_RECEIPT',
                        batchNumber: b.batch_number,
                        manufacturedDate: b.manufactured_date,
                        expiryDate: b.expiry_date,
                        supplierId: grn.supplier_id,
                        // Provenance is recoverable via this movement's reference_type/reference_id.
                        referenceType: 'goods_receipt_line',
                        referenceId: line.id,
                        reason: `GRN ${grn.grn_number}`,
                        businessDayId,
                        createdBy: postedBy
                    });
                }
            } else {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                    variantId: line.variant_id,
                    locationId: grn.location_id,
                    quantity: line.stock_quantity,
                    unitCost: line.unit_cost,
                    totalValue: line.net_amount,
                    movementType: 'PURCHASE_RECEIPT',
                    referenceType: 'goods_receipt_line',
                    referenceId: line.id,
                    reason: `GRN ${grn.grn_number}`,
                    businessDayId,
                    createdBy: postedBy
                });
            }
            totalNet = round2(totalNet + Number(line.net_amount));
        }
        if (grn.purchase_order_id) await recomputePurchaseOrderStatus(tx, grn.purchase_order_id);
        // The next purchase of the same item starts from what it cost this time.
        for (const line of lines){
            if (Number(line.unit_cost) > 0) await tx.run(`UPDATE product_variants SET purchase_cost = ? WHERE id = ?`, [
                line.unit_cost,
                line.variant_id
            ]);
        }
        // New selling prices typed on the purchase take effect with the stock, or not at all.
        const receivedIds = new Set(lines.map((line)=>Number(line.variant_id)));
        for (const update of priceUpdates){
            const variantId = Number(update.variantId);
            if (!receivedIds.has(variantId)) throw bad('A price change must be for an item on this purchase.');
            if (update.price != null && update.price !== '') await tx.run(`UPDATE product_variants SET price = ? WHERE id = ?`, [
                Number(update.price),
                variantId
            ]);
            if (update.wholesalePrice !== undefined) await tx.run(`UPDATE product_variants SET wholesale_price = ? WHERE id = ?`, [
                update.wholesalePrice === '' || update.wholesalePrice == null ? null : Number(update.wholesalePrice),
                variantId
            ]);
            await tx.run(`UPDATE products SET base_price = (SELECT price FROM product_variants WHERE product_id = products.id AND merchandising_active = 1 ORDER BY is_default DESC, id LIMIT 1)
        WHERE id = (SELECT product_id FROM product_variants WHERE id = ?)`, [
                variantId
            ]);
        }
        const resolvedBusinessDayId = businessDayId || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true,
            allowStale: true
        });
        if (totalNet > 0.005) {
            const creditCode = resolvePurchasePaymentAccount(grn.payment_method);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
                entry_date: grn.invoice_date || grn.receipt_date,
                memo: `Goods receipt ${grn.grn_number}${grn.invoice_number ? ` — invoice ${grn.invoice_number}` : ''}`,
                source_type: 'goods_receipt',
                source_id: grn.id,
                created_by: postedBy,
                business_day_id: resolvedBusinessDayId,
                lines: [
                    {
                        code: '1210',
                        debit: totalNet,
                        credit: 0,
                        memo: 'Retail inventory received'
                    },
                    {
                        code: creditCode,
                        debit: 0,
                        credit: totalNet,
                        supplier_id: creditCode === '2010' ? grn.supplier_id : null,
                        memo: `Paid ${grn.payment_method}`
                    }
                ]
            });
        }
        await tx.run(`UPDATE goods_receipts SET status = 'POSTED', posted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            id
        ]);
        return getGoodsReceipt(tx, id);
    });
}
/* ------------------------------------------------------------- purchase returns */ function computeReturnLine(l) {
    const quantity = Number(l.quantity);
    if (!(quantity > 0)) throw bad('Each return line needs a positive quantity.');
    return {
        goods_receipt_line_id: l.goods_receipt_line_id ?? l.goodsReceiptLineId ?? null,
        variant_id: Number(l.variant_id ?? l.variantId),
        batch_id: l.batch_id ?? l.batchId ?? null,
        quantity,
        // Supplier credit rate. Explicit if given; otherwise defaults to what we
        // actually paid on the original GRN line — resolved below, since that
        // needs a query. This is display/AP-facing only; it is NOT what removes
        // inventory value (that's always the moving average — see postPurchaseReturn).
        unit_cost: l.unit_cost != null || l.unitCost != null ? Number(l.unit_cost ?? l.unitCost) : null,
        serial_numbers: (l.serial_numbers ?? l.serialNumbers ?? []).map((s)=>String(s).trim()).filter(Boolean),
        reason: l.reason || null
    };
}
async function createPurchaseReturn(db, data) {
    const lines = (data.lines || []).map(computeReturnLine);
    if (!lines.length) throw bad('Add at least one return line.');
    if (!data.supplier_id && !data.supplierId) throw bad('Choose a supplier.');
    const receiptId = Number(data.goods_receipt_id ?? data.goodsReceiptId);
    if (!receiptId) throw bad('Choose the original posted goods receipt.');
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const receipt = await tx.get(`SELECT id,supplier_id,location_id,status FROM goods_receipts WHERE id=?`, [
            receiptId
        ]);
        if (!receipt || receipt.status !== 'POSTED' || Number(receipt.supplier_id) !== Number(data.supplier_id ?? data.supplierId)) {
            throw bad('Choose a posted receipt from the selected supplier.', 409);
        }
        if ((data.location_id ?? data.locationId) && Number(data.location_id ?? data.locationId) !== Number(receipt.location_id)) {
            throw bad('Return location must match the source receipt.', 409);
        }
        const requestedByLine = new Map();
        for (const l of lines){
            if (!l.goods_receipt_line_id) throw bad('Every return line must reference an original receipt line.');
            const source = await tx.get(`SELECT id,goods_receipt_id,variant_id,stock_quantity,unit_cost FROM goods_receipt_lines WHERE id=?`, [
                l.goods_receipt_line_id
            ]);
            if (!source || Number(source.goods_receipt_id) !== receiptId || Number(source.variant_id) !== Number(l.variant_id)) {
                throw bad('Return line does not match the original receipt and product.', 409);
            }
            const prior = await tx.get(`SELECT COALESCE(SUM(prl.quantity),0) AS quantity FROM purchase_return_lines prl
        JOIN purchase_returns pr ON pr.id=prl.purchase_return_id WHERE prl.goods_receipt_line_id=? AND pr.status='POSTED'`, [
                l.goods_receipt_line_id
            ]);
            const alreadyRequested = requestedByLine.get(Number(l.goods_receipt_line_id)) || 0;
            if (alreadyRequested + l.quantity + Number(prior?.quantity || 0) > Number(source.stock_quantity) + 0.0005) {
                throw bad('Return quantity exceeds the unreturned quantity on the original receipt.', 409);
            }
            requestedByLine.set(Number(l.goods_receipt_line_id), alreadyRequested + l.quantity);
            const variant = await tx.get(`SELECT tracking_mode, variant_name FROM product_variants WHERE id = ?`, [
                l.variant_id
            ]);
            if (!variant) throw bad(`Variant ${l.variant_id} not found.`);
            if (variant.tracking_mode === 'serial') {
                if (!Number.isInteger(l.quantity) || l.serial_numbers.length !== l.quantity || new Set(l.serial_numbers).size !== l.serial_numbers.length) {
                    throw bad('Enter one unique original serial number for each returned unit.', 409);
                }
                for (const serial of l.serial_numbers){
                    const identity = await tx.get(`SELECT id,status,location_id,reference_type,reference_id FROM inventory_serials WHERE serial_number=? AND variant_id=?`, [
                        serial,
                        l.variant_id
                    ]);
                    if (!identity || identity.status !== 'IN_STOCK' || Number(identity.location_id) !== Number(receipt.location_id) || identity.reference_type !== 'goods_receipt_line' || Number(identity.reference_id) !== Number(l.goods_receipt_line_id)) {
                        throw bad(`Serial ${serial} is not available from the selected receipt.`, 409);
                    }
                }
            } else if (l.serial_numbers.length) throw bad('Serial numbers may only be entered for serial-tracked items.');
            if (variant.tracking_mode === 'batch' && !l.batch_id) {
                throw bad(`"${variant.variant_name}" is batch-tracked — pick the batch this return comes from.`);
            }
            if (l.batch_id) {
                const batch = await tx.get(`SELECT id FROM inventory_batches WHERE id = ? AND variant_id = ?`, [
                    l.batch_id,
                    l.variant_id
                ]);
                const sourceBatch = await tx.get(`SELECT 1 AS found FROM inventory_movements WHERE variant_id=? AND batch_id=?
          AND reference_type='goods_receipt_line' AND reference_id=? AND movement_type='PURCHASE_RECEIPT' LIMIT 1`, [
                    l.variant_id,
                    l.batch_id,
                    l.goods_receipt_line_id
                ]);
                if (!sourceBatch) throw bad('Batch was not received on the selected receipt line.', 409);
                if (!batch) throw bad('That batch does not belong to this variant — cannot return Batch B stock against Batch A.', 400);
            }
            if (l.unit_cost == null) {
                // Default supplier credit rate = what we actually paid on the referenced GRN line.
                const grnLine = l.goods_receipt_line_id ? await tx.get(`SELECT unit_cost FROM goods_receipt_lines WHERE id = ?`, [
                    l.goods_receipt_line_id
                ]) : null;
                l.unit_cost = Number(grnLine?.unit_cost ?? 0);
            }
            l.net_amount = round2(l.quantity * l.unit_cost);
        }
        const returnNumber = data.return_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'purchase_return',
            prefix: 'PR'
        });
        const locationId = receipt.location_id;
        const result = await tx.run(`INSERT INTO purchase_returns
         (return_number, supplier_id, goods_receipt_id, location_id, return_date, reason, refund_method, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'DRAFT', ?)`, [
            returnNumber,
            Number(data.supplier_id ?? data.supplierId),
            data.goods_receipt_id ?? data.goodsReceiptId ?? null,
            locationId,
            data.return_date || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$report$2d$dates$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nepalDateString"])(),
            data.reason || null,
            data.refund_method ?? data.refundMethod ?? 'credit_note',
            data.created_by ?? data.createdBy ?? null
        ]);
        const returnId = result.lastInsertRowid;
        for (const l of lines){
            const lineResult = await tx.run(`INSERT INTO purchase_return_lines
           (purchase_return_id, goods_receipt_line_id, variant_id, batch_id, quantity, unit_cost, net_amount, reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
                returnId,
                l.goods_receipt_line_id,
                l.variant_id,
                l.batch_id,
                l.quantity,
                l.unit_cost,
                l.net_amount,
                l.reason
            ]);
            for (const serial of l.serial_numbers){
                await tx.run(`INSERT INTO purchase_return_line_serials (purchase_return_line_id,serial_number) VALUES (?,?)`, [
                    lineResult.lastInsertRowid,
                    serial
                ]);
            }
        }
        return getPurchaseReturn(tx, returnId);
    });
}
async function getPurchaseReturn(db, id) {
    const ret = await db.get(`SELECT * FROM purchase_returns WHERE id = ?`, [
        id
    ]);
    if (!ret) return null;
    const lines = await db.all(`SELECT prl.*, v.variant_name FROM purchase_return_lines prl
     LEFT JOIN product_variants v ON v.id = prl.variant_id
     WHERE prl.purchase_return_id = ? ORDER BY prl.id`, [
        id
    ]);
    for (const line of lines){
        line.serial_numbers = (await db.all(`SELECT serial_number FROM purchase_return_line_serials WHERE purchase_return_line_id=? ORDER BY id`, [
            line.id
        ])).map((row)=>row.serial_number);
    }
    return {
        ...ret,
        lines
    };
}
async function postPurchaseReturn(db, id, { postedBy = null, businessDayId = null } = {}) {
    await ensureRetailPurchasingSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const ret = await tx.get(`SELECT * FROM purchase_returns WHERE id = ?${lock}`, [
            id
        ]);
        if (!ret) throw bad('Purchase return not found.', 404);
        if (ret.status === 'POSTED') return getPurchaseReturn(tx, id); // idempotent replay
        if (ret.status === 'VOIDED') throw bad('This purchase return was voided.', 409);
        const lines = await tx.all(`SELECT * FROM purchase_return_lines WHERE purchase_return_id = ?`, [
            id
        ]);
        let totalSupplierCredit = 0;
        let totalInventoryValue = 0;
        for (const line of lines){
            const variant = await tx.get(`SELECT tracking_mode FROM product_variants WHERE id=?`, [
                line.variant_id
            ]);
            const serials = variant?.tracking_mode === 'serial' ? (await tx.all(`SELECT serial_number FROM purchase_return_line_serials WHERE purchase_return_line_id=? ORDER BY id`, [
                line.id
            ])).map((row)=>row.serial_number) : [];
            if (variant?.tracking_mode === 'serial' && serials.length !== Number(line.quantity)) throw bad('Return serial count must match quantity.', 409);
            const appliedMovements = serials.length ? [] : await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                variantId: line.variant_id,
                locationId: ret.location_id,
                quantity: line.quantity,
                movementType: 'PURCHASE_RETURN',
                batchId: line.batch_id,
                referenceType: 'purchase_return_line',
                referenceId: line.id,
                reason: ret.reason || `Return ${ret.return_number}`,
                businessDayId,
                createdBy: postedBy
            });
            for (const serial of serials){
                const returned = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["returnSerialToSupplier"])(tx, {
                    serialNumber: serial,
                    receiptLineId: line.goods_receipt_line_id,
                    returnLineId: line.id,
                    locationId: ret.location_id,
                    businessDayId,
                    createdBy: postedBy
                });
                appliedMovements.push(...returned.applied);
            }
            const inventoryValue = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["movementTotal"])(appliedMovements);
            const inventoryUnitCost = round2(inventoryValue / Number(line.quantity));
            // Supplier credit: whatever was set at createPurchaseReturn time (explicit,
            // or defaulted to the original GRN line's price) — untouched here.
            const supplierCredit = round2(Number(line.unit_cost) * Number(line.quantity));
            const variance = round2(supplierCredit - inventoryValue);
            await tx.run(`UPDATE purchase_return_lines
         SET net_amount = ?, inventory_unit_cost = ?, inventory_value = ?, variance_amount = ?
         WHERE id = ?`, [
                supplierCredit,
                inventoryUnitCost,
                inventoryValue,
                variance,
                line.id
            ]);
            totalSupplierCredit = round2(totalSupplierCredit + supplierCredit);
            totalInventoryValue = round2(totalInventoryValue + inventoryValue);
        }
        const totalVariance = round2(totalSupplierCredit - totalInventoryValue);
        const resolvedBusinessDayId = businessDayId || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true,
            allowStale: true
        });
        if (totalSupplierCredit > 0.005 || totalInventoryValue > 0.005) {
            const debitCode = ret.refund_method === 'cash' ? '1010' : ret.refund_method === 'bank' ? '1020' : '2010';
            const journalLines = [
                {
                    code: debitCode,
                    debit: totalSupplierCredit,
                    credit: 0,
                    supplier_id: debitCode === '2010' ? ret.supplier_id : null,
                    memo: 'Supplier credit / refund'
                },
                {
                    code: '1210',
                    debit: 0,
                    credit: totalInventoryValue,
                    memo: 'Retail inventory returned to supplier'
                }
            ];
            // Balance the two independent figures through the variance account —
            // never by silently adjusting the supplier credit or the inventory value.
            if (totalVariance > 0.005) {
                journalLines.push({
                    code: '5090',
                    debit: 0,
                    credit: totalVariance,
                    memo: 'Purchase price variance — supplier credited above carrying value'
                });
            } else if (totalVariance < -0.005) {
                journalLines.push({
                    code: '5090',
                    debit: -totalVariance,
                    credit: 0,
                    memo: 'Purchase price variance — supplier credited below carrying value'
                });
            }
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
                entry_date: ret.return_date,
                memo: `Purchase return ${ret.return_number}`,
                source_type: 'purchase_return',
                source_id: ret.id,
                created_by: postedBy,
                business_day_id: resolvedBusinessDayId,
                lines: journalLines
            });
        }
        await tx.run(`UPDATE purchase_returns SET status = 'POSTED', posted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            id
        ]);
        return getPurchaseReturn(tx, id);
    });
}
async function reconcileRetailInventoryValuation(db) {
    const valuation = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getInventoryValuation"])(db);
    const glBalance = round2(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '1210'));
    const difference = round2(valuation.total - glBalance);
    return {
        inventoryValuation: valuation.total,
        glBalance,
        difference,
        reconciled: Math.abs(difference) < 0.01,
        byVariant: valuation.byVariant
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-warranty-rma.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "dispatchOwnedRma",
    ()=>dispatchOwnedRma,
    "resolveOwnedRma",
    ()=>resolveOwnedRma
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-warranty-rules.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$purchasing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-purchasing.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-route] (ecmascript)");
;
;
;
;
;
const lock = (tx)=>tx.driver === 'postgres' ? ' FOR UPDATE' : '';
const nested = (tx)=>({
        ...tx,
        transaction: (fn)=>fn(tx)
    });
// Caller owns sale + claim locks. Transfers preserve value and never credit AP.
async function move(tx, c, from, to, ref, id, actorId) {
    const mode = await tx.get('SELECT tracking_mode FROM product_variants WHERE id=?', [
        c.variant_id
    ]);
    if (mode.tracking_mode === 'batch' && !c.batch_id) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Original batch identity is required.', 409);
    for (const location of [
        from,
        to
    ].sort((a, b)=>a - b))await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
        c.variant_id
    ], location);
    if (c.serial_number) {
        const serial = await tx.get(`SELECT * FROM inventory_serials WHERE serial_number=?${lock(tx)}`, [
            c.serial_number
        ]);
        if (serial.status !== 'QUARANTINE' || Number(serial.location_id) !== Number(from)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('RMA serial is no longer in the recorded custody.', 409);
    }
    const opts = {
        variantId: c.variant_id,
        batchId: c.batch_id,
        quantity: Number(c.quantity),
        referenceType: ref,
        referenceId: id,
        createdBy: actorId,
        reason: c.claim_number
    };
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
        ...opts,
        locationId: from,
        movementType: 'TRANSFER_OUT'
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
        ...opts,
        locationId: to,
        movementType: 'TRANSFER_IN'
    });
    if (c.serial_number) await tx.run('UPDATE inventory_serials SET location_id=? WHERE serial_number=?', [
        to,
        c.serial_number
    ]);
}
async function dispatchOwnedRma(tx, c, rmaId, actorId) {
    const source = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getQuarantineLocation"])(tx), destination = await tx.get("SELECT id FROM inventory_locations WHERE code='SUPPLIER_RMA'");
    if (!destination) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier RMA location has not been migrated.', 409);
    await move(tx, c, source.id, destination.id, 'warranty_rma_dispatch', rmaId, actorId);
    await tx.run("UPDATE warranty_rmas SET ownership='RETAILER',source_location_id=?,rma_location_id=? WHERE id=?", [
        source.id,
        destination.id,
        rmaId
    ]);
    await tx.run("UPDATE warranty_claims SET custody='RETAILER_SUPPLIER' WHERE id=?", [
        c.id
    ]);
}
async function resolveOwnedRma(tx, c, rma, input, actorId) {
    if (![
        'REPAIRED',
        'REJECTED',
        'NO_FAULT_FOUND',
        'REPLACED',
        'CREDIT'
    ].includes(input.outcome)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Invalid supplier outcome.');
    if (input.outcome === 'REPLACED') {
        if (!c.serial_number) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
                c.variant_id
            ], rma.rma_location_id);
            const out = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                variantId: c.variant_id,
                batchId: c.batch_id,
                locationId: rma.rma_location_id,
                quantity: Number(c.quantity),
                movementType: 'PURCHASE_RETURN',
                referenceType: 'warranty_supplier_replace',
                referenceId: rma.id,
                createdBy: actorId
            });
            const value = out.reduce((total, row)=>total + Number(row.movement.total_cost), 0);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                variantId: c.variant_id,
                locationId: rma.source_location_id,
                quantity: Number(c.quantity),
                batchNumber: input.replacement_batch || null,
                totalValue: value,
                unitCost: value / Number(c.quantity),
                movementType: 'PURCHASE_RECEIPT',
                referenceType: 'warranty_supplier_replace',
                referenceId: rma.id,
                createdBy: actorId
            });
        } else {
            if (!String(input.replacement_serial || '').trim()) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier replacement requires an exact old and new serial.');
            const original = await tx.get(`SELECT * FROM inventory_serials WHERE serial_number=?${lock(tx)}`, [
                c.serial_number
            ]);
            if (original.status !== 'QUARANTINE' || Number(original.location_id) !== Number(rma.rma_location_id)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('RMA serial is unavailable.', 409);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
                c.variant_id
            ], rma.rma_location_id);
            const [out] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                variantId: c.variant_id,
                locationId: rma.rma_location_id,
                quantity: 1,
                movementType: 'PURCHASE_RETURN',
                referenceType: 'warranty_supplier_replace',
                referenceId: rma.id,
                createdBy: actorId
            });
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["registerSerialsOnReceipt"])(tx, {
                variantId: c.variant_id,
                locationId: rma.source_location_id,
                serialNumbers: [
                    String(input.replacement_serial).trim()
                ],
                totalValue: Number(out.movement.total_cost),
                unitCost: Number(out.movement.total_cost),
                supplierId: rma.supplier_id,
                referenceType: 'warranty_supplier_replace',
                referenceId: rma.id,
                createdBy: actorId
            });
            await tx.run("UPDATE inventory_serials SET status='RETURNED_TO_SUPPLIER' WHERE id=?", [
                original.id
            ]);
            await tx.run("UPDATE inventory_serials SET status='QUARANTINE' WHERE serial_number=?", [
                String(input.replacement_serial).trim()
            ]);
            await tx.run('UPDATE warranty_rmas SET replacement_serial=? WHERE id=?', [
                String(input.replacement_serial).trim(),
                rma.id
            ]);
        }
    } else if (input.outcome === 'CREDIT') {
        if (!rma.grn_id || !input.grn_line_id || !Number.isFinite(Number(input.credit_unit_cost)) || Number(input.credit_unit_cost) < 0) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier credit needs original GRN line and actual granted unit credit.');
        const grn = await tx.get('SELECT location_id FROM goods_receipts WHERE id=?', [
            rma.grn_id
        ]);
        // Canonical purchase returns require the original receipt location. The
        // transfer and return are in this same transaction, so no sellable interval escapes.
        await move(tx, c, rma.rma_location_id, grn.location_id, 'warranty_rma_credit', rma.id, actorId);
        if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='IN_STOCK' WHERE serial_number=?", [
            c.serial_number
        ]);
        const ret = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$purchasing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createPurchaseReturn"])(nested(tx), {
            supplierId: rma.supplier_id,
            goodsReceiptId: rma.grn_id,
            reason: `Supplier credit for ${rma.rma_number}: ${input.note}`,
            createdBy: actorId,
            lines: [
                {
                    variant_id: c.variant_id,
                    batch_id: c.batch_id,
                    goods_receipt_line_id: Number(input.grn_line_id),
                    quantity: Number(c.quantity),
                    unit_cost: Number(input.credit_unit_cost),
                    serial_numbers: c.serial_number ? [
                        c.serial_number
                    ] : []
                }
            ]
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$purchasing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postPurchaseReturn"])(nested(tx), ret.id, {
            postedBy: actorId
        });
        await tx.run('UPDATE warranty_rmas SET purchase_return_id=? WHERE id=?', [
            ret.id,
            rma.id
        ]);
    } else await move(tx, c, rma.rma_location_id, rma.source_location_id, 'warranty_rma_receive', rma.id, actorId);
    await tx.run('UPDATE warranty_claims SET custody=? WHERE id=?', [
        input.outcome === 'CREDIT' ? 'SUPPLIER_ACCEPTED' : 'RETAILER_QUARANTINE',
        c.id
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/notification-speech.js [app-route] (ecmascript)", ((__turbopack_context__) => {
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
const LANGUAGE_IDS = LANGUAGES.map((language)=>language.id);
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
        test: 'Test announcement. {amount} credited.'
    },
    ne: {
        sale_paid: 'भुक्तानी प्राप्त भयो। {amount} जम्मा भयो।',
        online_paid: 'अनलाइन भुक्तानी प्राप्त भयो। {amount} जम्मा भयो।',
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
        test: 'परीक्षण घोषणा। {amount} जम्मा भयो।'
    },
    hi: {
        sale_paid: 'भुगतान प्राप्त हुआ। {amount} जमा हुए।',
        online_paid: 'ऑनलाइन भुगतान प्राप्त हुआ। {amount} जमा हुए।',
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
        test: 'परीक्षण घोषणा। {amount} जमा हुए।'
    }
};
const PHRASE_IDS = Object.keys(DEFAULT_PHRASES.en);
const PHRASE_LABELS = {
    sale_paid: 'Sale paid',
    online_paid: 'Online payment',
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
        test: 'Test notification'
    };
    return titles[event.phrase] || NOTIFICATION_KINDS[event.kind]?.label || 'Transaction';
}
function displayCents(event) {
    return event.direction === 'in' || event.direction === 'out' ? Number(event.amount_cents) : Number(event.total_cents);
}
}),
"[project]/Desktop/99shop-system-main/lib/transaction-notifications.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "SETTINGS_KEY",
    ()=>SETTINGS_KEY,
    "defaultNotificationSettings",
    ()=>defaultNotificationSettings,
    "ensureNotificationSchema",
    ()=>ensureNotificationSchema,
    "getNotificationSettings",
    ()=>getNotificationSettings,
    "latestNotificationId",
    ()=>latestNotificationId,
    "listNotifications",
    ()=>listNotifications,
    "markAllNotificationsRead",
    ()=>markAllNotificationsRead,
    "markNotificationsRead",
    ()=>markNotificationsRead,
    "nepalDayBoundary",
    ()=>nepalDayBoundary,
    "normalizeNotificationSettings",
    ()=>normalizeNotificationSettings,
    "notifyCollection",
    ()=>notifyCollection,
    "notifyExchange",
    ()=>notifyExchange,
    "notifyExpense",
    ()=>notifyExpense,
    "notifyOnlineOrder",
    ()=>notifyOnlineOrder,
    "notifyRefund",
    ()=>notifyRefund,
    "notifySale",
    ()=>notifySale,
    "notifyStoreCreditAdjustment",
    ()=>notifyStoreCreditAdjustment,
    "notifySupplierPayment",
    ()=>notifySupplierPayment,
    "notifyVoid",
    ()=>notifyVoid,
    "recordTransactionEvent",
    ()=>recordTransactionEvent,
    "resetNotificationSchemaCache",
    ()=>resetNotificationSchemaCache,
    "saveNotificationSettings",
    ()=>saveNotificationSettings,
    "unreadCount",
    ()=>unreadCount,
    "validateNotificationSettings",
    ()=>validateNotificationSettings,
    "visibleKinds",
    ()=>visibleKinds
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/postgres.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/permissions.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/logger.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/notification-speech.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
const SETTINGS_KEY = 'notifications.settings';
const SAVEPOINT = 'tx_notification';
const MAX_PAGE = 100;
const NEPAL_OFFSET_MINUTES = 345;
const DIRECTIONS = new Set([
    'in',
    'out',
    'neutral'
]);
let sqliteReady = new WeakSet();
async function ensureNotificationSchema(db) {
    if (!db || db.driver === 'postgres' || sqliteReady.has(db)) return;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS transaction_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_key TEXT NOT NULL UNIQUE,
    kind TEXT NOT NULL,
    phrase TEXT NOT NULL,
    direction TEXT NOT NULL DEFAULT 'neutral',
    amount_cents INTEGER NOT NULL DEFAULT 0,
    total_cents INTEGER NOT NULL DEFAULT 0,
    credit_cents INTEGER NOT NULL DEFAULT 0,
    store_credit_cents INTEGER NOT NULL DEFAULT 0,
    payment_method TEXT,
    channel TEXT,
    reference TEXT,
    status TEXT NOT NULL DEFAULT 'COMPLETED',
    source_type TEXT,
    source_id INTEGER,
    link TEXT,
    actor_id INTEGER,
    actor_name TEXT,
    occurred_at TEXT NOT NULL
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, 'CREATE INDEX IF NOT EXISTS idx_tx_notifications_kind ON transaction_notifications(kind, id)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, 'CREATE INDEX IF NOT EXISTS idx_tx_notifications_reference ON transaction_notifications(reference)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS notification_reads (
    notification_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    read_at TEXT NOT NULL,
    PRIMARY KEY (notification_id, user_id)
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS notification_read_marks (
    user_id INTEGER PRIMARY KEY,
    read_through_id INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  )`);
    sqliteReady.add(db);
}
function resetNotificationSchemaCache() {
    sqliteReady = new WeakSet();
}
const cents = (value)=>Math.round((Number(value) || 0) * 100);
const nonNegative = (value)=>Math.max(0, Math.round(Number(value) || 0));
function inTransaction(db) {
    if (db.driver === 'postgres') return Boolean(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$postgres$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["pgTxStore"].getStore());
    return Boolean(db.db?.inTransaction ?? db.db?.isTransaction);
}
function normalize(event) {
    if (!event?.key || !__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NOTIFICATION_KINDS"][event.kind] || !__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PHRASE_IDS"].includes(event.phrase)) return null;
    return {
        event_key: String(event.key).slice(0, 200),
        kind: event.kind,
        phrase: event.phrase,
        direction: DIRECTIONS.has(event.direction) ? event.direction : 'neutral',
        amount_cents: nonNegative(event.amountCents),
        total_cents: nonNegative(event.totalCents ?? event.amountCents),
        credit_cents: nonNegative(event.creditCents),
        store_credit_cents: nonNegative(event.storeCreditCents),
        payment_method: event.method ? String(event.method).slice(0, 80) : null,
        channel: event.channel ? String(event.channel).slice(0, 40) : null,
        reference: event.reference ? String(event.reference).slice(0, 80) : null,
        status: String(event.status || 'COMPLETED').slice(0, 40),
        source_type: event.sourceType || null,
        source_id: Number.isSafeInteger(Number(event.sourceId)) && Number(event.sourceId) > 0 ? Number(event.sourceId) : null,
        link: typeof event.link === 'string' && event.link.startsWith('/') ? event.link : null,
        actor_id: Number(event.actorId) > 0 ? Number(event.actorId) : null,
        occurred_at: new Date().toISOString()
    };
}
async function insertGuarded(tx, row) {
    await tx.run(`SAVEPOINT ${SAVEPOINT}`);
    try {
        const actor = row.actor_id ? await tx.get('SELECT full_name, username FROM users WHERE id = ?', [
            row.actor_id
        ]) : null;
        const values = {
            ...row,
            actor_name: actor ? actor.full_name || actor.username || null : null
        };
        const columns = Object.keys(values);
        await tx.run(`INSERT INTO transaction_notifications (${columns.join(', ')}) VALUES (${columns.map(()=>'?').join(', ')})
       ON CONFLICT (event_key) DO NOTHING`, columns.map((column)=>values[column]));
        await tx.run(`RELEASE SAVEPOINT ${SAVEPOINT}`);
    } catch (error) {
        try {
            await tx.run(`ROLLBACK TO SAVEPOINT ${SAVEPOINT}`);
            await tx.run(`RELEASE SAVEPOINT ${SAVEPOINT}`);
        } catch  {}
        throw error;
    }
}
async function recordTransactionEvent(db, event) {
    try {
        const row = normalize(event);
        if (!row) return false;
        await ensureNotificationSchema(db);
        if (inTransaction(db)) await insertGuarded(db, row);
        else await db.transaction((tx)=>insertGuarded(tx, row));
        return true;
    } catch (error) {
        __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$logger$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["logger"].warn('transaction_notification_failed', {
            kind: event?.kind,
            message: error?.message
        });
        return false;
    }
}
function notifySale(tx, { saleId, saleNumber, channel, payments = [], storeCreditAmount = 0, totalAmount, cashierId }) {
    const paid = payments.filter((payment)=>payment.method !== 'credit');
    const amountCents = paid.reduce((sum, payment)=>sum + cents(payment.amount), 0);
    const creditCents = payments.filter((payment)=>payment.method === 'credit').reduce((sum, payment)=>sum + cents(payment.amount), 0);
    const storeCreditCents = cents(storeCreditAmount);
    const online = channel === 'online';
    const methods = [
        ...new Set([
            ...paid.map((payment)=>payment.provider || payment.method),
            ...creditCents ? [
                'credit'
            ] : [],
            ...storeCreditCents ? [
                'store_credit'
            ] : []
        ])
    ];
    let phrase = 'sale_zero';
    if (amountCents > 0 && creditCents > 0) phrase = 'sale_partial_credit';
    else if (amountCents > 0) phrase = online && paid.some((payment)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["methodGroup"])(payment.method) === 'online') ? 'online_paid' : 'sale_paid';
    else if (creditCents > 0) phrase = 'sale_credit';
    else if (storeCreditCents > 0) phrase = 'sale_store_credit';
    return recordTransactionEvent(tx, {
        key: `sale:${saleId}`,
        kind: online ? 'online_sale' : 'sale',
        phrase,
        direction: amountCents > 0 ? 'in' : 'neutral',
        amountCents,
        totalCents: cents(totalAmount),
        creditCents,
        storeCreditCents,
        method: methods.join('+'),
        channel: channel || 'retail_pos',
        reference: saleNumber,
        sourceType: 'retail_sale',
        sourceId: saleId,
        link: `/admin/retail-sales-history/${saleId}`,
        actorId: cashierId
    });
}
function notifyRefund(tx, { returnId, returnNumber, saleId, method, totalAmount, actorId }) {
    const money = ![
        'store_credit',
        'ar_reduction'
    ].includes(method);
    const totalCents = cents(totalAmount);
    return recordTransactionEvent(tx, {
        key: `return:${returnId}`,
        kind: 'refund',
        phrase: money ? 'refund' : method === 'store_credit' ? 'refund_store_credit' : 'refund_ar',
        direction: money && totalCents > 0 ? 'out' : 'neutral',
        amountCents: money ? totalCents : 0,
        totalCents,
        storeCreditCents: method === 'store_credit' ? totalCents : 0,
        method,
        reference: returnNumber,
        sourceType: 'retail_return',
        sourceId: returnId,
        link: saleId ? `/admin/retail-sales-history/${saleId}` : '/admin/retail-returns',
        actorId
    });
}
function notifyVoid(tx, { saleId, saleNumber, method, refundAmount, actorId }) {
    const money = method && ![
        'store_credit',
        'ar_reduction'
    ].includes(method);
    const totalCents = cents(refundAmount);
    return recordTransactionEvent(tx, {
        key: `void:${saleId}`,
        kind: 'void',
        phrase: money && totalCents > 0 ? 'void_refund' : 'void',
        direction: money && totalCents > 0 ? 'out' : 'neutral',
        amountCents: money ? totalCents : 0,
        totalCents,
        method,
        reference: saleNumber,
        status: 'CANCELLED',
        sourceType: 'retail_sale',
        sourceId: saleId,
        link: `/admin/retail-sales-history/${saleId}`,
        actorId
    });
}
function notifyExchange(tx, { exchangeId, exchangeNumber, newSaleId, inAmount = 0, outAmount = 0, totalAmount, method, actorId }) {
    const inCents = cents(inAmount);
    const outCents = cents(outAmount);
    return recordTransactionEvent(tx, {
        key: `exchange:${exchangeId}`,
        kind: 'exchange',
        phrase: inCents > 0 ? 'exchange_paid' : outCents > 0 ? 'exchange_refund' : 'exchange',
        direction: inCents > 0 ? 'in' : outCents > 0 ? 'out' : 'neutral',
        amountCents: inCents || outCents,
        totalCents: cents(totalAmount),
        method,
        reference: exchangeNumber,
        sourceType: 'retail_exchange',
        sourceId: exchangeId,
        link: newSaleId ? `/admin/retail-sales-history/${newSaleId}` : '/admin/retail-returns',
        actorId
    });
}
function notifyCollection(tx, { collectionId, collectionNumber, amount, method, actorId }) {
    return recordTransactionEvent(tx, {
        key: `collection:${collectionId}`,
        kind: 'collection',
        phrase: 'collection',
        direction: 'in',
        amountCents: cents(amount),
        method,
        reference: collectionNumber,
        sourceType: 'retail_credit_collection',
        sourceId: collectionId,
        link: `/admin/retail-receivables?collection=${collectionId}`,
        actorId
    });
}
function notifySupplierPayment(tx, { journalId, amount, method, actorId }) {
    return recordTransactionEvent(tx, {
        key: `supplier_payment:${journalId}`,
        kind: 'supplier_payment',
        phrase: 'supplier_payment',
        direction: 'out',
        amountCents: cents(amount),
        method,
        reference: `JE-${journalId}`,
        sourceType: 'supplier_payment',
        sourceId: journalId,
        link: `/admin/retail-journals/${journalId}`,
        actorId
    });
}
function notifyExpense(tx, { expenseId, amount, method, actorId }) {
    // Paid from the owner's own pocket: no shop money moved.
    const ownerPaid = method === 'owner_pocket';
    return recordTransactionEvent(tx, {
        key: `expense:${expenseId}`,
        kind: 'expense',
        phrase: ownerPaid ? 'expense_owner' : 'expense',
        direction: ownerPaid ? 'neutral' : 'out',
        amountCents: ownerPaid ? 0 : cents(amount),
        totalCents: cents(amount),
        method,
        reference: `EXP-${expenseId}`,
        sourceType: 'expense',
        sourceId: expenseId,
        link: `/admin/expenses?expense=${expenseId}`,
        actorId
    });
}
function notifyStoreCreditAdjustment(tx, { transactionId, customerId, amount, actorId }) {
    const value = Number(amount) || 0;
    return recordTransactionEvent(tx, {
        key: `store_credit:${transactionId}`,
        kind: 'store_credit',
        phrase: value >= 0 ? 'store_credit_issued' : 'store_credit_removed',
        direction: 'neutral',
        amountCents: 0,
        totalCents: cents(Math.abs(value)),
        storeCreditCents: cents(Math.abs(value)),
        method: 'store_credit',
        reference: `SC-${transactionId}`,
        sourceType: 'store_credit_adjustment',
        sourceId: transactionId,
        link: `/admin/retail-customers/${customerId}`,
        actorId
    });
}
function notifyOnlineOrder(tx, { orderId, orderNumber, total, method }) {
    return recordTransactionEvent(tx, {
        key: `online_order:${orderId}`,
        kind: 'online_order',
        phrase: 'online_order',
        direction: 'neutral',
        amountCents: 0,
        totalCents: cents(total),
        method,
        channel: 'online',
        reference: orderNumber,
        status: 'PENDING_PAYMENT',
        sourceType: 'retail_online_order',
        sourceId: orderId,
        link: `/admin/retail-online-orders/${orderId}`
    });
}
function defaultNotificationSettings() {
    return {
        version: 1,
        voice: true,
        sound: true,
        visual: true,
        volume: 0.9,
        rate: 1,
        language: 'en',
        voiceName: '',
        formats: {
            en: {},
            ne: {},
            hi: {}
        },
        kinds: Object.fromEntries(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["KIND_IDS"].map((kind)=>[
                kind,
                {
                    enabled: true,
                    speak: true,
                    roles: [
                        ...__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NOTIFICATION_KINDS"][kind].roles
                    ]
                }
            ])),
        methods: Object.fromEntries(Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["METHOD_GROUPS"]).map((group)=>[
                group,
                true
            ])),
        quiet: {
            enabled: false,
            start: '21:00',
            end: '07:00'
        }
    };
}
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const clamp = (value, min, max, fallback)=>Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Number(value))) : fallback;
function normalizeNotificationSettings(input) {
    const base = defaultNotificationSettings();
    const source = input && typeof input === 'object' ? input : {};
    const formats = {};
    for (const language of __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["LANGUAGE_IDS"]){
        formats[language] = {};
        for (const phrase of __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PHRASE_IDS"]){
            const value = source.formats?.[language]?.[phrase];
            if (typeof value === 'string' && value.trim() && value.trim() !== __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_PHRASES"][language][phrase]) formats[language][phrase] = value.trim().slice(0, 240);
        }
    }
    const kinds = {};
    for (const kind of __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["KIND_IDS"]){
        const own = source.kinds?.[kind] || {};
        kinds[kind] = {
            enabled: own.enabled !== false,
            speak: own.speak !== false,
            roles: Array.isArray(own.roles) ? __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["STAFF_ROLES"].filter((role)=>own.roles.includes(role)) : base.kinds[kind].roles
        };
        if (!kinds[kind].roles.includes('admin')) kinds[kind].roles.unshift('admin');
    }
    const methods = {};
    for (const group of Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["METHOD_GROUPS"]))methods[group] = source.methods?.[group] !== false;
    return {
        version: 1,
        voice: source.voice !== false,
        sound: source.sound !== false,
        visual: source.visual !== false,
        volume: clamp(source.volume, 0, 1, base.volume),
        rate: clamp(source.rate, 0.5, 2, base.rate),
        language: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["LANGUAGE_IDS"].includes(source.language) ? source.language : 'en',
        voiceName: typeof source.voiceName === 'string' ? source.voiceName.slice(0, 120) : '',
        formats,
        kinds,
        methods,
        quiet: {
            enabled: Boolean(source.quiet?.enabled),
            start: TIME.test(source.quiet?.start) ? source.quiet.start : base.quiet.start,
            end: TIME.test(source.quiet?.end) ? source.quiet.end : base.quiet.end
        }
    };
}
function validateNotificationSettings(input) {
    const errors = [];
    if (!input || typeof input !== 'object') return [
        'Send the notification settings to save.'
    ];
    for (const key of [
        'start',
        'end'
    ])if (input.quiet?.[key] && !TIME.test(input.quiet[key])) errors.push(`Quiet hours ${key} must be a time such as 21:00.`);
    if (input.language && !__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["LANGUAGE_IDS"].includes(input.language)) errors.push('Choose English, Nepali or Hindi.');
    for (const language of __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["LANGUAGE_IDS"]){
        for (const [phrase, text] of Object.entries(input.formats?.[language] || {})){
            if (!__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PHRASE_IDS"].includes(phrase)) continue;
            if (typeof text === 'string' && text.length > 240) errors.push(`The ${phrase.replaceAll('_', ' ')} announcement is too long.`);
            if (typeof text === 'string' && /[<>]/.test(text)) errors.push('Announcements cannot contain < or >.');
        }
    }
    return errors;
}
async function getNotificationSettings(db) {
    try {
        const row = await db.get('SELECT setting_value FROM system_settings WHERE setting_key = ?', [
            SETTINGS_KEY
        ]);
        return normalizeNotificationSettings(row?.setting_value ? JSON.parse(row.setting_value) : null);
    } catch  {
        return defaultNotificationSettings();
    }
}
async function saveNotificationSettings(db, input) {
    const errors = validateNotificationSettings(input);
    if (errors.length) throw Object.assign(new Error(errors.join(' ')), {
        status: 400,
        errors
    });
    const settings = normalizeNotificationSettings(input);
    await db.run(`INSERT INTO system_settings (setting_key, setting_value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = CURRENT_TIMESTAMP`, [
        SETTINGS_KEY,
        JSON.stringify(settings)
    ]);
    return settings;
}
async function visibleKinds(db, user, settings = null) {
    if (!user) return [];
    const config = settings || await getNotificationSettings(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensurePermissionCache"])(db);
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["KIND_IDS"].filter((kind)=>{
        const rule = config.kinds[kind];
        if (!rule?.enabled) return false;
        if (user.role === 'admin') return true;
        if (!rule.roles.includes(user.role)) return false;
        const permission = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$notification$2d$speech$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NOTIFICATION_KINDS"][kind].permission;
        return permission ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$permissions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPermissionAllowedSync"])(user.role, permission) : false;
    });
}
function nepalDayBoundary(date, endOfDay = false) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))) return null;
    const [year, month, day] = date.split('-').map(Number);
    const utc = Date.UTC(year, month - 1, day + (endOfDay ? 1 : 0)) - NEPAL_OFFSET_MINUTES * 60000;
    return new Date(utc).toISOString();
}
function mapRow(row) {
    return {
        id: Number(row.id),
        kind: row.kind,
        phrase: row.phrase,
        direction: row.direction,
        amount_cents: Number(row.amount_cents),
        total_cents: Number(row.total_cents),
        credit_cents: Number(row.credit_cents),
        store_credit_cents: Number(row.store_credit_cents),
        payment_method: row.payment_method,
        channel: row.channel,
        reference: row.reference,
        status: row.status,
        link: row.link,
        actor_name: row.actor_name,
        occurred_at: row.occurred_at,
        read: Boolean(Number(row.is_read))
    };
}
async function listNotifications(db, user, { after = null, before = null, limit = 30, kind = null, direction = null, from = null, to = null, q = null, unread = false, kinds = null } = {}) {
    await ensureNotificationSchema(db);
    const allowed = kinds || await visibleKinds(db, user);
    const selected = kind ? allowed.filter((item)=>item === kind) : allowed;
    if (!selected.length) return [];
    const where = [
        `n.kind IN (${selected.map(()=>'?').join(', ')})`
    ];
    const params = [
        user.id,
        user.id,
        ...selected
    ];
    if (Number(after) >= 0 && after !== null && after !== '') {
        where.push('n.id > ?');
        params.push(Number(after));
    }
    if (Number(before) > 0) {
        where.push('n.id < ?');
        params.push(Number(before));
    }
    if (DIRECTIONS.has(direction)) {
        where.push('n.direction = ?');
        params.push(direction);
    }
    const fromIso = nepalDayBoundary(from);
    const toIso = nepalDayBoundary(to, true);
    if (fromIso) {
        where.push('n.occurred_at >= ?');
        params.push(fromIso);
    }
    if (toIso) {
        where.push('n.occurred_at < ?');
        params.push(toIso);
    }
    const search = String(q || '').trim();
    if (search) {
        where.push('LOWER(COALESCE(n.reference, \'\')) LIKE ?');
        params.push(`%${search.toLowerCase().replace(/[%_\\]/g, '')}%`);
    }
    if (unread) where.push('NOT (n.id <= COALESCE(m.read_through_id, 0) OR r.user_id IS NOT NULL)');
    const ascending = after !== null && after !== '' && Number(after) >= 0;
    params.push(Math.min(MAX_PAGE, Math.max(1, Number(limit) || 30)));
    const rows = await db.all(`SELECT n.*, CASE WHEN n.id <= COALESCE(m.read_through_id, 0) OR r.user_id IS NOT NULL THEN 1 ELSE 0 END AS is_read
       FROM transaction_notifications n
       LEFT JOIN notification_read_marks m ON m.user_id = ?
       LEFT JOIN notification_reads r ON r.notification_id = n.id AND r.user_id = ?
      WHERE ${where.join(' AND ')}
      ORDER BY n.id ${ascending ? 'ASC' : 'DESC'}
      LIMIT ?`, params);
    return rows.map(mapRow);
}
async function unreadCount(db, user, kinds = null) {
    await ensureNotificationSchema(db);
    const allowed = kinds || await visibleKinds(db, user);
    if (!allowed.length) return 0;
    const row = await db.get(`SELECT COUNT(*) AS count FROM transaction_notifications n
       LEFT JOIN notification_read_marks m ON m.user_id = ?
       LEFT JOIN notification_reads r ON r.notification_id = n.id AND r.user_id = ?
      WHERE n.kind IN (${allowed.map(()=>'?').join(', ')})
        AND n.id > COALESCE(m.read_through_id, 0) AND r.user_id IS NULL`, [
        user.id,
        user.id,
        ...allowed
    ]);
    return Number(row?.count || 0);
}
async function latestNotificationId(db) {
    await ensureNotificationSchema(db);
    const row = await db.get('SELECT MAX(id) AS id FROM transaction_notifications');
    return Number(row?.id || 0);
}
async function markNotificationsRead(db, user, ids) {
    await ensureNotificationSchema(db);
    const list = [
        ...new Set((Array.isArray(ids) ? ids : []).map(Number).filter((id)=>Number.isSafeInteger(id) && id > 0))
    ].slice(0, 200);
    const now = new Date().toISOString();
    for (const id of list){
        await db.run(`INSERT INTO notification_reads (notification_id, user_id, read_at) VALUES (?, ?, ?)
       ON CONFLICT (notification_id, user_id) DO NOTHING`, [
            id,
            user.id,
            now
        ]);
    }
    return list.length;
}
async function markAllNotificationsRead(db, user) {
    const latest = await latestNotificationId(db);
    await db.run(`INSERT INTO notification_read_marks (user_id, read_through_id, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET read_through_id = CASE WHEN EXCLUDED.read_through_id > notification_read_marks.read_through_id
       THEN EXCLUDED.read_through_id ELSE notification_read_marks.read_through_id END, updated_at = EXCLUDED.updated_at`, [
        user.id,
        latest,
        new Date().toISOString()
    ]);
    return latest;
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/retail-store-credit.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/**
 * Store credit: a real customer liability ledger (account 2030), not a bare
 * `customers.store_credit = 5000` number. store_credit_transactions is the
 * authoritative audit trail; customers.store_credit_balance is a cache that
 * exists ONLY so a redemption can lock one row (SELECT ... FOR UPDATE) and be
 * atomic against a concurrent issue/redeem for the same customer — every
 * write updates both, in the same transaction, never one without the other.
 *
 * Store credit is never revenue, cash, or AR — it is money the business owes
 * the customer. Issuing it credits 2030; redeeming it debits 2030.
 */ __turbopack_context__.s([
    "adjustStoreCredit",
    ()=>adjustStoreCredit,
    "ensureStoreCreditSchema",
    ()=>ensureStoreCreditSchema,
    "getStoreCreditBalance",
    ()=>getStoreCreditBalance,
    "issueStoreCredit",
    ()=>issueStoreCredit,
    "listStoreCreditTransactions",
    ()=>listStoreCreditTransactions,
    "reconcileStoreCreditLiability",
    ()=>reconcileStoreCreditLiability,
    "redeemStoreCredit",
    ()=>redeemStoreCredit
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/transaction-notifications.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const needsOwnTransaction = (db)=>typeof db.transaction === 'function' && !(db.driver === 'sqlite' && (db.db?.inTransaction || db.db?.isTransaction));
async function ensureStoreCreditSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'customers', 'store_credit_balance', 'NUMERIC(14,2) NOT NULL DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS store_credit_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    amount NUMERIC(14,2) NOT NULL,
    balance_after NUMERIC(14,2) NOT NULL,
    source_type TEXT,
    source_id INTEGER,
    reason TEXT,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'store_credit_transactions', 'idempotency_key', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS uq_store_credit_adjustment_key
    ON store_credit_transactions(idempotency_key) WHERE idempotency_key IS NOT NULL`);
}
async function lockCustomer(db, customerId) {
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    const row = await db.get(`SELECT id, store_credit_balance FROM customers WHERE id = ?${lock}`, [
        customerId
    ]);
    if (!row) throw bad('Customer not found.', 404);
    return row;
}
async function writeTransaction(db, { customerId, type, amount, newBalance, sourceType, sourceId, reason, createdBy, idempotencyKey = null }) {
    await db.run(`UPDATE customers SET store_credit_balance = ? WHERE id = ?`, [
        newBalance,
        customerId
    ]);
    const inserted = await db.run(`INSERT INTO store_credit_transactions (customer_id, type, amount, balance_after, source_type, source_id, reason, created_by, idempotency_key)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
        customerId,
        type,
        amount,
        newBalance,
        sourceType || null,
        sourceId || null,
        reason || null,
        createdBy || null,
        idempotencyKey
    ]);
    return inserted.lastInsertRowid;
}
async function issueStoreCredit(db, opts) {
    if (needsOwnTransaction(db)) {
        return db.transaction((tx)=>issueStoreCredit(tx, opts));
    }
    const { customerId, amount, sourceType = null, sourceId = null, reason = null, createdBy = null, skipJournal = false, businessDayId = null } = opts;
    const amt = round2(amount);
    if (!(amt > 0)) throw bad('Store credit amount must be greater than zero.');
    await ensureStoreCreditSchema(db);
    const customer = await lockCustomer(db, customerId);
    const newBalance = round2(Number(customer.store_credit_balance) + amt);
    await writeTransaction(db, {
        customerId,
        type: 'ISSUE',
        amount: amt,
        newBalance,
        sourceType,
        sourceId,
        reason,
        createdBy
    });
    if (!skipJournal) {
        const day = businessDayId || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(db, {
            required: true
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(db, {
            memo: reason || 'Store credit issued',
            source_type: sourceType || 'store_credit_issue',
            source_id: sourceId,
            created_by: createdBy,
            business_day_id: day,
            lines: [
                {
                    code: '5070',
                    debit: amt,
                    credit: 0,
                    memo: 'Store credit issued (goodwill)'
                },
                {
                    code: '2030',
                    debit: 0,
                    credit: amt,
                    customer_id: customerId,
                    memo: 'Store credit liability'
                }
            ]
        });
    }
    return {
        customerId,
        balance: newBalance,
        amount: amt
    };
}
async function redeemStoreCredit(db, opts) {
    if (needsOwnTransaction(db)) {
        return db.transaction((tx)=>redeemStoreCredit(tx, opts));
    }
    const { customerId, amount, sourceType = null, sourceId = null, reason = null, createdBy = null } = opts;
    const amt = round2(amount);
    if (!(amt > 0)) throw bad('Redemption amount must be greater than zero.');
    await ensureStoreCreditSchema(db);
    const customer = await lockCustomer(db, customerId);
    const available = round2(Number(customer.store_credit_balance));
    if (amt > available + 0.005) throw bad(`Only ${available} store credit available.`, 409);
    const newBalance = round2(available - amt);
    await writeTransaction(db, {
        customerId,
        type: 'REDEEM',
        amount: -amt,
        newBalance,
        sourceType,
        sourceId,
        reason,
        createdBy
    });
    return {
        customerId,
        balance: newBalance,
        amount: amt
    };
}
async function adjustStoreCredit(db, { customerId, amount, reason, createdBy = null, businessDayId = null, idempotencyKey = null }) {
    const amt = round2(amount); // signed: positive increases, negative decreases
    if (amt === 0) throw bad('Adjustment amount cannot be zero.');
    if (!String(reason || '').trim()) throw bad('A reason is required for a store credit adjustment.');
    await ensureStoreCreditSchema(db);
    return db.transaction(async (tx)=>{
        const customer = await lockCustomer(tx, customerId);
        const key = String(idempotencyKey || '').trim() || null;
        if (key) {
            const previous = await tx.get(`SELECT id,customer_id,amount,balance_after,reason FROM store_credit_transactions WHERE idempotency_key=?`, [
                key
            ]);
            if (previous) {
                if (Number(previous.customer_id) !== Number(customerId) || round2(previous.amount) !== amt || String(previous.reason) !== String(reason)) {
                    throw bad('This adjustment key was already used for different details.', 409);
                }
                return {
                    customerId,
                    balance: round2(previous.balance_after),
                    amount: amt,
                    transactionId: previous.id
                };
            }
        }
        const newBalance = round2(Number(customer.store_credit_balance) + amt);
        if (newBalance < -0.005) throw bad('Adjustment would make store credit negative.', 409);
        const transactionId = await writeTransaction(tx, {
            customerId,
            type: 'ADJUSTMENT',
            amount: amt,
            newBalance,
            sourceType: 'manual_adjustment',
            reason,
            createdBy,
            idempotencyKey: key
        });
        const day = businessDayId || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true
        });
        const increasing = amt > 0;
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            memo: `Store credit adjustment — ${reason}`,
            source_type: 'store_credit_adjustment',
            source_id: transactionId,
            created_by: createdBy,
            business_day_id: day,
            lines: increasing ? [
                {
                    code: '5070',
                    debit: Math.abs(amt),
                    credit: 0,
                    memo: 'Store credit adjustment'
                },
                {
                    code: '2030',
                    debit: 0,
                    credit: Math.abs(amt),
                    customer_id: customerId,
                    memo: 'Store credit increased'
                }
            ] : [
                {
                    code: '2030',
                    debit: Math.abs(amt),
                    credit: 0,
                    customer_id: customerId,
                    memo: 'Store credit decreased'
                },
                {
                    code: '5070',
                    debit: 0,
                    credit: Math.abs(amt),
                    memo: 'Store credit adjustment reversed'
                }
            ]
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["notifyStoreCreditAdjustment"])(tx, {
            transactionId,
            customerId,
            amount: amt,
            actorId: createdBy
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["captureDocument"])(tx, 'store_credit.adjusted', 'store_credit_transaction', transactionId);
        return {
            customerId,
            balance: newBalance,
            amount: amt,
            transactionId
        };
    });
}
async function getStoreCreditBalance(db, customerId) {
    await ensureStoreCreditSchema(db);
    const row = await db.get(`SELECT store_credit_balance FROM customers WHERE id = ?`, [
        customerId
    ]);
    return round2(row?.store_credit_balance);
}
async function listStoreCreditTransactions(db, customerId, { limit = 100 } = {}) {
    await ensureStoreCreditSchema(db);
    return db.all(`SELECT * FROM store_credit_transactions WHERE customer_id = ? ORDER BY id DESC LIMIT ?`, [
        customerId,
        Math.min(500, Math.max(1, Number(limit) || 100))
    ]);
}
async function reconcileStoreCreditLiability(db) {
    await ensureStoreCreditSchema(db);
    const row = await db.get(`SELECT COALESCE(SUM(store_credit_balance), 0) AS total FROM customers`);
    const ledgerTotal = round2(row?.total);
    const glBalance = round2(-await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(db, '2030')); // liability: credit-normal
    const difference = round2(ledgerTotal - glBalance);
    return {
        ledgerTotal,
        glBalance,
        difference,
        reconciled: Math.abs(difference) < 0.01
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/retail-loyalty.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Retail loyalty points — a reward program, deliberately NOT a financial
 * liability account (spec explicit: never post points to Store Credit
 * Liability, or any GL account at all). An immutable
 * `loyalty_transactions` ledger is the source of truth; `customers.
 * loyalty_points_balance` is a locking/fast-read cache only, exactly the
 * same pattern lib/retail-store-credit.js already established for store
 * credit — every write updates both in the same transaction.
 *
 * ── WHY REDEMPTION IS A DISCOUNT, NOT A "PAYMENT METHOD" ──────────────────
 * Store credit redemption is a real liability settling itself — it needs its
 * own Dr 2030 journal leg. Loyalty points have no such liability: redeeming
 * them is economically identical to the business giving a discount (it
 * forgoes revenue, nothing is "paid" from anywhere). So redemption is wired
 * into lib/retail-sales.js exactly like the header discount_amount — it
 * reduces the sale total BEFORE payment allocation, with no separate
 * payment row and no separate journal leg. This keeps the two concepts
 * (spec §15) structurally impossible to confuse: store credit is money the
 * business owes; loyalty points are a reward the business may choose to
 * give away.
 *
 * ── EARNING POLICY (documented, not silently assumed) ──────────────────────
 * Points are earned on the NET amount after discount, EXCLUDING tax — tax
 * collected is never the business's revenue, so it is never a basis for a
 * reward. Rate is configurable via system_settings
 * (loyalty_earn_rate_amount = Rs per 1 point, default 100). Tier multipliers
 * apply on top of that rate when the customer qualifies by lifetime spend.
 * When the program is disabled, neither earn nor redeem runs.
 *
 * ── RETURNS ─────────────────────────────────────────────────────────────
 * Returning merchandise reverses the proportionate share of points EARNED
 * on that original sale (refund value / original sale's post-discount
 * subtotal), written as a REVERSAL transaction, clamped so a customer's
 * balance is never driven negative by a return (if they already spent the
 * points elsewhere — a documented limitation, not silently wrong).
 * A full refund also restores points that were redeemed on that same sale.
 */ __turbopack_context__.s([
    "DEFAULT_TIERS",
    ()=>DEFAULT_TIERS,
    "TRANSACTION_TYPES",
    ()=>TRANSACTION_TYPES,
    "adjustLoyaltyPoints",
    ()=>adjustLoyaltyPoints,
    "earnPointsForSale",
    ()=>earnPointsForSale,
    "ensureLoyaltySettingsAudit",
    ()=>ensureLoyaltySettingsAudit,
    "ensureRetailLoyaltySchema",
    ()=>ensureRetailLoyaltySchema,
    "estimateEarnedPoints",
    ()=>estimateEarnedPoints,
    "getCustomerTier",
    ()=>getCustomerTier,
    "getCustomerTierDetails",
    ()=>getCustomerTierDetails,
    "getLoyaltyBalance",
    ()=>getLoyaltyBalance,
    "getLoyaltySettings",
    ()=>getLoyaltySettings,
    "lifetimeLoyaltySpend",
    ()=>lifetimeLoyaltySpend,
    "listLoyaltyTransactions",
    ()=>listLoyaltyTransactions,
    "normalizeLoyaltyTiers",
    ()=>normalizeLoyaltyTiers,
    "quoteRedemption",
    ()=>quoteRedemption,
    "redeemPoints",
    ()=>redeemPoints,
    "reversePointsForReturn",
    ()=>reversePointsForReturn,
    "setCustomerTierOverride",
    ()=>setCustomerTierOverride
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const TRANSACTION_TYPES = [
    'EARN',
    'REDEEM',
    'ADJUSTMENT',
    'EXPIRY',
    'REVERSAL'
];
async function ensureLoyaltySettingsAudit(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_loyalty_settings_audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,old_value TEXT NOT NULL,new_value TEXT NOT NULL,
    actor_id INTEGER,changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
}
const DEFAULT_TIERS = [
    {
        name: 'STANDARD',
        threshold: 0,
        multiplier: 1
    },
    {
        name: 'SILVER',
        threshold: 20000,
        multiplier: 1.25
    },
    {
        name: 'GOLD',
        threshold: 50000,
        multiplier: 1.5
    },
    {
        name: 'VIP',
        threshold: 150000,
        multiplier: 2
    }
];
function normalizeLoyaltyTiers(input) {
    const source = Array.isArray(input) && input.length ? input : DEFAULT_TIERS;
    const tiers = source.map((tier, index)=>({
            name: String(tier?.name || DEFAULT_TIERS[index]?.name || `TIER_${index + 1}`).trim().toUpperCase().slice(0, 24) || `TIER_${index + 1}`,
            threshold: Math.max(0, Number(tier?.threshold) || 0),
            multiplier: Math.max(1, Number(tier?.multiplier) || 1)
        }));
    if (tiers.length < 2 || tiers.length > 6) throw bad('Keep between 2 and 6 loyalty tiers.');
    if (tiers[0].threshold !== 0) throw bad('The first tier threshold must be 0.');
    for(let i = 1; i < tiers.length; i += 1){
        if (tiers[i].threshold <= tiers[i - 1].threshold) throw bad('Tier thresholds must increase with each tier.');
    }
    const names = new Set(tiers.map((tier)=>tier.name));
    if (names.size !== tiers.length) throw bad('Each tier needs a unique name.');
    return tiers;
}
async function ensureRetailLoyaltySchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'customers', 'loyalty_points_balance', 'NUMERIC(14,2) NOT NULL DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'customers', 'loyalty_tier_override', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS loyalty_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    points NUMERIC(14,2) NOT NULL,
    balance_after NUMERIC(14,2) NOT NULL,
    source_type TEXT,
    source_id INTEGER,
    reason TEXT,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
}
async function getSetting(db, key, fallback) {
    const row = await db.get(`SELECT setting_value FROM system_settings WHERE setting_key = ?`, [
        key
    ]);
    return row?.setting_value != null ? row.setting_value : fallback;
}
function parseTiers(raw) {
    if (!raw) return DEFAULT_TIERS;
    try {
        return normalizeLoyaltyTiers(JSON.parse(raw));
    } catch  {
        return DEFAULT_TIERS;
    }
}
async function getLoyaltySettings(db) {
    const earnRateAmount = Number(await getSetting(db, 'loyalty_earn_rate_amount', '100')) || 100;
    const pointsPerCurrency = Number(await getSetting(db, 'loyalty_points_per_currency', '10')) || 10;
    const redeemMaxPercent = Number(await getSetting(db, 'loyalty_redeem_max_percent', '100')) || 100;
    const enabled = String(await getSetting(db, 'loyalty_enabled', '1')) !== '0';
    const tiers = parseTiers(await getSetting(db, 'loyalty_tiers', ''));
    return {
        earnRateAmount,
        pointsPerCurrency,
        redeemMaxPercent,
        enabled,
        tiers
    };
}
async function lifetimeLoyaltySpend(db, customerId) {
    const row = await db.get(`SELECT COALESCE(SUM(grand_total), 0) AS lifetime FROM retail_sales WHERE customer_id = ? AND status = 'COMPLETED'`, [
        customerId
    ]);
    return Number(row?.lifetime || 0);
}
function tierFromSpend(tiers, spent) {
    let tier = tiers[0];
    for (const entry of tiers)if (Number(spent) >= entry.threshold) tier = entry;
    return tier;
}
async function getCustomerTier(db, customerId, { settings = null, spent = null } = {}) {
    const rules = settings || await getLoyaltySettings(db);
    const customer = await db.get(`SELECT loyalty_tier_override FROM customers WHERE id = ?`, [
        customerId
    ]);
    if (!customer) return null;
    if (customer.loyalty_tier_override) return customer.loyalty_tier_override;
    const lifetime = spent == null ? await lifetimeLoyaltySpend(db, customerId) : Number(spent);
    return tierFromSpend(rules.tiers, lifetime).name;
}
async function getCustomerTierDetails(db, customerId) {
    const settings = await getLoyaltySettings(db);
    const customer = await db.get(`SELECT loyalty_tier_override FROM customers WHERE id = ?`, [
        customerId
    ]);
    if (!customer) return null;
    const spent = await lifetimeLoyaltySpend(db, customerId);
    const current = customer.loyalty_tier_override ? settings.tiers.find((tier)=>tier.name === customer.loyalty_tier_override) || {
        name: customer.loyalty_tier_override,
        threshold: 0,
        multiplier: 1
    } : tierFromSpend(settings.tiers, spent);
    const index = Math.max(0, settings.tiers.findIndex((tier)=>tier.name === current.name));
    const next = settings.tiers[index + 1] || null;
    return {
        name: current.name,
        multiplier: Number(current.multiplier) || 1,
        override: !!customer.loyalty_tier_override,
        lifetime_spend: round2(spent),
        next_tier: next?.name || null,
        next_threshold: next ? Number(next.threshold) : null,
        progress_to_next: next ? Math.min(100, round2(spent / Number(next.threshold) * 100)) : 100
    };
}
async function lockCustomer(db, customerId) {
    const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
    const row = await db.get(`SELECT id, loyalty_points_balance FROM customers WHERE id = ?${lock}`, [
        customerId
    ]);
    if (!row) throw bad('Customer not found.', 404);
    return row;
}
async function writeTransaction(db, { customerId, type, points, newBalance, sourceType, sourceId, reason, createdBy }) {
    await db.run(`UPDATE customers SET loyalty_points_balance = ? WHERE id = ?`, [
        newBalance,
        customerId
    ]);
    await db.run(`INSERT INTO loyalty_transactions (customer_id, type, points, balance_after, source_type, source_id, reason, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
        customerId,
        type,
        points,
        newBalance,
        sourceType || null,
        sourceId || null,
        reason || null,
        createdBy || null
    ]);
}
async function getLoyaltyBalance(db, customerId) {
    await ensureRetailLoyaltySchema(db);
    const row = await db.get(`SELECT loyalty_points_balance FROM customers WHERE id = ?`, [
        customerId
    ]);
    return round2(row?.loyalty_points_balance);
}
async function listLoyaltyTransactions(db, customerId, { limit = 100 } = {}) {
    await ensureRetailLoyaltySchema(db);
    return db.all(`SELECT * FROM loyalty_transactions WHERE customer_id = ? ORDER BY id DESC LIMIT ?`, [
        customerId,
        Math.min(500, Math.max(1, Number(limit) || 100))
    ]);
}
async function estimateEarnedPoints(db, netAmount, { customerId = null } = {}) {
    const settings = await getLoyaltySettings(db);
    if (!settings.enabled) return 0;
    let multiplier = 1;
    if (customerId) {
        const tierName = await getCustomerTier(db, customerId, {
            settings
        });
        const tier = settings.tiers.find((entry)=>entry.name === tierName);
        multiplier = Number(tier?.multiplier) || 1;
    }
    return Math.floor(Math.max(0, Number(netAmount) || 0) / settings.earnRateAmount * multiplier);
}
async function earnPointsForSale(db, { customerId, netAmount, sourceType = 'retail_sale', sourceId, createdBy = null }) {
    if (!customerId) return null;
    await ensureRetailLoyaltySchema(db);
    const settings = await getLoyaltySettings(db);
    if (!settings.enabled) return null;
    const existing = await db.get(`SELECT id FROM loyalty_transactions WHERE type = 'EARN' AND source_type = ? AND source_id = ?`, [
        sourceType,
        sourceId
    ]);
    if (existing) return null;
    const points = await estimateEarnedPoints(db, netAmount, {
        customerId
    });
    if (points <= 0) return null;
    const customer = await lockCustomer(db, customerId);
    const newBalance = round2(Number(customer.loyalty_points_balance) + points);
    await writeTransaction(db, {
        customerId,
        type: 'EARN',
        points,
        newBalance,
        sourceType,
        sourceId,
        reason: 'Sale reward',
        createdBy
    });
    return {
        points,
        balance: newBalance
    };
}
async function quoteRedemption(db, { customerId, points, saleTotal }) {
    await ensureRetailLoyaltySchema(db);
    const requested = Math.max(0, Math.floor(Number(points) || 0));
    if (requested <= 0) return {
        points: 0,
        value: 0
    };
    const settings = await getLoyaltySettings(db);
    if (!settings.enabled) throw bad('Loyalty redemption is currently disabled.', 409);
    const customer = await db.get(`SELECT loyalty_points_balance FROM customers WHERE id = ?`, [
        customerId
    ]);
    if (!customer) throw bad('Customer not found.', 404);
    if (requested > Number(customer.loyalty_points_balance) + 0.005) throw bad(`Only ${round2(customer.loyalty_points_balance)} points available.`, 409);
    const rate = settings.pointsPerCurrency;
    let value = round2(requested / rate);
    const cap = round2(Number(saleTotal || 0) * settings.redeemMaxPercent / 100);
    let usable = requested;
    if (value > cap + 0.0005) {
        value = Math.max(0, cap);
        usable = Math.floor(value * rate);
        value = round2(usable / rate);
    }
    return {
        points: usable,
        value,
        requested,
        capped: usable < requested
    };
}
async function redeemPoints(db, { customerId, points, sourceType = 'retail_sale', sourceId, reason = null, createdBy = null }) {
    const requested = Math.max(0, Math.floor(Number(points) || 0));
    if (requested <= 0) return null;
    await ensureRetailLoyaltySchema(db);
    const settings = await getLoyaltySettings(db);
    if (!settings.enabled) throw bad('Loyalty redemption is currently disabled.', 409);
    const customer = await lockCustomer(db, customerId);
    const available = Number(customer.loyalty_points_balance);
    if (requested > available + 0.005) throw bad(`Only ${round2(available)} points available.`, 409);
    const newBalance = round2(available - requested);
    await writeTransaction(db, {
        customerId,
        type: 'REDEEM',
        points: -requested,
        newBalance,
        sourceType,
        sourceId,
        reason: reason || 'Redeemed at checkout',
        createdBy
    });
    return {
        points: requested,
        balance: newBalance
    };
}
async function adjustLoyaltyPoints(db, { customerId, points, reason, createdBy = null }) {
    const delta = Math.round(Number(points) || 0);
    if (!delta) throw bad('Adjustment cannot be zero.');
    if (!String(reason || '').trim()) throw bad('A reason is required for a loyalty adjustment.');
    await ensureRetailLoyaltySchema(db);
    return db.transaction(async (tx)=>{
        const customer = await lockCustomer(tx, customerId);
        const newBalance = round2(Number(customer.loyalty_points_balance) + delta);
        if (newBalance < -0.005) throw bad('Adjustment would make the points balance negative.', 409);
        await writeTransaction(tx, {
            customerId,
            type: 'ADJUSTMENT',
            points: delta,
            newBalance,
            sourceType: 'manual_adjustment',
            reason,
            createdBy
        });
        return {
            points: delta,
            balance: newBalance
        };
    });
}
async function setCustomerTierOverride(db, { customerId, tier = null, reason, createdBy = null }) {
    await ensureRetailLoyaltySchema(db);
    const settings = await getLoyaltySettings(db);
    const next = tier == null || tier === '' ? null : String(tier).trim().toUpperCase();
    if (next && !settings.tiers.some((entry)=>entry.name === next)) throw bad('Choose a valid loyalty tier.');
    if (!String(reason || '').trim()) throw bad('A reason is required to change the loyalty tier.');
    const customer = await db.get(`SELECT id, loyalty_tier_override FROM customers WHERE id = ?`, [
        customerId
    ]);
    if (!customer) throw bad('Customer not found.', 404);
    await db.run(`UPDATE customers SET loyalty_tier_override = ? WHERE id = ?`, [
        next,
        customerId
    ]);
    return {
        previous: customer.loyalty_tier_override || null,
        tier: next,
        reason: String(reason).trim(),
        actor_id: createdBy
    };
}
async function reversePointsForReturn(db, { customerId, originalSaleId, originalSubtotal, refundAmount, createdBy = null }) {
    if (!customerId || !(refundAmount > 0) || !(originalSubtotal > 0)) return null;
    await ensureRetailLoyaltySchema(db);
    const earned = await db.get(`SELECT COALESCE(SUM(points), 0) AS total FROM loyalty_transactions WHERE type = 'EARN' AND source_type = 'retail_sale' AND source_id = ?`, [
        originalSaleId
    ]);
    const earnedPoints = Number(earned?.total || 0);
    const alreadyReversed = await db.get(`SELECT COALESCE(SUM(-points), 0) AS total FROM loyalty_transactions WHERE type = 'REVERSAL' AND source_type = 'retail_sale' AND source_id = ?`, [
        originalSaleId
    ]);
    const remainingReversible = Math.max(0, earnedPoints - Number(alreadyReversed?.total || 0));
    const proportion = Math.min(1, Number(refundAmount) / Number(originalSubtotal));
    const wanted = remainingReversible > 0 ? Math.min(remainingReversible, Math.round(earnedPoints * proportion)) : 0;
    const customer = await lockCustomer(db, customerId);
    let available = Number(customer.loyalty_points_balance);
    let reversed = 0;
    if (wanted > 0) {
        const toReverse = Math.min(wanted, Math.max(0, available));
        if (toReverse > 0) {
            available = round2(available - toReverse);
            await writeTransaction(db, {
                customerId,
                type: 'REVERSAL',
                points: -toReverse,
                newBalance: available,
                sourceType: 'retail_sale',
                sourceId: originalSaleId,
                reason: 'Return — proportionate points reversal',
                createdBy
            });
            reversed = toReverse;
        }
    }
    let restored = 0;
    if (proportion >= 0.999) {
        const redeemed = await db.get(`SELECT COALESCE(SUM(-points), 0) AS total FROM loyalty_transactions WHERE type = 'REDEEM' AND source_type = 'retail_sale' AND source_id = ?`, [
            originalSaleId
        ]);
        const alreadyRestored = await db.get(`SELECT COALESCE(SUM(points), 0) AS total FROM loyalty_transactions WHERE type = 'ADJUSTMENT' AND source_type = 'retail_sale_restore' AND source_id = ?`, [
            originalSaleId
        ]);
        const toRestore = Math.max(0, Number(redeemed?.total || 0) - Number(alreadyRestored?.total || 0));
        if (toRestore > 0) {
            available = round2(available + toRestore);
            await writeTransaction(db, {
                customerId,
                type: 'ADJUSTMENT',
                points: toRestore,
                newBalance: available,
                sourceType: 'retail_sale_restore',
                sourceId: originalSaleId,
                reason: 'Full return — restored redeemed points',
                createdBy
            });
            restored = toRestore;
        }
    }
    if (!reversed && !restored) return null;
    return {
        points: reversed,
        restored,
        balance: available
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-returns.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/**
 * Retail customer returns, refunds and exchanges. Posted-return reversals
 * use the generic `reverseJournal` (lib/accounting-corrections.js).
 *
 * ── THE TWO-VALUE RULE ──────────────────────────────────────────────────
 * Every return line carries two independent historical numbers, both frozen
 * at the moment of the ORIGINAL sale, never today's price/cost/tax:
 *   - refund basis: unit_price, discount and tax as actually charged
 *     (derived from the immutable retail_sales/retail_sale_lines rows —
 *     header discount/tax are allocated to lines proportionally by gross
 *     amount, since Phase 4 only ever stored them at header level)
 *   - cost basis: retail_sale_lines.total_cost — the moving-average COGS
 *     Phase 4 snapshotted at sale time. A return NEVER uses today's average.
 *
 * ── DISPOSITION ACCOUNTING ─────────────────────────────────────────────
 * RETURN_TO_SELLABLE / QUARANTINE: receiveStock() at the allocated historical total cost
 *   — one movement, Dr 1210 / Cr 5080 (COGS reversal) for that amount. The
 *   only difference between the two is WHICH location (sellable default vs
 *   the non-sellable Quarantine location added in the schema migration) — quarantine
 *   stock is real on-hand quantity that getSellableStock() now excludes.
 * WRITE_OFF: the receive above, PLUS an immediate DAMAGE issueStock() out of
 *   the same quarantine location. That second leg prices at whatever the
 *   moving average becomes right after the receive blends in (same rule as
 *   every other outbound movement in this system — see lib/retail-inventory.js)
 *   which will not exactly equal the historical cost just received. That
 *   residual is real, not a bug: receiving at 120 into a variant currently
 *   averaging 150 genuinely moves the average, and the immediate write-off
 *   correctly expenses at the new blended figure. Posted as Dr 5040 (existing
 *   Inventory Loss / Damage account — reused, not a new one) / Cr 1210 for
 *   that second leg's actual value.
 * NO_STOCK_RETURN: no inventory movement, no COGS reversal — pure financial
 *   credit. Gated behind the same `allowNonResellable` authorization as any
 *   other non-standard disposition (a dedicated permission is a route-layer
 *   concern; this file just requires the flag).
 *
 * ── REVENUE/TAX REVERSAL ────────────────────────────────────────────────
 * Dr 4011 "Sales Returns" (a new contra-revenue account — nets against 4010
 * in every existing report, since lib/accounting-reports.js sums by account
 * TYPE, not hardcoded codes) and Dr 2020 (reverse the actual output VAT that
 * was charged), Cr wherever the money/liability goes: 1010 cash, 1020 bank,
 * 2030 Store Credit Liability, or 1300 AR (crediting down what the customer
 * still owed, for a return against an unpaid/partly-paid credit sale).
 *
 * ── REFUND METHOD IS AN EXPLICIT CHOICE ─────────────────────────────────
 * A mixed-payment original sale has no single correct automatic refund
 * medium (spec's own admission). This file requires the caller to state
 * refundMethod explicitly at post time rather than guessing from the
 * original payment mix; the UI can show that mix as a hint.
 */ __turbopack_context__.s([
    "createReturn",
    ()=>createReturn,
    "ensureRetailReturnsSchema",
    ()=>ensureRetailReturnsSchema,
    "getReturn",
    ()=>getReturn,
    "getReturnableLines",
    ()=>getReturnableLines,
    "listRecentReturns",
    ()=>listRecentReturns,
    "listReturnsForSale",
    ()=>listReturnsForSale,
    "postReturn",
    ()=>postReturn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-store-credit.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-loyalty.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-after-sales-schema.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/transaction-notifications.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const CONDITIONS = [
    'RESELLABLE',
    'UNOPENED',
    'OPENED',
    'DAMAGED',
    'DEFECTIVE',
    'EXPIRED',
    'WRONG_ITEM',
    'OTHER'
];
const DISPOSITIONS = [
    'RETURN_TO_SELLABLE',
    'QUARANTINE',
    'WRITE_OFF',
    'NO_STOCK_RETURN'
];
// Conservative default: a condition here can only go to RETURN_TO_SELLABLE with explicit authorization.
const RISKY_CONDITIONS = new Set([
    'OPENED',
    'DAMAGED',
    'DEFECTIVE',
    'EXPIRED'
]);
let ENSURED = false;
async function ensureRetailReturnsSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailInventorySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureDocumentNumberSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_returns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    return_number TEXT UNIQUE,
    original_sale_id INTEGER NOT NULL REFERENCES retail_sales(id),
    business_day_id INTEGER,
    customer_id INTEGER,
    cashier_id INTEGER,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    reason TEXT,
    notes TEXT,
    refund_method TEXT,
    refund_total NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_reversal_total NUMERIC(14,2) NOT NULL DEFAULT 0,
    store_credit_issued NUMERIC(14,2) NOT NULL DEFAULT 0,
    without_receipt INTEGER NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    posted_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_return_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_return_id INTEGER NOT NULL REFERENCES retail_returns(id) ON DELETE CASCADE,
    original_sale_line_id INTEGER NOT NULL REFERENCES retail_sale_lines(id),
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    quantity NUMERIC(14,3) NOT NULL,
    unit_price NUMERIC(14,2) NOT NULL,
    discount_allocated NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_allocated NUMERIC(14,2) NOT NULL DEFAULT 0,
    refund_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    unit_cogs NUMERIC(14,4),
    condition TEXT NOT NULL,
    disposition TEXT NOT NULL,
    batch_id INTEGER,
    reason TEXT,
    notes TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_return_line_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_return_line_id INTEGER NOT NULL REFERENCES retail_return_lines(id) ON DELETE CASCADE,
    batch_id INTEGER NOT NULL,
    quantity NUMERIC(14,3) NOT NULL
  )`);
    // retail_exchanges is owned by lib/retail-exchanges.js (ensureRetailExchangesSchema) —
    // not created here, this file doesn't otherwise touch it.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_return_lines', 'total_cogs', 'NUMERIC(14,2)');
    ENSURED = true;
}
/** Historical per-unit refund/discount/tax basis for one sale line — never today's price. */ function lineAllocation(sale, line) {
    const share = Number(sale.subtotal) > 0 ? Number(line.net_amount) / Number(sale.subtotal) : 0;
    const discountAllocated = round2(Number(sale.discount_amount) * share);
    const taxAllocated = round2(Number(sale.tax_amount) * share);
    const refundableTotal = round2(Number(line.net_amount) - discountAllocated + taxAllocated);
    const qty = Number(line.quantity);
    return {
        perUnitPrice: line.unit_price,
        perUnitDiscount: qty > 0 ? discountAllocated / qty : 0,
        perUnitTax: qty > 0 ? taxAllocated / qty : 0,
        perUnitRefund: qty > 0 ? refundableTotal / qty : 0,
        lineDiscountAllocated: discountAllocated,
        lineTaxAllocated: taxAllocated,
        lineRefundableTotal: refundableTotal
    };
}
/** originalQty - Σ(quantity from POSTED return lines against this sale line). */ async function returnedQtyForSaleLine(db, saleLineId) {
    const row = await db.get(`SELECT COALESCE(SUM(rl.quantity), 0) AS total
       FROM retail_return_lines rl
       JOIN retail_returns r ON r.id = rl.retail_return_id
      WHERE rl.original_sale_line_id = ? AND r.status = 'POSTED'`, [
        saleLineId
    ]);
    return Number(row?.total || 0);
}
/** Σ(quantity from POSTED return lines attributed to this specific batch, for this sale line). */ async function returnedQtyForBatch(db, saleLineId, batchId) {
    const row = await db.get(`SELECT COALESCE(SUM(rlb.quantity), 0) AS total
       FROM retail_return_line_batches rlb
       JOIN retail_return_lines rl ON rl.id = rlb.retail_return_line_id
       JOIN retail_returns r ON r.id = rl.retail_return_id
      WHERE rl.original_sale_line_id = ? AND rlb.batch_id = ? AND r.status = 'POSTED'`, [
        saleLineId,
        batchId
    ]);
    return Number(row?.total || 0);
}
async function getReturnableLines(db, saleId) {
    await ensureRetailReturnsSchema(db);
    const sale = await db.get(`SELECT s.*, c.name AS customer_name FROM retail_sales s LEFT JOIN customers c ON c.id = s.customer_id WHERE s.id = ?`, [
        saleId
    ]);
    if (!sale) throw bad('Sale not found.', 404);
    if (sale.status !== 'COMPLETED') throw bad('Only a completed sale can be returned.', 409);
    const lines = await db.all(`SELECT * FROM retail_sale_lines WHERE retail_sale_id = ? ORDER BY id`, [
        saleId
    ]);
    const out = [];
    for (const line of lines){
        const returnedQty = await returnedQtyForSaleLine(db, line.id);
        const batches = await db.all(`SELECT sb.batch_id, sb.quantity, ib.batch_number, ib.expiry_date, ib.status
         FROM retail_sale_line_batches sb JOIN inventory_batches ib ON ib.id = sb.batch_id
        WHERE sb.retail_sale_line_id = ?`, [
            line.id
        ]);
        const batchesWithRemaining = [];
        for (const b of batches){
            const returnedForBatch = await returnedQtyForBatch(db, line.id, b.batch_id);
            batchesWithRemaining.push({
                ...b,
                returnableQuantity: round2(Number(b.quantity) - returnedForBatch)
            });
        }
        out.push({
            ...line,
            returnedQuantity: returnedQty,
            returnableQuantity: round2(Number(line.quantity) - returnedQty),
            allocation: lineAllocation(sale, line),
            batches: batchesWithRemaining
        });
    }
    return {
        sale,
        lines: out
    };
}
function computeReturnLine(l) {
    const quantity = Number(l.quantity);
    if (!(quantity > 0)) throw bad('Each return line needs a positive quantity.');
    const condition = String(l.condition || '').toUpperCase();
    const disposition = String(l.disposition || '').toUpperCase();
    if (!CONDITIONS.includes(condition)) throw bad(`Unknown condition "${condition}".`);
    if (!DISPOSITIONS.includes(disposition)) throw bad(`Unknown disposition "${disposition}".`);
    return {
        original_sale_line_id: Number(l.original_sale_line_id ?? l.originalSaleLineId),
        quantity,
        condition,
        disposition,
        // The batch picker sends a string; batch ids from the database are numbers.
        batch_id: Number(l.batch_id ?? l.batchId) || null,
        reason: l.reason || null,
        notes: l.notes || null
    };
}
async function createReturn(db, data) {
    const lines = (data.lines || []).map(computeReturnLine);
    if (!lines.length) throw bad('Add at least one return line.');
    if ((data.without_receipt || data.withoutReceipt) && !String(data.reason || '').trim()) {
        throw bad('A reason is required when the customer cannot provide the receipt.');
    }
    await ensureRetailReturnsSchema(db);
    const { sale, lines: returnable } = await getReturnableLines(db, data.original_sale_id ?? data.originalSaleId);
    const byLineId = new Map(returnable.map((l)=>[
            l.id,
            l
        ]));
    return db.transaction(async (tx)=>{
        const returnNumber = data.return_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'retail_return',
            prefix: 'CN'
        });
        const result = await tx.run(`INSERT INTO retail_returns
         (return_number, original_sale_id, customer_id, cashier_id, status, reason, notes, without_receipt)
       VALUES (?, ?, ?, ?, 'DRAFT', ?, ?, ?)`, // Always the sale's own customer: a caller-supplied id would let store
        // credit or an AR reduction land on someone else's account.
        [
            returnNumber,
            sale.id,
            sale.customer_id ?? null,
            data.cashier_id ?? data.cashierId ?? null,
            data.reason || null,
            data.notes || null,
            data.without_receipt || data.withoutReceipt ? 1 : 0
        ]);
        const returnId = result.lastInsertRowid;
        for (const l of lines){
            const original = byLineId.get(l.original_sale_line_id);
            if (!original) throw bad(`Sale line ${l.original_sale_line_id} does not belong to this sale.`);
            if (l.quantity > original.returnableQuantity + 0.0005) {
                throw bad(`Cannot return ${l.quantity} of "${original.product_name_snapshot}" — only ${original.returnableQuantity} remains returnable.`, 409);
            }
            const alloc = original.allocation;
            const refundAmount = round2(alloc.perUnitRefund * l.quantity);
            const discountAllocated = round2(alloc.perUnitDiscount * l.quantity);
            const taxAllocated = round2(alloc.perUnitTax * l.quantity);
            const lineResult = await tx.run(`INSERT INTO retail_return_lines
           (retail_return_id, original_sale_line_id, variant_id, quantity, unit_price, discount_allocated,
            tax_allocated, refund_amount, unit_cogs, condition, disposition, batch_id, reason, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                returnId,
                l.original_sale_line_id,
                original.variant_id,
                l.quantity,
                alloc.perUnitPrice,
                discountAllocated,
                taxAllocated,
                refundAmount,
                original.unit_cost,
                l.condition,
                l.disposition,
                l.batch_id,
                l.reason,
                l.notes
            ]);
            const returnLineId = lineResult.lastInsertRowid;
            // Batch attribution: default to the sale line's single original batch;
            // otherwise the caller must name one of the original allocations.
            if (original.batches.length && l.disposition !== 'NO_STOCK_RETURN') {
                let batchId = l.batch_id;
                if (!batchId && original.batches.length === 1) batchId = original.batches[0].batch_id;
                if (!batchId) throw bad(`"${original.product_name_snapshot}" was sold from multiple batches — choose which one this return came from.`);
                const originalBatch = original.batches.find((b)=>b.batch_id === batchId);
                if (!originalBatch) throw bad('That batch was not part of the original sale — cannot return it to a batch it never came from.', 400);
                if (l.quantity > originalBatch.returnableQuantity + 0.0005) {
                    throw bad(`Only ${originalBatch.returnableQuantity} of batch ${originalBatch.batch_number} remains returnable from this sale.`, 409);
                }
                await tx.run(`UPDATE retail_return_lines SET batch_id = ? WHERE id = ?`, [
                    batchId,
                    returnLineId
                ]);
                await tx.run(`INSERT INTO retail_return_line_batches (retail_return_line_id, batch_id, quantity) VALUES (?, ?, ?)`, [
                    returnLineId,
                    batchId,
                    l.quantity
                ]);
            }
        }
        return getReturn(tx, returnId);
    });
}
async function getReturn(db, id) {
    const ret = await db.get(`SELECT * FROM retail_returns WHERE id = ?`, [
        id
    ]);
    if (!ret) return null;
    const lines = await db.all(`SELECT rl.*, v.variant_name, sl.product_name_snapshot, sl.variant_name_snapshot
       FROM retail_return_lines rl
       JOIN product_variants v ON v.id = rl.variant_id
       JOIN retail_sale_lines sl ON sl.id = rl.original_sale_line_id
      WHERE rl.retail_return_id = ? ORDER BY rl.id`, [
        id
    ]);
    return {
        ...ret,
        lines
    };
}
async function listReturnsForSale(db, saleId) {
    await ensureRetailReturnsSchema(db);
    return db.all(`SELECT * FROM retail_returns WHERE original_sale_id = ? ORDER BY id DESC`, [
        saleId
    ]);
}
async function listRecentReturns(db, { limit = 200 } = {}) {
    await ensureRetailReturnsSchema(db);
    return db.all(`SELECT r.*, s.sale_number, c.name AS customer_name
       FROM retail_returns r
       JOIN retail_sales s ON s.id = r.original_sale_id
       LEFT JOIN customers c ON c.id = r.customer_id
      WHERE r.status = 'POSTED'
      ORDER BY r.id DESC LIMIT ?`, [
        Math.min(500, Math.max(1, Number(limit) || 200))
    ]);
}
async function postReturn(db, id, opts = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const { postedBy = null, businessDayId = null, refundMethod, allowNonResellable = false, idempotencyKey = null } = opts;
    await ensureRetailReturnsSchema(db);
    if (idempotencyKey) {
        const existing = await db.get(`SELECT id FROM retail_returns WHERE idempotency_key = ? AND status = 'POSTED'`, [
            idempotencyKey
        ]);
        if (existing) return getReturn(db, existing.id);
    }
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const ret = await tx.get(`SELECT * FROM retail_returns WHERE id = ?${lock}`, [
            id
        ]);
        if (!ret) throw bad('Return not found.', 404);
        if (ret.status === 'POSTED') return getReturn(tx, id); // idempotent replay
        if (ret.status !== 'DRAFT') throw bad(`Cannot post a return in status ${ret.status}.`, 409);
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id = ?${lock}`, [
            ret.original_sale_id
        ]);
        if (!sale) throw bad('Original sale not found.', 404);
        const lines = await tx.all(`SELECT * FROM retail_return_lines WHERE retail_return_id = ? ORDER BY id`, [
            id
        ]);
        if (!lines.length) throw bad('This return has no lines.', 409);
        const today = new Date().toISOString().slice(0, 10);
        const businessDay = businessDayId || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true
        });
        const defaultLocation = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx);
        const quarantineLocation = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getQuarantineLocation"])(tx);
        // The original sale journal (lib/retail-sales.js: postRetailSaleJournal)
        // credits 4010 NET of discount already — discount is never its own line,
        // just netted into the amount. So reversing it means debiting 4011 for
        // that same net-of-discount, pre-tax figure: refund_amount - tax_allocated
        // (refund_amount = net_amount - discount_allocated + tax_allocated already).
        let revenueReversal = 0;
        let taxReversal = 0;
        let cogsReversalTotal = 0; // Dr 1210 / Cr 5080, applies to every physically-received disposition
        let writeOffLossTotal = 0; // Dr 5040 / Cr 1210, applies only to WRITE_OFF's second leg
        for (const line of lines){
            // Re-validate INSIDE the transaction — the authoritative check, not the create-time one.
            const earlierLines = await tx.get(`SELECT COALESCE(SUM(quantity),0) AS quantity FROM retail_return_lines
        WHERE retail_return_id=? AND original_sale_line_id=? AND id<?`, [
                id,
                line.original_sale_line_id,
                line.id
            ]);
            const returnedSoFar = await returnedQtyForSaleLine(tx, line.original_sale_line_id) + Number(earlierLines.quantity);
            // Locked (Postgres) so a concurrent postReturn() against the SAME sale
            // line — from a different DRAFT return — serializes here rather than
            // both independently computing "1 left" and both succeeding.
            const originalLine = await tx.get(`SELECT * FROM retail_sale_lines WHERE id = ?${lock}`, [
                line.original_sale_line_id
            ]);
            const warrantyReserved = await tx.get(`SELECT COALESCE(SUM(quantity),0) AS quantity FROM warranty_claims WHERE sale_line_id=? AND id<>? AND ((status NOT IN ('CLOSED','CANCELLED') AND COALESCE(resolution,'') NOT IN ('REFUNDED','STORE_CREDIT')) OR resolution IN ('REPLACED','SUPPLIER_REPLACED'))`, [
                line.original_sale_line_id,
                opts.warrantyClaimId || -1
            ]);
            if (Number(line.quantity) + returnedSoFar + Number(warrantyReserved.quantity) > Number(originalLine.quantity)) throw bad('This purchase has an active or replaced warranty claim. Resolve it through After-Sales.', 409);
            const returnable = round2(Number(originalLine.quantity) - returnedSoFar);
            if (Number(line.quantity) > returnable + 0.0005) {
                throw bad(`Over-return: only ${returnable} of "${originalLine.product_name_snapshot}" remains returnable.`, 409);
            }
            if (RISKY_CONDITIONS.has(line.condition) && line.disposition === 'RETURN_TO_SELLABLE' && !allowNonResellable) {
                throw bad(`"${originalLine.product_name_snapshot}" is ${line.condition} — cannot return it to sellable stock without authorization.`, 403);
            }
            if (line.disposition === 'NO_STOCK_RETURN' && !allowNonResellable) {
                throw bad('A no-stock (pure refund) return requires manager authorization.', 403);
            }
            revenueReversal = round2(revenueReversal + Number(line.refund_amount) - Number(line.tax_allocated));
            taxReversal = round2(taxReversal + Number(line.tax_allocated));
            const previousCost = await tx.get(`SELECT COALESCE(SUM(COALESCE(rl.total_cogs,ROUND(rl.unit_cogs*rl.quantity,2))),0) AS amount
        FROM retail_return_lines rl JOIN retail_returns rr ON rr.id=rl.retail_return_id
        WHERE rl.original_sale_line_id=? AND (rr.status='POSTED' OR (rr.id=? AND rl.id<?))`, [
                line.original_sale_line_id,
                id,
                line.id
            ]);
            const remainingCost = round2(Number(originalLine.total_cost || 0) - Number(previousCost.amount));
            if (remainingCost < 0) throw bad('Historical returned cost exceeds original sale cost. Review source evidence.', 409);
            const returnCost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["proportionalValue"])(remainingCost, line.quantity, returnable, {
                floor: true
            });
            await tx.run(`UPDATE retail_return_lines SET total_cogs=? WHERE id=?`, [
                returnCost,
                line.id
            ]);
            if (line.disposition === 'NO_STOCK_RETURN') continue;
            const targetLocation = line.disposition === 'RETURN_TO_SELLABLE' ? defaultLocation : quarantineLocation;
            const batch = line.batch_id ? await tx.get(`SELECT * FROM inventory_batches WHERE id = ?`, [
                line.batch_id
            ]) : null;
            // Expired-original-batch guard (spec §15): never let it back into sellable stock.
            if (line.disposition === 'RETURN_TO_SELLABLE' && batch?.expiry_date && batch.expiry_date < today) {
                throw bad(`Batch ${batch.batch_number} has expired — cannot return it to sellable stock. Use Quarantine or Write-off.`, 409);
            }
            const variant = await tx.get(`SELECT tracking_mode FROM product_variants WHERE id = ?`, [
                line.variant_id
            ]);
            let received;
            if (variant?.tracking_mode === 'serial') {
                const serialLock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
                const soldSerials = await tx.all(`SELECT serial_number FROM inventory_serials
            WHERE sale_line_id = ? AND status = 'SOLD' AND (?='' OR serial_number=?)
            ORDER BY id${serialLock}`, [
                    line.original_sale_line_id,
                    opts.warrantySerial || '',
                    opts.warrantySerial || ''
                ]);
                const quantity = Number(line.quantity);
                if (soldSerials.length < quantity) throw bad('The sold serial identity is no longer available for this return.', 409);
                if (soldSerials.length !== quantity) {
                    throw bad('A partial return of multiple serial-tracked units must identify the exact serial number.', 409);
                }
                const serialDisposition = line.disposition === 'RETURN_TO_SELLABLE' ? 'IN_STOCK' : line.disposition === 'WRITE_OFF' ? 'DAMAGED' : 'QUARANTINE';
                const serialValues = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["allocateValue"])(returnCost, soldSerials.map(()=>1));
                for (const [index, serial] of soldSerials.entries()){
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["returnSerial"])(tx, {
                        serialNumber: serial.serial_number,
                        originalSaleLineId: line.original_sale_line_id,
                        returnLineId: line.id,
                        disposition: serialDisposition,
                        locationId: targetLocation.id,
                        unitCost: line.unit_cogs,
                        totalValue: serialValues[index],
                        businessDayId: businessDay,
                        createdBy: postedBy
                    });
                }
            } else {
                received = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                    variantId: line.variant_id,
                    locationId: targetLocation.id,
                    quantity: line.quantity,
                    unitCost: line.unit_cogs,
                    totalValue: returnCost,
                    movementType: 'CUSTOMER_RETURN',
                    batchId: line.batch_id || null,
                    referenceType: 'retail_return_line',
                    referenceId: line.id,
                    reason: `Return ${ret.return_number}`,
                    businessDayId: businessDay,
                    createdBy: postedBy
                });
            }
            cogsReversalTotal = round2(cogsReversalTotal + returnCost);
            if (line.disposition === 'WRITE_OFF') {
                const [applied] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                    variantId: line.variant_id,
                    locationId: targetLocation.id,
                    quantity: line.quantity,
                    movementType: 'DAMAGE',
                    batchId: line.batch_id || null,
                    referenceType: 'retail_return_line_writeoff',
                    referenceId: line.id,
                    reason: `Write-off — return ${ret.return_number}`,
                    businessDayId: businessDay,
                    createdBy: postedBy
                });
                writeOffLossTotal = round2(writeOffLossTotal + Math.abs(Number(applied.movement.total_cost || 0)));
            }
            void received;
        }
        // Header discount and VAT are rounded per line, which can add a few paisa
        // over what the sale actually took; never refund more than that.
        const prior = await tx.get(`SELECT COALESCE(SUM(refund_total),0) AS total,
              COALESCE(SUM(CASE WHEN refund_method <> 'ar_reduction' THEN refund_total ELSE 0 END),0) AS paid_back
         FROM retail_returns WHERE original_sale_id = ? AND status = 'POSTED'`, [
            sale.id
        ]);
        const refundable = round2(Number(sale.grand_total) - Number(sale.delivery_charge || 0) - Number(prior.total));
        const over = round2(revenueReversal + taxReversal - refundable);
        if (over > 0) {
            revenueReversal = round2(revenueReversal - over);
            // Keep line refunds summing to the header; product reports read the lines.
            await tx.run('UPDATE retail_return_lines SET refund_amount = refund_amount - ? WHERE id = ?', [
                over,
                lines[lines.length - 1].id
            ]);
        }
        const totalRefund = round2(revenueReversal + taxReversal);
        // Refund settlement — explicit choice, validated against what's actually available.
        const method = String(refundMethod || '').toLowerCase();
        // Money (cash, online, store credit) can only go back up to what the
        // customer actually paid; the unpaid part of a credit sale comes off AR.
        if (method !== 'ar_reduction') {
            const paidLeft = round2(Number(sale.amount_paid) - Number(prior.paid_back));
            if (totalRefund > paidLeft + 0.005) {
                throw bad(`The customer has paid only Rs ${Math.max(0, paidLeft).toFixed(2)} on this sale so far. Use "Reduce customer credit" for the unpaid part.`, 409);
            }
        }
        // Staff routes pass `approval`: a large refund, or an item that does not go
        // back on the shelf (nothing physical to check later), needs a manager.
        // `offset` is what an exchange's replacement takes back out of the refund.
        if (opts.approval) {
            const { approverId = null, limit = 0, offset = 0 } = opts.approval;
            const offShelf = lines.some((line)=>line.disposition !== 'RETURN_TO_SELLABLE');
            if (!approverId && (offShelf || totalRefund - offset > limit + 0.005)) {
                throw Object.assign(bad(offShelf ? 'An item that is not going back on the shelf needs a manager or owner PIN.' : `A refund over Rs ${limit} needs a manager or owner PIN.`, 403), {
                    code: 'approval_required',
                    limit
                });
            }
            if (approverId) await tx.run("INSERT INTO retail_sale_audit (retail_sale_id, event, actor_id) VALUES (?, 'RETURN_APPROVED', ?)", [
                sale.id,
                approverId
            ]);
        }
        let creditCode;
        let storeCreditIssued = 0;
        if (method === 'store_credit') {
            if (!ret.customer_id) throw bad('Store credit requires an identified customer.', 400);
            creditCode = '2030';
            storeCreditIssued = totalRefund;
        } else if (method === 'ar_reduction') {
            if (!ret.customer_id) throw bad('AR reduction requires an identified customer.', 400);
            const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
            const creditSale = await tx.get(`SELECT amount_due FROM retail_sales WHERE id = ?${lock}`, [
                sale.id
            ]);
            if (totalRefund > Number(creditSale?.amount_due || 0) + 0.005) {
                throw bad(`Only ${round2(creditSale?.amount_due)} remains on customer credit; choose another refund method for the excess.`, 409);
            }
            creditCode = '1300';
        } else {
            creditCode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paymentAccountCode"])(method); // cash->1010, online->1020; throws on unknown
            if (creditCode === '1010' || creditCode === '1020') {
                const available = round2(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["accountBalance"])(tx, creditCode, creditCode === '1010' ? {
                    drawerId: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentDrawerId"])(tx)
                } : {}));
                if (totalRefund > available + 0.01) {
                    throw bad(`Not enough ${method} available to refund (have ${available}).`, 409);
                }
            }
        }
        const drawerId = creditCode === '1010' ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentDrawerId"])(tx) : null;
        const bankAccountId = creditCode === '1020' ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["primaryBankAccountId"])(tx) : null;
        const journalLines = [
            {
                code: '4011',
                debit: revenueReversal,
                credit: 0,
                memo: 'Sales returns'
            }
        ];
        if (taxReversal > 0.005) journalLines.push({
            code: '2020',
            debit: taxReversal,
            credit: 0,
            memo: 'Output VAT reversed'
        });
        journalLines.push({
            code: creditCode,
            debit: 0,
            credit: totalRefund,
            drawer_id: drawerId,
            bank_account_id: bankAccountId,
            customer_id: [
                '1300',
                '2030'
            ].includes(creditCode) ? ret.customer_id : null,
            memo: method === 'store_credit' ? 'Store credit issued' : method === 'ar_reduction' ? 'AR reduced' : `Refunded ${method}`
        });
        if (cogsReversalTotal > 0.005) {
            journalLines.push({
                code: '1210',
                debit: cogsReversalTotal,
                credit: 0,
                memo: 'Retail inventory restored'
            });
            journalLines.push({
                code: '5080',
                debit: 0,
                credit: cogsReversalTotal,
                memo: 'COGS reversed'
            });
        }
        if (writeOffLossTotal > 0.005) {
            journalLines.push({
                code: '5040',
                debit: writeOffLossTotal,
                credit: 0,
                memo: 'Returns write-off'
            });
            journalLines.push({
                code: '1210',
                debit: 0,
                credit: writeOffLossTotal,
                memo: 'Inventory removed — written off'
            });
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
            entry_date: today,
            memo: `Customer return ${ret.return_number} — sale ${sale.sale_number}`,
            source_type: 'retail_return',
            source_id: ret.id,
            created_by: postedBy,
            business_day_id: businessDay,
            lines: journalLines
        });
        if (method === 'ar_reduction') {
            await tx.run(`UPDATE retail_sales SET amount_due = amount_due - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
                totalRefund,
                sale.id
            ]);
        }
        if (method === 'store_credit') {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStoreCredit"])(tx, {
                customerId: ret.customer_id,
                amount: totalRefund,
                sourceType: 'retail_return',
                sourceId: ret.id,
                reason: `Return ${ret.return_number}`,
                createdBy: postedBy,
                skipJournal: true
            });
        }
        // Reverse the proportionate share of loyalty points earned on the
        // original sale — see lib/retail-loyalty.js's file header. No-op if the
        // sale had no customer or earned no points.
        if (ret.customer_id) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["reversePointsForReturn"])(tx, {
                customerId: ret.customer_id,
                originalSaleId: sale.id,
                originalSubtotal: Number(sale.subtotal),
                refundAmount: revenueReversal,
                createdBy: postedBy
            });
        }
        await tx.run(`UPDATE retail_returns
       SET status = 'POSTED', refund_method = ?, refund_total = ?, tax_reversal_total = ?,
           store_credit_issued = ?, business_day_id = ?, idempotency_key = ?, posted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`, [
            method,
            totalRefund,
            taxReversal,
            storeCreditIssued,
            businessDay,
            idempotencyKey,
            id
        ]);
        // Voids and exchanges pass notify:false and report their own event.
        if (opts.notify !== false) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["notifyRefund"])(tx, {
                returnId: ret.id,
                returnNumber: ret.return_number,
                saleId: sale.id,
                method,
                totalAmount: totalRefund,
                actorId: postedBy
            });
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["captureDocument"])(tx, 'retail_return.posted', 'retail_return', id);
        return getReturn(tx, id);
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/retail-warranty.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "createWarrantyClaim",
    ()=>createWarrantyClaim,
    "fingerprint",
    ()=>fingerprint,
    "getWarrantyClaim",
    ()=>getWarrantyClaim,
    "listWarrantyClaims",
    ()=>listWarrantyClaims,
    "saveWarrantyPolicy",
    ()=>saveWarrantyPolicy,
    "searchWarrantyPurchases",
    ()=>searchWarrantyPurchases,
    "snapshotSaleWarranty",
    ()=>snapshotSaleWarranty,
    "warrantyAction",
    ()=>warrantyAction,
    "warrantyEligibility",
    ()=>warrantyEligibility
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-after-sales-schema.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-warranty-rules.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rma$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-warranty-rma.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-reservations.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-returns.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
const fingerprint = (value)=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(JSON.stringify(value)).digest('hex');
const lock = (db)=>db.driver === 'postgres' ? ' FOR UPDATE' : '';
const text = (value, max = 2000)=>String(value || '').trim().slice(0, max);
const key = (value)=>{
    const k = text(value, 120);
    if (k.length < 8) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('A retry key of 8–120 characters is required.');
    return k;
};
const positive = (value)=>{
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0 || n > 100000) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Enter a positive quantity.');
    return n;
};
const nested = (tx)=>({
        ...tx,
        run: tx.run.bind(tx),
        get: tx.get.bind(tx),
        all: tx.all.bind(tx),
        transaction: (fn)=>fn(tx)
    });
async function purchaseBatches(db, saleLineId, originClaimId = null) {
    if (originClaimId) return db.all(`SELECT m.batch_id,b.batch_number,SUM(-m.quantity) AS quantity FROM inventory_movements m JOIN warranty_economics e ON m.reference_type='warranty_economic' AND m.reference_id=e.id JOIN inventory_batches b ON b.id=m.batch_id WHERE e.claim_id=? AND e.kind='REPLACEMENT' GROUP BY m.batch_id,b.batch_number`, [
        originClaimId
    ]);
    return db.all('SELECT l.batch_id,b.batch_number,l.quantity FROM retail_sale_line_batches l JOIN inventory_batches b ON b.id=l.batch_id WHERE l.retail_sale_line_id=?', [
        saleLineId
    ]);
}
async function event(tx, claimId, kind, actorId, data = {}) {
    await tx.run(`INSERT INTO warranty_events(claim_id,kind,actor_id,internal_note,customer_note,evidence,request_key,request_hash) VALUES (?,?,?,?,?,?,?,?)`, [
        claimId,
        kind,
        actorId || null,
        text(data.note),
        text(data.customer_note),
        JSON.stringify(data.evidence || {}),
        data.key || null,
        data.hash || null
    ]);
}
async function saveWarrantyPolicy(db, input, actorId) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const scope = input.scope, scopeKey = scope === 'BUSINESS' ? '' : text(input.scope_key, 100);
    if (![
        'BUSINESS',
        'BRAND',
        'PRODUCT',
        'SKU'
    ].includes(scope) || scope !== 'BUSINESS' && !scopeKey) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Choose a policy scope.');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyExpiry"])(new Date(), Number(input.duration), input.duration_unit);
    if (!text(input.name) || !text(input.coverage) || ![
        'ORIGINAL_EXPIRY',
        'NEW_FULL',
        'SPECIFIED'
    ].includes(input.replacement_rule)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Name, coverage and an explicit replacement warranty rule are required.');
    if (input.replacement_rule === 'SPECIFIED') (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyExpiry"])(new Date(), Number(input.replacement_days), 'DAYS');
    return db.transaction(async (tx)=>{
        if (tx.driver === 'postgres') await tx.get('SELECT pg_advisory_xact_lock(209109,1)');
        const previous = await tx.get('SELECT * FROM warranty_policies WHERE scope=? AND scope_key=? ORDER BY id DESC LIMIT 1', [
            scope,
            scopeKey
        ]);
        await tx.run('UPDATE warranty_policies SET active=0 WHERE scope=? AND scope_key=?', [
            scope,
            scopeKey
        ]);
        const id = (await tx.run(`INSERT INTO warranty_policies(name,scope,scope_key,duration,duration_unit,coverage,exclusions,proof_required,serial_required,customer_required,replacement_rule,replacement_days,version,created_by,active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
            text(input.name, 100),
            scope,
            scopeKey,
            Number(input.duration),
            input.duration_unit,
            text(input.coverage),
            text(input.exclusions),
            input.proof_required ? 1 : 0,
            input.serial_required ? 1 : 0,
            input.customer_required ? 1 : 0,
            input.replacement_rule,
            input.replacement_rule === 'SPECIFIED' ? Number(input.replacement_days) : null,
            Number(previous?.version || 0) + 1,
            actorId,
            input.active === false ? 0 : 1
        ])).lastInsertRowid;
        await event(tx, null, 'POLICY_VERSION', actorId, {
            evidence: {
                previous_id: previous?.id || null,
                policy_id: id
            }
        });
        return tx.get('SELECT * FROM warranty_policies WHERE id=?', [
            id
        ]);
    });
}
async function snapshotSaleWarranty(tx, saleId) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(tx);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailSerialsSchema"])(tx);
    const sale = await tx.get('SELECT * FROM retail_sales WHERE id=?', [
        saleId
    ]);
    if (sale.status !== 'COMPLETED') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Warranty starts only on a fulfilled sale.');
    const lines = await tx.all(`SELECT l.*,p.id AS product_id,p.brand FROM retail_sale_lines l JOIN product_variants v ON v.id=l.variant_id JOIN products p ON p.id=v.product_id WHERE l.retail_sale_id=?`, [
        saleId
    ]);
    for (const line of lines){
        const policy = await tx.get(`SELECT * FROM warranty_policies WHERE active=1 AND ((scope='SKU' AND scope_key=?) OR (scope='PRODUCT' AND scope_key=?) OR (scope='BRAND' AND scope_key=?) OR scope='BUSINESS') ORDER BY CASE scope WHEN 'SKU' THEN 1 WHEN 'PRODUCT' THEN 2 WHEN 'BRAND' THEN 3 ELSE 4 END,id DESC LIMIT 1`, [
            String(line.variant_id),
            String(line.product_id),
            line.brand || ''
        ]);
        const serials = await tx.all("SELECT serial_number FROM inventory_serials WHERE sale_line_id=? AND status='SOLD'", [
            line.id
        ]);
        for (const serial of serials.length ? serials : [
            {
                serial_number: ''
            }
        ]){
            await tx.run(`INSERT INTO warranty_snapshots(sale_id,sale_line_id,variant_id,customer_id,serial_number,quantity,policy_id,terms,starts_at,expires_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`, [
                saleId,
                line.id,
                line.variant_id,
                sale.customer_id,
                serial.serial_number,
                serials.length ? 1 : line.quantity,
                policy?.id || null,
                JSON.stringify(policy || {}),
                sale.completed_at,
                policy ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyExpiry"])(sale.completed_at, policy.duration, policy.duration_unit) : null
            ]);
        }
    }
}
async function warrantyEligibility(db, { saleLineId, serialNumber = '', customerId = null, proof = false, now = new Date(), snapshotId = null }) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailReturnsSchema"])(db);
    const line = await db.get(`SELECT l.*,s.customer_id,s.status,s.completed_at FROM retail_sale_lines l JOIN retail_sales s ON s.id=l.retail_sale_id WHERE l.id=?`, [
        saleLineId
    ]);
    if (!line || line.status !== 'COMPLETED') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Fulfilled purchase not found.', 404);
    const snapshot = snapshotId ? await db.get('SELECT * FROM warranty_snapshots WHERE id=? AND sale_line_id=? AND serial_number=?', [
        snapshotId,
        saleLineId,
        serialNumber
    ]) : await db.get("SELECT * FROM warranty_snapshots WHERE sale_line_id=? AND serial_number=? AND (?<>'' OR origin_claim_id IS NULL) ORDER BY id DESC LIMIT 1", [
        saleLineId,
        serialNumber,
        serialNumber
    ]);
    if (snapshotId && !snapshot) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Coverage does not belong to this purchase identity.', 404);
    const serial = serialNumber ? await db.get('SELECT * FROM inventory_serials WHERE serial_number=?', [
        serialNumber
    ]) : null;
    const mode = await db.get('SELECT tracking_mode FROM product_variants WHERE id=?', [
        snapshot?.variant_id || line.variant_id
    ]);
    const returned = await db.get(`SELECT COALESCE(SUM(l.quantity),0) AS quantity FROM retail_return_lines l JOIN retail_returns r ON r.id=l.retail_return_id WHERE l.original_sale_line_id=? AND r.status='POSTED'`, [
        saleLineId
    ]);
    const replacement = await db.get("SELECT id FROM warranty_claims WHERE sale_line_id=? AND serial_number=? AND resolution IN ('REPLACED','SUPPLIER_REPLACED') LIMIT 1", [
        saleLineId,
        serialNumber
    ]);
    const status = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateWarranty"])({
        snapshot,
        now,
        customerId,
        proof,
        serialValid: mode?.tracking_mode !== 'serial' || !!serial && Number(serial.sale_line_id) === Number(saleLineId) && [
            'SOLD',
            'WARRANTY_SERVICE',
            'WARRANTY_SUPPLIER'
        ].includes(serial.status),
        refunded: Number(returned.quantity) >= Number(line.quantity),
        replaced: !!serialNumber && !!replacement
    });
    return {
        status,
        snapshot,
        line,
        returned_quantity: Number(returned.quantity)
    };
}
async function createWarrantyClaim(db, input, { actorId = null, customerId = null, selfService = false } = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const requestKey = key(input.idempotency_key), serialNumber = text(input.serial_number, 120), quantity = positive(input.quantity ?? 1);
    const issue = text(input.issue, 100), description = text(input.description);
    if (!issue || !description) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Choose an issue and describe the problem.');
    const request = {
        line: Number(input.sale_line_id),
        snapshotId: Number(input.snapshot_id) || null,
        batchId: Number(input.batch_id) || null,
        serialNumber,
        quantity,
        issue,
        description,
        customerId,
        selfService,
        condition: selfService ? '' : text(input.condition),
        accessories: selfService ? '' : text(input.accessories),
        proof: selfService || !!input.proof
    };
    const hash = fingerprint(request);
    return db.transaction(async (tx)=>{
        const line = await tx.get('SELECT retail_sale_id FROM retail_sale_lines WHERE id=?', [
            request.line
        ]);
        if (!line) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Purchase not found.', 404);
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id=?${lock(tx)}`, [
            line.retail_sale_id
        ]);
        if (selfService && (!customerId || Number(sale.customer_id) !== Number(customerId))) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Purchase not found.', 404);
        const replay = await tx.get('SELECT id,request_hash FROM warranty_claims WHERE idempotency_key=?', [
            requestKey
        ]);
        if (replay) {
            if (replay.request_hash !== hash) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Retry key was used for different claim details.', 409);
            return getWarrantyClaim(tx, replay.id, {
                customerId: selfService ? customerId : null
            });
        }
        const eligibility = await warrantyEligibility(tx, {
            saleLineId: request.line,
            serialNumber,
            snapshotId: request.snapshotId,
            customerId: sale.customer_id,
            proof: selfService || !!input.proof
        });
        if ([
            'INVALID_SERIAL',
            'ALREADY_REFUNDED',
            'ALREADY_REPLACED'
        ].includes(eligibility.status) || selfService && eligibility.status !== 'COVERED') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])(`Claim requires staff assistance: ${eligibility.status}.`, 409);
        if (serialNumber && quantity !== 1) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('A serial claim must cover exactly one unit.');
        const allocated = await tx.get(`SELECT COALESCE(SUM(quantity),0) AS quantity FROM warranty_claims WHERE sale_line_id=? AND COALESCE(snapshot_id,-1)=? AND (?='' OR serial_number=?) AND ((status NOT IN ('CLOSED','CANCELLED') AND COALESCE(resolution,'') NOT IN ('REFUNDED','STORE_CREDIT')) OR resolution IN ('REPLACED','SUPPLIER_REPLACED'))`, [
            request.line,
            eligibility.snapshot?.id || -1,
            serialNumber,
            serialNumber
        ]);
        const previouslyReturned = serialNumber || eligibility.snapshot?.origin_claim_id ? 0 : eligibility.returned_quantity;
        if (Number(allocated.quantity) + previouslyReturned + quantity > (serialNumber ? 1 : Number(eligibility.snapshot?.quantity || eligibility.line.quantity))) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('The purchase quantity is already claimed or returned.', 409);
        const mode = await tx.get('SELECT tracking_mode FROM product_variants WHERE id=?', [
            eligibility.snapshot?.variant_id || eligibility.line.variant_id
        ]);
        let batchId = request.batchId;
        if (mode.tracking_mode === 'batch') {
            const allocations = await purchaseBatches(tx, request.line, eligibility.snapshot?.origin_claim_id);
            if (!batchId && allocations.length === 1) batchId = allocations[0].batch_id;
            if (!allocations.some((b)=>Number(b.batch_id) === Number(batchId) && Number(b.quantity) >= quantity)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Choose the original purchased batch for this quantity.');
        } else if (batchId) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('This purchase is not batch tracked.');
        const number = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'warranty_claim',
            prefix: 'WC'
        });
        const id = (await tx.run(`INSERT INTO warranty_claims(claim_number,snapshot_id,sale_id,sale_line_id,variant_id,customer_id,serial_number,quantity,issue,description,condition,accessories,eligibility,channel,idempotency_key,request_hash,created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
            number,
            eligibility.snapshot?.id || null,
            sale.id,
            request.line,
            eligibility.snapshot?.variant_id || eligibility.line.variant_id,
            sale.customer_id,
            serialNumber,
            quantity,
            issue,
            description,
            selfService ? '' : text(input.condition),
            selfService ? '' : text(input.accessories),
            eligibility.status,
            selfService ? 'CUSTOMER_ACCOUNT' : 'STAFF',
            requestKey,
            hash,
            actorId
        ])).lastInsertRowid;
        await event(tx, id, 'CREATED', actorId, {
            customer_note: 'Your service request has been received.',
            evidence: {
                eligibility: eligibility.status
            }
        });
        if (batchId) await tx.run('UPDATE warranty_claims SET batch_id=? WHERE id=?', [
            batchId,
            id
        ]);
        return getWarrantyClaim(tx, id, {
            customerId: selfService ? customerId : null
        });
    });
}
async function getWarrantyClaim(db, id, { customerId = null, viewCost = false } = {}) {
    const row = await db.get(`SELECT c.*,s.sale_number,p.name AS product_name,v.sku,u.name AS customer_name FROM warranty_claims c JOIN retail_sales s ON s.id=c.sale_id JOIN product_variants v ON v.id=c.variant_id JOIN products p ON p.id=v.product_id LEFT JOIN customers u ON u.id=c.customer_id WHERE c.id=?`, [
        id
    ]);
    if (!row || customerId !== null && Number(row.customer_id) !== Number(customerId)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Claim not found.', 404);
    if (customerId !== null) return {
        id: row.id,
        claim_number: row.claim_number,
        product_name: row.product_name,
        serial_number: row.serial_number,
        issue: row.issue,
        description: row.description,
        status: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["CUSTOMER_CLAIM_STATES"][row.status],
        created_at: row.created_at,
        timeline: await db.all("SELECT customer_note AS message,created_at FROM warranty_events WHERE claim_id=? AND customer_note<>'' ORDER BY id", [
            id
        ])
    };
    return {
        ...row,
        snapshot: row.snapshot_id ? await db.get('SELECT * FROM warranty_snapshots WHERE id=?', [
            row.snapshot_id
        ]) : null,
        timeline: await db.all('SELECT * FROM warranty_events WHERE claim_id=? ORDER BY id', [
            id
        ]),
        inspections: await db.all('SELECT * FROM warranty_inspections WHERE claim_id=? ORDER BY id', [
            id
        ]),
        repair: await db.get('SELECT * FROM warranty_repairs WHERE claim_id=?', [
            id
        ]),
        rma: await db.get('SELECT * FROM warranty_rmas WHERE claim_id=?', [
            id
        ]),
        ...viewCost ? {
            economics: await db.all('SELECT * FROM warranty_economics WHERE claim_id=? ORDER BY id', [
                id
            ])
        } : {}
    };
}
async function listWarrantyClaims(db, { query = '', status = '', customerId = null, page = 1, filters = {} } = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const where = [], params = [];
    if (status) {
        where.push('c.status=?');
        params.push(status);
    }
    for (const [key, column] of Object.entries({
        eligibility: 'c.eligibility',
        resolution: 'c.resolution',
        issue: 'c.issue',
        product: 'p.name',
        brand: 'p.brand',
        customer: 'u.name',
        serial: 'c.serial_number'
    })){
        if (filters[key]) {
            where.push('LOWER(' + column + ') LIKE ?');
            params.push('%' + text(filters[key], 100).toLowerCase() + '%');
        }
    }
    if (filters.assigned) {
        where.push('c.assigned_to IN (SELECT id FROM users WHERE LOWER(full_name) LIKE ? OR LOWER(username) LIKE ?)');
        params.push(...Array(2).fill('%' + text(filters.assigned, 100).toLowerCase() + '%'));
    }
    for (const [key, op] of [
        [
            'from',
            '>='
        ],
        [
            'to',
            '<='
        ]
    ]){
        if (filters[key]) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(filters[key])) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Invalid claim date filter.');
            where.push('DATE(c.created_at)' + op + '?');
            params.push(filters[key]);
        }
    }
    if (customerId) {
        where.push('c.customer_id=?');
        params.push(customerId);
    }
    if (query) {
        where.push('(LOWER(c.claim_number) LIKE ? OR LOWER(c.serial_number) LIKE ? OR LOWER(p.name) LIKE ? OR LOWER(u.name) LIKE ? OR u.phone LIKE ?)');
        params.push(...Array(5).fill('%' + text(query, 100).toLowerCase() + '%'));
    }
    return db.all(`SELECT c.id,c.claim_number,c.status,c.eligibility,c.serial_number,c.issue,c.resolution,c.created_at,c.assigned_to,p.name AS product_name,u.name AS customer_name FROM warranty_claims c JOIN product_variants v ON v.id=c.variant_id JOIN products p ON p.id=v.product_id LEFT JOIN customers u ON u.id=c.customer_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY c.id DESC LIMIT 40 OFFSET ?`, [
        ...params,
        (Math.max(1, Math.min(10000, Number(page) || 1)) - 1) * 40
    ]);
}
async function searchWarrantyPurchases(db, { query = '', customerId = null, saleId = null, page = 1 } = {}) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const params = [], where = [
        "s.status='COMPLETED'"
    ];
    if (saleId) {
        where.push('s.id=?');
        params.push(saleId);
    }
    if (customerId) {
        where.push('s.customer_id=?');
        params.push(customerId);
    }
    if (query) {
        const q = '%' + text(query, 100).toLowerCase() + '%';
        where.push(`(LOWER(s.sale_number) LIKE ? OR LOWER(COALESCE(w.serial_number,sid.serial_number)) LIKE ? OR LOWER(c.name) LIKE ? OR c.phone LIKE ? OR LOWER(v.sku) LIKE ? OR LOWER(p.name) LIKE ? OR EXISTS(SELECT 1 FROM product_barcodes b WHERE b.variant_id=v.id AND LOWER(b.barcode) LIKE ?) OR EXISTS(SELECT 1 FROM retail_online_orders o WHERE o.retail_sale_id=s.id AND LOWER(o.order_number) LIKE ?))`);
        params.push(...Array(8).fill(q));
    }
    const rows = await db.all(`SELECT l.id AS sale_line_id,COALESCE(w.quantity,l.quantity) AS quantity,CASE WHEN w.origin_claim_id IS NULL THEN l.product_name_snapshot ELSE p.name END AS product_name,v.sku,s.id AS sale_id,s.sale_number,s.customer_id,s.completed_at,c.name AS customer_name,w.id AS snapshot_id,w.origin_claim_id,COALESCE(w.serial_number,sid.serial_number) AS serial_number,w.expires_at,w.policy_id FROM retail_sale_lines l JOIN retail_sales s ON s.id=l.retail_sale_id LEFT JOIN warranty_snapshots w ON w.sale_line_id=l.id JOIN product_variants v ON v.id=COALESCE(w.variant_id,l.variant_id) JOIN products p ON p.id=v.product_id LEFT JOIN customers c ON c.id=s.customer_id LEFT JOIN inventory_serials sid ON sid.sale_line_id=l.id AND w.id IS NULL WHERE ${where.join(' AND ')} ORDER BY CASE WHEN COALESCE(w.serial_number,sid.serial_number)=? THEN 0 ELSE 1 END,s.id DESC,l.id LIMIT 40 OFFSET ?`, [
        ...params,
        text(query, 120),
        (Math.max(1, Math.min(10000, Number(page) || 1)) - 1) * 40
    ]);
    return Promise.all(rows.map(async (r)=>({
            ...r,
            batches: await purchaseBatches(db, r.sale_line_id, r.origin_claim_id)
        })));
}
async function consumeWarrantyStock(tx, claim, input, kind, actorId) {
    const variantId = Number(input.variant_id), quantity = kind === 'REPLACEMENT' ? Number(claim.quantity) : positive(input.quantity);
    const variant = await tx.get('SELECT tracking_mode FROM product_variants WHERE id=?', [
        variantId
    ]);
    if (!variant) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('SKU not found.', 404);
    const location = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
        variantId
    ], location.id);
    if (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAvailableToSell"])(tx, variantId, location.id) < quantity) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Insufficient unreserved sellable stock.', 409);
    const serials = Array.isArray(input.serial_numbers) ? input.serial_numbers.map((s)=>text(s, 120)) : [];
    if (variant.tracking_mode === 'serial' && (serials.length !== quantity || new Set(serials).size !== quantity)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Capture one exact available serial per unit.');
    if (kind === 'REPLACEMENT' && claim.serial_number && variant.tracking_mode !== 'serial') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('A serialized purchase requires a serialized replacement.');
    if (kind === 'REPLACEMENT' && variant.tracking_mode === 'serial' && quantity !== 1) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Issue a serialized replacement through a single-unit claim.');
    const day = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
        required: true
    });
    const id = (await tx.run('INSERT INTO warranty_economics(claim_id,kind,variant_id,quantity,serial_numbers,created_by) VALUES (?,?,?,?,?,?)', [
        claim.id,
        kind,
        variantId,
        quantity,
        JSON.stringify(serials),
        actorId
    ])).lastInsertRowid;
    const options = {
        variantId,
        locationId: location.id,
        quantity,
        movementType: 'INTERNAL_USE',
        referenceType: 'warranty_economic',
        referenceId: id,
        createdBy: actorId,
        businessDayId: day,
        reason: `${claim.claim_number} ${kind}`
    };
    let value = 0;
    if (variant.tracking_mode === 'serial') {
        // Availability is verified separately because the low-level identity mover also supports quarantine.
        for (const s of serials){
            const row = await tx.get(`SELECT status FROM inventory_serials WHERE serial_number=?${lock(tx)}`, [
                s
            ]);
            if (row?.status !== 'IN_STOCK') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Replacement/part serial is not sellable.', 409);
        }
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["applySerialStockChange"])(tx, {
            ...options,
            serialNumbers: serials,
            direction: 'out',
            endingStatus: kind === 'REPLACEMENT' ? 'SOLD' : 'CONSUMED'
        });
        value = Number(result.movement.total_cost);
        if (kind === 'REPLACEMENT') for (const s of serials)await tx.run('UPDATE inventory_serials SET sale_line_id=?,sold_at=CURRENT_TIMESTAMP WHERE serial_number=?', [
            claim.sale_line_id,
            s
        ]);
    } else for (const result of (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(tx, options)))value += Number(result.movement.total_cost);
    value = Math.round(value * 100) / 100;
    await tx.run('UPDATE warranty_economics SET carrying_value=? WHERE id=?', [
        value,
        id
    ]);
    if (value > 0) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(tx, {
        source_type: 'warranty_economic',
        source_id: id,
        created_by: actorId,
        business_day_id: day,
        memo: `${claim.claim_number} ${kind}`,
        lines: [
            {
                code: '5043',
                debit: value,
                credit: 0
            },
            {
                code: '1210',
                debit: 0,
                credit: value
            }
        ]
    });
    return {
        id,
        variantId,
        serials,
        quantity
    };
}
async function warrantyAction(db, id, input, actorId) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$after$2d$sales$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureAfterSalesSchema"])(db);
    const requestKey = key(input.idempotency_key), hash = fingerprint(input);
    return db.transaction(async (tx)=>{
        const pointer = await tx.get('SELECT sale_id FROM warranty_claims WHERE id=?', [
            id
        ]);
        if (!pointer) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Claim not found.', 404);
        await tx.get(`SELECT id FROM retail_sales WHERE id=?${lock(tx)}`, [
            pointer.sale_id
        ]);
        const c = await tx.get(`SELECT * FROM warranty_claims WHERE id=?${lock(tx)}`, [
            id
        ]);
        const replay = await tx.get('SELECT request_hash FROM warranty_events WHERE claim_id=? AND request_key=?', [
            id,
            requestKey
        ]);
        if (replay) {
            if (replay.request_hash !== hash) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Retry key conflicts with the original action.', 409);
            return getWarrantyClaim(tx, id);
        }
        const supplierAction = [
            'rma',
            'rma_receive'
        ].includes(input.action) && [
            'RETAILER_QUARANTINE',
            'RETAILER_SUPPLIER'
        ].includes(c.custody);
        if (!supplierAction && ([
            'CLOSED',
            'CANCELLED'
        ].includes(c.status) || c.status === 'RESOLVED' && !(input.action === 'transition' && input.status === 'CLOSED'))) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('This claim no longer accepts actions.', 409);
        const action = input.action, note = text(input.note);
        let next = c.status;
        if (action === 'note') {
            if (!note && !text(input.customer_note)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Enter a note.');
        } else if (action === 'inspect') {
            if (![
                'RECEIVED',
                'INSPECTION'
            ].includes(c.status)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Receive the item before inspection.', 409);
            if (!text(input.observed_fault) || !text(input.test_result) || !text(input.received_condition) || !text(input.recommended_resolution)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Inspection needs condition, observed fault, test result and recommendation.');
            const eligibility = await warrantyEligibility(tx, {
                saleLineId: c.sale_line_id,
                serialNumber: c.serial_number,
                snapshotId: c.snapshot_id,
                customerId: c.customer_id,
                proof: !!input.proof
            });
            await tx.run(`INSERT INTO warranty_inspections(claim_id,received_condition,observed_fault,test_result,customer_damage,eligibility,recommended_resolution,notes,inspector_id) VALUES (?,?,?,?,?,?,?,?,?)`, [
                id,
                text(input.received_condition),
                text(input.observed_fault),
                text(input.test_result),
                input.customer_damage ? 1 : 0,
                eligibility.status,
                text(input.recommended_resolution, 100),
                note,
                actorId
            ]);
            await tx.run('UPDATE warranty_claims SET eligibility=? WHERE id=?', [
                eligibility.status,
                id
            ]);
            next = 'INSPECTION';
        } else if (action === 'approve' || action === 'reject') {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["assertClaimTransition"])(c.status, action === 'approve' ? 'APPROVED' : 'REJECTED');
            const inspection = await tx.get('SELECT * FROM warranty_inspections WHERE claim_id=? ORDER BY id DESC LIMIT 1', [
                id
            ]);
            if (!inspection) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Inspection evidence is required.', 409);
            if (action === 'reject' && !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Rejection requires a reason.');
            if (action === 'approve' && (c.eligibility !== 'COVERED' || inspection.customer_damage) && !text(input.override_reason)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('A coverage override requires an explicit reason.');
            if (input.override_reason) await event(tx, id, 'ELIGIBILITY_OVERRIDE', actorId, {
                note: text(input.override_reason)
            });
            next = action === 'approve' ? 'APPROVED' : 'REJECTED';
        } else if (action === 'repair') {
            if (c.status !== 'APPROVED' || c.resolution) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('An unresolved approved claim is required.', 409);
            if (!text(input.diagnosis)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Enter the diagnosis.');
            await tx.run('INSERT INTO warranty_repairs(claim_id,technician_id,diagnosis) VALUES (?,?,?)', [
                id,
                actorId,
                text(input.diagnosis)
            ]);
            next = 'REPAIR_IN_PROGRESS';
        } else if (action === 'repair_update') {
            if (![
                'REPAIR_IN_PROGRESS',
                'AWAITING_PARTS'
            ].includes(c.status)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('No active repair.', 409);
            if (![
                'IN_PROGRESS',
                'AWAITING_PART',
                'TESTING',
                'COMPLETED',
                'UNREPAIRABLE'
            ].includes(input.repair_status)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Invalid repair status.');
            if (input.repair_status === 'COMPLETED' && !text(input.work_performed)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Record the work performed.');
            await tx.run("UPDATE warranty_repairs SET status=?,work_performed=?,completed_at=CASE WHEN ?='COMPLETED' THEN CURRENT_TIMESTAMP ELSE NULL END WHERE claim_id=?", [
                input.repair_status,
                text(input.work_performed),
                input.repair_status,
                id
            ]);
            next = input.repair_status === 'AWAITING_PART' ? 'AWAITING_PARTS' : 'REPAIR_IN_PROGRESS';
            if (input.repair_status === 'COMPLETED') {
                next = 'READY_FOR_PICKUP';
                await tx.run("UPDATE warranty_claims SET resolution='REPAIRED' WHERE id=?", [
                    id
                ]);
            }
        } else if (action === 'part') {
            if (c.status !== 'REPAIR_IN_PROGRESS' || c.resolution) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Parts require an active unresolved repair.', 409);
            await consumeWarrantyStock(tx, c, input, 'PART', actorId);
        } else if (action === 'replace') {
            if (c.status !== 'APPROVED' || c.resolution || c.custody !== 'STORE') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Replacement requires an approved unresolved claim with the original item received.', 409);
            if (![
                'QUARANTINE',
                'REPAIR',
                'SUPPLIER',
                'SCRAP'
            ].includes(input.disposition)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Choose the defective item disposition.');
            const snapshot = await tx.get('SELECT * FROM warranty_snapshots WHERE id=?', [
                c.snapshot_id
            ]);
            const terms = snapshot ? JSON.parse(snapshot.terms) : {};
            if (!terms.replacement_rule) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Historical replacement coverage is missing; configure and record coverage before issuing.', 409);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, [
                c.variant_id,
                Number(input.variant_id)
            ], (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx)).id);
            const issued = await consumeWarrantyStock(tx, c, input, 'REPLACEMENT', actorId), now = new Date().toISOString();
            const expiry = terms.replacement_rule === 'ORIGINAL_EXPIRY' ? snapshot.expires_at : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyExpiry"])(now, terms.replacement_rule === 'NEW_FULL' ? terms.duration : terms.replacement_days, terms.replacement_rule === 'NEW_FULL' ? terms.duration_unit : 'DAYS');
            await tx.run(`INSERT INTO warranty_snapshots(sale_id,sale_line_id,variant_id,customer_id,serial_number,quantity,policy_id,terms,starts_at,expires_at,origin_claim_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)`, [
                c.sale_id,
                c.sale_line_id,
                issued.variantId,
                c.customer_id,
                issued.serials[0] || '',
                issued.quantity,
                snapshot.policy_id,
                JSON.stringify(terms),
                now,
                expiry,
                id
            ]);
            await tx.run("UPDATE warranty_claims SET resolution='REPLACED',disposition=?,replacement_variant_id=?,replacement_serial=? WHERE id=?", [
                input.disposition,
                issued.variantId,
                issued.serials[0] || null,
                id
            ]);
            if (input.disposition !== 'SCRAP') {
                const quarantine = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getQuarantineLocation"])(tx);
                // Defective item acquired in exchange has no established recoverable value.
                // Quantity enters non-sellable canonical inventory at explicitly zero value.
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["receiveStock"])(tx, {
                    variantId: c.variant_id,
                    batchId: c.batch_id,
                    locationId: quarantine.id,
                    quantity: Number(c.quantity),
                    unitCost: 0,
                    totalValue: 0,
                    movementType: 'CUSTOMER_RETURN',
                    referenceType: 'warranty_defective_intake',
                    referenceId: c.id,
                    createdBy: actorId,
                    reason: `${c.claim_number}: defective item, zero recoverable value`
                });
                await tx.run("UPDATE warranty_claims SET custody='RETAILER_QUARANTINE' WHERE id=?", [
                    id
                ]);
                if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='QUARANTINE',location_id=? WHERE serial_number=?", [
                    quarantine.id,
                    c.serial_number
                ]);
            } else {
                await tx.run("UPDATE warranty_claims SET custody='SCRAPPED' WHERE id=?", [
                    id
                ]);
                if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='DAMAGED' WHERE serial_number=?", [
                    c.serial_number
                ]);
            }
            next = 'READY_FOR_PICKUP';
        } else if (action === 'refund') {
            if (c.status !== 'APPROVED' || c.resolution || c.custody !== 'STORE') throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Refund requires an approved received claim.', 409);
            const coverage = await tx.get('SELECT origin_claim_id FROM warranty_snapshots WHERE id=?', [
                c.snapshot_id
            ]);
            if (coverage?.origin_claim_id) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('A replacement has no new paid sale to refund. Review the original economic resolution.', 409);
            if (![
                'cash',
                'bank',
                'store_credit'
            ].includes(input.refund_method)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Select cash, bank or store credit.');
            if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='SOLD' WHERE serial_number=? AND status='WARRANTY_SERVICE'", [
                c.serial_number
            ]);
            const draft = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createReturn"])(nested(tx), {
                originalSaleId: c.sale_id,
                cashierId: actorId,
                reason: `Warranty ${c.claim_number}`,
                lines: [
                    {
                        originalSaleLineId: c.sale_line_id,
                        quantity: Number(c.quantity),
                        condition: 'DEFECTIVE',
                        disposition: 'QUARANTINE',
                        batch_id: c.batch_id || null
                    }
                ]
            });
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$returns$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postReturn"])(nested(tx), draft.id, {
                postedBy: actorId,
                refundMethod: input.refund_method,
                idempotencyKey: `warranty-refund-${id}`,
                warrantyClaimId: Number(id),
                warrantySerial: c.serial_number,
                allowNonResellable: true
            });
            await tx.run('UPDATE warranty_claims SET resolution=?,return_id=?,custody=? WHERE id=?', [
                input.refund_method === 'store_credit' ? 'STORE_CREDIT' : 'REFUNDED',
                draft.id,
                'RETAILER_QUARANTINE',
                id
            ]);
            next = 'READY_FOR_PICKUP';
        } else if (action === 'rma') {
            const owned = c.custody === 'RETAILER_QUARANTINE';
            if (!owned && (![
                'APPROVED',
                'REPAIR_IN_PROGRESS'
            ].includes(c.status) || c.custody !== 'STORE' || c.resolution)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier service requires an approved received item or retailer-owned quarantine item.', 409);
            if (!input.supplier_id || !text(input.supplier_reference)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Supplier and dispatch reference are required.');
            if (input.grn_id && !await tx.get("SELECT id FROM goods_receipts WHERE id=? AND supplier_id=? AND status='POSTED'", [
                input.grn_id,
                input.supplier_id
            ])) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Source GRN does not belong to this supplier.');
            const number = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
                type: 'warranty_rma',
                prefix: 'RMA'
            });
            const rmaId = (await tx.run('INSERT INTO warranty_rmas(rma_number,claim_id,supplier_id,grn_id,supplier_reference,expected_date,notes) VALUES (?,?,?,?,?,?,?)', [
                number,
                id,
                input.supplier_id,
                input.grn_id || null,
                text(input.supplier_reference),
                input.expected_date || null,
                note
            ])).lastInsertRowid;
            if (owned) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rma$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dispatchOwnedRma"])(tx, c, rmaId, actorId);
            else {
                await tx.run("UPDATE warranty_claims SET custody='SUPPLIER' WHERE id=?", [
                    id
                ]);
                if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='WARRANTY_SUPPLIER' WHERE serial_number=?", [
                    c.serial_number
                ]);
                next = 'SENT_TO_SUPPLIER';
            }
        } else if (action === 'rma_receive') {
            const rma = await tx.get(`SELECT * FROM warranty_rmas WHERE claim_id=?${lock(tx)}`, [
                id
            ]);
            if (!rma || rma.status !== 'SENT' || !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Record an outstanding supplier outcome and evidence.', 409);
            if (rma.ownership === 'RETAILER') await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rma$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveOwnedRma"])(tx, c, rma, input, actorId);
            else {
                if (c.status !== 'SENT_TO_SUPPLIER' || ![
                    'REPAIRED',
                    'REJECTED',
                    'NO_FAULT_FOUND',
                    'REPLACED'
                ].includes(input.outcome)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Record a supported customer-owned supplier service outcome.', 409);
                if (input.outcome === 'REPLACED') {
                    if (!c.serial_number) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Direct customer-owned supplier replacement requires exact serial identity.', 409);
                    const snapshot = await tx.get('SELECT * FROM warranty_snapshots WHERE id=?', [
                        c.snapshot_id
                    ]);
                    const terms = snapshot ? JSON.parse(snapshot.terms) : {};
                    if (!terms.replacement_rule) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Explicit historical replacement coverage is required.', 409);
                    const serial = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["replaceCustomerServiceSerial"])(tx, {
                        oldSerial: c.serial_number,
                        newSerial: input.replacement_serial,
                        claimId: c.id,
                        supplierId: rma.supplier_id
                    });
                    const now = new Date().toISOString(), expiry = terms.replacement_rule === 'ORIGINAL_EXPIRY' ? snapshot.expires_at : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyExpiry"])(now, terms.replacement_rule === 'NEW_FULL' ? terms.duration : terms.replacement_days, terms.replacement_rule === 'NEW_FULL' ? terms.duration_unit : 'DAYS');
                    await tx.run(`INSERT INTO warranty_snapshots(sale_id,sale_line_id,variant_id,customer_id,serial_number,quantity,policy_id,terms,starts_at,expires_at,origin_claim_id) VALUES (?,?,?,?,?,1,?,?,?,?,?)`, [
                        c.sale_id,
                        c.sale_line_id,
                        c.variant_id,
                        c.customer_id,
                        serial,
                        snapshot.policy_id,
                        JSON.stringify(terms),
                        now,
                        expiry,
                        c.id
                    ]);
                    await tx.run("UPDATE warranty_claims SET replacement_serial=?,replacement_variant_id=?,resolution='SUPPLIER_REPLACED',custody='STORE' WHERE id=?", [
                        serial,
                        c.variant_id,
                        id
                    ]);
                    await tx.run('UPDATE warranty_rmas SET replacement_serial=? WHERE id=?', [
                        serial,
                        rma.id
                    ]);
                } else {
                    await tx.run("UPDATE warranty_claims SET custody='STORE',resolution=? WHERE id=?", [
                        input.outcome === 'REJECTED' ? 'NOT_COVERED' : input.outcome,
                        id
                    ]);
                    if (c.serial_number) await tx.run("UPDATE inventory_serials SET status='WARRANTY_SERVICE' WHERE serial_number=?", [
                        c.serial_number
                    ]);
                }
                next = 'READY_FOR_PICKUP';
            }
            await tx.run("UPDATE warranty_rmas SET status='COMPLETED',outcome=?,notes=?,completed_at=CURRENT_TIMESTAMP WHERE claim_id=?", [
                input.outcome,
                note,
                id
            ]);
        } else if (action === 'transition') {
            next = input.status;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["assertClaimTransition"])(c.status, next);
            if (next === 'CANCELLED' && !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Cancellation requires a reason.');
            if (![
                'AWAITING_ITEM',
                'RECEIVED',
                'CANCELLED',
                'READY_FOR_PICKUP',
                'RESOLVED',
                'CLOSED'
            ].includes(next)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Use the evidence action for this transition.');
            if (next === 'RECEIVED') {
                if (!text(input.condition)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Record the received physical condition.');
                await tx.run("UPDATE warranty_claims SET custody='STORE',condition=?,accessories=? WHERE id=?", [
                    text(input.condition),
                    text(input.accessories),
                    id
                ]);
                if (c.serial_number) {
                    const serial = await tx.get(`SELECT status,sale_line_id FROM inventory_serials WHERE serial_number=?${lock(tx)}`, [
                        c.serial_number
                    ]);
                    if (serial?.status !== 'SOLD' || Number(serial.sale_line_id) !== Number(c.sale_line_id)) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Serial is no longer customer-owned.', 409);
                    await tx.run("UPDATE inventory_serials SET status='WARRANTY_SERVICE' WHERE serial_number=?", [
                        c.serial_number
                    ]);
                }
            }
            if (next === 'READY_FOR_PICKUP' && !c.resolution) {
                if (![
                    'NO_FAULT_FOUND',
                    'NOT_COVERED',
                    'PAID_REPAIR_OFFERED',
                    'MANUFACTURER_SUPPORT'
                ].includes(input.resolution) || !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Record an operational outcome and reason.');
                await tx.run('UPDATE warranty_claims SET resolution=? WHERE id=?', [
                    input.resolution,
                    id
                ]);
            }
            if (next === 'RESOLVED') {
                if (!c.resolution || !note) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Resolution and collection evidence are required.');
                await tx.run('UPDATE warranty_claims SET custody=?,resolved_at=CURRENT_TIMESTAMP WHERE id=?', [
                    [
                        'REPLACED',
                        'REFUNDED',
                        'STORE_CREDIT'
                    ].includes(c.resolution) ? c.custody : 'CUSTOMER',
                    id
                ]);
                if (c.resolution === 'SUPPLIER_REPLACED') await tx.run("UPDATE inventory_serials SET status='SOLD' WHERE serial_number=?", [
                    c.replacement_serial
                ]);
                else if (c.serial_number && ![
                    'REPLACED',
                    'REFUNDED',
                    'STORE_CREDIT'
                ].includes(c.resolution)) await tx.run("UPDATE inventory_serials SET status='SOLD' WHERE serial_number=?", [
                    c.serial_number
                ]);
            }
        } else throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2d$rules$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["warrantyError"])('Unknown claim action.');
        await tx.run("UPDATE warranty_claims SET status=?,updated_at=CURRENT_TIMESTAMP,closed_at=CASE WHEN ?='CLOSED' THEN COALESCE(closed_at,CURRENT_TIMESTAMP) ELSE closed_at END WHERE id=?", [
            next,
            next,
            id
        ]);
        await event(tx, id, action.toUpperCase(), actorId, {
            note,
            customer_note: input.customer_note,
            evidence: {
                from: c.status,
                to: next
            },
            key: requestKey,
            hash
        });
        return getWarrantyClaim(tx, id);
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/billing-totals.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Sale totals from the shop's VAT setting: discount, exclusive VAT and an
 * optional (untaxed) delivery fee for online orders.
 */ __turbopack_context__.s([
    "calculateBillTotals",
    ()=>calculateBillTotals,
    "parseSettingsRates",
    ()=>parseSettingsRates,
    "toPercent",
    ()=>toPercent
]);
function toPercent(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}
function calculateBillTotals(subtotal, opts = {}) {
    const sub = Math.max(0, Number(subtotal) || 0);
    const discountPercent = toPercent(opts.discountPercent, 0);
    const requestedDiscount = opts.discountAmount != null ? Math.max(0, Number(opts.discountAmount) || 0) : sub * discountPercent / 100;
    const discountAmount = Math.min(sub, requestedDiscount);
    const afterDiscount = Math.max(0, sub - discountAmount);
    const vatPercent = toPercent(opts.vatPercent, 0);
    const deliveryFee = Math.max(0, Number(opts.deliveryFee) || 0);
    const tax = afterDiscount * vatPercent / 100;
    // Delivery is a separate, untaxed charge, so the discount and VAT rules
    // cannot change it.
    const total = afterDiscount + tax + deliveryFee;
    return {
        subtotal: sub,
        discount: discountAmount,
        afterDiscount,
        tax,
        taxPercent: vatPercent,
        deliveryFee,
        total
    };
}
function parseSettingsRates(settings = {}) {
    return {
        vatPercent: toPercent(settings.vat_percentage ?? settings.vatPercent ?? settings.vat, 0)
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/payment-allocations.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fromCents",
    ()=>fromCents,
    "normalizePaymentMethod",
    ()=>normalizePaymentMethod,
    "toCents",
    ()=>toCents,
    "validateAllocations",
    ()=>validateAllocations
]);
const toCents = (value)=>{
    if (value === '' || value == null || typeof value === 'boolean') return 0;
    const number = Number(value);
    if (!Number.isFinite(number)) {
        throw Object.assign(new Error('Payment amounts must be valid numbers.'), {
            status: 400
        });
    }
    return Math.round(number * 100);
};
const fromCents = (value)=>Math.round(Number(value || 0)) / 100;
const fail = (message, status = 400)=>{
    throw Object.assign(new Error(message), {
        status
    });
};
const ONLINE_ALIASES = new Set([
    'online',
    'bank',
    'bank_transfer',
    'cheque',
    'card',
    'qr',
    'fonepay',
    'esewa',
    'khalti'
]);
function normalizePaymentMethod(value) {
    const method = String(value || '').trim().toLowerCase();
    return ONLINE_ALIASES.has(method) ? 'online' : method;
}
function validateAllocations(rawAllocations, expectedAmount, { customer = null, allowCredit = true, actorRole = 'admin' } = {}) {
    const expected = toCents(expectedAmount);
    if (expected <= 0) fail('The invoice amount must be greater than zero.');
    const rows = Array.isArray(rawAllocations) ? rawAllocations : [];
    const allocations = rows.map((raw)=>{
        const method = normalizePaymentMethod(raw?.method);
        if (![
            'cash',
            'online',
            'credit'
        ].includes(method)) fail('Use Cash, Online or Credit for each allocation.');
        const cents = toCents(raw.amount);
        if (cents < 0) fail('Payment allocations cannot be negative.');
        return {
            method,
            cents,
            amount: fromCents(cents),
            cashTenderedCents: toCents(raw.cash_tendered),
            provider: String(raw.provider || '').trim().slice(0, 80) || null,
            reference: String(raw.reference || raw.reference_number || '').trim().slice(0, 120) || null,
            verified: raw.verified === true,
            dueDate: raw.due_date || null,
            notes: String(raw.notes || '').trim().slice(0, 500) || null
        };
    }).filter((row)=>row.cents > 0);
    if (!allocations.length) fail('Allocate at least one payment amount.');
    const allocated = allocations.reduce((sum, row)=>sum + row.cents, 0);
    if (allocated !== expected) {
        const direction = allocated < expected ? 'under' : 'over';
        fail(`Payment allocation is ${direction} by Rs. ${fromCents(Math.abs(expected - allocated)).toFixed(2)}.`);
    }
    for (const row of allocations){
        if (row.cents > expected) fail('An allocation cannot exceed the remaining invoice amount.');
        if (row.method === 'cash') {
            if (row.cashTenderedCents < row.cents) fail('Cash tendered must cover the cash allocation.');
            row.changeCents = row.cashTenderedCents - row.cents;
            row.cashTendered = fromCents(row.cashTenderedCents);
            row.change = fromCents(row.changeCents);
        }
        if (row.method === 'online') {
            row.provider = null;
            row.verified = true;
        }
        if (row.method === 'credit') {
            if (!allowCredit) fail('Credit cannot be added while collecting an existing balance.');
            if (![
                'admin',
                'cashier'
            ].includes(String(actorRole || '').toLowerCase())) {
                fail('Administrator or cashier permission is required for credit.', 403);
            }
            if (!customer?.id) fail('Credit requires an identified customer.');
            if (customer.is_blacklisted) fail('Credit is disabled for this customer.', 403);
        // Legacy bill callers own their credit policy. Retail checkout applies
        // its limit and audited Manager/Owner override after allocation validation.
        }
    }
    return allocations;
}
}),
"[project]/Desktop/99shop-system-main/lib/promotions.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "allocatePromotionLines",
    ()=>allocatePromotionLines,
    "ensurePromotionSchema",
    ()=>ensurePromotionSchema,
    "lineMatchesPromotion",
    ()=>lineMatchesPromotion,
    "normalizePromotion",
    ()=>normalizePromotion
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
;
;
const round2 = (value)=>Math.round((Number(value) + Number.EPSILON) * 100) / 100;
// 'retail_pos' is the till; 'website' is the online store.
const validChannels = new Set([
    'retail_pos',
    'website'
]);
function jsonArray(value, fallback = []) {
    if (Array.isArray(value)) return value;
    try {
        const parsed = JSON.parse(value || '[]');
        return Array.isArray(parsed) ? parsed : fallback;
    } catch  {
        return fallback;
    }
}
function normalizePromotion(row, targets = []) {
    const scope = [
        'order',
        'category',
        'item',
        'brand',
        'variant'
    ].includes(String(row.scope || '')) ? String(row.scope) : 'order';
    const targetIds = targets.filter((target)=>Number(target.promotion_id) === Number(row.id)).filter((target)=>!target.target_type || target.target_type === scope || scope === 'order').map((target)=>Number(target.target_id)).filter((id)=>Number.isInteger(id) && id > 0);
    const targetValues = targets.filter((target)=>Number(target.promotion_id) === Number(row.id)).filter((target)=>target.target_type === scope).map((target)=>target.target_value).filter(Boolean);
    const bundleComponentIds = targets.filter((target)=>Number(target.promotion_id) === Number(row.id) && target.target_type === 'bundle_component').map((target)=>Number(target.target_id)).filter((id)=>Number.isInteger(id) && id > 0);
    return {
        ...row,
        id: Number(row.id),
        scope,
        discount_value: Number(row.discount_value || 0),
        offer_type: row.offer_type || 'discount',
        buy_quantity: Math.max(1, Number(row.buy_quantity || 1)),
        reward_quantity: Math.max(1, Number(row.reward_quantity || 1)),
        reward_discount_percent: Math.max(0, Math.min(100, Number(row.reward_discount_percent ?? 100))),
        minimum_order_amount: Number(row.minimum_order_amount || 0),
        maximum_discount_amount: row.maximum_discount_amount == null || row.maximum_discount_amount === '' ? null : Number(row.maximum_discount_amount),
        auto_apply: Boolean(Number(row.auto_apply)),
        is_active: Boolean(Number(row.is_active)),
        daily_start_time: row.daily_start_time || null,
        daily_end_time: row.daily_end_time || null,
        usage_limit: row.usage_limit == null ? null : Number(row.usage_limit),
        per_customer_limit: row.per_customer_limit == null ? null : Number(row.per_customer_limit),
        stackable: Boolean(Number(row.stackable)),
        priority: Number(row.priority || 0),
        quantity_price_amount: row.quantity_price_amount == null || row.quantity_price_amount === '' ? null : Number(row.quantity_price_amount),
        image_url: row.image_url || null,
        website_featured: Boolean(Number(row.website_featured)),
        days_of_week: jsonArray(row.days_of_week),
        channels: jsonArray(row.channels, [
            'retail_pos',
            'website'
        ]).filter((channel)=>validChannels.has(channel)),
        target_ids: targetIds,
        target_values: targetValues,
        bundle_component_ids: bundleComponentIds
    };
}
async function ensurePromotionSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `
    CREATE TABLE IF NOT EXISTS promotions (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, code TEXT, description TEXT,
      discount_type TEXT NOT NULL, discount_value REAL NOT NULL, scope TEXT NOT NULL,
      minimum_order_amount REAL DEFAULT 0, maximum_discount_amount REAL,
      starts_at DATETIME, ends_at DATETIME, days_of_week TEXT DEFAULT '[]',
      channels TEXT DEFAULT '["pos","website","qr"]', auto_apply INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1, created_by INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE UNIQUE INDEX IF NOT EXISTS idx_promotions_code_unique ON promotions(UPPER(code)) WHERE code IS NOT NULL AND code <> ''`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `
    CREATE TABLE IF NOT EXISTS promotion_targets (
      id INTEGER PRIMARY KEY AUTOINCREMENT, promotion_id INTEGER NOT NULL, target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL, UNIQUE(promotion_id, target_type, target_id),
      FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE CASCADE
    )
  `);
    // target_id stays NOT NULL/integer (UNIQUE(promotion_id, target_type,
    // target_id)) — brand targets (products.brand is free-text, no id) don't have a real
    // id to put there, so the caller assigns a synthetic per-promotion
    // sequence number (1, 2, 3…) just to keep rows distinct, and the actual
    // brand string lives in target_value, which is what matching reads.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotion_targets', 'target_value', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `
    CREATE TABLE IF NOT EXISTS promotion_redemptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT, promotion_id INTEGER NOT NULL,
      promotion_name TEXT NOT NULL, promotion_code TEXT, channel TEXT NOT NULL,
      discount_amount REAL NOT NULL, customer_phone TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'offer_type', "TEXT DEFAULT 'discount'");
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'buy_quantity', 'INTEGER DEFAULT 1');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'reward_quantity', 'INTEGER DEFAULT 1');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'reward_discount_percent', 'REAL DEFAULT 100');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'daily_start_time', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'daily_end_time', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'usage_limit', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'per_customer_limit', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'stackable', 'INTEGER DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'image_url', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'website_featured', 'INTEGER DEFAULT 0');
    // See lib/retail-promotions.js for the stacking policy that reads
    // `priority`, and QUANTITY_PRICE/BUNDLE's use of `quantity_price_amount`
    // as the fixed group/bundle price.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'priority', 'INTEGER DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotions', 'quantity_price_amount', 'REAL');
}
function lineMatchesPromotion(promotion, item) {
    const scope = promotion?.scope || 'order';
    if (scope === 'order') return true;
    if (scope === 'brand') {
        const values = new Set((promotion?.target_values || []).map((v)=>String(v).toLowerCase()));
        if (!values.size) return false;
        const brand = String(item?.brand || '').toLowerCase();
        return brand.length > 0 && values.has(brand);
    }
    if (scope === 'variant') {
        const targets = new Set((promotion?.target_ids || []).map(Number).filter((id)=>id > 0));
        if (!targets.size) return false;
        const variantId = Number(item?.variant_id ?? 0);
        return variantId > 0 && targets.has(variantId);
    }
    const targets = new Set((promotion?.target_ids || []).map(Number).filter((id)=>id > 0));
    if (!targets.size) return false;
    const productId = Number(item?.product_id ?? item?.item_id ?? 0);
    const categoryId = Number(item?.category_id ?? 0);
    if (scope === 'item') return productId > 0 && targets.has(productId);
    if (scope === 'category') return categoryId > 0 && targets.has(categoryId);
    return false;
}
/**
 * Spread an offer across only the lines it targets.
 * Item/category offers with no targets (misconfigured) give Rs 0 — never the whole bill.
 */ /**
 * BUNDLE doesn't fit the single-scope/target-list model above — it needs
 * every listed component present together. One "complete set" = one unit of
 * each bundle_component_ids entry; discount = (sum of one-unit-each prices -
 * quantity_price_amount) per complete set, capped at how many complete sets
 * the cart actually contains (min across components of floor(qty present)).
 */ function allocateBundlePromotion(promotion, items = []) {
    const componentIds = new Set((promotion?.bundle_component_ids || []).map(Number).filter((id)=>id > 0));
    const lines = (items || []).map((item, index)=>({
            index,
            product_id: Number(item.product_id ?? item.item_id ?? 0) || null,
            variant_id: Number(item.variant_id ?? 0) || null,
            category_id: Number(item.category_id ?? 0) || null,
            quantity: Number(item.quantity || 0),
            price: Number(item.price || 0),
            subtotal: round2(Number(item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0))),
            eligible: false,
            line_discount: 0
        }));
    if (!componentIds.size) return {
        discount: 0,
        eligibleSubtotal: 0,
        lines
    };
    // The cheapest line matching each required component id (bundle targets a
    // product/variant once each — the caller is expected to list each
    // component exactly once in bundle_component_ids).
    const perComponentLine = new Map();
    for (const id of componentIds){
        const candidates = lines.filter((l)=>(l.product_id === id || l.variant_id === id) && l.quantity > 0);
        if (!candidates.length) {
            perComponentLine.set(id, null);
            continue;
        }
        perComponentLine.set(id, candidates.reduce((a, b)=>a.price <= b.price ? a : b));
    }
    if ([
        ...perComponentLine.values()
    ].some((l)=>!l)) return {
        discount: 0,
        eligibleSubtotal: 0,
        lines
    } // missing a required component
    ;
    const completeSets = Math.min(...[
        ...perComponentLine.values()
    ].map((l)=>Math.floor(l.quantity)));
    if (completeSets <= 0) return {
        discount: 0,
        eligibleSubtotal: 0,
        lines
    };
    const bundlePrice = Number(promotion.quantity_price_amount || 0);
    let eligibleSubtotal = 0;
    for (const line of perComponentLine.values()){
        line.eligible = true;
        eligibleSubtotal = round2(eligibleSubtotal + line.price * completeSets);
    }
    const discount = round2(Math.max(0, Math.min(eligibleSubtotal, eligibleSubtotal - bundlePrice * completeSets)));
    let remaining = discount;
    const eligibleLines = [
        ...perComponentLine.values()
    ];
    eligibleLines.forEach((line, idx)=>{
        const setValue = round2(line.price * completeSets);
        const share = idx === eligibleLines.length - 1 ? remaining : round2(discount * (setValue / eligibleSubtotal));
        line.line_discount = Math.min(setValue, Math.max(0, share));
        remaining = round2(remaining - line.line_discount);
    });
    return {
        discount,
        eligibleSubtotal,
        lines
    };
}
function allocatePromotionLines(promotion, items = []) {
    if (promotion?.offer_type === 'bundle') return allocateBundlePromotion(promotion, items);
    const scope = promotion?.scope || 'order';
    const targets = new Set((promotion?.target_ids || []).map(Number).filter((id)=>id > 0));
    const hasTargets = scope === 'brand' ? (promotion?.target_values || []).length > 0 : targets.size > 0;
    if (scope !== 'order' && !hasTargets) {
        return {
            discount: 0,
            eligibleSubtotal: 0,
            lines: (items || []).map((item, index)=>({
                    index,
                    product_id: Number(item.product_id ?? item.item_id ?? 0) || null,
                    category_id: Number(item.category_id ?? 0) || null,
                    quantity: Number(item.quantity || 0),
                    subtotal: round2(Number(item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0))),
                    eligible: false,
                    line_discount: 0
                }))
        };
    }
    const lines = (items || []).map((item, index)=>{
        const subtotal = round2(Number(item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0)));
        const eligible = lineMatchesPromotion(promotion, item);
        return {
            index,
            product_id: Number(item.product_id ?? item.item_id ?? 0) || null,
            category_id: Number(item.category_id ?? 0) || null,
            order_item_id: item.order_item_id != null ? Number(item.order_item_id) : null,
            quantity: Number(item.quantity || 0),
            price: Number(item.price || 0),
            subtotal,
            eligible,
            line_discount: 0
        };
    });
    const eligibleSubtotal = round2(lines.filter((line)=>line.eligible).reduce((sum, line)=>sum + line.subtotal, 0));
    if (eligibleSubtotal <= 0) return {
        discount: 0,
        eligibleSubtotal: 0,
        lines
    };
    let discount = 0;
    if (promotion.offer_type === 'buy_x_get_y') {
        const eligible = lines.filter((line)=>line.eligible).map((line)=>({
                quantity: Math.max(0, line.quantity),
                price: Math.max(0, line.price),
                index: line.index
            })).filter((line)=>line.quantity > 0);
        const totalQuantity = eligible.reduce((sum, line)=>sum + line.quantity, 0);
        const buy = Math.max(1, Number(promotion.buy_quantity || 1));
        const reward = Math.max(1, Number(promotion.reward_quantity || 1));
        let rewardUnits = Math.floor(totalQuantity / (buy + reward)) * reward;
        let rewardValue = 0;
        const unitDiscount = new Map();
        for (const line of eligible.sort((a, b)=>a.price - b.price)){
            if (rewardUnits <= 0) break;
            const used = Math.min(rewardUnits, line.quantity);
            const value = used * line.price * Number(promotion.reward_discount_percent ?? 100) / 100;
            rewardValue += value;
            unitDiscount.set(line.index, (unitDiscount.get(line.index) || 0) + value);
            rewardUnits -= used;
        }
        discount = round2(Math.min(eligibleSubtotal, rewardValue));
        for (const line of lines){
            if (unitDiscount.has(line.index)) line.line_discount = round2(unitDiscount.get(line.index));
        }
    } else if (promotion.offer_type === 'quantity_price') {
        // "3 for Rs 999" — every complete group of `buy_quantity` eligible units
        // (cheapest units first) is repriced to quantity_price_amount total.
        const eligible = lines.filter((line)=>line.eligible).flatMap((line)=>Array.from({
                length: Math.floor(line.quantity)
            }, ()=>({
                    price: line.price,
                    index: line.index
                }))).sort((a, b)=>a.price - b.price);
        const groupSize = Math.max(1, Number(promotion.buy_quantity || 1));
        const groups = Math.floor(eligible.length / groupSize);
        const groupPrice = Number(promotion.quantity_price_amount || 0);
        const unitDiscount = new Map();
        let rewardValue = 0;
        for(let g = 0; g < groups; g++){
            const units = eligible.slice(g * groupSize, (g + 1) * groupSize);
            const groupSubtotal = units.reduce((s, u)=>s + u.price, 0);
            const groupDiscount = Math.max(0, groupSubtotal - groupPrice);
            rewardValue += groupDiscount;
            for (const u of units)unitDiscount.set(u.index, (unitDiscount.get(u.index) || 0) + (groupSubtotal > 0 ? groupDiscount * (u.price / groupSubtotal) : 0));
        }
        discount = round2(Math.min(eligibleSubtotal, rewardValue));
        for (const line of lines){
            if (unitDiscount.has(line.index)) line.line_discount = round2(unitDiscount.get(line.index));
        }
    } else if (promotion.offer_type === 'quantity_discount') {
        // "Buy 5+, get 15% off" — a percent discount that only activates once
        // total eligible quantity reaches buy_quantity; below that, Rs 0.
        const eligible = lines.filter((line)=>line.eligible);
        const totalQuantity = eligible.reduce((sum, line)=>sum + line.quantity, 0);
        const threshold = Math.max(1, Number(promotion.buy_quantity || 1));
        if (totalQuantity >= threshold) {
            discount = round2(Math.min(eligibleSubtotal, eligibleSubtotal * Number(promotion.discount_value || 0) / 100));
            let remaining = discount;
            eligible.forEach((line, idx)=>{
                const share = idx === eligible.length - 1 ? remaining : round2(discount * (line.subtotal / eligibleSubtotal));
                line.line_discount = Math.min(line.subtotal, Math.max(0, share));
                remaining = round2(remaining - line.line_discount);
            });
        }
    } else {
        discount = promotion.discount_type === 'percent' ? eligibleSubtotal * Number(promotion.discount_value || 0) / 100 : Number(promotion.discount_value || 0);
        if (promotion.maximum_discount_amount != null) discount = Math.min(discount, Number(promotion.maximum_discount_amount));
        discount = round2(Math.min(eligibleSubtotal, Math.max(0, discount)));
        // Spread proportionally across eligible lines so POS can show per-item savings.
        let remaining = discount;
        const eligible = lines.filter((line)=>line.eligible && line.subtotal > 0);
        eligible.forEach((line, idx)=>{
            const share = idx === eligible.length - 1 ? remaining : round2(discount * (line.subtotal / eligibleSubtotal));
            line.line_discount = Math.min(line.subtotal, Math.max(0, share));
            remaining = round2(remaining - line.line_discount);
        });
    }
    return {
        discount,
        eligibleSubtotal,
        lines
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/promotion-display.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Shared offer badge helpers for the till and website product grids.
 * Schedule checks are safe for client + server (Nepal time).
 */ __turbopack_context__.s([
    "findPromotionForProduct",
    ()=>findPromotionForProduct,
    "isPromotionScheduledNow",
    ()=>isPromotionScheduledNow,
    "nepalClockNow",
    ()=>nepalClockNow,
    "normalizeClockTime",
    ()=>normalizeClockTime,
    "promotionBadgeLabel",
    ()=>promotionBadgeLabel
]);
function promotionBadgeLabel(promo) {
    if (!promo) return null;
    if (promo.offer_type === 'buy_x_get_y') {
        return `Buy ${promo.buy_quantity} get ${promo.reward_quantity}`;
    }
    if (promo.discount_type === 'percent') return `${promo.discount_value}% off`;
    return `Rs ${promo.discount_value} off`;
}
function findPromotionForProduct(promotions, product) {
    const productId = Number(product?.id || product?.product_id || product?.item_id || 0);
    const categoryId = Number(product?.category_id || 0);
    for (const promo of promotions || []){
        const scope = promo.scope || 'order';
        const targets = (promo.target_ids || []).map(Number);
        if (scope === 'order') return promo;
        if (scope === 'item' && targets.includes(productId)) return promo;
        if (scope === 'category' && targets.includes(categoryId)) return promo;
    }
    return null;
}
function normalizeClockTime(value) {
    if (value == null || value === '') return null;
    const raw = String(value).trim();
    const ampm = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?$/i);
    if (!ampm) return null;
    let hour = Number(ampm[1]);
    const minute = ampm[2];
    const meridiem = (ampm[3] || '').toLowerCase();
    if (meridiem === 'pm' && hour < 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
    if (!Number.isFinite(hour) || hour < 0 || hour > 23) return null;
    return `${String(hour).padStart(2, '0')}:${minute}`;
}
function nepalClockNow(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).formatToParts(now);
    let hour = parts.find((part)=>part.type === 'hour')?.value || '00';
    const minute = parts.find((part)=>part.type === 'minute')?.value || '00';
    if (hour === '24') hour = '00';
    return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;
}
function isPromotionScheduledNow(promotion, now = new Date()) {
    if (!promotion) return false;
    if (promotion.starts_at && now < new Date(promotion.starts_at)) return false;
    if (promotion.ends_at && now > new Date(promotion.ends_at)) return false;
    const days = promotion.days_of_week || [];
    if (days.length) {
        const weekday = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Kathmandu',
            weekday: 'short'
        }).format(now).toLowerCase();
        if (!days.includes(weekday)) return false;
    }
    if (promotion.daily_start_time || promotion.daily_end_time) {
        const current = nepalClockNow(now);
        const start = normalizeClockTime(promotion.daily_start_time) || '00:00';
        const end = normalizeClockTime(promotion.daily_end_time) || '23:59';
        // Exclusive end so "ends 12:00" is off at noon, not for the whole 12:00 minute.
        const inWindow = start <= end ? current >= start && current < end : current >= start || current < end;
        if (!inWindow) return false;
    }
    return true;
}
}),
"[project]/Desktop/99shop-system-main/lib/shop-barcode.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * The shop's own barcode for items that came without one: a 13-digit EAN-13
 * number starting with 2. GS1 keeps the 2xx range for in-store codes, so it can
 * never clash with a maker's barcode, and every till scanner reads it.
 * Works in the browser and on the server (both have crypto.getRandomValues).
 */ __turbopack_context__.s([
    "ean13CheckDigit",
    ()=>ean13CheckDigit,
    "isShopBarcode",
    ()=>isShopBarcode,
    "settleBarcodes",
    ()=>settleBarcodes,
    "shopBarcode",
    ()=>shopBarcode
]);
function ean13CheckDigit(twelveDigits) {
    const sum = [
        ...twelveDigits
    ].reduce((total, digit, index)=>total + Number(digit) * (index % 2 ? 3 : 1), 0);
    return String((10 - sum % 10) % 10);
}
function shopBarcode() {
    const body = `2${Array.from(globalThis.crypto.getRandomValues(new Uint8Array(11)), (byte)=>byte % 10).join('')}`;
    return body + ean13CheckDigit(body);
}
const isShopBarcode = (code)=>/^INT-/.test(String(code || '')) || /^2\d{12}$/.test(String(code || ''));
function settleBarcodes(codes) {
    const list = codes.map((code)=>String(code || '').trim());
    if (!list.length || list.some((code)=>!code)) {
        throw Object.assign(new Error('Each variant needs a barcode.'), {
            status: 400
        });
    }
    const counts = new Map();
    for (const code of list)counts.set(code, (counts.get(code) || 0) + 1);
    const shared = [
        ...counts
    ].filter(([, count])=>count > 1).map(([code])=>code);
    if (shared.length > 1) {
        throw Object.assign(new Error('Only one barcode can be shared by several variants. Use that one code for all of them, or give each variant its own.'), {
            status: 409
        });
    }
    if (list.length === 1) return {
        productBarcode: list[0],
        stored: list
    };
    if (shared.length === 1) {
        const code = shared[0];
        return {
            productBarcode: code,
            stored: list.map((value)=>value === code ? null : value)
        };
    }
    return {
        productBarcode: null,
        stored: list
    };
}
}),
"[project]/Desktop/99shop-system-main/lib/product-catalog.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "addBarcode",
    ()=>addBarcode,
    "deleteProduct",
    ()=>deleteProduct,
    "ensureAttribute",
    ()=>ensureAttribute,
    "ensureAttributeValue",
    ()=>ensureAttributeValue,
    "ensureProductCatalogSchema",
    ()=>ensureProductCatalogSchema,
    "findByBarcode",
    ()=>findByBarcode,
    "generateInternalBarcode",
    ()=>generateInternalBarcode,
    "getBarcodesFor",
    ()=>getBarcodesFor,
    "getVariantAttributes",
    ()=>getVariantAttributes,
    "listAttributes",
    ()=>listAttributes,
    "removeBarcode",
    ()=>removeBarcode,
    "removeVariant",
    ()=>removeVariant,
    "setVariantAttributes",
    ()=>setVariantAttributes
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$shop$2d$barcode$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/shop-barcode.js [app-route] (ecmascript)");
;
;
;
let ENSURED = false;
async function ensureProductCatalogSchema(db) {
    if (ENSURED) return;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS product_barcodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
      variant_id INTEGER REFERENCES product_variants(id) ON DELETE CASCADE,
      barcode TEXT NOT NULL UNIQUE,
      barcode_type TEXT NOT NULL DEFAULT 'primary',
      is_primary INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS product_attributes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      display_order INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS product_attribute_values (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attribute_id INTEGER NOT NULL REFERENCES product_attributes(id) ON DELETE CASCADE,
      value TEXT NOT NULL,
      display_order INTEGER DEFAULT 0,
      UNIQUE(attribute_id, value)
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS variant_attribute_values (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
      attribute_id INTEGER NOT NULL REFERENCES product_attributes(id) ON DELETE CASCADE,
      attribute_value_id INTEGER NOT NULL REFERENCES product_attribute_values(id) ON DELETE CASCADE,
      UNIQUE(variant_id, attribute_id)
    )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'sku', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'mrp', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'wholesale_price', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'merchandising_active', 'INTEGER DEFAULT 1');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'tax_category', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'products', 'sku', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'products', 'brand', 'TEXT');
    ENSURED = true;
}
async function getBarcodesFor(db, { productId = null, variantId = null }) {
    await ensureProductCatalogSchema(db);
    if (variantId) {
        return db.all(`SELECT * FROM product_barcodes WHERE variant_id = ? ORDER BY is_primary DESC, id`, [
            variantId
        ]);
    }
    return db.all(`SELECT * FROM product_barcodes WHERE product_id = ? ORDER BY is_primary DESC, id`, [
        productId
    ]);
}
async function findByBarcode(db, code) {
    await ensureProductCatalogSchema(db);
    const barcode = String(code ?? '').trim();
    if (!barcode) return null;
    const mapped = await db.get(`SELECT * FROM product_barcodes WHERE barcode = ?`, [
        barcode
    ]);
    if (mapped) {
        return mapped.variant_id ? {
            productId: null,
            variantId: mapped.variant_id
        } : {
            productId: mapped.product_id,
            variantId: null
        };
    }
    const item = await db.get(`SELECT id FROM products WHERE barcode = ?`, [
        barcode
    ]);
    if (item) return {
        productId: item.id,
        variantId: null
    };
    const variant = await db.get(`SELECT id, product_id FROM product_variants WHERE barcode = ?`, [
        barcode
    ]);
    if (variant) return {
        productId: null,
        variantId: variant.id
    };
    return null;
}
async function addBarcode(db, { productId = null, variantId = null, barcode, barcodeType = 'other' }) {
    await ensureProductCatalogSchema(db);
    const code = String(barcode ?? '').trim();
    if (!code) throw new Error('Barcode required');
    if (!productId && !variantId) throw new Error('productId or variantId required');
    const existing = await findByBarcode(db, code);
    if (existing) throw new Error(`Barcode ${code} already in use`);
    await db.run(`INSERT INTO product_barcodes (product_id, variant_id, barcode, barcode_type, is_primary)
     VALUES (?, ?, ?, ?, 0)`, [
        productId,
        variantId,
        code,
        barcodeType
    ]);
}
async function removeBarcode(db, id) {
    await db.run(`DELETE FROM product_barcodes WHERE id = ? AND is_primary = 0`, [
        id
    ]);
}
function generateInternalBarcode() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$shop$2d$barcode$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["shopBarcode"])();
}
async function listAttributes(db) {
    await ensureProductCatalogSchema(db);
    const attributes = await db.all(`SELECT * FROM product_attributes ORDER BY display_order, name`);
    const values = await db.all(`SELECT * FROM product_attribute_values ORDER BY display_order, value`);
    const byAttribute = new Map();
    for (const v of values){
        const list = byAttribute.get(v.attribute_id) || [];
        list.push(v);
        byAttribute.set(v.attribute_id, list);
    }
    return attributes.map((a)=>({
            ...a,
            values: byAttribute.get(a.id) || []
        }));
}
async function ensureAttribute(db, name) {
    await ensureProductCatalogSchema(db);
    const clean = String(name || '').trim();
    if (!clean) throw new Error('Attribute name required');
    const existing = await db.get(`SELECT * FROM product_attributes WHERE name = ?`, [
        clean
    ]);
    if (existing) return existing;
    await db.run(`INSERT INTO product_attributes (name, display_order) VALUES (?, (SELECT COALESCE(MAX(display_order), 0) + 1 FROM product_attributes))`, [
        clean
    ]);
    return db.get(`SELECT * FROM product_attributes WHERE name = ?`, [
        clean
    ]);
}
async function ensureAttributeValue(db, attributeId, value) {
    const clean = String(value || '').trim();
    if (!clean) throw new Error('Attribute value required');
    const existing = await db.get(`SELECT * FROM product_attribute_values WHERE attribute_id = ? AND value = ?`, [
        attributeId,
        clean
    ]);
    if (existing) return existing;
    await db.run(`INSERT INTO product_attribute_values (attribute_id, value) VALUES (?, ?)`, [
        attributeId,
        clean
    ]);
    return db.get(`SELECT * FROM product_attribute_values WHERE attribute_id = ? AND value = ?`, [
        attributeId,
        clean
    ]);
}
async function setVariantAttributes(db, variantId, attributeMap) {
    await ensureProductCatalogSchema(db);
    await db.run(`DELETE FROM variant_attribute_values WHERE variant_id = ?`, [
        variantId
    ]);
    for (const [name, value] of Object.entries(attributeMap || {})){
        if (!String(value ?? '').trim()) continue;
        const attribute = await ensureAttribute(db, name);
        const attributeValue = await ensureAttributeValue(db, attribute.id, value);
        await db.run(`INSERT INTO variant_attribute_values (variant_id, attribute_id, attribute_value_id) VALUES (?, ?, ?)`, [
            variantId,
            attribute.id,
            attributeValue.id
        ]);
    }
}
// Rows in these tables describe the catalogue item itself, so they go with it.
// Every other table that points at a product or SKU is history (sales, stock,
// purchases, warranty...) and keeps the item from being deleted.
const VARIANT_SETTINGS = new Set([
    'variant_attribute_values',
    'product_barcodes',
    'retail_price_list_items',
    'retail_product_media',
    'retail_supplier_skus',
    'operations_policies'
]);
const PRODUCT_SETTINGS = new Set([
    'product_variants',
    'product_barcodes',
    'retail_price_list_items',
    'retail_product_media'
]);
const VARIANT_REF = /(^|_)variant_id$/;
const PRODUCT_REF = /^(product_id|product_id)$/;
/**
 * Every table/column that may hold a product or SKU id. Discovered from the live
 * schema because SQLite installs carry many of these columns without a foreign
 * key (and inventory_movements cascades), so FK errors cannot be trusted to
 * protect history.
 */ async function referencingColumns(db, pattern) {
    const rows = db.driver === 'postgres' ? await db.all(`SELECT c.table_name AS t, c.column_name AS c FROM information_schema.columns c
        JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name
        WHERE c.table_schema = current_schema() AND t.table_type = 'BASE TABLE'`) : await db.all(`SELECT m.name AS t, p.name AS c FROM sqlite_master m JOIN pragma_table_info(m.name) p WHERE m.type = 'table'`);
    return rows.filter((row)=>pattern.test(row.c));
}
async function usedIn(db, refs, settings, ids) {
    if (!ids.length) return false;
    const list = ids.map(()=>'?').join(',');
    for (const { t, c } of refs){
        if (settings.has(t)) continue;
        if (await db.get(`SELECT 1 AS used FROM "${t}" WHERE "${c}" IN (${list}) LIMIT 1`, ids)) return true;
    }
    return false;
}
async function clearSettings(db, refs, settings, ids) {
    if (!ids.length) return;
    const list = ids.map(()=>'?').join(',');
    for (const { t, c } of refs){
        if (!settings.has(t) || t === 'product_variants') continue;
        await db.run(`DELETE FROM "${t}" WHERE "${c}" IN (${list})`, ids);
    }
}
/** Drop a code that lived on the product because this version carried it, once no live version still needs it. */ async function releaseSharedBarcode(db, row, variantId) {
    if (!row?.barcode) return;
    const otherLive = await db.get('SELECT id FROM product_variants WHERE product_id = ? AND id <> ? AND COALESCE(merchandising_active, 1) = 1 LIMIT 1', [
        row.product_id,
        variantId
    ]);
    if (!otherLive) await db.run('UPDATE products SET barcode = NULL WHERE id = ? AND barcode = ?', [
        row.product_id,
        row.barcode
    ]);
}
async function removeVariant(db, variantId) {
    const refs = await referencingColumns(db, VARIANT_REF);
    // Hiding a SKU that still holds stock would strand that stock out of sight.
    const onHand = refs.some((r)=>r.t === 'inventory_balances') ? Number((await db.get('SELECT COALESCE(SUM(quantity_on_hand), 0) AS q FROM inventory_balances WHERE variant_id = ?', [
        variantId
    ])).q) : 0;
    if (onHand !== 0) {
        const row = await db.get('SELECT variant_name FROM product_variants WHERE id = ?', [
            variantId
        ]);
        throw Object.assign(new Error(`“${row?.variant_name || 'This version'}” still has ${onHand} in stock. Adjust its stock to 0 (or move it to another version) first, then remove it.`), {
            status: 409
        });
    }
    const row = await db.get('SELECT product_id, barcode FROM product_variants WHERE id = ?', [
        variantId
    ]);
    if (await usedIn(db, refs, VARIANT_SETTINGS, [
        variantId
    ])) {
        await db.run('UPDATE product_variants SET merchandising_active = 0, is_default = 0, barcode = NULL WHERE id = ?', [
            variantId
        ]);
        await db.run('DELETE FROM product_barcodes WHERE variant_id = ?', [
            variantId
        ]);
        await releaseSharedBarcode(db, row, variantId);
        return 'archived';
    }
    await clearSettings(db, refs, VARIANT_SETTINGS, [
        variantId
    ]);
    await db.run('DELETE FROM product_variants WHERE id = ?', [
        variantId
    ]);
    await releaseSharedBarcode(db, row, variantId);
    return 'deleted';
}
async function freeProductBarcodes(db, productId) {
    await db.run('UPDATE products SET barcode = NULL WHERE id = ?', [
        productId
    ]);
    await db.run('UPDATE product_variants SET barcode = NULL WHERE product_id = ?', [
        productId
    ]);
    await db.run('DELETE FROM product_barcodes WHERE product_id = ? OR variant_id IN (SELECT id FROM product_variants WHERE product_id = ?)', [
        productId,
        productId
    ]);
}
async function deleteProduct(db, productId) {
    const variantIds = (await db.all('SELECT id FROM product_variants WHERE product_id = ?', [
        productId
    ])).map((v)=>Number(v.id));
    const variantRefs = await referencingColumns(db, VARIANT_REF);
    const productRefs = await referencingColumns(db, PRODUCT_REF);
    if (variantIds.length && variantRefs.some((r)=>r.t === 'inventory_balances')) {
        const marks = variantIds.map(()=>'?').join(',');
        const onHand = Number((await db.get(`SELECT COALESCE(SUM(quantity_on_hand), 0) AS q FROM inventory_balances WHERE variant_id IN (${marks})`, variantIds)).q);
        if (onHand !== 0) throw Object.assign(new Error(`This product still has ${onHand} in stock. Set its stock to 0, then delete it.`), {
            status: 409
        });
    }
    await freeProductBarcodes(db, productId);
    if (await usedIn(db, productRefs, PRODUCT_SETTINGS, [
        productId
    ]) || await usedIn(db, variantRefs, VARIANT_SETTINGS, variantIds)) {
        await db.run(`UPDATE products SET is_available = 0, online_enabled = 0, merchandising_type = 'purged', barcode = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            productId
        ]);
        if (variantIds.length) await db.run(`UPDATE product_variants SET merchandising_active = 0, is_default = 0, barcode = NULL WHERE product_id = ?`, [
            productId
        ]);
        return 'deleted';
    }
    await clearSettings(db, variantRefs, VARIANT_SETTINGS, variantIds);
    await db.run('DELETE FROM product_variants WHERE product_id = ?', [
        productId
    ]);
    await clearSettings(db, productRefs, PRODUCT_SETTINGS, [
        productId
    ]);
    await db.run('DELETE FROM products WHERE id = ?', [
        productId
    ]);
    return 'deleted';
}
async function getVariantAttributes(db, variantId) {
    await ensureProductCatalogSchema(db);
    return db.all(`SELECT a.name AS attribute, v.value
     FROM variant_attribute_values vav
     JOIN product_attributes a ON a.id = vav.attribute_id
     JOIN product_attribute_values v ON v.id = vav.attribute_value_id
     WHERE vav.variant_id = ?
     ORDER BY a.display_order, a.name`, [
        variantId
    ]);
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-promotions.js [app-route] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

/**
 * Retail promotions. lib/promotions.js owns the schema, normalization and
 * per-line allocation (brand/variant scope, quantity_price/quantity_discount/
 * bundle offer types, priority); this file adapts the cart shape into the
 * engine's generic `items` shape and adds the stacking policy.
 *
 * ── STACKING POLICY (deterministic, not implementation-order-dependent) ───
 * Every eligible promotion is evaluated independently against the ORIGINAL
 * cart (never against another promotion's already-discounted price — that
 * would make the result depend on which order they happen to be evaluated
 * in). Then:
 *   - A matched coupon that is NOT `stackable` wins alone — every other
 *     promotion is dropped, coupon or not (spec: "coupon cannot accidentally
 *     stack ... unless explicitly allowed").
 *   - Otherwise, all `stackable=true` eligible promotions combine (each
 *     line's combined discount capped at that line's own subtotal, so
 *     stacking can never take a line negative).
 *   - All `stackable=false` (exclusive) eligible promotions compete for a
 *     single winner: highest `priority`, ties broken by highest discount,
 *     ties broken by lowest id.
 *   - Whichever total is larger — the stacked-combo or the best exclusive
 *     single — is what applies. A tie prefers the single exclusive offer
 *     (one named line on the receipt beats an unreadable pile of small ones).
 *
 * ── MARGIN PROTECTION ──────────────────────────────────────────────────────
 * A promotion may not discount a line below the variant's current moving-
 * average cost unless the caller passes allowBelowCost (gated behind the
 * existing 'retail_sale.price_override' permission at the route layer — no
 * new permission invented for this).
 */ __turbopack_context__.s([
    "buildPromotionItems",
    ()=>buildPromotionItems,
    "ensureRetailPromotionSchema",
    ()=>ensureRetailPromotionSchema,
    "evaluateRetailPromotions",
    ()=>evaluateRetailPromotions,
    "recordRetailPromotionRedemptions",
    ()=>recordRetailPromotionRedemptions
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/promotions.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotion$2d$display$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/promotion-display.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/product-catalog.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
async function ensureRetailPromotionSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensurePromotionSchema"])(db);
    // buildPromotionItems() reads products.brand unconditionally on every
    // checkout (even when no promotion exists) — never assume some other code
    // path already ensured it.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureProductCatalogSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'promotion_redemptions', 'retail_sale_id', 'INTEGER');
}
async function buildPromotionItems(db, lines = []) {
    const items = [];
    const ids = [
        ...new Set(lines.map((l)=>Number(l.variantId ?? l.variant_id)).filter(Boolean))
    ];
    const rows = ids.length ? await db.all(`SELECT v.id AS variant_id,v.product_id,v.price,mi.category_id,mi.brand FROM product_variants v JOIN products mi ON mi.id=v.product_id WHERE v.id IN (${ids.map(()=>'?').join(',')})`, ids) : [];
    const byId = new Map(rows.map((row)=>[
            Number(row.variant_id),
            row
        ]));
    for (const l of lines){
        const variantId = Number(l.variantId ?? l.variant_id);
        const quantity = Number(l.quantity) || 0;
        if (!variantId || quantity <= 0) continue;
        const row = byId.get(variantId);
        if (!row) continue;
        // Promotions always price against the catalog price, never a cashier's
        // price-override — a promo on an overridden line would otherwise reward
        // (or double-punish) whatever the override happened to be.
        const unitPrice = Number(l.unitPrice ?? l.unit_price ?? row.price ?? 0);
        items.push({
            product_id: row.product_id,
            category_id: row.category_id,
            brand: row.brand,
            variant_id: variantId,
            price: unitPrice,
            quantity,
            subtotal: round2(unitPrice * quantity)
        });
    }
    return items;
}
async function getEligibleRetailPromotions(db, { items, couponCode = '', phone = '', now = new Date(), channel = 'retail_pos' }) {
    const code = String(couponCode || '').trim().toUpperCase();
    const rows = code ? await db.all(`SELECT * FROM promotions WHERE is_active = 1 AND UPPER(COALESCE(code,'')) = ?`, [
        code
    ]) : await db.all(`SELECT * FROM promotions WHERE is_active = 1 AND auto_apply = 1`);
    if (code && !rows.length) throw bad('This coupon code is not valid.', 404);
    if (!rows.length) return [];
    const ids = rows.map((r)=>Number(r.id));
    const placeholders = ids.map(()=>'?').join(',');
    const targets = await db.all(`SELECT * FROM promotion_targets WHERE promotion_id IN (${placeholders})`, ids);
    const usage = await db.all(`SELECT promotion_id, COUNT(*) AS uses FROM promotion_redemptions WHERE promotion_id IN (${placeholders}) GROUP BY promotion_id`, ids);
    const usageMap = new Map(usage.map((r)=>[
            Number(r.promotion_id),
            Number(r.uses || 0)
        ]));
    const normalizedPhone = String(phone || '').replace(/\s+/g, '');
    const customerUsage = normalizedPhone ? await db.all(`SELECT promotion_id, COUNT(*) AS uses FROM promotion_redemptions WHERE promotion_id IN (${placeholders}) AND customer_phone = ? GROUP BY promotion_id`, [
        ...ids,
        normalizedPhone
    ]) : [];
    const customerUsageMap = new Map(customerUsage.map((r)=>[
            Number(r.promotion_id),
            Number(r.uses || 0)
        ]));
    const subtotal = round2(items.reduce((s, i)=>s + i.subtotal, 0));
    return rows.map((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["normalizePromotion"])(row, targets)).filter((p)=>p.channels.includes(channel === 'online' ? 'website' : channel)).filter((p)=>p.scope === 'order' || p.offer_type === 'bundle' || (p.scope === 'brand' ? p.target_values.length > 0 : p.target_ids.length > 0)).filter((p)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotion$2d$display$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPromotionScheduledNow"])(p, now) && subtotal >= p.minimum_order_amount).filter((p)=>p.usage_limit == null || (usageMap.get(p.id) || 0) < p.usage_limit).filter((p)=>channel !== 'online' || normalizedPhone || p.per_customer_limit == null).filter((p)=>!normalizedPhone || p.per_customer_limit == null || (customerUsageMap.get(p.id) || 0) < p.per_customer_limit).map((p)=>({
            promotion: p,
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$promotions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["allocatePromotionLines"])(p, items)
        })).filter((r)=>r.discount > 0);
}
/** Clamp each line's combined discount so unit price never drops below moving-average cost. */ async function applyMarginFloor(db, items, combinedLineDiscount, allowBelowCost) {
    if (allowBelowCost) return combinedLineDiscount;
    const clamped = new Map();
    for (const [index, discount] of combinedLineDiscount){
        const item = items[index];
        if (!item) {
            clamped.set(index, discount);
            continue;
        }
        const { averageCost } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getMovingAverageCost"])(db, item.variant_id);
        const floorTotal = round2(averageCost * item.quantity);
        const maxDiscount = Math.max(0, round2(item.subtotal - floorTotal));
        clamped.set(index, Math.min(discount, maxDiscount));
    }
    return clamped;
}
async function evaluateRetailPromotions(db, { lines = [], couponCode = '', customerId = null, now = new Date(), channel = 'retail_pos', allowBelowCost = false } = {}) {
    await ensureRetailPromotionSchema(db);
    const items = await buildPromotionItems(db, lines);
    if (!items.length) return {
        appliedPromotions: [],
        totalDiscount: 0,
        lineDiscounts: new Map(),
        items
    };
    let phone = '';
    if (customerId) {
        const customer = await db.get(`SELECT phone FROM customers WHERE id = ?`, [
            customerId
        ]);
        phone = customer?.phone || '';
    }
    const eligible = await getEligibleRetailPromotions(db, {
        items,
        couponCode,
        phone,
        now,
        channel
    });
    if (!eligible.length) return {
        appliedPromotions: [],
        totalDiscount: 0,
        lineDiscounts: new Map(),
        items,
        phone
    };
    const couponMatch = couponCode ? eligible.find((r)=>r.promotion.code && r.promotion.code.toUpperCase() === couponCode.trim().toUpperCase()) : null;
    let chosen;
    if (couponMatch && !couponMatch.promotion.stackable) {
        chosen = [
            couponMatch
        ];
    } else {
        const stackable = eligible.filter((r)=>r.promotion.stackable);
        const exclusive = eligible.filter((r)=>!r.promotion.stackable);
        const bestExclusive = exclusive.length ? exclusive.slice().sort((a, b)=>b.promotion.priority - a.promotion.priority || b.discount - a.discount || a.promotion.id - b.promotion.id)[0] : null;
        const stackedTotal = round2(stackable.reduce((s, r)=>s + r.discount, 0));
        const exclusiveTotal = bestExclusive ? bestExclusive.discount : 0;
        chosen = stackedTotal > exclusiveTotal ? stackable : bestExclusive ? [
            bestExclusive
        ] : [];
    }
    if (!chosen.length) return {
        appliedPromotions: [],
        totalDiscount: 0,
        lineDiscounts: new Map(),
        items,
        phone
    };
    const combined = new Map();
    for (const result of chosen){
        for (const line of result.lines){
            if (!(line.line_discount > 0)) continue;
            combined.set(line.index, round2((combined.get(line.index) || 0) + line.line_discount));
        }
    }
    const lineDiscounts = await applyMarginFloor(db, items, combined, allowBelowCost);
    const totalDiscount = round2([
        ...lineDiscounts.values()
    ].reduce((s, v)=>s + v, 0));
    return {
        appliedPromotions: chosen.map((r)=>({
                id: r.promotion.id,
                name: r.promotion.name,
                code: r.promotion.code,
                offerType: r.promotion.offer_type,
                discount: round2(r.lines.reduce((s, l)=>s + Math.min(l.line_discount, lineDiscounts.get(l.index) ?? l.line_discount), 0))
            })),
        totalDiscount,
        lineDiscounts,
        items,
        phone
    };
}
async function recordRetailPromotionRedemptions(db, { appliedPromotions = [], retailSaleId, customerPhone = null, channel = 'retail_pos' }) {
    for (const promo of appliedPromotions){
        if (!(promo.discount > 0)) continue;
        const existing = await db.get(`SELECT id FROM promotion_redemptions WHERE promotion_id = ? AND retail_sale_id = ? LIMIT 1`, [
            promo.id,
            retailSaleId
        ]);
        if (existing) continue;
        const lock = db.driver === 'postgres' ? ' FOR UPDATE' : '';
        const rule = await db.get(`SELECT usage_limit, per_customer_limit FROM promotions WHERE id = ?${lock}`, [
            promo.id
        ]);
        if (rule?.usage_limit != null) {
            const total = await db.get(`SELECT COUNT(*) AS uses FROM promotion_redemptions WHERE promotion_id = ?`, [
                promo.id
            ]);
            if (Number(total?.uses || 0) >= Number(rule.usage_limit)) {
                throw bad(`"${promo.name}" has reached its total usage limit.`, 409);
            }
        }
        const phone = String(customerPhone || '').replace(/\s+/g, '');
        if (phone && rule?.per_customer_limit != null) {
            const used = await db.get(`SELECT COUNT(*) AS uses FROM promotion_redemptions WHERE promotion_id = ? AND customer_phone = ?`, [
                promo.id,
                phone
            ]);
            if (Number(used?.uses || 0) >= Number(rule.per_customer_limit)) {
                throw bad(`This customer has already used "${promo.name}" the maximum number of times.`, 409);
            }
        }
        await db.run(`INSERT INTO promotion_redemptions (promotion_id, retail_sale_id, promotion_name, promotion_code, channel, discount_amount, customer_phone)
       VALUES (?, ?, ?, ?, ?, ?, ?)`, [
            promo.id,
            retailSaleId,
            promo.name,
            promo.code || null,
            channel,
            promo.discount,
            phone || null
        ]);
    }
}
;
}),
"[project]/Desktop/99shop-system-main/lib/retail-pricing.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ensureRetailPricingSchema",
    ()=>ensureRetailPricingSchema,
    "priceRetailLines",
    ()=>priceRetailLines,
    "resolveRetailPrices",
    ()=>resolveRetailPrices
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
;
;
const bad = (message)=>Object.assign(new Error(message), {
        status: 400
    });
const r2 = (n)=>Math.round((Number(n) + Number.EPSILON) * 100) / 100;
async function ensureRetailPricingSchema(db) {
    if (db.driver === 'postgres') return;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_customer_groups(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE,code TEXT UNIQUE,pricing_mode TEXT DEFAULT 'retail',active INTEGER DEFAULT 1)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_price_lists(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,code TEXT UNIQUE,active INTEGER DEFAULT 1,channel TEXT,customer_group_id INTEGER,priority INTEGER DEFAULT 0,starts_at TEXT,ends_at TEXT,created_by INTEGER,created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_price_list_items(id INTEGER PRIMARY KEY AUTOINCREMENT,price_list_id INTEGER,product_id INTEGER,variant_id INTEGER,min_quantity NUMERIC DEFAULT 1,fixed_price NUMERIC,adjustment_percent NUMERIC)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_margin_policy(id INTEGER PRIMARY KEY,mode TEXT DEFAULT 'off',minimum_percent NUMERIC DEFAULT 0)`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'customers', 'commercial_group_id', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'wholesale_price', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'wholesale_min_quantity', 'NUMERIC DEFAULT 1');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'merchandising_active', 'INTEGER DEFAULT 1');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_sale_lines', 'price_explanation_json', 'TEXT');
}
async function resolveRetailPrices(db, lines, { customerId = null, channel = 'retail_pos', at = new Date() } = {}) {
    await ensureRetailPricingSchema(db);
    if (![
        'retail_pos',
        'online'
    ].includes(channel)) throw bad('Unsupported sales channel');
    if (!Array.isArray(lines) || !lines.length || lines.length > 200) throw bad('Quote between 1 and 200 lines');
    const timestamp = new Date(at);
    if (!Number.isFinite(timestamp.getTime())) throw bad('Invalid effective date');
    const totals = new Map();
    for (const line of lines){
        const id = Number(line.variant_id ?? line.variantId), quantity = Number(line.quantity);
        if (!Number.isSafeInteger(id) || id <= 0 || !Number.isFinite(quantity) || quantity <= 0) throw bad('Choose a SKU and positive quantity');
        totals.set(id, (totals.get(id) || 0) + quantity);
    }
    const ids = [
        ...totals.keys()
    ], slots = ids.map(()=>'?').join(',');
    const variants = await db.all(`SELECT v.id,v.product_id,v.price,v.wholesale_price,v.wholesale_min_quantity,v.merchandising_active,p.is_available
    FROM product_variants v JOIN products p ON p.id=v.product_id WHERE v.id IN (${slots})`, ids);
    if (variants.length !== ids.length || variants.some((v)=>!Number(v.is_available) || !Number(v.merchandising_active))) throw bad('A selected product is unavailable');
    const group = customerId ? await db.get(`SELECT g.* FROM customers c JOIN retail_customer_groups g ON g.id=c.commercial_group_id WHERE c.id=? AND g.active=1`, [
        customerId
    ]) : null;
    const rules = await db.all(`SELECT i.*,l.name AS list_name,l.priority,l.channel,l.customer_group_id,l.starts_at,l.ends_at,l.id AS list_id
    FROM retail_price_list_items i JOIN retail_price_lists l ON l.id=i.price_list_id
    WHERE l.active=1 AND (l.channel IS NULL OR l.channel=?) AND (l.customer_group_id IS NULL OR l.customer_group_id=?)
    AND (i.variant_id IN (${slots}) OR i.product_id IN (SELECT product_id FROM product_variants WHERE id IN (${slots})))`, [
        channel,
        group?.id ?? -1,
        ...ids,
        ...ids
    ]);
    const now = timestamp.getTime();
    return variants.map((v)=>{
        const quantity = totals.get(Number(v.id));
        let price = Number(v.price || 0), reason = 'Retail base price';
        if (group?.pricing_mode === 'wholesale' && v.wholesale_price != null && quantity >= Number(v.wholesale_min_quantity || 1)) {
            price = Number(v.wholesale_price);
            reason = 'Wholesale customer price';
        }
        const matches = rules.filter((rule)=>(Number(rule.variant_id) === Number(v.id) || Number(rule.product_id) === Number(v.product_id)) && quantity >= Number(rule.min_quantity) && (!rule.starts_at || new Date(rule.starts_at).getTime() <= now) && (!rule.ends_at || new Date(rule.ends_at).getTime() > now));
        matches.sort((a, b)=>Number(b.priority) - Number(a.priority) || Number(!!b.customer_group_id) - Number(!!a.customer_group_id) || Number(!!b.channel) - Number(!!a.channel) || Number(!!b.variant_id) - Number(!!a.variant_id) || Number(b.min_quantity) - Number(a.min_quantity) || Number(b.list_id) - Number(a.list_id) || Number(b.id) - Number(a.id));
        const selected = matches[0];
        if (selected) {
            price = selected.fixed_price != null ? Number(selected.fixed_price) : r2(price * (1 + Number(selected.adjustment_percent) / 100));
            reason = `${selected.list_name}${Number(selected.min_quantity) > 1 ? ` · ${Number(selected.min_quantity)}+ quantity tier` : ''}`;
        }
        if (!Number.isFinite(price) || price < 0) throw bad('Configured price is invalid');
        return {
            variant_id: Number(v.id),
            quantity,
            unit_price: r2(price),
            base_price: Number(v.price),
            reason,
            price_list_id: selected?.list_id ?? null,
            price_rule_id: selected?.id ?? null,
            effective_at: timestamp.toISOString()
        };
    });
}
async function priceRetailLines(db, lines, context = {}) {
    const resolved = await resolveRetailPrices(db, lines, context), byId = new Map(resolved.map((p)=>[
            p.variant_id,
            p
        ]));
    return lines.map((line)=>{
        const resolution = byId.get(Number(line.variant_id ?? line.variantId)), requested = line.unit_price ?? line.unitPrice;
        const override = context.allowPriceOverride && line.price_overridden !== false && requested != null && Number.isFinite(Number(requested)) && Number(requested) >= 0;
        const price = override ? r2(Number(requested)) : resolution.unit_price;
        return {
            ...line,
            unit_price: price,
            unitPrice: price,
            price_resolution: resolution
        };
    });
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-price-management.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "assignCustomerGroup",
    ()=>assignCustomerGroup,
    "auditPriceChange",
    ()=>auditPriceChange,
    "saveCustomerGroup",
    ()=>saveCustomerGroup,
    "savePriceList",
    ()=>savePriceList
]);
const bad = (message)=>Object.assign(new Error(message), {
        status: 400
    });
const text = (value, label)=>{
    const result = String(value ?? '').trim();
    if (!result || result.length > 160) throw bad(`${label} is required (maximum 160 characters)`);
    return result;
};
const number = (value, label, min = 0, max = 999999999)=>{
    if (value === '' || value == null || !Number.isFinite(Number(value)) || Number(value) < min || Number(value) > max) throw bad(`Invalid ${label}`);
    return Number(value);
};
async function auditPriceChange(db, actorId, action, sourceId, before, after, reason) {
    await db.run(`INSERT INTO retail_price_audit(actor_id,action,source_id,before_json,after_json,reason) VALUES (?,?,?,?,?,?)`, [
        actorId,
        action,
        sourceId,
        JSON.stringify(before),
        JSON.stringify(after),
        text(reason, 'Change reason')
    ]);
}
async function savePriceList(db, input, actorId) {
    const name = text(input.name, 'Name'), code = text(input.code, 'Code');
    const channel = input.channel || null;
    if (channel && ![
        'retail_pos',
        'online'
    ].includes(channel)) throw bad('Unsupported channel');
    const priority = number(input.priority ?? 0, 'priority', -10000, 10000);
    if (!Number.isInteger(priority)) throw bad('Priority must be an integer');
    const date = (value)=>{
        if (!value) return null;
        const d = new Date(value);
        if (!Number.isFinite(d.getTime())) throw bad('Invalid schedule');
        return d.toISOString();
    };
    const start = date(input.starts_at), end = date(input.ends_at);
    if (start && end && end <= start) throw bad('End must follow start');
    if (!Array.isArray(input.items) || !input.items.length || input.items.length > 1000) throw bad('Provide between 1 and 1000 price rules');
    const seen = new Set();
    const items = input.items.map((item)=>{
        const variant = item.variant_id ? number(item.variant_id, 'SKU', 1) : null, product = item.product_id ? number(item.product_id, 'product', 1) : null;
        if (variant == null === (product == null) || ![
            variant,
            product
        ].filter((v)=>v != null).every(Number.isSafeInteger)) throw bad('Each rule needs one product or SKU');
        const quantity = number(item.min_quantity ?? 1, 'minimum quantity', 0.001);
        const fixed = item.fixed_price == null || item.fixed_price === '' ? null : number(item.fixed_price, 'fixed price');
        const percent = item.adjustment_percent == null || item.adjustment_percent === '' ? null : number(item.adjustment_percent, 'adjustment percent', -100, 10000);
        if (fixed == null === (percent == null)) throw bad('Choose fixed price or percentage adjustment');
        const key = `${variant}:${product}:${quantity}`;
        if (seen.has(key)) throw bad('Duplicate price tier');
        seen.add(key);
        return {
            variant_id: variant,
            product_id: product,
            min_quantity: quantity,
            fixed_price: fixed,
            adjustment_percent: percent
        };
    });
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const before = input.id ? await tx.get(`SELECT * FROM retail_price_lists WHERE id=?${lock}`, [
            input.id
        ]) : null;
        if (input.id && !before) throw bad('Price list not found');
        if (before) before.items = await tx.all('SELECT * FROM retail_price_list_items WHERE price_list_id=? ORDER BY id', [
            before.id
        ]);
        const group = input.customer_group_id || null;
        if (group && !await tx.get('SELECT id FROM retail_customer_groups WHERE id=? AND active=1', [
            group
        ])) throw bad('Choose an active customer group');
        const fields = [
            name,
            code,
            input.active === false || input.active === 0 ? 0 : 1,
            channel,
            group,
            priority,
            start,
            end
        ];
        let id = before?.id;
        if (id) await tx.run('UPDATE retail_price_lists SET name=?,code=?,active=?,channel=?,customer_group_id=?,priority=?,starts_at=?,ends_at=? WHERE id=?', [
            ...fields,
            id
        ]);
        else id = (await tx.run('INSERT INTO retail_price_lists(name,code,active,channel,customer_group_id,priority,starts_at,ends_at,created_by) VALUES (?,?,?,?,?,?,?,?,?)', [
            ...fields,
            actorId
        ])).lastInsertRowid;
        await tx.run('DELETE FROM retail_price_list_items WHERE price_list_id=?', [
            id
        ]);
        for (const item of items)await tx.run('INSERT INTO retail_price_list_items(price_list_id,variant_id,product_id,min_quantity,fixed_price,adjustment_percent) VALUES (?,?,?,?,?,?)', [
            id,
            item.variant_id,
            item.product_id,
            item.min_quantity,
            item.fixed_price,
            item.adjustment_percent
        ]);
        await auditPriceChange(tx, actorId, 'PRICE_LIST', id, before, {
            ...input,
            id,
            items
        }, input.reason);
        return {
            id
        };
    });
}
async function saveCustomerGroup(db, input, actorId) {
    const name = text(input.name, 'Group name'), code = text(input.code, 'Group code');
    if (![
        'retail',
        'wholesale'
    ].includes(input.pricing_mode)) throw bad('Choose retail or wholesale pricing');
    return db.transaction(async (tx)=>{
        const before = input.id ? await tx.get('SELECT * FROM retail_customer_groups WHERE id=?', [
            input.id
        ]) : null;
        if (input.id && !before) throw bad('Group not found');
        let id = before?.id;
        const args = [
            name,
            code,
            input.pricing_mode,
            input.active === false || input.active === 0 ? 0 : 1
        ];
        if (id) await tx.run('UPDATE retail_customer_groups SET name=?,code=?,pricing_mode=?,active=? WHERE id=?', [
            ...args,
            id
        ]);
        else id = (await tx.run('INSERT INTO retail_customer_groups(name,code,pricing_mode,active) VALUES (?,?,?,?)', args)).lastInsertRowid;
        await auditPriceChange(tx, actorId, 'CUSTOMER_GROUP', id, before, {
            ...input,
            id
        }, input.reason);
        return {
            id
        };
    });
}
async function assignCustomerGroup(db, input, actorId) {
    return db.transaction(async (tx)=>{
        const before = await tx.get('SELECT id,commercial_group_id FROM customers WHERE id=?', [
            input.customer_id
        ]);
        if (!before) throw bad('Customer not found');
        if (input.group_id && !await tx.get('SELECT id FROM retail_customer_groups WHERE id=? AND active=1', [
            input.group_id
        ])) throw bad('Group not found');
        await tx.run('UPDATE customers SET commercial_group_id=? WHERE id=?', [
            input.group_id || null,
            before.id
        ]);
        await auditPriceChange(tx, actorId, 'CUSTOMER_GROUP_ASSIGNMENT', before.id, before, {
            group_id: input.group_id || null
        }, input.reason);
        return {
            id: before.id
        };
    });
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-margin-policy.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "checkRetailMargins",
    ()=>checkRetailMargins,
    "saveMarginPolicy",
    ()=>saveMarginPolicy
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/inventory-money.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$price$2d$management$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-price-management.js [app-route] (ecmascript)");
;
;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
async function saveMarginPolicy(db, input, actorId) {
    const minimum = Number(input.minimum_percent);
    if (![
        'off',
        'warn',
        'manager'
    ].includes(input.mode) || !Number.isFinite(minimum) || minimum < 0 || minimum > 100) throw bad('Choose a valid margin policy');
    return db.transaction(async (tx)=>{
        const before = await tx.get('SELECT * FROM retail_margin_policy WHERE id=1');
        await tx.run('UPDATE retail_margin_policy SET mode=?,minimum_percent=? WHERE id=1', [
            input.mode,
            minimum
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$price$2d$management$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["auditPriceChange"])(tx, actorId, 'MARGIN_POLICY', 1, before, {
            mode: input.mode,
            minimum_percent: minimum
        }, input.reason);
        return {
            mode: input.mode,
            minimum_percent: minimum
        };
    });
}
async function checkRetailMargins(db, lines, { discount = 0, managerAuthorized = false, enforce = false } = {}) {
    const policy = await db.get('SELECT * FROM retail_margin_policy WHERE id=1');
    if (!policy || policy.mode === 'off') return [];
    const ids = [
        ...new Set(lines.map((line)=>line.variant_id))
    ];
    const costs = await db.all(`SELECT variant_id,quantity_on_hand,carrying_value FROM inventory_costs WHERE variant_id IN (${ids.map(()=>'?').join(',')})`, ids);
    const net = lines.map((line)=>Math.max(0, Number(line.net_amount))), total = net.reduce((a, b)=>a + b, 0);
    const shares = total > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$inventory$2d$money$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["allocateValue"])(Math.min(total, Math.max(0, Number(discount))), net) : net.map(()=>0);
    const warnings = [];
    lines.forEach((line, index)=>{
        const cost = costs.find((row)=>Number(row.variant_id) === Number(line.variant_id));
        if (!cost || Number(cost.quantity_on_hand) <= 0) return;
        const value = Number(cost.carrying_value) / Number(cost.quantity_on_hand) * Number(line.quantity), revenue = net[index] - shares[index];
        if (value > revenue * (1 - Number(policy.minimum_percent) / 100) + 0.000001) warnings.push({
            variant_id: line.variant_id,
            message: policy.mode === 'manager' ? 'Manager price authorization required by margin policy' : 'Below configured margin target',
            requires_manager: policy.mode === 'manager' && !managerAuthorized
        });
    });
    if (enforce && warnings.some((warning)=>warning.requires_manager)) throw bad('Manager price authorization required by margin policy', 403);
    return warnings;
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-sales.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/**
 * Retail sales: Barcode/Cart -> Held Sale -> Checkout -> Inventory deduction
 * (FEFO where batch-tracked) -> moving-average COGS -> accounting -> business
 * day -> receipt.
 *
 * ── STOCK SOURCE OF TRUTH ──────────────────────────────────────────────────
 * checkoutSale() calls lib/retail-inventory.js's issueStock() exclusively.
 *
 * ── ACCOUNTING ─────────────────────────────────────────────────────────────
 * One balanced journal per completed sale (source_type='retail_sale'):
 * Dr Cash/Bank/AR, Cr Sales Revenue, Cr VAT, plus Dr COGS(5080) / Cr Retail Inventory(1210)
 * for the cost side, in the SAME journal — COGS uses the moving-average cost
 * postMovement() already stamped on each SALE inventory_movement, never the
 * batch's original receipt cost and never the selling price.
 *
 * ── HOLD / RESUME ──────────────────────────────────────────────────────────
 * A HELD retail_sales row *is* the cart — no inventory or accounting effect
 * exists until checkoutSale() runs. It does not reserve stock (documented,
 * not pretended): two cashiers can both hold a cart against the last unit;
 * whichever completes checkout first gets it, the second's checkout rejects
 * on insufficient stock exactly like any other oversell attempt.
 */ __turbopack_context__.s([
    "cancelHeldSale",
    ()=>cancelHeldSale,
    "checkoutNewSale",
    ()=>checkoutNewSale,
    "checkoutSale",
    ()=>checkoutSale,
    "ensureRetailSalesSchema",
    ()=>ensureRetailSalesSchema,
    "getRetailSale",
    ()=>getRetailSale,
    "holdSale",
    ()=>holdSale,
    "listHeldSales",
    ()=>listHeldSales,
    "listRetailSales",
    ()=>listRetailSales,
    "quoteRetailSale",
    ()=>quoteRetailSale,
    "updateHeldSale",
    ()=>updateHeldSale
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/accounting.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-warranty.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$billing$2d$totals$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/billing-totals.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/payment-allocations.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/business-days.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/paginate.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-store-credit.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$promotions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-promotions.js [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-loyalty.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-pricing.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$margin$2d$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-margin-policy.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-serials.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-reservations.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/product-catalog.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$transaction$2d$scope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/transaction-scope.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/transaction-notifications.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
;
;
;
;
;
;
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
let ENSURED = false;
async function ensureRetailSalesSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailInventorySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureDocumentNumberSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_number TEXT UNIQUE,
    location_id INTEGER REFERENCES inventory_locations(id),
    customer_id INTEGER,
    cashier_id INTEGER,
    business_day_id INTEGER,
    status TEXT NOT NULL DEFAULT 'HELD',
    subtotal NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_reason TEXT,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    grand_total NUMERIC(14,2) NOT NULL DEFAULT 0,
    amount_paid NUMERIC(14,2) NOT NULL DEFAULT 0,
    amount_due NUMERIC(14,2) NOT NULL DEFAULT 0,
    cogs_total NUMERIC(14,2) NOT NULL DEFAULT 0,
    notes TEXT,
    idempotency_key TEXT UNIQUE,
    held_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sale_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_sale_id INTEGER NOT NULL REFERENCES retail_sales(id) ON DELETE CASCADE,
    variant_id INTEGER NOT NULL REFERENCES product_variants(id),
    sku_snapshot TEXT,
    product_name_snapshot TEXT NOT NULL,
    variant_name_snapshot TEXT,
    quantity NUMERIC(14,3) NOT NULL,
    unit_price NUMERIC(14,2) NOT NULL,
    list_price NUMERIC(14,2),
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    unit_cost NUMERIC(14,4),
    total_cost NUMERIC(14,2),
    notes TEXT
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sale_line_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_sale_line_id INTEGER NOT NULL REFERENCES retail_sale_lines(id) ON DELETE CASCADE,
    batch_id INTEGER NOT NULL REFERENCES inventory_batches(id),
    quantity NUMERIC(14,3) NOT NULL
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sale_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_sale_id INTEGER NOT NULL REFERENCES retail_sales(id) ON DELETE CASCADE,
    method TEXT NOT NULL,
    amount NUMERIC(14,2) NOT NULL,
    cash_tendered NUMERIC(14,2),
    change_given NUMERIC(14,2),
    reference TEXT,
    provider TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_credit_overrides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,retail_sale_id INTEGER NOT NULL UNIQUE,
    customer_id INTEGER NOT NULL,credit_amount NUMERIC(14,2) NOT NULL,
    exposure_before NUMERIC(14,2) NOT NULL,credit_limit NUMERIC(14,2) NOT NULL,
    reason TEXT NOT NULL,approved_by INTEGER NOT NULL,
    approved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_sale_audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_sale_id INTEGER NOT NULL REFERENCES retail_sales(id),
    event TEXT NOT NULL,
    actor_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_sales', 'channel', "TEXT NOT NULL DEFAULT 'retail_pos'");
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_sales', 'delivery_charge', 'NUMERIC(14,2) NOT NULL DEFAULT 0');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_sale_lines', 'serial_numbers_json', 'TEXT');
    ENSURED = true;
}
async function loadVariants(db, variantIds) {
    const rows = await db.all(`SELECT v.*, mi.name AS product_name, mi.id AS product_id
     FROM product_variants v JOIN products mi ON mi.id = v.product_id
     WHERE v.id IN (${variantIds.map(()=>'?').join(',')})`, variantIds);
    return new Map(rows.map((row)=>[
            Number(row.id),
            row
        ]));
}
/** Canonical price a line should sell at, ignoring any client-supplied price unless explicitly authorized. */ function resolveLinePrice(variant, requested, allowOverride) {
    const canonical = Number(variant.price ?? 0);
    if (allowOverride && requested != null && Number.isFinite(Number(requested)) && Number(requested) >= 0) {
        return {
            unitPrice: round2(Number(requested)),
            listPrice: canonical,
            overridden: round2(Number(requested)) !== canonical
        };
    }
    return {
        unitPrice: canonical,
        listPrice: canonical,
        overridden: false
    };
}
function computeLine({ variant, quantity, unitPrice, discountAmount = 0 }) {
    const qty = Number(quantity);
    if (!(qty > 0)) throw bad('Line quantity must be positive.');
    const discount = Math.max(0, Number(discountAmount) || 0);
    const gross = round2(unitPrice * qty);
    const net = round2(Math.max(0, gross - discount));
    return {
        variant_id: variant.id,
        sku_snapshot: variant.sku || null,
        product_name_snapshot: variant.product_name,
        variant_name_snapshot: variant.variant_name,
        quantity: qty,
        unit_price: unitPrice,
        list_price: variant.price != null ? Number(variant.price) : null,
        discount_amount: discount,
        net_amount: net
    };
}
/**
 * Build (or replace) a HELD sale's lines. Server always reloads each
 * variant's canonical price; a client-requested price is honored only when
 * `allowPriceOverride` is true (the API route gates that on
 * retail_sale.price_override before calling this).
 */ async function buildLines(db, rawLines, { allowPriceOverride = false, customerId = null, channel = 'retail_pos', at = new Date(), resolvedPrices = null } = {}) {
    const lines = [];
    const prices = new Map((resolvedPrices || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveRetailPrices"])(db, rawLines, {
        customerId,
        channel,
        at
    })).map((price)=>[
            price.variant_id,
            price
        ]));
    const variants = await loadVariants(db, [
        ...prices.keys()
    ]);
    for (const l of rawLines || []){
        const variantId = Number(l.variant_id ?? l.variantId);
        if (!variantId) throw bad('Every line needs a variant.');
        const variant = variants.get(variantId);
        if (!variant) throw bad(`Variant ${variantId} not found.`, 404);
        const resolution = prices.get(variantId);
        const { unitPrice, listPrice } = resolveLinePrice({
            ...variant,
            price: resolution.unit_price
        }, l.unit_price ?? l.unitPrice, allowPriceOverride && l.price_overridden !== false);
        const line = computeLine({
            variant: {
                ...variant,
                price: listPrice
            },
            quantity: l.quantity,
            unitPrice,
            // A held cart sends the cashier's line discount as manual_discount_amount.
            discountAmount: l.discount_amount ?? l.discountAmount ?? l.manual_discount_amount ?? 0
        });
        line.serial_numbers = [
            ...new Set((l.serialNumbers || l.serial_numbers || []).map((s)=>String(s).trim()).filter(Boolean))
        ];
        line.price_resolution = {
            ...resolution,
            unit_price: unitPrice,
            reason: unitPrice !== resolution.unit_price ? 'Authorized price override' : resolution.reason
        };
        lines.push(line);
    }
    if (!lines.length) throw bad('A sale needs at least one line.');
    return lines;
}
async function replaceLines(db, saleId, lines) {
    await db.run(`DELETE FROM retail_sale_lines WHERE retail_sale_id = ?`, [
        saleId
    ]);
    for (const l of lines){
        await db.run(`INSERT INTO retail_sale_lines
         (retail_sale_id, variant_id, sku_snapshot, product_name_snapshot, variant_name_snapshot,
          quantity, unit_price, list_price, discount_amount, net_amount, serial_numbers_json,price_explanation_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)`, [
            saleId,
            l.variant_id,
            l.sku_snapshot,
            l.product_name_snapshot,
            l.variant_name_snapshot,
            l.quantity,
            l.unit_price,
            l.list_price,
            l.discount_amount,
            l.net_amount,
            JSON.stringify(l.serial_numbers || []),
            JSON.stringify(l.price_resolution)
        ]);
    }
}
function sumHeaderTotals(lines, { discountAmount = 0, vatPercent = 0, deliveryFee = 0 } = {}) {
    const subtotal = round2(lines.reduce((s, l)=>s + l.net_amount, 0));
    const totals = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$billing$2d$totals$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["calculateBillTotals"])(subtotal, {
        discountAmount,
        vatPercent,
        deliveryFee
    });
    return {
        subtotal,
        discount: totals.discount,
        tax: round2(totals.tax),
        total: round2(totals.total),
        delivery_charge: round2(deliveryFee)
    };
}
async function getVatPercent(db) {
    const rows = await db.all(`SELECT setting_key, setting_value FROM system_settings`);
    const settings = {};
    for (const r of rows || [])settings[r.setting_key] = r.setting_value;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$billing$2d$totals$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseSettingsRates"])(settings).vatPercent;
}
async function quoteRetailSale(db, data, { allowDiscount = false, allowPriceOverride = false, channel = 'retail_pos', deliveryFee = 0 } = {}) {
    await ensureRetailSalesSchema(db);
    const priceContext = {
        customerId: data.customer_id,
        channel,
        at: new Date(),
        allowPriceOverride
    };
    const pricedLines = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["priceRetailLines"])(db, data.lines, priceContext);
    const promotion = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$promotions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["evaluateRetailPromotions"])(db, {
        channel,
        lines: pricedLines,
        couponCode: data.coupon_code,
        customerId: data.customer_id,
        allowBelowCost: allowPriceOverride
    });
    const lines = await buildLines(db, (data.lines || []).map((line, i)=>({
            ...line,
            discount_amount: (promotion.lineDiscounts.get(i) ?? 0) + (allowDiscount ? Math.max(0, Number(line.manual_discount_amount) || 0) : 0)
        })), {
        allowPriceOverride,
        ...priceContext,
        resolvedPrices: pricedLines.map((line)=>line.price_resolution)
    });
    const vatPercent = await getVatPercent(db);
    const discount = allowDiscount ? Number(data.discount_amount || 0) : 0;
    const before = sumHeaderTotals(lines, {
        discountAmount: discount,
        vatPercent
    });
    const redemption = data.redeem_loyalty_points > 0 ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteRedemption"])(db, {
        customerId: data.customer_id,
        points: data.redeem_loyalty_points,
        saleTotal: before.total
    }) : {
        points: 0,
        value: 0
    };
    const location = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db);
    const stock = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSellableStockBulk"])(db, lines.map((line)=>line.variant_id), {
        locationId: location?.id
    });
    const quantities = new Map();
    for (const line of lines)quantities.set(line.variant_id, (quantities.get(line.variant_id) || 0) + Number(line.quantity));
    const conflicts = [];
    const stock_conflicts = [];
    for (const [variantId, quantity] of quantities)if (quantity > Number(stock[variantId] || 0)) {
        const available = Number(stock[variantId] || 0);
        const line = lines.find((item)=>Number(item.variant_id) === Number(variantId));
        stock_conflicts.push({
            variant_id: variantId,
            product_name: line?.product_name_snapshot,
            variant_name: line?.variant_name_snapshot,
            sku: line?.sku_snapshot,
            requested: quantity,
            available
        });
        conflicts.push(`${line?.product_name_snapshot || 'Product'}${line?.variant_name_snapshot ? ` · ${line.variant_name_snapshot}` : ''}: ${quantity} requested, ${available} available at this location.`);
    }
    const serials = lines.flatMap((line)=>line.serial_numbers || []);
    if (new Set(serials).size !== serials.length) conflicts.push('A serial number is selected more than once.');
    if (serials.length) {
        const available = await db.all(`SELECT serial_number,variant_id FROM inventory_serials WHERE status='IN_STOCK' AND location_id=? AND serial_number IN (${serials.map(()=>'?').join(',')})`, [
            location?.id,
            ...serials
        ]);
        for (const line of lines)for (const serial of line.serial_numbers || [])if (!available.some((s)=>s.serial_number === serial && Number(s.variant_id) === Number(line.variant_id))) conflicts.push(`Serial ${serial} is no longer available. Select a replacement.`);
    }
    return {
        ...sumHeaderTotals(lines, {
            discountAmount: round2(discount + redemption.value),
            vatPercent,
            deliveryFee
        }),
        conflicts,
        stock_conflicts,
        promoDiscount: round2([
            ...promotion.lineDiscounts.values()
        ].reduce((sum, amount)=>sum + Number(amount || 0), 0)),
        lineDiscount: allowDiscount ? round2((data.lines || []).reduce((sum, line)=>sum + Math.max(0, Number(line.manual_discount_amount) || 0), 0)) : 0,
        loyaltyDiscount: redemption.value,
        margin_warnings: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$margin$2d$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["checkRetailMargins"])(db, lines, {
            discount: round2(discount + redemption.value),
            managerAuthorized: allowPriceOverride
        }),
        line_totals: lines.map((line)=>({
                variant_id: line.variant_id,
                quantity: line.quantity,
                discount_amount: line.discount_amount,
                net_amount: line.net_amount
            })),
        pricing: lines.map((line)=>line.price_resolution),
        applied_promotions: promotion.appliedPromotions
    };
}
async function holdSale(db, data) {
    await ensureRetailSalesSchema(db);
    const lines = await buildLines(db, data.lines, {
        allowPriceOverride: Boolean(data.allowPriceOverride),
        customerId: data.customer_id ?? data.customerId,
        channel: data.channel || 'retail_pos'
    });
    const locationId = data.location_id || data.locationId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db))?.id;
    return db.transaction(async (tx)=>{
        const result = await tx.run(`INSERT INTO retail_sales (location_id, customer_id, cashier_id, status, notes)
       VALUES (?, ?, ?, 'HELD', ?)`, [
            locationId,
            data.customer_id ?? data.customerId ?? null,
            data.cashier_id ?? data.cashierId ?? null,
            data.notes || null
        ]);
        const saleId = result.lastInsertRowid;
        await replaceLines(tx, saleId, lines);
        const vatPercent = await getVatPercent(tx);
        const totals = sumHeaderTotals(lines, {
            discountAmount: data.discount_amount ?? data.discountAmount ?? 0,
            vatPercent
        });
        await tx.run(`UPDATE retail_sales SET subtotal = ?, discount_amount = ?, tax_amount = ?, grand_total = ?, amount_due = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            totals.subtotal,
            totals.discount,
            totals.tax,
            totals.total,
            totals.total,
            saleId
        ]);
        return getRetailSale(tx, saleId);
    });
}
async function updateHeldSale(db, id, data) {
    await ensureRetailSalesSchema(db);
    return db.transaction(async (tx)=>{
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id = ?`, [
            id
        ]);
        if (!sale) throw bad('Sale not found.', 404);
        if (sale.status !== 'HELD') throw bad(`Cannot edit a sale in status ${sale.status}.`, 409);
        const lines = await buildLines(tx, data.lines, {
            allowPriceOverride: Boolean(data.allowPriceOverride),
            customerId: data.customer_id ?? data.customerId ?? sale.customer_id
        });
        await replaceLines(tx, id, lines);
        const vatPercent = await getVatPercent(tx);
        const totals = sumHeaderTotals(lines, {
            discountAmount: data.discount_amount ?? data.discountAmount ?? sale.discount_amount,
            vatPercent
        });
        await tx.run(`UPDATE retail_sales
       SET customer_id = ?, notes = ?, subtotal = ?, discount_amount = ?, tax_amount = ?, grand_total = ?, amount_due = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`, [
            data.customer_id ?? data.customerId ?? sale.customer_id,
            data.notes ?? sale.notes,
            totals.subtotal,
            totals.discount,
            totals.tax,
            totals.total,
            totals.total,
            id
        ]);
        return getRetailSale(tx, id);
    });
}
async function cancelHeldSale(db, id) {
    await ensureRetailSalesSchema(db);
    return db.transaction(async (tx)=>{
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id = ?`, [
            id
        ]);
        if (!sale) throw bad('Sale not found.', 404);
        if (sale.status !== 'HELD') throw bad(`Cannot cancel a sale in status ${sale.status}.`, 409);
        await tx.run(`UPDATE retail_sales SET status = 'CANCELLED', cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            id
        ]);
        return getRetailSale(tx, id);
    });
}
async function listHeldSales(db, { cashierId = null, page = 1, pageSize = 40 } = {}) {
    await ensureRetailSalesSchema(db);
    return db.all(`SELECT s.*, c.name AS customer_name, u.full_name AS cashier_name,
      (SELECT SUM(quantity) FROM retail_sale_lines l WHERE l.retail_sale_id=s.id) AS item_count
      FROM retail_sales s LEFT JOIN customers c ON c.id=s.customer_id LEFT JOIN users u ON u.id=s.cashier_id
      WHERE s.status = 'HELD' ${cashierId ? 'AND s.cashier_id = ?' : ''} ORDER BY s.held_at DESC,s.id DESC LIMIT ? OFFSET ?`, [
        ...cashierId ? [
            cashierId
        ] : [],
        Math.min(100, Math.max(1, Number(pageSize) || 40)),
        (Math.max(1, Number(page) || 1) - 1) * Math.min(100, Math.max(1, Number(pageSize) || 40))
    ]);
}
async function getRetailSale(db, id) {
    await ensureRetailSalesSchema(db);
    const sale = await db.get(`SELECT s.*, u.full_name AS cashier_name, c.name AS customer_name, c.phone AS customer_phone
     FROM retail_sales s
     LEFT JOIN users u ON u.id = s.cashier_id
     LEFT JOIN customers c ON c.id = s.customer_id
     WHERE s.id = ?`, [
        id
    ]);
    if (!sale) return null;
    const lines = await db.all(`SELECT * FROM retail_sale_lines WHERE retail_sale_id = ? ORDER BY id`, [
        id
    ]);
    const batches = await db.all(`SELECT b.* FROM retail_sale_line_batches b JOIN retail_sale_lines l ON l.id=b.retail_sale_line_id WHERE l.retail_sale_id=? ORDER BY b.id`, [
        id
    ]);
    for (const line of lines){
        try {
            line.serial_numbers = JSON.parse(line.serial_numbers_json || '[]');
        } catch  {
            line.serial_numbers = [];
        }
        line.batches = batches.filter((batch)=>Number(batch.retail_sale_line_id) === Number(line.id));
    }
    const payments = await db.all(`SELECT * FROM retail_sale_payments WHERE retail_sale_id = ? ORDER BY id`, [
        id
    ]);
    const creditOverride = await db.get(`SELECT o.credit_amount,o.exposure_before,o.credit_limit,o.reason,o.approved_at,
    u.full_name AS approved_by_name FROM retail_credit_overrides o LEFT JOIN users u ON u.id=o.approved_by
    WHERE o.retail_sale_id=?`, [
        id
    ]);
    return {
        ...sale,
        lines,
        payments,
        credit_override: creditOverride || null
    };
}
/**
 * One balanced journal for a completed sale: Dr each payment account (Cash
 * tagged to the drawer, Bank for every digital method — this app already
 * consolidated card/QR/eSewa/Khalti/Fonepay onto the Primary Bank asset, see
 * lib/accounting.js's consolidateOnlineToPrimaryBank — Accounts Receivable
 * for credit), Cr Sales Revenue, Cr VAT; then Dr COGS / Cr Retail Inventory
 * for the cost side. source_type='retail_sale' (not 'bill').
 */ async function postRetailSaleJournal(db, { saleId, entryDate, businessDayId, createdBy, payments, storeCreditAmount = 0, taxAmount, subtotalAfterDiscount, cogsTotal, customerId }) {
    const drawerId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentDrawerId"])(db);
    const bankAccountId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["primaryBankAccountId"])(db);
    const lines = payments.map((p)=>{
        const code = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paymentAccountCode"])(p.method); // 'cash'->1010, 'online'->1020, 'credit'->1300 (AR)
        return {
            code,
            debit: p.amount,
            credit: 0,
            drawer_id: code === '1010' ? drawerId : null,
            bank_account_id: code === '1020' ? bankAccountId : null,
            customer_id: code === '1300' ? customerId || null : null,
            memo: `${p.method} payment`
        };
    });
    const scAmount = round2(Math.max(0, storeCreditAmount));
    if (scAmount > 0.005) {
        lines.push({
            code: '2030',
            debit: scAmount,
            credit: 0,
            customer_id: customerId || null,
            memo: 'Store credit redeemed'
        });
    }
    const tax = round2(Math.max(0, taxAmount));
    // subtotalAfterDiscount is already tax-EXCLUSIVE net revenue (checkoutSale
    // passes totals.subtotal - totals.discount, computed separately from tax
    // by calculateBillTotals) — do not subtract tax again here. This was a
    // real bug: dormant while every test used vatPercent=0, surfaced by
    // Phase 5's historical-tax-reversal test actually exercising VAT > 0.
    lines.push({
        code: '4010',
        debit: 0,
        credit: subtotalAfterDiscount,
        memo: 'Retail sales revenue'
    });
    if (tax > 0.005) lines.push({
        code: '2020',
        debit: 0,
        credit: tax,
        memo: 'Output VAT / tax payable'
    });
    if (cogsTotal > 0.005) {
        lines.push({
            code: '5080',
            debit: cogsTotal,
            credit: 0,
            memo: 'Cost of goods sold'
        });
        lines.push({
            code: '1210',
            debit: 0,
            credit: cogsTotal,
            memo: 'Retail inventory sold'
        });
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$accounting$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["postJournal"])(db, {
        entry_date: entryDate,
        memo: `Retail sale`,
        source_type: 'retail_sale',
        source_id: saleId,
        created_by: createdBy,
        business_day_id: businessDayId,
        lines
    });
}
async function checkoutSale(db, id, opts = {}) {
    const { payments: rawPayments = [], discountAmount, discountReason, customerId: requestedCustomerId, cashierId = null, allowPriceOverride = false, allowCredit = false, allowDiscount = false, allowCreditOverride = false, creditOverrideReason = null, idempotencyKey = null } = opts;
    await ensureRetailSalesSchema(db);
    if (idempotencyKey) {
        const existing = await db.get(`SELECT id FROM retail_sales WHERE idempotency_key = ? AND status = 'COMPLETED'`, [
            idempotencyKey
        ]);
        if (existing) return getRetailSale(db, existing.id);
    }
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const sale = await tx.get(`SELECT * FROM retail_sales WHERE id = ?${lock}`, [
            id
        ]);
        if (!sale) throw bad('Sale not found.', 404);
        if (sale.status === 'COMPLETED') return getRetailSale(tx, id); // idempotent replay by sale id too
        if (sale.status !== 'HELD') throw bad(`Cannot check out a sale in status ${sale.status}.`, 409);
        const customerId = requestedCustomerId === undefined ? sale.customer_id : requestedCustomerId;
        const existingLines = await tx.all(`SELECT * FROM retail_sale_lines WHERE retail_sale_id = ?`, [
            id
        ]);
        if (!existingLines.length) throw bad('This sale has no lines.', 409);
        // Reload every variant fresh — never trust a stale HELD-time price snapshot
        // either. A price override must be re-affirmed here (opts.lines +
        // allowPriceOverride), not carried in from whatever was HELD earlier.
        const sourceLines = opts.lines?.length ? opts.lines : existingLines.map((l)=>{
            let serialNumbers = [];
            try {
                serialNumbers = JSON.parse(l.serial_numbers_json || '[]');
            } catch  {}
            return {
                variantId: l.variant_id,
                quantity: l.quantity,
                discountAmount: l.discount_amount,
                serialNumbers
            };
        });
        // Promotions are re-evaluated fresh at checkout, authoritative (never
        // trusted from whatever was computed when the cart was HELD, same
        // boundary as price/discount below). line.discount_amount here means
        // "system-applied promotion discount" — the separate header
        // discountAmount below remains the cashier's own discretionary discount.
        const priceContext = {
            customerId,
            channel: opts.channel || 'retail_pos',
            at: new Date(),
            allowPriceOverride
        };
        const pricedLines = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["priceRetailLines"])(tx, sourceLines, priceContext);
        const promoResult = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$promotions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["evaluateRetailPromotions"])(tx, {
            channel: priceContext.channel,
            lines: pricedLines,
            couponCode: opts.couponCode,
            customerId,
            allowBelowCost: opts.allowPriceOverride
        });
        const sourceLinesWithPromo = sourceLines.map((l, i)=>({
                ...l,
                discount_amount: (promoResult.lineDiscounts.get(i) ?? 0) + (allowDiscount ? Math.max(0, Number(l.manual_discount_amount) || 0) : 0),
                discountAmount: undefined
            }));
        const refreshedLines = await buildLines(tx, sourceLinesWithPromo, {
            allowPriceOverride,
            ...priceContext,
            resolvedPrices: pricedLines.map((line)=>line.price_resolution)
        });
        await replaceLines(tx, id, refreshedLines);
        const vatPercent = await getVatPercent(tx);
        let finalDiscount = discountAmount != null ? Number(discountAmount) : Number(sale.discount_amount || 0);
        // Re-affirmed here, not trusted from HELD state — same boundary as allowPriceOverride.
        if (finalDiscount > 0.005 && !allowDiscount) finalDiscount = 0;
        // Staff checkouts pass `discountApproval`: a hand-given discount (header plus
        // line) above the limit needs a manager or owner. Promotions don't count.
        if (opts.discountApproval && allowDiscount) {
            const { approverId = null, limitPercent = 0 } = opts.discountApproval;
            const manual = round2(finalDiscount + sourceLines.reduce((s, l)=>s + Math.max(0, Number(l.manual_discount_amount) || 0), 0));
            const limit = round2(refreshedLines.reduce((s, l)=>s + Number(l.unit_price) * Number(l.quantity), 0) * limitPercent / 100);
            if (manual > limit + 0.005) {
                if (!approverId) {
                    throw Object.assign(bad(`A discount over ${limitPercent}% (Rs ${limit.toFixed(2)}) needs a manager or owner PIN.`, 403), {
                        code: 'discount_approval_required',
                        limitPercent
                    });
                }
                await tx.run("INSERT INTO retail_sale_audit (retail_sale_id, event, actor_id) VALUES (?, 'DISCOUNT_APPROVED', ?)", [
                    id,
                    approverId
                ]);
            }
        }
        // Loyalty redemption is folded into the header discount, not a payment
        // method — see lib/retail-loyalty.js's file header for why (no liability
        // account backs it, unlike store credit). Quoted against the total
        // BEFORE redemption (a max-redemption-percent cap needs the pre-discount
        // figure), then applied as an additional discount.
        let loyaltyRedemption = {
            points: 0,
            value: 0
        };
        if (opts.redeemLoyaltyPoints > 0) {
            if (!customerId) throw bad('Loyalty redemption requires an identified customer.', 400);
            const totalsBeforeLoyalty = sumHeaderTotals(refreshedLines, {
                discountAmount: finalDiscount,
                vatPercent
            });
            loyaltyRedemption = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteRedemption"])(tx, {
                customerId,
                points: opts.redeemLoyaltyPoints,
                saleTotal: totalsBeforeLoyalty.total
            });
            finalDiscount = round2(finalDiscount + loyaltyRedemption.value);
        }
        const deliveryFee = Number(opts.deliveryFee || 0);
        if (!Number.isFinite(deliveryFee) || deliveryFee < 0 || deliveryFee > 999999) throw bad('Invalid delivery charge');
        const totals = sumHeaderTotals(refreshedLines, {
            discountAmount: finalDiscount,
            vatPercent,
            deliveryFee
        });
        if (opts.expectedTotal != null && round2(opts.expectedTotal) !== totals.total) throw bad('The order price changed. Customer approval of a new quote is required.', 409);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$margin$2d$policy$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["checkRetailMargins"])(tx, refreshedLines, {
            discount: finalDiscount,
            managerAuthorized: allowPriceOverride,
            enforce: true
        });
        // Store credit is validated/settled separately from validateAllocations()
        // (the 99 Shop-shared helper whose method allowlist is cash/online/credit
        // only) — split it out, redeem it against the customer's real balance
        // (an atomic, row-locked check inside redeemStoreCredit), and let
        // validateAllocations cover only whatever's left.
        const storeCreditEntries = (rawPayments || []).filter((p)=>String(p.method).toLowerCase() === 'store_credit');
        const storeCreditTotal = round2(storeCreditEntries.reduce((s, p)=>s + (Number(p.amount) || 0), 0));
        if (storeCreditTotal > 0 && !customerId) throw bad('Store credit requires an identified customer.', 400);
        if (storeCreditTotal > totals.total + 0.005) throw bad('Store credit allocation cannot exceed the sale total.', 400);
        const remainingAfterStoreCredit = round2(totals.total - storeCreditTotal);
        const otherPayments = (rawPayments || []).filter((p)=>String(p.method).toLowerCase() !== 'store_credit');
        // validateAllocations enforces sum(allocations) === remaining exactly
        // (and, for a 'credit' allocation, that allowCredit + an identified,
        // non-blacklisted customer are both present) — nothing further to check here.
        const checkoutCustomer = customerId ? await tx.get(`SELECT id,is_blacklisted,credit_limit FROM customers WHERE id=?${lock}`, [
            customerId
        ]) : null;
        const allocations = remainingAfterStoreCredit > 0.005 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateAllocations"])(otherPayments, remainingAfterStoreCredit, {
            customer: checkoutCustomer,
            allowCredit
        }) : [];
        const paidCents = allocations.filter((a)=>a.method !== 'credit').reduce((s, a)=>s + a.cents, 0) + Math.round(storeCreditTotal * 100);
        const creditCents = allocations.filter((a)=>a.method === 'credit').reduce((s, a)=>s + a.cents, 0);
        let creditOverride = null;
        if (creditCents > 0 && Number(checkoutCustomer?.credit_limit) > 0) {
            // The customer row is locked above, so two checkouts cannot both approve
            // an exposure based on the same prior total.
            const due = await tx.get(`SELECT COALESCE(SUM(amount_due),0) AS amount FROM retail_sales
        WHERE customer_id=? AND status='COMPLETED'`, [
                customerId
            ]);
            const exposure = round2(due.amount);
            const creditAmount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fromCents"])(creditCents);
            const limit = round2(checkoutCustomer.credit_limit);
            if (exposure + creditAmount > limit + 0.005) {
                const reason = String(creditOverrideReason || '').trim();
                if (!allowCreditOverride || reason.length < 8) throw Object.assign(new Error(`This sale would exceed the customer credit limit by Rs ${round2(exposure + creditAmount - limit).toFixed(2)}. A Manager or Owner must enter an override reason.`), {
                    status: 409,
                    code: 'credit_limit_exceeded',
                    exposure,
                    creditLimit: limit,
                    creditAmount
                });
                creditOverride = {
                    exposure,
                    creditAmount,
                    limit,
                    reason: reason.slice(0, 500)
                };
            }
        }
        const businessDayId = sale.business_day_id || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$business$2d$days$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["currentBusinessDayId"])(tx, {
            required: true
        });
        const locationId = sale.location_id || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx))?.id;
        // Deduct inventory line by line — FEFO for batch-tracked variants, exact
        // variant for NONE. issueStock rejects insufficient (incl. expired-excluded)
        // stock outright; nothing partial is left behind because the whole thing
        // is one transaction.
        const finalLines = await tx.all(`SELECT * FROM retail_sale_lines WHERE retail_sale_id = ? ORDER BY id`, [
            id
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, finalLines.map((line)=>line.variant_id), locationId);
        let cogsTotal = 0;
        for(let i = 0; i < finalLines.length; i++){
            const line = finalLines[i];
            const variant = await tx.get(`SELECT tracking_mode FROM product_variants WHERE id = ?`, [
                line.variant_id
            ]);
            // Respects active online-order reservations — a unit reserved by a
            // confirmed online order is not available for a POS sale to also take.
            // See lib/retail-reservations.js's file header for how this and
            // confirmOrder() serialize against each other without touching issueStock.
            const availableToSell = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAvailableToSell"])(tx, line.variant_id, locationId);
            if (Number(line.quantity) > availableToSell + 0.0005) {
                throw Object.assign(new Error(`"${line.product_name_snapshot}" has ${availableToSell} available to sell (some units are reserved for online orders) — cannot sell ${line.quantity}.`), {
                    status: 409,
                    code: 'insufficient_stock'
                });
            }
            let applied;
            if (variant?.tracking_mode === 'serial') {
                // Exact serials, never FEFO/"any unit" — the cart line must name
                // exactly `quantity` serial numbers for a serial-tracked variant.
                const serialNumbers = sourceLines[i]?.serialNumbers || sourceLines[i]?.serial_numbers || [];
                if (serialNumbers.length !== Number(line.quantity)) {
                    throw bad(`"${line.product_name_snapshot}" is serial-tracked — select exactly ${Number(line.quantity)} serial number(s), got ${serialNumbers.length}.`, 400);
                }
                const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$serials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["allocateSerialsForSale"])(tx, {
                    variantId: line.variant_id,
                    locationId,
                    serialNumbers,
                    saleLineId: line.id,
                    referenceId: line.id,
                    businessDayId,
                    createdBy: cashierId,
                    reason: `Sale ${sale.sale_number || '#' + sale.id}`
                });
                applied = result.applied;
            } else {
                applied = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["issueStock"])(tx, {
                    variantId: line.variant_id,
                    locationId,
                    quantity: line.quantity,
                    movementType: 'SALE',
                    referenceType: 'retail_sale_line',
                    referenceId: line.id,
                    reason: `Sale ${sale.sale_number || '#' + sale.id}`,
                    businessDayId,
                    createdBy: cashierId
                });
            }
            let lineCost = 0;
            for (const a of applied){
                const qty = Math.abs(Number(a.movement.quantity));
                lineCost = round2(lineCost + Number(a.movement.total_cost || 0));
                if (a.movement.batch_id) {
                    await tx.run(`INSERT INTO retail_sale_line_batches (retail_sale_line_id, batch_id, quantity) VALUES (?, ?, ?)`, [
                        line.id,
                        a.movement.batch_id,
                        qty
                    ]);
                }
            }
            await tx.run(`UPDATE retail_sale_lines SET unit_cost = ?, total_cost = ? WHERE id = ?`, [
                line.quantity > 0 ? lineCost / line.quantity : 0,
                lineCost,
                line.id
            ]);
            cogsTotal = round2(cogsTotal + lineCost);
        }
        for (const a of allocations){
            await tx.run(`INSERT INTO retail_sale_payments (retail_sale_id, method, amount, cash_tendered, change_given, reference, provider)
         VALUES (?, ?, ?, ?, ?, ?, ?)`, [
                id,
                a.method,
                a.amount,
                a.cashTenderedCents ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fromCents"])(a.cashTenderedCents) : null,
                a.cashTenderedCents ? round2((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fromCents"])(a.cashTenderedCents) - a.amount) : null,
                a.reference,
                a.provider
            ]);
        }
        if (storeCreditTotal > 0.005) {
            // Ledger + atomic balance check/lock only — this function never posts its
            // own journal (see its doc comment); the Dr 2030 leg is added below,
            // inside this sale's own compound journal.
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["redeemStoreCredit"])(tx, {
                customerId,
                amount: storeCreditTotal,
                sourceType: 'retail_sale',
                sourceId: id,
                reason: `Redeemed at checkout — sale #${id}`,
                createdBy: cashierId
            });
            await tx.run(`INSERT INTO retail_sale_payments (retail_sale_id, method, amount) VALUES (?, 'store_credit', ?)`, [
                id,
                storeCreditTotal
            ]);
        }
        if (promoResult.appliedPromotions.length) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$promotions$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["recordRetailPromotionRedemptions"])(tx, {
                appliedPromotions: promoResult.appliedPromotions,
                retailSaleId: id,
                customerPhone: promoResult.phone,
                channel: priceContext.channel
            });
        }
        if (loyaltyRedemption.points > 0) {
            // Ledger only, no journal leg — see file header of lib/retail-loyalty.js.
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["redeemPoints"])(tx, {
                customerId,
                points: loyaltyRedemption.points,
                sourceType: 'retail_sale',
                sourceId: id,
                reason: `Redeemed at checkout — sale #${id}`,
                createdBy: cashierId
            });
        }
        // Earned on the FINAL net subtotal — after promotions, manual discount
        // and loyalty redemption all reduced it — never on gross.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["earnPointsForSale"])(tx, {
            customerId,
            netAmount: round2(totals.subtotal - totals.discount),
            sourceType: 'retail_sale',
            sourceId: id,
            createdBy: cashierId
        });
        const saleNumber = sale.sale_number || await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'retail_sale',
            prefix: 'INV'
        });
        await postRetailSaleJournal(tx, {
            saleId: id,
            entryDate: null,
            businessDayId,
            createdBy: cashierId,
            payments: allocations.map((a)=>({
                    method: a.method,
                    amount: a.amount
                })),
            storeCreditAmount: storeCreditTotal,
            taxAmount: totals.tax,
            subtotalAfterDiscount: round2(totals.subtotal - totals.discount + deliveryFee),
            cogsTotal,
            customerId
        });
        await tx.run(`UPDATE retail_sales
       SET sale_number = ?, status = 'COMPLETED', customer_id = ?, cashier_id = ?, business_day_id = ?,
           subtotal = ?, discount_amount = ?, discount_reason = ?, tax_amount = ?, grand_total = ?,
           amount_paid = ?, amount_due = ?, cogs_total = ?, idempotency_key = ?, completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`, [
            saleNumber,
            customerId,
            cashierId ?? sale.cashier_id,
            businessDayId,
            totals.subtotal,
            totals.discount,
            discountReason ?? sale.discount_reason,
            totals.tax,
            totals.total,
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fromCents"])(paidCents),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$payment$2d$allocations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fromCents"])(creditCents),
            cogsTotal,
            idempotencyKey,
            id
        ]);
        await tx.run('UPDATE retail_sales SET channel=?,delivery_charge=? WHERE id=?', [
            priceContext.channel,
            deliveryFee,
            id
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$warranty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["snapshotSaleWarranty"])(tx, id);
        if (creditOverride) {
            await tx.run(`INSERT INTO retail_credit_overrides
        (retail_sale_id,customer_id,credit_amount,exposure_before,credit_limit,reason,approved_by)
        VALUES (?,?,?,?,?,?,?)`, [
                id,
                customerId,
                creditOverride.creditAmount,
                creditOverride.exposure,
                creditOverride.limit,
                creditOverride.reason,
                cashierId
            ]);
        }
        // Outbox row in this transaction: it exists only if the sale commits.
        // Exchanges pass notify:false and report the net movement themselves.
        if (opts.notify !== false) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["notifySale"])(tx, {
                saleId: id,
                saleNumber,
                channel: priceContext.channel,
                payments: allocations,
                storeCreditAmount: storeCreditTotal,
                totalAmount: totals.total,
                cashierId: cashierId ?? sale.cashier_id
            });
        }
        // Synchronisation outbox (no-op on a standalone server). Unlike the
        // notification it is recorded for every sale, exchanges included.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["captureDocument"])(tx, 'retail_sale.completed', 'retail_sale', id);
        return getRetailSale(tx, id);
    });
}
async function checkoutNewSale(db, holdData, opts = {}) {
    await ensureRetailSalesSchema(db);
    if (opts.idempotencyKey) {
        const existing = await db.get(`SELECT id FROM retail_sales WHERE idempotency_key = ? AND status = 'COMPLETED'`, [
            opts.idempotencyKey
        ]);
        if (existing) return getRetailSale(db, existing.id);
    }
    return db.transaction(async (raw)=>{
        const tx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$transaction$2d$scope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["transactionScope"])(raw);
        const held = await holdSale(tx, holdData);
        return checkoutSale(tx, held.id, opts);
    });
}
const RETAIL_SALE_SORTS = {
    completed_at: 's.completed_at',
    sale_number: 's.sale_number',
    grand_total: 's.grand_total',
    status: 's.status'
};
const RETAIL_SALE_SEARCH_COLUMNS = [
    's.sale_number',
    'c.name',
    'c.phone',
    'u.full_name'
];
async function listRetailSales(db, { status = null, cashierId = null, customerId = null, businessDayId = null, paymentMethod = null, from = null, to = null, minAmount = null, maxAmount = null, page = 1, pageSize = 50, exportAll = false, sort = '', dir = 'DESC', search = '' } = {}) {
    await ensureRetailSalesSchema(db);
    const voidExists = "EXISTS (SELECT 1 FROM retail_sale_audit a WHERE a.retail_sale_id = s.id AND a.event = 'VOIDED')";
    const conditions = [
        "s.status <> 'HELD'"
    ]; // history = completed/cancelled, not in-progress carts
    const params = [];
    if (status === 'VOIDED') {
        conditions.push(voidExists);
    } else if (status === 'COMPLETED') {
        conditions.push("s.status = 'COMPLETED'");
        conditions.push(`NOT ${voidExists}`);
    } else if (status) {
        conditions.push('s.status = ?');
        params.push(status);
    }
    if (cashierId) {
        conditions.push('s.cashier_id = ?');
        params.push(cashierId);
    }
    if (customerId) {
        conditions.push('s.customer_id = ?');
        params.push(customerId);
    }
    if (businessDayId) {
        conditions.push('s.business_day_id = ?');
        params.push(businessDayId);
    }
    if (from) {
        conditions.push('s.completed_at >= ?');
        params.push(from);
    }
    if (to) {
        conditions.push('s.completed_at <= ?');
        params.push(`${to} 23:59:59`);
    }
    if (minAmount != null && minAmount !== '' && Number.isFinite(Number(minAmount)) && Number(minAmount) >= 0) {
        conditions.push('s.grand_total >= ?');
        params.push(Number(minAmount));
    }
    if (maxAmount != null && maxAmount !== '' && Number.isFinite(Number(maxAmount)) && Number(maxAmount) >= 0) {
        conditions.push('s.grand_total <= ?');
        params.push(Number(maxAmount));
    }
    if (paymentMethod) {
        conditions.push('EXISTS (SELECT 1 FROM retail_sale_payments p WHERE p.retail_sale_id = s.id AND p.method = ?)');
        params.push(paymentMethod);
    }
    const searchClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildSearch"])(search, RETAIL_SALE_SEARCH_COLUMNS);
    if (searchClause.clause) {
        const barcode = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["findByBarcode"])(db, search);
        const lineTerms = [
            `lower(COALESCE(sl.sku_snapshot,'')) LIKE ?`
        ];
        const lineParams = [
            `%${search.toLowerCase()}%`
        ];
        if (barcode?.variantId) {
            lineTerms.push('sl.variant_id=?');
            lineParams.push(barcode.variantId);
        } else if (barcode?.productId) {
            lineTerms.push('sl.variant_id IN (SELECT id FROM product_variants WHERE product_id=?)');
            lineParams.push(barcode.productId);
        }
        conditions.push(`(${searchClause.clause} OR EXISTS (SELECT 1 FROM retail_sale_lines sl WHERE sl.retail_sale_id=s.id AND (${lineTerms.join(' OR ')})))`);
        params.push(...searchClause.params, ...lineParams);
    }
    const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["paginateQuery"])(db, {
        columns: `s.*, u.full_name AS cashier_name, c.name AS customer_name, CASE WHEN ${voidExists} THEN 1 ELSE 0 END AS is_voided`,
        from: `retail_sales s LEFT JOIN users u ON u.id = s.cashier_id LEFT JOIN customers c ON c.id = s.customer_id`,
        where: conditions.join(' AND '),
        params,
        orderBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$paginate$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveOrderBy"])(sort, dir, RETAIL_SALE_SORTS, 'completed_at', 's.id'),
        page,
        pageSize,
        exportAll
    });
    result.rows = (result.rows || []).map((row)=>({
            ...row,
            is_voided: !!Number(row.is_voided)
        }));
    return result;
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/retail-public-price.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "publicPrice",
    ()=>publicPrice,
    "quoteFingerprint",
    ()=>quoteFingerprint
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
function publicPrice(price) {
    return price ? {
        unit_price: Number(price.unit_price),
        reason: 'Online price'
    } : null;
}
function quoteFingerprint(quote) {
    const prices = quote.pricing || quote.lines.map((line)=>({
            ...line.price,
            ...line
        }));
    return (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(JSON.stringify({
        lines: prices.map((line)=>[
                Number(line.variant_id),
                Number(line.quantity),
                Number(line.unit_price ?? line.price?.unit_price)
            ]).sort((a, b)=>a[0] - b[0]),
        subtotal: Number(quote.subtotal),
        discount: Number(quote.discount),
        tax: Number(quote.tax),
        delivery: Number(quote.delivery_charge || 0),
        total: Number(quote.total)
    })).digest('hex');
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-online-orders.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/** Online orders orchestrate canonical quote, reservations and sale posting in one transaction. */ __turbopack_context__.s([
    "ORDER_SOURCES",
    ()=>ORDER_SOURCES,
    "ORDER_STATUSES",
    ()=>ORDER_STATUSES,
    "PAYMENT_STATUSES",
    ()=>PAYMENT_STATUSES,
    "cancelOnlineOrder",
    ()=>cancelOnlineOrder,
    "confirmOrder",
    ()=>confirmOrder,
    "createOnlineOrder",
    ()=>createOnlineOrder,
    "ensureRetailOnlineOrderSchema",
    ()=>ensureRetailOnlineOrderSchema,
    "fulfillOrder",
    ()=>fulfillOrder,
    "getOnlineOrder",
    ()=>getOnlineOrder,
    "listOnlineOrders",
    ()=>listOnlineOrders,
    "updateOnlineOrderStatus",
    ()=>updateOnlineOrderStatus
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/sync/outbox.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-reservations.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$transaction$2d$scope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/transaction-scope.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-stock-lock.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-sales.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/document-numbers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-public-price.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/transaction-notifications.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
const round2 = (n)=>Math.round((Number(n) || 0) * 100) / 100;
const bad = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const ORDER_SOURCES = [
    'WEBSITE',
    'MANUAL_ONLINE'
];
const ORDER_STATUSES = [
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'READY',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
];
const PAYMENT_STATUSES = [
    'UNPAID',
    'PENDING',
    'PARTIAL',
    'PAID',
    'REFUNDED'
];
const TERMINAL_STATUSES = new Set([
    'DELIVERED',
    'CANCELLED'
]);
async function ensureRetailOnlineOrderSchema(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailReservationSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureDocumentNumberSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_online_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE,
    source TEXT NOT NULL DEFAULT 'MANUAL_ONLINE',
    customer_id INTEGER,
    customer_name TEXT,
    customer_phone TEXT,
    customer_email TEXT,
    fulfillment_type TEXT NOT NULL DEFAULT 'PICKUP',
    shipping_address TEXT,
    delivery_phone TEXT,
    delivery_notes TEXT,
    delivery_charge NUMERIC(14,2) NOT NULL DEFAULT 0,
    location_id INTEGER,
    status TEXT NOT NULL DEFAULT 'PENDING',
    payment_status TEXT NOT NULL DEFAULT 'UNPAID',
    payment_method TEXT,
    payment_reference TEXT,
    subtotal NUMERIC(14,2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    total NUMERIC(14,2) NOT NULL DEFAULT 0,
    notes TEXT,
    retail_sale_id INTEGER,
    idempotency_key TEXT UNIQUE,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    fulfilled_at TIMESTAMP
  )`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS retail_online_order_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    retail_online_order_id INTEGER NOT NULL,
    variant_id INTEGER NOT NULL,
    quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(14,2) NOT NULL,
    product_name_snapshot TEXT,
    variant_name_snapshot TEXT
  )`);
    // Never expose cost/COGS through a public catalog/order endpoint — see
    // spec §38. No cost column exists on this table by design.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_online_orders', 'cancel_reason', 'TEXT');
    for (const name of [
        'owner_hash',
        'request_hash',
        'quote_json',
        'coupon_code'
    ])await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_online_orders', name, 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_online_orders', 'reservation_expires_at', 'TIMESTAMP');
}
async function loadOrder(db, id) {
    const order = await db.get(`SELECT o.*, rs.sale_number AS retail_sale_number FROM retail_online_orders o LEFT JOIN retail_sales rs ON rs.id = o.retail_sale_id WHERE o.id = ?`, [
        id
    ]);
    if (!order) throw bad('Online order not found.', 404);
    const lines = await db.all(`SELECT ol.*, v.variant_name,v.tracking_mode FROM retail_online_order_lines ol LEFT JOIN product_variants v ON v.id = ol.variant_id WHERE ol.retail_online_order_id = ? ORDER BY ol.id`, [
        id
    ]);
    const reservations = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listReservationsForSource"])(db, 'retail_online_order', id);
    const events = db.driver === 'postgres' ? await db.all('SELECT id,event,detail,created_at FROM retail_online_events WHERE order_id=? ORDER BY id DESC LIMIT 100', [
        id
    ]) : [];
    return {
        ...order,
        lines,
        reservations,
        events
    };
}
async function getOnlineOrder(db, id) {
    await ensureRetailOnlineOrderSchema(db);
    return loadOrder(db, id);
}
async function listOnlineOrders(db, { status = null, source = null, query = '', page = 1, limit = 50 } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    const clauses = [];
    const params = [];
    if (status === 'EXPIRED') clauses.push("retail_sale_id IS NULL AND status NOT IN ('CANCELLED','DELIVERED') AND reservation_expires_at<=CURRENT_TIMESTAMP");
    else if (status) {
        clauses.push('status = ?');
        params.push(status);
    }
    if (source) {
        clauses.push('source = ?');
        params.push(source);
    }
    if (query) {
        clauses.push("(lower(order_number) LIKE ? ESCAPE '\\' OR lower(COALESCE(customer_name,'')) LIKE ? ESCAPE '\\' OR customer_phone LIKE ? ESCAPE '\\')");
        const q = '%' + String(query).trim().slice(0, 100).toLowerCase().replace(/[\\%_]/g, '\\$&') + '%';
        params.push(q, q, q);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const size = Math.min(100, Math.max(1, Math.trunc(Number(limit)) || 50));
    params.push(size, (Math.min(10000, Math.max(1, Math.trunc(Number(page)) || 1)) - 1) * size);
    return db.all(`SELECT * FROM retail_online_orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, params);
}
async function createOnlineOrder(db, data) {
    const lines = data.lines || [];
    if (!lines.length) throw bad('Add at least one item.');
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (tx)=>{
        if (data.idempotencyKey) {
            if (tx.driver === 'postgres') await tx.get('SELECT pg_advisory_xact_lock(hashtext(?))', [
                String(data.idempotencyKey)
            ]);
            const existing = await tx.get(`SELECT id FROM retail_online_orders WHERE idempotency_key = ?`, [
                data.idempotencyKey
            ]);
            if (existing) return loadOrder(tx, existing.id);
        }
        const locationId = data.locationId || (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(tx))?.id;
        const source = ORDER_SOURCES.includes(data.source) ? data.source : 'MANUAL_ONLINE';
        const fulfillmentType = data.fulfillmentType === 'DELIVERY' ? 'DELIVERY' : 'PICKUP';
        const orderNumber = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$document$2d$numbers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextDocumentNumber"])(tx, {
            type: 'retail_online_order',
            prefix: 'WEB'
        });
        const quote = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteRetailSale"])(tx, {
            lines,
            customer_id: data.customerId,
            coupon_code: data.couponCode
        }, {
            channel: 'online',
            deliveryFee: Math.max(0, Number(data.deliveryCharge) || 0)
        });
        let subtotal = 0;
        const resolvedLines = [];
        for (const l of lines){
            const variant = await tx.get(`SELECT v.*, mi.name AS product_name FROM product_variants v JOIN products mi ON mi.id = v.product_id WHERE v.id = ?`, [
                Number(l.variantId ?? l.variant_id)
            ]);
            if (!variant) throw bad(`Variant ${l.variantId ?? l.variant_id} not found.`);
            const quantity = Number(l.quantity);
            if (!(quantity > 0)) throw bad('Every line needs a positive quantity.');
            const unitPrice = quote.pricing.find((p)=>p.variant_id === Number(variant.id)).unit_price; // catalog price only — never trust a client-sent price for a public/online order
            resolvedLines.push({
                variantId: variant.id,
                quantity,
                unitPrice,
                productName: variant.product_name,
                variantName: variant.variant_name
            });
            subtotal = round2(subtotal + unitPrice * quantity);
        }
        const deliveryCharge = Math.max(0, Number(data.deliveryCharge) || 0);
        subtotal = quote.subtotal;
        const total = quote.total;
        const result = await tx.run(`INSERT INTO retail_online_orders
         (order_number, source, customer_id, customer_name, customer_phone, customer_email, fulfillment_type,
          shipping_address, delivery_phone, delivery_notes, delivery_charge, location_id, status, payment_status,
          payment_method, subtotal, total, notes, idempotency_key, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 'UNPAID', ?, ?, ?, ?, ?, ?)`, [
            orderNumber,
            source,
            data.customerId ?? null,
            data.customerName || null,
            data.customerPhone || null,
            data.customerEmail || null,
            fulfillmentType,
            data.shippingAddress || null,
            data.deliveryPhone || null,
            data.deliveryNotes || null,
            deliveryCharge,
            locationId,
            data.paymentMethod || null,
            subtotal,
            total,
            data.notes || null,
            data.idempotencyKey || null,
            data.createdBy ?? null
        ]);
        const orderId = result.lastInsertRowid;
        // Neutral: an order placed is not money received.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$transaction$2d$notifications$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["notifyOnlineOrder"])(tx, {
            orderId,
            orderNumber,
            total,
            method: data.paymentMethod || null
        });
        if (data.paymentMethod === 'online') await tx.run("UPDATE retail_online_orders SET payment_status='PENDING' WHERE id=?", [
            orderId
        ]);
        await tx.run('UPDATE retail_online_orders SET discount_amount=?,tax_amount=?,quote_json=?,coupon_code=?,owner_hash=?,request_hash=?,reservation_expires_at=? WHERE id=?', [
            quote.discount,
            quote.tax,
            JSON.stringify(quote),
            data.couponCode || null,
            data.ownerHash || null,
            data.requestHash || null,
            data.expiresAt || new Date(Date.now() + 120 * 60000).toISOString(),
            orderId
        ]);
        for (const l of resolvedLines){
            await tx.run(`INSERT INTO retail_online_order_lines (retail_online_order_id, variant_id, quantity, unit_price, product_name_snapshot, variant_name_snapshot)
         VALUES (?, ?, ?, ?, ?, ?)`, [
                orderId,
                l.variantId,
                l.quantity,
                l.unitPrice,
                l.productName,
                l.variantName
            ]);
        }
        if (tx.driver === 'postgres') {
            await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)', [
                orderId,
                'PLACED',
                data.createdBy ?? null
            ]);
            if (data.paymentMethod === 'online') await tx.run('INSERT INTO retail_online_events(order_id,event) VALUES (?,?)', [
                orderId,
                'PAYMENT_PENDING'
            ]);
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$sync$2f$outbox$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["captureDocument"])(tx, 'online_order.created', 'online_order', orderId);
        return loadOrder(tx, orderId);
    });
}
async function confirmOrder(db, id, { confirmedBy = null } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (tx)=>{
        const lock = tx.driver === 'postgres' ? ' FOR UPDATE' : '';
        const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${lock}`, [
            id
        ]);
        if (!order) throw bad('Online order not found.', 404);
        if (order.status === 'CONFIRMED') return loadOrder(tx, id); // idempotent replay
        if (order.status !== 'PENDING') throw bad(`Cannot confirm an order in status ${order.status}.`, 409);
        const lines = await tx.all(`SELECT * FROM retail_online_order_lines WHERE retail_online_order_id = ? ORDER BY variant_id`, [
            id
        ]);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, lines.map((l)=>l.variant_id), order.location_id);
        for (const line of lines){
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createReservation"])(tx, {
                variantId: line.variant_id,
                locationId: order.location_id,
                quantity: line.quantity,
                sourceType: 'retail_online_order',
                sourceId: id,
                createdBy: confirmedBy,
                expiresAt: order.reservation_expires_at
            });
        }
        await tx.run(`UPDATE retail_online_orders SET status = 'CONFIRMED', confirmed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            id
        ]);
        if (tx.driver === 'postgres') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)', [
            id,
            'CONFIRMED',
            confirmedBy
        ]);
        return loadOrder(tx, id);
    });
}
async function cancelOnlineOrder(db, id, { reason = null, cancelledBy = null } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (tx)=>{
        const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id = ?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [
            id
        ]);
        if (!order) throw bad('Online order not found.', 404);
        if (order.status === 'CANCELLED') return loadOrder(tx, id);
        if (order.retail_sale_id) throw bad('This order was fulfilled. Use its canonical return workflow.', 409);
        if (TERMINAL_STATUSES.has(order.status)) throw bad(`Cannot cancel a ${order.status} order.`, 409);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["releaseReservations"])(tx, {
            sourceType: 'retail_online_order',
            sourceId: id
        });
        await tx.run(`UPDATE retail_online_orders SET status = 'CANCELLED', cancel_reason = ?, cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [
            reason,
            id
        ]);
        if (tx.driver === 'postgres') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [
            id,
            'CANCELLED',
            cancelledBy,
            reason
        ]);
        if (tx.driver === 'postgres' && order.payment_method === 'online') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [
            id,
            'PAYMENT_REVIEW_REQUIRED',
            cancelledBy,
            'Check for a bank transfer before closing the cancellation. No automated refund was issued.'
        ]);
        return loadOrder(tx, id);
    });
}
async function updateOnlineOrderStatus(db, id, status, { actorId = null } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (tx)=>{
        const order = await tx.get(`SELECT * FROM retail_online_orders WHERE id=?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [
            id
        ]);
        if (!order) throw bad('Online order not found.', 404);
        if (order.status === status) return loadOrder(tx, id);
        const allowed = {
            CONFIRMED: [
                'PROCESSING'
            ],
            PROCESSING: [
                'READY'
            ],
            READY: order.fulfillment_type === 'DELIVERY' ? [
                'SHIPPED'
            ] : []
        };
        if (!allowed[order.status]?.includes(status) || order.retail_sale_id) throw bad('Invalid order transition. Completion requires payment collection and fulfillment.', 409);
        if (order.reservation_expires_at && new Date(order.reservation_expires_at) <= new Date()) throw bad('Reservation expired. Cancel and reorder.', 409);
        await tx.run('UPDATE retail_online_orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?', [
            status,
            id
        ]);
        if (tx.driver === 'postgres') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)', [
            id,
            status,
            actorId
        ]);
        return loadOrder(tx, id);
    });
}
async function fulfillOrder(db, id, { cashierId = null, paymentMethod = null, paymentReference = null, paymentVerified = false, serials = {}, deliveryCharge = undefined } = {}) {
    await ensureRetailOnlineOrderSchema(db);
    return db.transaction(async (raw)=>{
        const tx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$transaction$2d$scope$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["transactionScope"])(raw);
        const locked = await tx.get(`SELECT * FROM retail_online_orders WHERE id=?${tx.driver === 'postgres' ? ' FOR UPDATE' : ''}`, [
            id
        ]);
        if (!locked) throw bad('Online order not found.', 404);
        if (locked.retail_sale_id) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getRetailSale"])(tx, locked.retail_sale_id);
        let order = await loadOrder(tx, id);
        if (![
            'CONFIRMED',
            'PROCESSING',
            'READY',
            'SHIPPED'
        ].includes(order.status)) throw bad('Confirm the order before fulfillment.', 409);
        if (order.reservation_expires_at && new Date(order.reservation_expires_at) <= new Date()) throw bad('Reservation expired. Cancel and reorder.', 409);
        const method = paymentMethod || order.payment_method || 'cash';
        if (![
            'cash',
            'online'
        ].includes(method)) throw bad('Choose collected cash or a verified manual bank payment.');
        if (order.owner_hash && !paymentVerified) throw bad('Confirm payment collection before fulfillment.');
        if (method === 'online' && !String(paymentReference || '').trim()) throw bad('Verified bank payment reference is required.');
        // Staff may set the real delivery fee when checkout only showed a location range.
        if (order.fulfillment_type === 'DELIVERY' && deliveryCharge !== undefined && deliveryCharge !== null && deliveryCharge !== '') {
            const fee = Number(deliveryCharge);
            if (!Number.isFinite(fee) || fee < 0 || fee > 999999) throw bad('Enter a valid delivery charge.');
            const linesForQuote = order.lines.map((l)=>({
                    variant_id: l.variant_id,
                    quantity: l.quantity
                }));
            const priced = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteRetailSale"])(tx, {
                lines: linesForQuote,
                customer_id: order.customer_id,
                coupon_code: order.coupon_code
            }, {
                channel: 'online',
                deliveryFee: fee
            });
            await tx.run('UPDATE retail_online_orders SET delivery_charge=?,total=?,discount_amount=?,tax_amount=?,subtotal=?,quote_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=?', [
                fee,
                priced.total,
                priced.discount,
                priced.tax,
                priced.subtotal,
                JSON.stringify(priced),
                id
            ]);
            if (tx.driver === 'postgres') await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [
                id,
                'DELIVERY_FEE_SET',
                cashierId,
                String(fee)
            ]);
            order = await loadOrder(tx, id);
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$stock$2d$lock$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lockRetailStock"])(tx, order.lines.map((l)=>l.variant_id), order.location_id);
        const lines = order.lines.map((l)=>({
                variant_id: l.variant_id,
                quantity: l.quantity,
                serial_numbers: serials[l.variant_id] || []
            }));
        const quote = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteRetailSale"])(tx, {
            lines,
            customer_id: order.customer_id,
            coupon_code: order.coupon_code
        }, {
            channel: 'online',
            deliveryFee: Number(order.delivery_charge)
        });
        if (round2(quote.total) !== round2(order.total) || order.owner_hash && (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteFingerprint"])(quote) !== (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteFingerprint"])(JSON.parse(order.quote_json))) throw bad('The order price changed. Customer approval of a new quote is required.', 409);
        // Consumed inside the outer transaction: any failure restores the reservation.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$reservations$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["consumeReservations"])(tx, {
            sourceType: 'retail_online_order',
            sourceId: id
        });
        const held = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["holdSale"])(tx, {
            locationId: order.location_id,
            customerId: order.customer_id,
            cashierId,
            channel: 'online',
            lines,
            notes: 'Online order ' + order.order_number
        });
        const sale = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["checkoutSale"])(tx, held.id, {
            channel: 'online',
            deliveryFee: Number(order.delivery_charge),
            expectedTotal: Number(order.total),
            couponCode: order.coupon_code,
            lines,
            payments: [
                {
                    method,
                    amount: quote.total,
                    reference: paymentReference || undefined,
                    cash_tendered: method === 'cash' ? quote.total : undefined
                }
            ],
            customerId: order.customer_id,
            cashierId,
            idempotencyKey: 'online-order-' + id
        });
        await tx.run("UPDATE retail_online_orders SET retail_sale_id=?,status='DELIVERED',payment_status='PAID',payment_method=?,payment_reference=?,fulfilled_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?", [
            sale.id,
            method,
            paymentReference,
            id
        ]);
        if (tx.driver === 'postgres') {
            await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id) VALUES (?,?,?)', [
                id,
                'PAYMENT_CONFIRMED',
                cashierId
            ]);
            await tx.run('INSERT INTO retail_online_events(order_id,event,actor_id,detail) VALUES (?,?,?,?)', [
                id,
                'FULFILLED',
                cashierId,
                'Payment collected/verified; canonical sale ' + sale.sale_number
            ]);
        }
        return sale;
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/public-image-url.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Browser + server safe public media URL helper.
 * Prefer `/api/media/...` so images work on cPanel even when Next `/uploads`
 * rewrites are not applied by Apache.
 */ __turbopack_context__.s([
    "toPublicImageUrl",
    ()=>toPublicImageUrl
]);
function toPublicImageUrl(imageUrl) {
    if (!imageUrl) return null;
    const raw = String(imageUrl).trim();
    if (!raw) return null;
    if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('data:')) {
        return raw;
    }
    if (raw.startsWith('/api/media/')) return raw;
    if (raw.startsWith('/images/')) return raw;
    if (raw.startsWith('/uploads/')) {
        return `/api/media/${raw.slice('/uploads/'.length)}`;
    }
    if (raw.startsWith('/')) return raw;
    return `/api/media/${raw.replace(/^\//, '')}`;
}
}),
"[project]/Desktop/99shop-system-main/lib/storefront-seed-images.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Photos bundled with the shop until a product has its own uploaded media. */ __turbopack_context__.s([
    "SEED_IMAGES",
    ()=>SEED_IMAGES,
    "fallbackStorefrontImage",
    ()=>fallbackStorefrontImage
]);
const SEED_IMAGES = {
    'berry cloud claw clip': '/storefront/catalog/products/hair-clips/berry-cloud-claw-clip.jpg',
    'petal cloud claw clip': '/storefront/catalog/products/hair-clips/petal-cloud-claw-clip.jpg',
    'sky gingham cloud claw clip': '/storefront/catalog/products/hair-clips/sky-gingham-cloud-claw-clip.jpg',
    'blush gingham triangle claw clip': '/storefront/catalog/products/hair-clips/blush-gingham-triangle-claw-clip.jpg',
    'heart crown claw clip': '/storefront/catalog/products/hair-clips/heart-crown-claw-clip.jpg',
    'ivory bow claw clip': '/storefront/catalog/products/hair-clips/ivory-bow-claw-clip.jpg',
    'pearl & bow claw set': '/storefront/hair-claws-and-clips.jpg',
    'glazed cherry duo keychain': '/storefront/cherry-charms.jpg',
    'cherry bag charm': '/storefront/catalog/products/cherry/cherry-bag-charm.jpg',
    'mystery charm keychain mix': '/storefront/keychains-and-charms.jpg'
};
function fallbackStorefrontImage(name) {
    return SEED_IMAGES[String(name || '').trim().toLowerCase()] || null;
}
}),
"[project]/Desktop/99shop-system-main/lib/retail-storefront.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "availableOnline",
    ()=>availableOnline,
    "cleanPublicLines",
    ()=>cleanPublicLines,
    "commerceError",
    ()=>commerceError,
    "deliveryFeeFromSettings",
    ()=>deliveryFeeFromSettings,
    "ensureOnlineStoreSettings",
    ()=>ensureOnlineStoreSettings,
    "money",
    ()=>money,
    "onlineSettings",
    ()=>onlineSettings,
    "publicCatalog",
    ()=>publicCatalog,
    "publicProduct",
    ()=>publicProduct,
    "quoteOnlineCart",
    ()=>quoteOnlineCart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-inventory.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-pricing.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-sales.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-public-price.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/public-image-url.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/storefront-seed-images.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
const commerceError = (message, status = 400)=>Object.assign(new Error(message), {
        status
    });
const money = (n)=>Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const visible = "p.online_enabled=1 AND p.is_available=1 AND (p.category_id IS NULL OR (c.online_enabled=1 AND c.merchandising_active=1 AND c.is_active=1))";
const placeholders = (ids)=>ids.map(()=>'?').join(',');
const cashLabel = (n)=>`Rs ${Number(n || 0).toLocaleString('en-NP', {
        maximumFractionDigits: 0
    })}`;
async function ensureOnlineStoreSettings(db) {
    if (!db) return;
    for (const [column, type] of [
        [
            'delivery_fee_min',
            'NUMERIC(14,2) NOT NULL DEFAULT 0'
        ],
        [
            'delivery_fee_max',
            'NUMERIC(14,2) NOT NULL DEFAULT 0'
        ],
        [
            'smtp_host',
            'TEXT'
        ],
        [
            'smtp_port',
            'INTEGER'
        ],
        [
            'smtp_user',
            'TEXT'
        ],
        [
            'smtp_pass',
            'TEXT'
        ],
        [
            'smtp_from',
            'TEXT'
        ],
        [
            'smtp_secure',
            'INTEGER NOT NULL DEFAULT 0'
        ]
    ])await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_online_settings', column, type);
    try {
        await db.run(`UPDATE retail_online_settings SET delivery_fee_min=delivery_fee, delivery_fee_max=delivery_fee
       WHERE id=1 AND delivery_fee_min=0 AND delivery_fee_max=0 AND delivery_fee>0`);
    } catch  {}
}
function deliveryFeeFromSettings(settings, subtotalAfterDiscount = 0) {
    const legacy = Number(settings?.delivery_fee || 0);
    let min = Number(settings?.delivery_fee_min);
    let max = Number(settings?.delivery_fee_max);
    if (!Number.isFinite(min) || min < 0) min = Number.isFinite(legacy) ? legacy : 0;
    if (!Number.isFinite(max) || max < 0) max = Number.isFinite(legacy) ? legacy : min;
    // Legacy single fee still wins until an explicit range is saved.
    if (min === 0 && max === 0 && legacy > 0) {
        min = legacy;
        max = legacy;
    }
    if (max < min) [min, max] = [
        max,
        min
    ];
    const freeAt = settings?.free_delivery_threshold;
    if (freeAt != null && freeAt !== '' && Number(subtotalAfterDiscount) >= Number(freeAt)) {
        return {
            charge: 0,
            min: 0,
            max: 0,
            estimate: 'Free',
            is_range: false,
            free: true
        };
    }
    if (min === max) {
        return {
            charge: min,
            min,
            max,
            estimate: min ? cashLabel(min) : 'Free',
            is_range: false,
            free: min === 0
        };
    }
    return {
        charge: 0,
        min,
        max,
        estimate: `${cashLabel(min)} – ${cashLabel(max)}`,
        is_range: true,
        free: false
    };
}
async function onlineSettings(db) {
    await ensureOnlineStoreSettings(db);
    const settings = await db.get('SELECT * FROM retail_online_settings WHERE id=1');
    if (!settings || !Number(settings.enabled)) throw commerceError('Online shopping is currently unavailable.', 503);
    return settings;
}
async function availableOnline(db, ids, locationId) {
    if (!ids.length) return {};
    const stock = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSellableStockBulk"])(db, ids, {
        locationId
    });
    for (const id of ids)stock[id] = Number(stock[id] || 0);
    const reserved = await db.all(`SELECT variant_id,SUM(quantity) AS quantity FROM inventory_reservations WHERE location_id=? AND variant_id IN (${placeholders(ids)}) AND status='ACTIVE' AND (expires_at IS NULL OR expires_at>CURRENT_TIMESTAMP) GROUP BY variant_id`, [
        locationId,
        ...ids
    ]);
    for (const row of reserved)stock[row.variant_id] = Math.max(0, Number(stock[row.variant_id] || 0) - Number(row.quantity));
    return stock;
}
async function publicCatalog(db, { query = '', category = '', brand = '', page = 1, sort = 'featured', attributes = '', min_price = '', max_price = '', availability = '' } = {}, { customerId = null } = {}) {
    const settings = await onlineSettings(db), size = 24, offset = (Math.min(1000, Math.max(1, Math.trunc(Number(page)) || 1)) - 1) * size;
    const pricedFilter = min_price !== '' || max_price !== '' || [
        'price_asc',
        'price_desc'
    ].includes(sort) || availability === 'in_stock';
    if ([
        min_price,
        max_price
    ].some((p)=>p !== '' && (!Number.isFinite(Number(p)) || Number(p) < 0))) throw commerceError('Enter a valid price range.');
    const clauses = [
        visible
    ], args = [];
    const q = String(query).trim().slice(0, 100);
    // PostgreSQL uses its full-text index; SQLite (local development) falls back to LIKE.
    if (q) {
        if (db.driver === 'postgres') {
            clauses.push("(to_tsvector('simple',COALESCE(p.online_title,p.name)||' '||COALESCE(p.brand,'')||' '||COALESCE(p.online_summary,'')) @@ plainto_tsquery('simple',?) OR to_tsvector('simple',COALESCE(c.name,'')) @@ plainto_tsquery('simple',?) OR EXISTS(SELECT 1 FROM product_variants sv WHERE sv.product_id=p.id AND sv.merchandising_active=1 AND (to_tsvector('simple',COALESCE(sv.variant_name,'')) @@ plainto_tsquery('simple',?) OR EXISTS(SELECT 1 FROM variant_attribute_values va JOIN product_attributes a ON a.id=va.attribute_id JOIN product_attribute_values av ON av.id=va.attribute_value_id WHERE va.variant_id=sv.id AND a.online_filter=1 AND to_tsvector('simple',av.value) @@ plainto_tsquery('simple',?)))))");
            args.push(q, q, q, q);
        } else {
            clauses.push("(lower(COALESCE(p.online_title,p.name)||' '||COALESCE(p.brand,'')||' '||COALESCE(p.online_summary,'')) LIKE ? OR lower(COALESCE(c.name,'')) LIKE ? OR EXISTS(SELECT 1 FROM product_variants sv WHERE sv.product_id=p.id AND sv.merchandising_active=1 AND (lower(COALESCE(sv.variant_name,'')) LIKE ? OR EXISTS(SELECT 1 FROM variant_attribute_values va JOIN product_attributes a ON a.id=va.attribute_id JOIN product_attribute_values av ON av.id=va.attribute_value_id WHERE va.variant_id=sv.id AND a.online_filter=1 AND lower(av.value) LIKE ?))))");
            const like = `%${q.toLowerCase()}%`;
            args.push(like, like, like, like);
        }
    }
    const filters = [
        ...new Set(String(attributes).split(',').filter(Boolean).map(Number))
    ];
    if (filters.length > 6 || filters.some((id)=>!Number.isSafeInteger(id) || id < 1)) throw commerceError('Choose at most six valid filters.');
    if (filters.length) {
        clauses.push(`EXISTS(SELECT 1 FROM product_variants fv WHERE fv.product_id=p.id AND fv.merchandising_active=1 AND (SELECT COUNT(DISTINCT va.attribute_value_id) FROM variant_attribute_values va JOIN product_attributes a ON a.id=va.attribute_id WHERE va.variant_id=fv.id AND a.online_filter=1 AND va.attribute_value_id IN (${placeholders(filters)}))=?)`);
        args.push(...filters, filters.length);
    }
    if (category) {
        clauses.push('c.id=?');
        args.push(Number(category) || -1);
    }
    if (brand) {
        clauses.push('p.brand=?');
        args.push(String(brand).slice(0, 100));
    }
    const rows = await db.all(`SELECT p.id,COALESCE(p.online_title,p.name) AS title,p.online_slug AS slug,p.online_summary AS summary,p.brand,c.name AS category,p.image_url AS fallback_image,
    v.id AS variant_id,v.mrp,(SELECT id FROM retail_product_media m WHERE m.product_id=p.id ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1) AS image_id,(SELECT url FROM retail_product_media m WHERE m.product_id=p.id ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1) AS image
    FROM products p LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) JOIN product_variants v ON v.id=(SELECT sv.id FROM product_variants sv WHERE sv.product_id=p.id AND sv.merchandising_active=1 ORDER BY sv.is_default DESC,sv.id LIMIT 1)
    WHERE ${clauses.join(' AND ')} ORDER BY ${sort === 'name' ? 'p.name,p.id' : 'p.featured DESC,p.online_sort,p.id DESC'} LIMIT ? OFFSET ?`, [
        ...args,
        pricedFilter ? 1001 : size + 1,
        pricedFilter ? 0 : offset
    ]);
    if (pricedFilter && rows.length > 1000) throw commerceError('Narrow your search or category to 1,000 products before filtering by price or availability.');
    const candidates = pricedFilter ? rows : rows.slice(0, size), prices = [];
    for(let i = 0; i < candidates.length; i += 200)prices.push(...await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveRetailPrices"])(db, candidates.slice(i, i + 200).map((r)=>({
            variant_id: r.variant_id,
            quantity: 1
        })), {
        channel: 'online',
        customerId
    }));
    const location = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db), stock = await availableOnline(db, candidates.map((r)=>r.variant_id), location.id);
    const priceMap = new Map(prices.map((p)=>[
            p.variant_id,
            p.unit_price
        ]));
    let products = candidates.map(({ image_id, fallback_image, ...row })=>({
            ...row,
            image: /^\/(?:uploads|api\/media)\/(?:products|menu)\//.test(row.image || '') ? `/api/storefront/image?id=${image_id}&w=480` : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(row.image || fallback_image) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fallbackStorefrontImage"])(row.title),
            available: stock[row.variant_id] || 0,
            price: priceMap.get(Number(row.variant_id))
        })), hasMore = rows.length > size;
    if (pricedFilter) {
        products = products.filter((p)=>(min_price === '' || p.price >= Number(min_price)) && (max_price === '' || p.price <= Number(max_price)) && (availability !== 'in_stock' || p.available > 0));
        if ([
            'price_asc',
            'price_desc'
        ].includes(sort)) products.sort((a, b)=>(sort === 'price_asc' ? a.price - b.price : b.price - a.price) || a.id - b.id);
        hasMore = products.length > offset + size;
        products = products.slice(offset, offset + size);
    }
    // Only categories that currently hold a listed product, so the filter follows the catalogue.
    const categories = await db.all(`SELECT c.id,c.name FROM product_categories c WHERE EXISTS(SELECT 1 FROM products p WHERE COALESCE(p.online_category_id,p.category_id)=c.id AND ${visible} AND EXISTS(SELECT 1 FROM product_variants v WHERE v.product_id=p.id AND v.merchandising_active=1)) ORDER BY c.display_order,c.name LIMIT 200`);
    const brands = await db.all(`SELECT DISTINCT p.brand FROM products p LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE ${visible} AND p.brand IS NOT NULL ORDER BY p.brand LIMIT 200`);
    const facets = await db.all(db.driver === 'postgres' ? `SELECT a.id,a.name,fv.id AS value_id,fv.value,fv.swatch FROM (SELECT id,name,display_order FROM product_attributes WHERE online_filter=1 ORDER BY display_order,id LIMIT 6) a CROSS JOIN LATERAL (SELECT av.id,av.value,av.swatch FROM product_attribute_values av WHERE av.attribute_id=a.id AND EXISTS(SELECT 1 FROM variant_attribute_values va JOIN product_variants v ON v.id=va.variant_id JOIN products p ON p.id=v.product_id LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE va.attribute_value_id=av.id AND v.merchandising_active=1 AND ${visible}) ORDER BY av.display_order,av.id LIMIT 40) fv ORDER BY a.display_order,a.id` : `SELECT id,name,value_id,value,swatch FROM (SELECT a.id,a.name,a.display_order,av.id AS value_id,av.value,av.swatch,ROW_NUMBER() OVER (PARTITION BY a.id ORDER BY av.display_order,av.id) AS rn FROM (SELECT id,name,display_order FROM product_attributes WHERE online_filter=1 ORDER BY display_order,id LIMIT 6) a JOIN product_attribute_values av ON av.attribute_id=a.id WHERE EXISTS(SELECT 1 FROM variant_attribute_values va JOIN product_variants v ON v.id=va.variant_id JOIN products p ON p.id=v.product_id LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE va.attribute_value_id=av.id AND v.merchandising_active=1 AND ${visible})) ranked WHERE rn<=40 ORDER BY display_order,id,rn`);
    return {
        products,
        has_more: hasMore,
        categories,
        facets,
        brands: brands.map((r)=>r.brand),
        store: {
            name: settings.store_name,
            brand_color: settings.brand_color,
            logo_url: settings.logo_url,
            contact_text: settings.contact_text,
            hero_text: settings.hero_text,
            pickup_instructions: settings.pickup_instructions,
            return_policy: settings.return_policy
        }
    };
}
async function publicProduct(db, slug, { page = 1, customerId = null, preview = false } = {}) {
    const settings = preview ? await db.get('SELECT * FROM retail_online_settings WHERE id=1') : await onlineSettings(db);
    const p = await db.get(`SELECT p.id,COALESCE(p.online_title,p.name) AS title,p.online_slug AS slug,p.brand,p.online_summary AS summary,p.online_description AS description,p.seo_title,p.seo_description,p.image_url FROM products p LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE ${preview ? 'p.is_available=1' : visible} AND (p.online_slug=? OR CAST(p.id AS TEXT)=?)`, [
        String(slug).slice(0, 160),
        String(slug).slice(0, 160)
    ]);
    if (!p) throw commerceError('Product not found.', 404);
    const rows = await db.all('SELECT id,variant_name,mrp FROM product_variants WHERE product_id=? AND merchandising_active=1 ORDER BY id LIMIT 101 OFFSET ?', [
        p.id,
        (Math.min(10, Math.max(1, Math.trunc(Number(page)) || 1)) - 1) * 100
    ]);
    const variants = rows.slice(0, 100), ids = variants.map((v)=>Number(v.id)), loc = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db);
    const prices = ids.length ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveRetailPrices"])(db, ids.map((id)=>({
            variant_id: id,
            quantity: 1
        })), {
        channel: 'online',
        customerId
    }) : [];
    const stock = await availableOnline(db, ids, loc.id);
    const attrs = ids.length ? await db.all(`SELECT va.variant_id,a.name,av.value,av.swatch FROM variant_attribute_values va JOIN product_attributes a ON a.id=va.attribute_id JOIN product_attribute_values av ON av.id=va.attribute_value_id WHERE va.variant_id IN (${placeholders(ids)}) ORDER BY a.display_order,a.id,av.display_order,av.id`, ids) : [];
    const images = await db.all('SELECT id,variant_id,url,alt FROM retail_product_media WHERE product_id=? ORDER BY is_primary DESC,display_order,id LIMIT 100', [
        p.id
    ]);
    const displayImages = images.map(({ id, ...image })=>({
            ...image,
            url: !preview && /^\/(?:uploads|api\/media)\/(?:products|menu)\//.test(image.url) ? `/api/storefront/image?id=${id}&w=960` : image.url
        }));
    if (!displayImages.length) {
        const fallback = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(p.image_url) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fallbackStorefrontImage"])(p.title);
        if (fallback) displayImages.push({
            variant_id: null,
            url: fallback,
            alt: p.title
        });
    }
    return {
        ...p,
        return_policy: settings.return_policy,
        images: displayImages,
        has_more: rows.length > 100,
        variants: variants.map((v)=>({
                ...v,
                price: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["publicPrice"])(prices.find((p)=>p.variant_id === Number(v.id))),
                available: Math.max(0, stock[v.id] || 0),
                attributes: attrs.filter((a)=>Number(a.variant_id) === Number(v.id)).map(({ name, value, swatch })=>({
                        name,
                        value,
                        swatch
                    }))
            }))
    };
}
function cleanPublicLines(raw) {
    if (!Array.isArray(raw) || !raw.length || raw.length > 50) throw commerceError('Choose between 1 and 50 items.');
    const totals = new Map();
    for (const row of raw){
        if (!row || typeof row !== 'object' || Array.isArray(row)) throw commerceError('Choose valid cart items.');
        const id = Number(row.variant_id ?? row.variantId), quantity = Number(row.quantity);
        if (!Number.isSafeInteger(id) || id <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw commerceError('Choose a valid item and quantity from 1 to 99.');
        totals.set(id, (totals.get(id) || 0) + quantity);
    }
    return [
        ...totals
    ].sort((a, b)=>a[0] - b[0]).map(([variant_id, quantity])=>{
        if (quantity > 99) throw commerceError('Maximum 99 of each item.');
        return {
            variant_id,
            quantity
        };
    });
}
async function quoteOnlineCart(db, input, { customerId = null } = {}) {
    const settings = await onlineSettings(db), lines = cleanPublicLines(input.lines), ids = lines.map((l)=>l.variant_id);
    const productRows = await db.all(`SELECT v.id AS variant_id,COALESCE(p.online_title,p.name) AS title,v.variant_name,p.image_url,
    COALESCE((SELECT m.id FROM retail_product_media m WHERE m.product_id=p.id AND m.variant_id=v.id ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1),(SELECT m.id FROM retail_product_media m WHERE m.product_id=p.id AND m.variant_id IS NULL ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1)) AS image_id,
    COALESCE((SELECT m.url FROM retail_product_media m WHERE m.product_id=p.id AND m.variant_id=v.id ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1),(SELECT m.url FROM retail_product_media m WHERE m.product_id=p.id AND m.variant_id IS NULL ORDER BY m.is_primary DESC,m.display_order,m.id LIMIT 1),p.image_url) AS image
    FROM product_variants v JOIN products p ON p.id=v.product_id LEFT JOIN product_categories c ON c.id=COALESCE(p.online_category_id,p.category_id) WHERE v.id IN (${placeholders(ids)}) AND v.merchandising_active=1 AND ${visible}`, ids);
    const products = productRows.map(({ image_id, image_url, image, ...row })=>({
            ...row,
            image: image_id && /^\/(?:uploads|api\/media)\/(?:products|menu)\//.test(image || '') ? `/api/storefront/image?id=${image_id}&w=480` : (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(image || image_url) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["fallbackStorefrontImage"])(row.title)
        }));
    if (products.length !== ids.length) throw commerceError('An item is no longer available.', 409);
    const type = input.fulfillment_type || 'PICKUP';
    if (![
        'PICKUP',
        'DELIVERY'
    ].includes(type) || type === 'DELIVERY' && !Number(settings.delivery_enabled)) throw commerceError('This delivery option is unavailable.');
    const coupon = String(input.coupon_code || '').trim().slice(0, 80);
    const quote = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$sales$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteRetailSale"])(db, {
        lines,
        customer_id: customerId,
        coupon_code: coupon
    }, {
        channel: 'online'
    });
    const delivery = type === 'DELIVERY' ? deliveryFeeFromSettings(settings, quote.subtotal - quote.discount) : {
        charge: 0,
        min: 0,
        max: 0,
        estimate: null,
        is_range: false,
        free: true
    };
    const fee = delivery.charge;
    const location = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$inventory$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDefaultLocation"])(db), stock = await availableOnline(db, ids, location.id);
    return {
        quote_token: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["quoteFingerprint"])({
            ...quote,
            delivery_charge: fee,
            total: money(quote.total + fee)
        }),
        subtotal: money(quote.subtotal + quote.promoDiscount),
        discount: money(quote.discount + quote.promoDiscount),
        tax: quote.tax,
        delivery_charge: fee,
        delivery_fee_min: delivery.min,
        delivery_fee_max: delivery.max,
        delivery_estimate: type === 'DELIVERY' ? delivery.estimate : null,
        delivery_is_range: !!delivery.is_range,
        total: money(quote.total + fee),
        coupon_code: coupon,
        fulfillment_type: type,
        location_id: location.id,
        lines: lines.map((l)=>({
                ...l,
                ...products.find((p)=>Number(p.variant_id) === l.variant_id),
                discount: Number(quote.line_totals.find((t)=>Number(t.variant_id) === l.variant_id)?.discount_amount || 0),
                line_total: Number(quote.line_totals.find((t)=>Number(t.variant_id) === l.variant_id)?.net_amount || 0),
                price: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$public$2d$price$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["publicPrice"])(quote.pricing.find((p)=>p.variant_id === l.variant_id)),
                available: stock[l.variant_id] || 0
            })),
        promotions: quote.applied_promotions.map((p)=>({
                name: p.name,
                discount: p.discount
            })),
        conflicts: lines.filter((l)=>l.quantity > (stock[l.variant_id] || 0)).map(()=>'This item is no longer available.'),
        delivery_enabled: !!Number(settings.delivery_enabled),
        payment_methods: Number(settings.manual_payment_enabled) ? [
            'cash',
            'online'
        ] : [
            'cash'
        ],
        payment_instructions: settings.payment_instructions,
        pickup_instructions: settings.pickup_instructions
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/app/api/admin/retail-online-orders/[id]/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$order$2d$view$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-order-view.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/api-guard.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$online$2d$orders$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-online-orders.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-storefront.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$online$2d$orders$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$online$2d$orders$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
async function GET(request, context) {
    try {
        const auth = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requireAuth"])(request, {
            roles: [
                'admin',
                'cashier'
            ],
            permission: 'retail_online_orders.view'
        });
        if (auth.error) return auth.error;
        const { id } = await context.params;
        const db = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].getInstance();
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$online$2d$orders$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getOnlineOrder"])(db, id);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureOnlineStoreSettings"])(db);
        const settings = await db.get('SELECT delivery_fee,delivery_fee_min,delivery_fee_max,free_delivery_threshold FROM retail_online_settings WHERE id=1');
        const delivery = order.fulfillment_type === 'DELIVERY' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["deliveryFeeFromSettings"])(settings, Number(order.subtotal) - Number(order.discount_amount || 0)) : null;
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            retail_online_order: {
                ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$order$2d$view$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["staffOrderView"])(order),
                delivery_fee_min: delivery?.min ?? null,
                delivery_fee_max: delivery?.max ?? null,
                delivery_estimate: delivery?.estimate ?? null,
                delivery_is_range: !!(delivery?.is_range && !(Number(order.delivery_charge) > 0))
            }
        });
    } catch (error) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["handleRouteError"])(error, 'Could not load online order.');
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__d51eeb5b._.js.map