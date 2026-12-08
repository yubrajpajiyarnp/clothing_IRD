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
"[project]/Desktop/99shop-system-main/lib/product-variants.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ensureProductVariantsSchema",
    ()=>ensureProductVariantsSchema,
    "ensureStandardVariant",
    ()=>ensureStandardVariant,
    "findBarcodeConflict",
    ()=>findBarcodeConflict,
    "getVariantsByProductIds",
    ()=>getVariantsByProductIds,
    "releaseInactiveBarcodes",
    ()=>releaseInactiveBarcodes
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
;
let ENSURED = false;
async function ensureProductVariantsSchema(db) {
    if (ENSURED) return;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'price', 'REAL');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'stock_unit', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'products', 'unit', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'products', 'cost', 'NUMERIC(14,2)');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'products', 'barcode', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_variants', 'barcode', 'TEXT');
    // Inventory, purchasing and sales are SKU/variant keyed, so every product
    // without options gets one stable sellable SKU.
    await db.run(`
    INSERT INTO product_variants
      (product_id, variant_name, price_modifier, is_default, price, stock_unit, barcode)
    SELECT mi.id, 'Standard', 0, 1, mi.base_price, mi.unit, NULL
      FROM products mi
     WHERE NOT EXISTS (
         SELECT 1 FROM product_variants v WHERE v.product_id = mi.id
       )
  `);
    ENSURED = true;
}
async function ensureStandardVariant(db, productId, { price, stockUnit = null } = {}) {
    const existing = await db.all('SELECT * FROM product_variants WHERE product_id = ? ORDER BY is_default DESC, id', [
        productId
    ]);
    if (existing.length > 1) {
        throw Object.assign(new Error('This product has multiple variants. Edit the variants instead of turning them off, so existing stock and sales history stay linked.'), {
            status: 409
        });
    }
    if (existing.length === 1) {
        await db.run(`UPDATE product_variants
          SET variant_name = 'Standard', price = ?, price_modifier = 0,
              stock_unit = COALESCE(?, stock_unit), is_default = 1
        WHERE id = ?`, [
            Number(price) || 0,
            stockUnit || null,
            existing[0].id
        ]);
        return db.all('SELECT * FROM product_variants WHERE product_id = ?', [
            productId
        ]);
    }
    await db.run(`INSERT INTO product_variants
      (product_id, variant_name, price_modifier, is_default, price, stock_unit, barcode)
     VALUES (?, 'Standard', 0, 1, ?, ?, NULL)`, [
        productId,
        Number(price) || 0,
        stockUnit || null
    ]);
    return db.all('SELECT * FROM product_variants WHERE product_id = ?', [
        productId
    ]);
}
async function getVariantsByProductIds(db, productIds) {
    if (!productIds.length) return new Map();
    const placeholders = productIds.map(()=>'?').join(',');
    const rows = await db.all(`SELECT v.*, COALESCE(v.price, mi.base_price + COALESCE(v.price_modifier, 0)) AS price
     FROM product_variants v
     JOIN products mi ON mi.id = v.product_id
     WHERE v.product_id IN (${placeholders})
     ORDER BY v.is_default DESC, v.id`, productIds);
    const byItem = new Map();
    for (const row of rows){
        const list = byItem.get(row.product_id) || [];
        list.push(row);
        byItem.set(row.product_id, list);
    }
    return byItem;
}
/**
 * A scan must resolve to exactly one sellable thing, so products and variants
 * share a single barcode namespace. Checked up front because the DB's unique
 * violation reaches the operator as an unhelpful masked 500 — and because
 * SQLite dev databases upgraded via ALTER TABLE cannot carry the unique index
 * that the schema migration adds on Postgres, leaving this the only guard there.
 */ const liveProduct = `COALESCE(p.is_available, 1) = 1 AND COALESCE(p.merchandising_type, 'simple') <> 'purged'`;
async function releaseInactiveBarcodes(db, barcodes, excludeProductId = null) {
    const list = [
        ...new Set((barcodes || []).map((code)=>String(code || '').trim()).filter(Boolean))
    ];
    if (!list.length) return;
    const marks = list.map(()=>'?').join(',');
    const exclude = Number(excludeProductId) || -1;
    const inactive = `SELECT id FROM products WHERE id <> ? AND (COALESCE(is_available, 1) = 0 OR merchandising_type = 'purged')`;
    await db.run(`UPDATE products SET barcode = NULL WHERE barcode IN (${marks}) AND id IN (${inactive})`, [
        ...list,
        exclude
    ]);
    await db.run(`UPDATE product_variants SET barcode = NULL WHERE barcode IN (${marks}) AND product_id <> ? AND (
      COALESCE(merchandising_active, 1) = 0
      OR product_id IN (SELECT id FROM products WHERE COALESCE(is_available, 1) = 0 OR merchandising_type = 'purged')
    )`, [
        ...list,
        exclude
    ]);
    await db.run(`DELETE FROM product_barcodes WHERE barcode IN (${marks}) AND (
      (product_id IS NOT NULL AND product_id <> ? AND product_id IN (SELECT id FROM products WHERE COALESCE(is_available, 1) = 0 OR merchandising_type = 'purged'))
      OR variant_id IN (
        SELECT v.id FROM product_variants v JOIN products p ON p.id = v.product_id
        WHERE p.id <> ? AND (COALESCE(v.merchandising_active, 1) = 0 OR COALESCE(p.is_available, 1) = 0 OR p.merchandising_type = 'purged')
      )
    )`, [
        ...list,
        exclude,
        exclude
    ]);
}
async function findBarcodeConflict(db, barcodes, excludeProductId = null) {
    const codes = (barcodes || []).filter(Boolean);
    if (!codes.length) return null;
    const seen = new Set();
    for (const code of codes){
        if (seen.has(code)) return code;
        seen.add(code);
    }
    const unique = [
        ...seen
    ];
    const placeholders = unique.map(()=>'?').join(',');
    const exclude = excludeProductId ? Number(excludeProductId) : -1;
    const row = await db.get(`SELECT p.barcode FROM products p WHERE p.barcode IN (${placeholders}) AND p.id <> ? AND ${liveProduct}
     UNION ALL
     SELECT v.barcode FROM product_variants v JOIN products p ON p.id = v.product_id
      WHERE v.barcode IN (${placeholders}) AND v.product_id <> ? AND COALESCE(v.merchandising_active, 1) = 1 AND ${liveProduct}
     UNION ALL
     SELECT b.barcode FROM product_barcodes b
      LEFT JOIN product_variants v ON v.id = b.variant_id
      LEFT JOIN products p ON p.id = COALESCE(v.product_id, b.product_id)
      WHERE b.barcode IN (${placeholders}) AND COALESCE(v.product_id, b.product_id) <> ?
        AND ${liveProduct} AND (v.id IS NULL OR COALESCE(v.merchandising_active, 1) = 1)
     LIMIT 1`, [
        ...unique,
        exclude,
        ...unique,
        exclude,
        ...unique,
        exclude
    ]);
    return row ? row.barcode : null;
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
"[project]/Desktop/99shop-system-main/lib/retail-commerce-schema.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

/**
 * SQLite schema for the catalog, pricing and online-store features.
 *
 * PostgreSQL gets this schema from the schema migration. Local SQLite databases
 * never ran those migrations, so catalog, merchandising and storefront pages
 * failed with "no such column/table". This mirrors those migrations with
 * SQLite types and skips the PostgreSQL-only full-text (GIN) indexes. It runs
 * once per process and is a no-op on PostgreSQL.
 */ __turbopack_context__.s([
    "ensureRetailCommerceSchema",
    ()=>ensureRetailCommerceSchema
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/schema-helpers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-pricing.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$variants$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/product-variants.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/product-catalog.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-loyalty.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-store-credit.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
const ensured = new WeakMap();
function ensureRetailCommerceSchema(db) {
    if (!db || db.driver === 'postgres') return Promise.resolve();
    if (!ensured.has(db)) ensured.set(db, createSqliteCommerceSchema(db).catch((error)=>{
        ensured.delete(db);
        throw error;
    }));
    return ensured.get(db);
}
async function createSqliteCommerceSchema(db) {
    // Base catalog tables first, so the columns below have tables to extend.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$variants$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureProductVariantsSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$product$2d$catalog$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureProductCatalogSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$pricing$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailPricingSchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$loyalty$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailLoyaltySchema"])(db);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$store$2d$credit$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureStoreCreditSchema"])(db);
    const columns = [
        [
            'products',
            'merchandising_type',
            "TEXT NOT NULL DEFAULT 'simple'"
        ],
        [
            'products',
            'online_title',
            'TEXT'
        ],
        [
            'products',
            'online_description',
            'TEXT'
        ],
        [
            'products',
            'online_summary',
            'TEXT'
        ],
        [
            'products',
            'online_slug',
            'TEXT'
        ],
        [
            'products',
            'seo_title',
            'TEXT'
        ],
        [
            'products',
            'seo_description',
            'TEXT'
        ],
        [
            'products',
            'online_enabled',
            'INTEGER NOT NULL DEFAULT 1'
        ],
        [
            'products',
            'featured',
            'INTEGER NOT NULL DEFAULT 0'
        ],
        [
            'products',
            'online_sort',
            'INTEGER NOT NULL DEFAULT 0'
        ],
        [
            'products',
            'online_category_id',
            'INTEGER'
        ],
        [
            'product_variants',
            'merchandising_signature',
            'TEXT'
        ],
        [
            'product_variants',
            'purchase_cost',
            'NUMERIC(14,2)'
        ],
        [
            'product_variants',
            'weight',
            'NUMERIC(14,3)'
        ],
        [
            'product_attribute_values',
            'short_code',
            'TEXT'
        ],
        [
            'product_attribute_values',
            'swatch',
            'TEXT'
        ],
        [
            'product_attributes',
            'online_filter',
            'INTEGER NOT NULL DEFAULT 0'
        ],
        [
            'product_categories',
            'merchandising_active',
            'INTEGER NOT NULL DEFAULT 1'
        ],
        [
            'product_categories',
            'online_enabled',
            'INTEGER NOT NULL DEFAULT 1'
        ],
        [
            'product_categories',
            'image_url',
            'TEXT'
        ]
    ];
    for (const [table, column, type] of columns)await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, table, column, type);
    const tables = [
        `CREATE TABLE IF NOT EXISTS retail_brands (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE,
      active INTEGER NOT NULL DEFAULT 1, description TEXT, logo_url TEXT)`,
        `CREATE TABLE IF NOT EXISTS retail_product_media (id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER NOT NULL,
      variant_id INTEGER, url TEXT NOT NULL, alt TEXT NOT NULL DEFAULT '', display_order INTEGER NOT NULL DEFAULT 0,
      is_primary INTEGER NOT NULL DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS retail_supplier_skus (id INTEGER PRIMARY KEY AUTOINCREMENT, variant_id INTEGER NOT NULL,
      supplier_id INTEGER NOT NULL, supplier_sku TEXT, supplier_barcode TEXT, minimum_order_quantity NUMERIC(14,3),
      preferred INTEGER NOT NULL DEFAULT 0, UNIQUE(variant_id, supplier_id))`,
        `CREATE TABLE IF NOT EXISTS retail_price_audit (id INTEGER PRIMARY KEY AUTOINCREMENT, action TEXT NOT NULL, actor_id INTEGER,
      source_id INTEGER, before_json TEXT, after_json TEXT, reason TEXT, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
        `CREATE TABLE IF NOT EXISTS retail_catalog_jobs (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, created_by INTEGER NOT NULL,
      payload_json TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'PREVIEW', result_json TEXT,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, applied_at DATETIME)`,
        `CREATE TABLE IF NOT EXISTS retail_online_events (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, event TEXT NOT NULL,
      actor_id INTEGER, detail TEXT, notification_status TEXT NOT NULL DEFAULT 'NO_PROVIDER', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
        `CREATE TABLE IF NOT EXISTS retail_customer_accounts (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id INTEGER NOT NULL UNIQUE,
      username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
        `CREATE TABLE IF NOT EXISTS retail_customer_invites (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE, expires_at DATETIME NOT NULL, used_at DATETIME, created_by INTEGER NOT NULL)`,
        `CREATE TABLE IF NOT EXISTS retail_customer_sessions (token_hash TEXT PRIMARY KEY, account_id INTEGER NOT NULL, expires_at DATETIME NOT NULL)`,
        `CREATE TABLE IF NOT EXISTS retail_public_limits (bucket TEXT PRIMARY KEY, window_start INTEGER NOT NULL, hits INTEGER NOT NULL)`,
        `CREATE TABLE IF NOT EXISTS product_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      reviewer_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      UNIQUE (product_id, reviewer_hash)
    )`,
        `CREATE TABLE IF NOT EXISTS retail_online_settings (id INTEGER PRIMARY KEY CHECK(id=1), enabled INTEGER NOT NULL DEFAULT 0,
      store_name TEXT NOT NULL DEFAULT '99 Shop by Shahana',
      pickup_instructions TEXT NOT NULL DEFAULT 'Collect from our store after your order is ready.',
      delivery_enabled INTEGER NOT NULL DEFAULT 0, delivery_fee NUMERIC(14,2) NOT NULL DEFAULT 0,
      free_delivery_threshold NUMERIC(14,2), reservation_minutes INTEGER NOT NULL DEFAULT 120,
      payment_instructions TEXT NOT NULL DEFAULT '', manual_payment_enabled INTEGER NOT NULL DEFAULT 0,
      return_policy TEXT NOT NULL DEFAULT 'Contact the store with your order number for a return or exchange.')`
    ];
    for (const sql of tables)await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, sql);
    await db.run('CREATE INDEX IF NOT EXISTS idx_product_reviews_recent ON product_reviews(product_id, id DESC)');
    // Plain INTEGER on SQLite: a foreign key to retail_sales breaks every cascading product
    // delete on databases where the sales schema has not been created yet. PostgreSQL keeps
    // the real foreign key (migration 008), and only completed sale ids are ever written here.
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'product_reviews', 'verified_sale_id', 'INTEGER');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_customer_accounts', 'recovery_phone', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_customer_accounts', 'reset_token_hash', 'TEXT');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$schema$2d$helpers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureColumn"])(db, 'retail_customer_accounts', 'reset_expires_at', 'INTEGER');
    await db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_retail_customer_reset_token ON retail_customer_accounts(reset_token_hash) WHERE reset_token_hash IS NOT NULL');
    for (const [column, type] of [
        [
            'brand_color',
            "TEXT NOT NULL DEFAULT '#20372e'"
        ],
        [
            'logo_url',
            'TEXT'
        ],
        [
            'contact_text',
            "TEXT NOT NULL DEFAULT ''"
        ],
        [
            'hero_text',
            "TEXT NOT NULL DEFAULT 'Thoughtfully selected essentials. A little discovery in every visit.'"
        ],
        [
            'guest_enabled',
            'INTEGER NOT NULL DEFAULT 1'
        ],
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
    await db.run('INSERT OR IGNORE INTO retail_online_settings (id) VALUES (1)');
    await db.run(`UPDATE retail_online_settings SET delivery_fee_min=delivery_fee, delivery_fee_max=delivery_fee
    WHERE id=1 AND COALESCE(delivery_fee_min,0)=0 AND COALESCE(delivery_fee_max,0)=0 AND COALESCE(delivery_fee,0)>0`);
    await db.run('INSERT OR IGNORE INTO retail_margin_policy (id) VALUES (1)');
    await db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_product_online_slug ON products(online_slug) WHERE online_slug IS NOT NULL');
    await db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_variant_merchandising_signature ON product_variants(product_id, merchandising_signature) WHERE merchandising_signature IS NOT NULL');
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/Desktop/99shop-system-main/lib/storefront.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "categorySlug",
    ()=>categorySlug,
    "getCategoryBySlug",
    ()=>getCategoryBySlug,
    "getFeaturedProducts",
    ()=>getFeaturedProducts,
    "getProductBySlug",
    ()=>getProductBySlug,
    "getProductsByCategoryId",
    ()=>getProductsByCategoryId,
    "getRelatedProducts",
    ()=>getRelatedProducts,
    "getSitemapProducts",
    ()=>getSitemapProducts,
    "getStorefrontCategories",
    ()=>getStorefrontCategories,
    "getTrendingProducts",
    ()=>getTrendingProducts,
    "isOnlineOrderingEnabled",
    ()=>isOnlineOrderingEnabled,
    "searchProducts",
    ()=>searchProducts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/public-image-url.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/storefront-seed-images.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/retail-commerce-schema.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
function categorySlug(name) {
    return String(name || '').toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
/**
 * Stock photos shipped with the site, used when a product has no uploaded
 * image yet. Keyed by product name so the original storefront's photography
 * survives until the shop uploads its own.
 */ /** Category artwork for categories whose products carry no image at all. */ const CATEGORY_IMAGES = {
    'hair-clips': '/storefront/hair-claws-and-clips.jpg',
    'cherry': '/storefront/cherry-charms.jpg',
    'charms-keychains': '/storefront/keychains-and-charms.jpg'
};
function productImage(row) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(row.image_url) || __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["SEED_IMAGES"][String(row.name || '').trim().toLowerCase()] || null;
}
function shapeProduct(row) {
    return {
        id: row.id,
        name: row.name,
        slug: row.online_slug || categorySlug(row.name) || String(row.id),
        description: row.online_description || row.description || '',
        summary: row.online_summary || '',
        price: Number(row.base_price) || 0,
        image: productImage(row),
        categoryId: row.category_id,
        categoryName: row.category_name || null,
        categorySlug: row.category_name ? categorySlug(row.category_name) : null,
        available: Number(row.is_available) === 1 && Number(row.category_active ?? 1) === 1,
        onlineReady: Number(row.online_enabled) === 1 && Number(row.online_category_enabled) === 1 && Number(row.online_category_active) === 1 && Number(row.has_online_variant) === 1,
        seoTitle: row.seo_title || '',
        seoDescription: row.seo_description || '',
        updatedAt: row.updated_at || row.created_at || null
    };
}
const PRODUCT_COLUMNS = `
  mi.id, mi.name, mi.description, mi.category_id, mi.base_price, mi.image_url,
  mi.is_available, mi.online_slug, mi.online_summary, mi.online_description,
  mi.online_enabled,
  mi.seo_title, mi.seo_description, mi.created_at, mi.updated_at,
  mc.name AS category_name, mc.is_active AS category_active,
  (SELECT oc.online_enabled FROM product_categories oc WHERE oc.id = COALESCE(mi.online_category_id, mi.category_id)) AS online_category_enabled,
  (SELECT oc.merchandising_active * oc.is_active FROM product_categories oc WHERE oc.id = COALESCE(mi.online_category_id, mi.category_id)) AS online_category_active,
  EXISTS(SELECT 1 FROM product_variants v WHERE v.product_id = mi.id AND v.merchandising_active = 1) AS has_online_variant
`;
/**
 * Product pages live at /products/<slug>. A product's slug is written once,
 * the first time it is listed, and never recomputed from the name — so
 * renaming a product keeps its address and every shared link keeps working.
 * The owner can still set a slug by hand in Merchandising.
 */ async function assignProductSlugs(db) {
    const rows = await db.all("SELECT id, name FROM products WHERE is_available = 1 AND (online_slug IS NULL OR online_slug = '')");
    for (const row of rows){
        const base = categorySlug(row.name) || 'product';
        const taken = await db.get('SELECT id FROM products WHERE online_slug = ? AND id <> ?', [
            base,
            row.id
        ]);
        try {
            await db.run("UPDATE products SET online_slug = ? WHERE id = ? AND (online_slug IS NULL OR online_slug = '')", [
                taken ? `${base}-${row.id}` : base,
                row.id
            ]);
        } catch  {
        // Another request claimed the same slug first; this row is picked up next time.
        }
    }
}
async function ready() {
    const db = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].getInstance();
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$retail$2d$commerce$2d$schema$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureRetailCommerceSchema"])(db); // SQLite gets the catalogue columns here; no-op on PostgreSQL.
    await assignProductSlugs(db);
    return db;
}
async function isOnlineOrderingEnabled() {
    const db = await ready();
    const settings = await db.get('SELECT enabled, guest_enabled FROM retail_online_settings WHERE id = 1');
    return Number(settings?.enabled) === 1 && Number(settings?.guest_enabled) === 1;
}
async function getStorefrontCategories() {
    const db = await ready();
    const rows = await db.all(`SELECT mc.id, mc.name, mc.description, mc.display_order, mc.image_url, mc.online_enabled, mc.merchandising_active,
            COUNT(mi.id) AS product_count,
            MIN(CASE WHEN mi.image_url IS NOT NULL AND mi.image_url <> '' THEN mi.image_url END) AS sample_image,
            MIN(mi.name) AS sample_name,
            MAX(COALESCE(mi.updated_at, mi.created_at)) AS last_changed
       FROM product_categories mc
       LEFT JOIN products mi
         ON mi.category_id = mc.id AND mi.is_available = 1
      WHERE mc.is_active = 1
      GROUP BY mc.id, mc.name, mc.description, mc.display_order, mc.image_url, mc.online_enabled, mc.merchandising_active
      HAVING COUNT(mi.id) > 0 OR mc.image_url LIKE '/storefront/catalog/categories/%'
      ORDER BY mc.display_order, mc.name`);
    return rows.map((row)=>{
        const slug = categorySlug(row.name);
        return {
            id: row.id,
            onlineReady: Boolean(Number(row.online_enabled) && Number(row.merchandising_active)),
            name: row.name,
            description: row.description || '',
            slug,
            productCount: Number(row.product_count) || 0,
            hasCategoryCover: String(row.image_url || '').startsWith('/storefront/catalog/categories/'),
            updatedAt: row.last_changed || null,
            image: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(row.image_url) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$public$2d$image$2d$url$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toPublicImageUrl"])(row.sample_image) || __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$seed$2d$images$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["SEED_IMAGES"][String(row.sample_name || '').trim().toLowerCase()] || CATEGORY_IMAGES[slug] || null
        };
    });
}
async function getCategoryBySlug(slug) {
    const categories = await getStorefrontCategories();
    return categories.find((c)=>c.slug === slug) || null;
}
async function getProductsByCategoryId(categoryId) {
    const db = await ready();
    const rows = await db.all(`SELECT ${PRODUCT_COLUMNS}
       FROM products mi
       JOIN product_categories mc ON mc.id = mi.category_id
      WHERE mi.is_available = 1 AND mi.category_id = ?
      ORDER BY mi.display_order, mi.name`, [
        categoryId
    ]);
    return rows.map(shapeProduct);
}
async function getFeaturedProducts(limit = 8, { onlineOnly = false } = {}) {
    const db = await ready();
    const rows = await db.all(`SELECT ${PRODUCT_COLUMNS}
       FROM products mi
       JOIN product_categories mc ON mc.id = mi.category_id
      WHERE mi.is_available = 1 AND mc.is_active = 1
        ${onlineOnly ? `AND mi.online_enabled = 1
          AND EXISTS(SELECT 1 FROM product_variants v WHERE v.product_id = mi.id AND v.merchandising_active = 1)
          AND EXISTS(SELECT 1 FROM product_categories oc WHERE oc.id = COALESCE(mi.online_category_id, mi.category_id) AND oc.online_enabled = 1 AND oc.merchandising_active = 1 AND oc.is_active = 1)` : ''}
      ORDER BY mi.created_at DESC, mi.id DESC
      LIMIT ?`, [
        limit
    ]);
    return rows.map(shapeProduct);
}
async function getTrendingProducts(limit = 8, { onlineOnly = false } = {}) {
    const db = await ready();
    let rows = [];
    try {
        rows = await db.all(`SELECT ${PRODUCT_COLUMNS}
         FROM products mi
         JOIN product_categories mc ON mc.id = mi.category_id
         JOIN (SELECT v.product_id, SUM(l.quantity) AS sold
                 FROM retail_sale_lines l
                 JOIN retail_sales s ON s.id = l.retail_sale_id AND s.status = 'COMPLETED'
                 JOIN product_variants v ON v.id = l.variant_id
                GROUP BY v.product_id) sales ON sales.product_id = mi.id
        WHERE mi.is_available = 1 AND mc.is_active = 1
          ${onlineOnly ? 'AND mi.online_enabled = 1' : ''}
        ORDER BY sales.sold DESC, mi.id DESC
        LIMIT ?`, [
            limit
        ]);
    } catch  {
        rows = [];
    }
    const products = rows.map(shapeProduct);
    if (products.length >= Math.min(4, limit)) return products;
    const fill = (await getFeaturedProducts(limit, {
        onlineOnly
    })).filter((product)=>!products.some((item)=>item.id === product.id));
    return [
        ...products,
        ...fill
    ].slice(0, limit);
}
async function searchProducts(query, limit = 48) {
    const needle = String(query || '').trim().toLowerCase().slice(0, 100);
    if (!needle) return [];
    const db = await ready();
    const like = `%${needle.replace(/[\\%_]/g, (char)=>`\\${char}`)}%`;
    const rows = await db.all(`SELECT ${PRODUCT_COLUMNS}
       FROM products mi
       JOIN product_categories mc ON mc.id = mi.category_id
      WHERE mi.is_available = 1 AND mc.is_active = 1
        AND (LOWER(mi.name) LIKE ? ESCAPE '\\' OR LOWER(COALESCE(mi.online_summary, '')) LIKE ? ESCAPE '\\'
          OR LOWER(COALESCE(mi.description, '')) LIKE ? ESCAPE '\\' OR LOWER(mc.name) LIKE ? ESCAPE '\\')
      ORDER BY CASE WHEN LOWER(mi.name) LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END, mi.name
      LIMIT ?`, [
        like,
        like,
        like,
        like,
        like,
        limit
    ]);
    return rows.map(shapeProduct);
}
async function getProductBySlug(slug) {
    const db = await ready();
    const row = await db.get(`SELECT ${PRODUCT_COLUMNS}
       FROM products mi
       JOIN product_categories mc ON mc.id = mi.category_id
      WHERE mi.online_slug = ?`, [
        String(slug || '').toLowerCase()
    ]);
    return row ? shapeProduct(row) : null;
}
async function getRelatedProducts(product, limit = 4) {
    const db = await ready();
    const rows = await db.all(`SELECT ${PRODUCT_COLUMNS}
       FROM products mi
       JOIN product_categories mc ON mc.id = mi.category_id
      WHERE mi.is_available = 1 AND mc.is_active = 1 AND mi.category_id = ? AND mi.id <> ?
      ORDER BY mi.display_order, mi.name
      LIMIT ?`, [
        product.categoryId,
        product.id,
        limit
    ]);
    return rows.map(shapeProduct);
}
async function getSitemapProducts() {
    const db = await ready();
    const rows = await db.all(`SELECT ${PRODUCT_COLUMNS}
       FROM products mi
       JOIN product_categories mc ON mc.id = mi.category_id
      WHERE mi.is_available = 1 AND mc.is_active = 1
      ORDER BY mi.id`);
    return rows.map(shapeProduct);
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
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
"[project]/Desktop/99shop-system-main/lib/storefront-links.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Storefront constants that client components need.
 *
 * Kept apart from `lib/storefront.js`, which opens the database and is
 * therefore server-only. The site's wording lives in `lib/site-content.js`
 * and is edited at /admin/website; only the shipped logo file is fixed here.
 */ __turbopack_context__.s([
    "LOGO_IMAGE",
    ()=>LOGO_IMAGE,
    "categoryHref",
    ()=>categoryHref
]);
const LOGO_IMAGE = '/storefront/99-shop-by-shahana-logo.jpg';
const categoryHref = (category, onlineEnabled)=>onlineEnabled && category.onlineReady ? `/store/category/${category.id}` : `/shop/${category.slug}`;
}),
"[project]/Desktop/99shop-system-main/lib/site-content.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CONTENT_DEFAULTS",
    ()=>CONTENT_DEFAULTS,
    "CONTENT_FIELDS",
    ()=>CONTENT_FIELDS,
    "CONTENT_GROUPS",
    ()=>CONTENT_GROUPS,
    "CONTENT_KEYS",
    ()=>CONTENT_KEYS,
    "FIELD_AREA",
    ()=>FIELD_AREA,
    "FIELD_IMAGE",
    ()=>FIELD_IMAGE,
    "FIELD_TEXT",
    ()=>FIELD_TEXT,
    "ensureSiteContentTable",
    ()=>ensureSiteContentTable,
    "getSiteContent",
    ()=>getSiteContent,
    "getStoredSiteContent",
    ()=>getStoredSiteContent,
    "orderMessageFor",
    ()=>orderMessageFor,
    "paragraphs",
    ()=>paragraphs,
    "saveSiteContent",
    ()=>saveSiteContent,
    "whatsappLink",
    ()=>whatsappLink
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/ensure-sqlite-table.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$links$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/storefront-links.js [app-route] (ecmascript)");
;
;
const FIELD_TEXT = 'text';
const FIELD_AREA = 'textarea';
const FIELD_IMAGE = 'image';
// Uploaded files, shipped storefront assets or an https:// link — never markup.
const IMAGE_VALUE = /^(?:\/uploads\/(?:products|menu)\/|\/api\/media\/|\/storefront\/|https:\/\/)[^\s"'<>]+$/;
const CONTENT_GROUPS = [
    {
        id: 'shop',
        title: 'Shop identity',
        blurb: 'Used across the storefront, the page titles and the footer.',
        fields: [
            {
                key: 'shop.logo',
                label: 'Logo',
                type: FIELD_IMAGE,
                default: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2d$links$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["LOGO_IMAGE"],
                hint: 'A square picture works best. A template logo set under Brand replaces it on the storefront.'
            },
            {
                key: 'shop.name',
                label: 'Shop name',
                type: FIELD_TEXT,
                default: '99 Shop by Shahana'
            },
            {
                key: 'shop.short_name',
                label: 'Short name',
                type: FIELD_TEXT,
                default: '99 Shop',
                hint: 'Shown in the header.'
            },
            {
                key: 'shop.brand_sub',
                label: 'Header sub-line',
                type: FIELD_TEXT,
                default: 'BY SHAHANA · SURKHET'
            },
            {
                key: 'shop.tagline',
                label: 'Tagline',
                type: FIELD_TEXT,
                default: 'Fashion and accessories in Surkhet',
                hint: 'Appears in the browser tab and search results.'
            },
            {
                key: 'shop.intro',
                label: 'Home page introduction',
                type: FIELD_AREA,
                default: 'Handpicked fashion and accessories from Surkhet. New pieces arrive every week, so there is always something new to discover.',
                hint: 'Shown on the first home page banner when you have not added your own.'
            },
            {
                key: 'shop.city',
                label: 'City',
                type: FIELD_TEXT,
                default: 'Surkhet'
            },
            {
                key: 'shop.address',
                label: 'Full address',
                type: FIELD_TEXT,
                default: 'Surkhet, Nepal'
            }
        ]
    },
    {
        id: 'contact',
        title: 'Contact & ordering',
        blurb: 'Where the order and contact buttons send customers.',
        fields: [
            {
                key: 'contact.phone_display',
                label: 'Phone (as shown)',
                type: FIELD_TEXT,
                default: '+977 976-7896814'
            },
            {
                key: 'contact.whatsapp_number',
                label: 'WhatsApp number',
                type: FIELD_TEXT,
                default: '9779767896814',
                hint: 'Digits only, including the country code. This is what the Order buttons dial.'
            },
            {
                key: 'contact.instagram_url',
                label: 'Instagram URL',
                type: FIELD_TEXT,
                default: 'https://www.instagram.com/99shop_surkhet'
            },
            {
                key: 'contact.instagram_handle',
                label: 'Instagram handle',
                type: FIELD_TEXT,
                default: '@99shop_surkhet'
            },
            {
                key: 'contact.tiktok_url',
                label: 'TikTok URL',
                type: FIELD_TEXT,
                default: 'https://www.tiktok.com/@99shop_surkhet'
            },
            {
                key: 'contact.tiktok_handle',
                label: 'TikTok handle',
                type: FIELD_TEXT,
                default: '@99shop_surkhet'
            },
            {
                key: 'contact.order_message',
                label: 'Pre-filled WhatsApp message',
                type: FIELD_AREA,
                default: "Hi 99 Shop! I'd like to place an order.",
                hint: 'Sent when someone taps a general Order button. Product buttons add the product name.'
            },
            // Optional facts. Left blank they are simply not shown, so the site never guesses.
            {
                key: 'contact.street_address',
                label: 'Street address (optional)',
                type: FIELD_TEXT,
                default: '',
                hint: 'Only if customers can visit. Leave blank to show just the city.'
            },
            {
                key: 'contact.hours',
                label: 'Opening hours (optional)',
                type: FIELD_TEXT,
                default: '',
                hint: 'e.g. Sun–Fri, 10am–7pm. Leave blank if you have no fixed hours.'
            },
            {
                key: 'contact.maps_url',
                label: 'Google Maps link (optional)',
                type: FIELD_TEXT,
                default: '',
                hint: 'Your Google Business Profile or Maps link, if you have one.'
            },
            {
                key: 'contact.facebook_url',
                label: 'Facebook page URL (optional)',
                type: FIELD_TEXT,
                default: ''
            },
            {
                key: 'contact.delivery_note',
                label: 'Delivery & pickup',
                type: FIELD_AREA,
                default: 'Pay on delivery around Surkhet, or collect from the store. We confirm the details with you before anything is sent.'
            }
        ]
    },
    {
        id: 'seo',
        title: 'Search & sharing',
        blurb: 'How the shop appears on Google and when a link is shared on WhatsApp or Instagram.',
        fields: [
            {
                key: 'seo.home_title',
                label: 'Home page title on Google',
                type: FIELD_TEXT,
                default: '99 Shop by Shahana | Fashion & Accessories in Surkhet',
                hint: 'Keep it under about 60 characters.'
            },
            {
                key: 'seo.home_description',
                label: 'Home page description on Google',
                type: FIELD_AREA,
                default: 'Shop handpicked fashion and accessories from 99 Shop by Shahana in Surkhet. New arrivals every week, store pickup and local delivery.',
                hint: 'About 150 characters. Write it for people, not for search engines.'
            },
            {
                key: 'seo.google_verification',
                label: 'Google Search Console code (optional)',
                type: FIELD_TEXT,
                default: '',
                hint: 'Paste only the content="…" value from the HTML tag Search Console gives you.'
            },
            {
                key: 'seo.ga_id',
                label: 'Google Analytics ID (optional)',
                type: FIELD_TEXT,
                default: '',
                hint: 'Looks like G-XXXXXXXXXX. Leave blank for no analytics.'
            }
        ]
    },
    {
        id: 'home',
        title: 'Home page',
        blurb: 'Words for the first banner when you have not added banners of your own, and the order button.',
        fields: [
            {
                key: 'home.eyebrow',
                label: 'Banner eyebrow',
                type: FIELD_TEXT,
                default: 'New season'
            },
            {
                key: 'home.headline',
                label: 'Banner headline',
                type: FIELD_TEXT,
                default: 'Style that feels like you'
            },
            {
                key: 'home.cta_secondary',
                label: 'Banner button',
                type: FIELD_TEXT,
                default: 'Shop the collection'
            },
            {
                key: 'home.cta_primary',
                label: 'Order button',
                type: FIELD_TEXT,
                default: 'Order on WhatsApp',
                hint: 'Used where the shop takes orders on WhatsApp.'
            }
        ]
    },
    {
        id: 'steps',
        title: 'How to order',
        blurb: 'The ordering steps on the contact page and the shopping benefits, when online ordering is off.',
        fields: [
            {
                key: 'steps.one_title',
                label: 'Step 1 title',
                type: FIELD_TEXT,
                default: 'Pick your favourites'
            },
            {
                key: 'steps.one_body',
                label: 'Step 1 text',
                type: FIELD_AREA,
                default: 'Browse the collection and note the pieces you love, or send us a screenshot.'
            },
            {
                key: 'steps.two_title',
                label: 'Step 2 title',
                type: FIELD_TEXT,
                default: 'Chat and confirm'
            },
            {
                key: 'steps.two_body',
                label: 'Step 2 text',
                type: FIELD_AREA,
                default: 'We reply with sizes, stock and photos, then confirm your order and delivery or pickup.'
            },
            {
                key: 'steps.three_title',
                label: 'Step 3 title',
                type: FIELD_TEXT,
                default: 'Receive your order'
            },
            {
                key: 'steps.three_body',
                label: 'Step 3 text',
                type: FIELD_AREA,
                default: 'Pay on delivery around Surkhet, or collect from the store. Every order is packed with care.'
            }
        ]
    },
    {
        id: 'category',
        title: 'Category pages',
        blurb: 'The note and the invitation under every category listing.',
        fields: [
            {
                key: 'category.empty_note',
                label: 'Empty category note',
                type: FIELD_AREA,
                default: 'Nothing in this category right now. Message us and we will tell you what is coming.'
            },
            {
                key: 'category.cta_title',
                label: 'Invitation heading',
                type: FIELD_TEXT,
                default: 'Looking for something specific?'
            },
            {
                key: 'category.cta_body',
                label: 'Invitation text',
                type: FIELD_AREA,
                default: 'We restock often. Ask us about sizes, colours and new arrivals.'
            },
            {
                key: 'category.cta_button',
                label: 'Invitation button',
                type: FIELD_TEXT,
                default: 'Ask on WhatsApp'
            }
        ]
    },
    {
        id: 'about',
        title: 'About page',
        blurb: 'Your story and the contact cards. The story also appears in the Brand story section.',
        fields: [
            {
                key: 'about.banner_title',
                label: 'Page heading',
                type: FIELD_TEXT,
                default: 'About us'
            },
            {
                key: 'about.banner_lede',
                label: 'Page introduction',
                type: FIELD_AREA,
                default: 'Who we are, what we stock and the fastest ways to reach us.'
            },
            {
                key: 'about.story_title',
                label: 'Story heading',
                type: FIELD_TEXT,
                default: 'Our story'
            },
            {
                key: 'about.story_body',
                label: 'Story',
                type: FIELD_AREA,
                default: "99 Shop by Shahana started in 2024 in Surkhet with a simple idea: great style should be easy to find close to home.\n\nEvery piece is handpicked. We would rather bring you a smaller collection we believe in than everything under the sun, and new arrivals land often.",
                hint: 'Leave a blank line between paragraphs.'
            },
            {
                key: 'about.signature',
                label: 'Signature',
                type: FIELD_TEXT,
                default: 'Shahana, 99 Shop'
            },
            {
                key: 'about.contact_tag',
                label: 'Contact eyebrow',
                type: FIELD_TEXT,
                default: 'Get in touch'
            },
            {
                key: 'about.contact_title',
                label: 'Contact heading',
                type: FIELD_TEXT,
                default: 'However you like to chat, we are there.'
            }
        ]
    },
    {
        id: 'footer',
        title: 'Footer',
        blurb: 'The bottom of every page.',
        fields: [
            {
                key: 'footer.shop_heading',
                label: 'Shop column heading',
                type: FIELD_TEXT,
                default: 'Shop'
            },
            {
                key: 'footer.description',
                label: 'Footer introduction',
                type: FIELD_AREA,
                default: 'Handpicked fashion and accessories from Surkhet, Nepal. Shop online or message us to order.'
            },
            {
                key: 'footer.reach_heading',
                label: 'Contact column heading',
                type: FIELD_TEXT,
                default: 'Contact'
            },
            {
                key: 'footer.note',
                label: 'Closing note',
                type: FIELD_TEXT,
                default: 'Made in Surkhet'
            }
        ]
    }
];
const CONTENT_FIELDS = new Map(CONTENT_GROUPS.flatMap((group)=>group.fields.map((field)=>[
            field.key,
            field
        ])));
const CONTENT_KEYS = [
    ...CONTENT_FIELDS.keys()
];
const CONTENT_DEFAULTS = Object.freeze(Object.fromEntries(CONTENT_KEYS.map((key)=>[
        key,
        CONTENT_FIELDS.get(key).default
    ])));
async function ensureSiteContentTable(db) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$ensure$2d$sqlite$2d$table$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureSqliteTable"])(db, `CREATE TABLE IF NOT EXISTS site_content (
      content_key TEXT PRIMARY KEY,
      content_value TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
}
async function getSiteContent(db) {
    await ensureSiteContentTable(db);
    let rows = [];
    try {
        rows = await db.all('SELECT content_key, content_value FROM site_content');
    } catch  {
        // A fresh Postgres database has not run the migration yet; defaults still
        // render the site correctly, so this must not take the storefront down.
        rows = [];
    }
    const stored = new Map((rows || []).map((row)=>[
            row.content_key,
            row.content_value
        ]));
    const content = {};
    for (const key of CONTENT_KEYS){
        const value = stored.get(key);
        content[key] = value == null || String(value).trim() === '' ? CONTENT_DEFAULTS[key] : value;
    }
    return content;
}
async function getStoredSiteContent(db) {
    await ensureSiteContentTable(db);
    const rows = await db.all('SELECT content_key, content_value FROM site_content');
    const stored = {};
    for (const row of rows || []){
        if (CONTENT_FIELDS.has(row.content_key)) stored[row.content_key] = row.content_value;
    }
    return stored;
}
async function saveSiteContent(db, patch = {}) {
    await ensureSiteContentTable(db);
    // Validate the selection before writing any fields.
    for (const [key, raw] of Object.entries(patch)){
        const value = String(raw ?? '').trim();
        const field = CONTENT_FIELDS.get(key);
        if (field?.type === FIELD_IMAGE && value && !IMAGE_VALUE.test(value)) {
            throw Object.assign(new Error('Upload the image, or use an https:// link.'), {
                status: 400
            });
        }
    }
    const written = [];
    for (const [key, raw] of Object.entries(patch)){
        if (!CONTENT_FIELDS.has(key)) continue;
        const field = CONTENT_FIELDS.get(key);
        const text = raw == null ? '' : String(raw).slice(0, 4000);
        const value = text;
        if (value.trim() === '') {
            await db.run('DELETE FROM site_content WHERE content_key = ?', [
                key
            ]);
        } else {
            await db.run(`INSERT INTO site_content (content_key, content_value, updated_at)
         VALUES (?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT (content_key) DO UPDATE SET
           content_value = EXCLUDED.content_value,
           updated_at = CURRENT_TIMESTAMP`, [
                key,
                value
            ]);
        }
        written.push(key);
    }
    return written;
}
function whatsappLink(content, message) {
    const number = String(content['contact.whatsapp_number'] || '').replace(/\D/g, '');
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
function orderMessageFor(content, productName) {
    return `Hi ${content['shop.short_name']}! I'd like to order the ${productName}.`;
}
function paragraphs(value) {
    return String(value || '').split(/\n\s*\n/).map((part)=>part.trim()).filter(Boolean);
}
}),
"[project]/Desktop/99shop-system-main/app/api/admin/site-content/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "PUT",
    ()=>PUT
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/db/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/storefront.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/api-guard.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$site$2d$content$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/site-content.js [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
async function GET(request) {
    try {
        const auth = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requireAuth"])(request, {
            roles: [
                'admin',
                'cashier'
            ],
            permission: 'cms.manage'
        });
        if (auth.error) return auth.error;
        const db = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].getInstance();
        const [stored, categories] = await Promise.all([
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$site$2d$content$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getStoredSiteContent"])(db),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$storefront$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getStorefrontCategories"])()
        ]);
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            groups: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$site$2d$content$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["CONTENT_GROUPS"],
            defaults: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$site$2d$content$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["CONTENT_DEFAULTS"],
            stored,
            previewCategoryPath: categories[0] ? `/shop/${categories[0].slug}` : null
        });
    } catch (error) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["handleRouteError"])(error, 'Could not load the website content.');
    }
}
async function PUT(request) {
    try {
        const auth = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requireAuth"])(request, {
            roles: [
                'admin',
                'cashier'
            ],
            permission: 'cms.manage'
        });
        if (auth.error) return auth.error;
        const body = await request.json();
        const patch = body && typeof body === 'object' ? body.content : null;
        if (!patch || typeof patch !== 'object') {
            return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Nothing to save.'
            }, {
                status: 400
            });
        }
        const db = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$db$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].getInstance();
        const written = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$site$2d$content$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["saveSiteContent"])(db, patch);
        const stored = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$site$2d$content$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getStoredSiteContent"])(db);
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: true,
            saved: written.length,
            stored
        });
    } catch (error) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$api$2d$guard$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["handleRouteError"])(error, 'Could not save the website content.');
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__21335a0f._.js.map