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
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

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
"[project]/Desktop/99shop-system-main/app/api/auth/verify/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2f$auth$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/auth/auth.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2f$auth$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2f$auth$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
async function POST(request) {
    try {
        const { token } = await request.json();
        const authService = new __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2f$auth$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["AuthService"]();
        const user = await authService.verifySession(token);
        if (!user) {
            return Response.json({
                valid: false,
                error: 'Invalid or expired session'
            }, {
                status: 401
            });
        }
        return Response.json({
            valid: true,
            user
        });
    } catch (error) {
        console.error('Verify error:', error);
        return Response.json({
            valid: false,
            error: 'Verification failed'
        }, {
            status: 500
        });
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__5e654d2e._.js.map