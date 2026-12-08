(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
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
"[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/bikram-sambat/src/index.js [app-client] (ecmascript)");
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
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    if (!window.localStorage) return 'AD';
    return normalizeCalendarSystem(window.localStorage.getItem(CALENDAR_STORAGE_KEY));
}
function setCalendarSystem(value) {
    const normalized = normalizeCalendarSystem(value);
    if ("TURBOPACK compile-time truthy", 1) {
        window.localStorage.setItem(CALENDAR_STORAGE_KEY, normalized);
        document.documentElement.dataset.calendarSystem = normalized;
        window.dispatchEvent(new CustomEvent(CALENDAR_EVENT, {
            detail: normalized
        }));
    }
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
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].toBik(adIso);
}
function adToBsIso(adIso) {
    const { year, month, day } = adToBsParts(adIso);
    return `${year}-${pad(month)}-${pad(day)}`;
}
function bsDaysInMonth(year, month) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].daysInMonth(Number(year), Number(month));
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
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$bikram$2d$sambat$2f$src$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].toGreg_text(year, month, day);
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/lib/calendar-context.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CalendarSystemProvider",
    ()=>CalendarSystemProvider,
    "useCalendarSystem",
    ()=>useCalendarSystem
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/calendar-system.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
const CalendarContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    calendarSystem: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CALENDAR_SYSTEM"],
    setCalendarSystem: ()=>{}
});
function CalendarSystemProvider({ children }) {
    _s();
    const [calendarSystem, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_CALENDAR_SYSTEM"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CalendarSystemProvider.useEffect": ()=>{
            const cached = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getCalendarSystem"])();
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCalendarSystem"])(cached);
            queueMicrotask({
                "CalendarSystemProvider.useEffect": ()=>setState(cached)
            }["CalendarSystemProvider.useEffect"]);
            const sync = {
                "CalendarSystemProvider.useEffect.sync": (event)=>setState((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeCalendarSystem"])(event.detail))
            }["CalendarSystemProvider.useEffect.sync"];
            window.addEventListener(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CALENDAR_EVENT"], sync);
            const token = window.localStorage.getItem('pos_token');
            if (token) {
                fetch('/api/admin/settings', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }).then({
                    "CalendarSystemProvider.useEffect": (response)=>response.ok ? response.json() : null
                }["CalendarSystemProvider.useEffect"]).then({
                    "CalendarSystemProvider.useEffect": (data)=>{
                        if (!data) return;
                        const live = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeCalendarSystem"])(data.settings?.calendar_system);
                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCalendarSystem"])(live);
                        setState(live);
                    }
                }["CalendarSystemProvider.useEffect"]).catch({
                    "CalendarSystemProvider.useEffect": ()=>{}
                }["CalendarSystemProvider.useEffect"]);
            }
            return ({
                "CalendarSystemProvider.useEffect": ()=>window.removeEventListener(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CALENDAR_EVENT"], sync)
            })["CalendarSystemProvider.useEffect"];
        }
    }["CalendarSystemProvider.useEffect"], []);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "CalendarSystemProvider.useMemo[value]": ()=>({
                calendarSystem,
                setCalendarSystem: ({
                    "CalendarSystemProvider.useMemo[value]": (next)=>{
                        const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$system$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCalendarSystem"])(next);
                        setState(normalized);
                    }
                })["CalendarSystemProvider.useMemo[value]"]
            })
    }["CalendarSystemProvider.useMemo[value]"], [
        calendarSystem
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(CalendarContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/lib/calendar-context.jsx",
        lineNumber: 48,
        columnNumber: 10
    }, this);
}
_s(CalendarSystemProvider, "OOu/X5QlikNxeQG5arO9TgHDA70=");
_c = CalendarSystemProvider;
function useCalendarSystem() {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(CalendarContext);
}
_s1(useCalendarSystem, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
var _c;
__turbopack_context__.k.register(_c, "CalendarSystemProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/ui/toast.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ToastProvider",
    ()=>ToastProvider,
    "useToast",
    ()=>useToast
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/x.js [app-client] (ecmascript) <export default as X>");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
const ToastContext = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"]({});
function ToastProvider({ children }) {
    _s();
    const [toasts, setToasts] = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]([]);
    const addToast = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "ToastProvider.useCallback[addToast]": ({ title, description, variant = 'default', duration = 3000 })=>{
            const id = Math.random().toString(36).substr(2, 9);
            const toast = {
                id,
                title,
                description,
                variant
            };
            setToasts({
                "ToastProvider.useCallback[addToast]": (prev)=>[
                        ...prev,
                        toast
                    ]
            }["ToastProvider.useCallback[addToast]"]);
            if (duration > 0) {
                setTimeout({
                    "ToastProvider.useCallback[addToast]": ()=>{
                        setToasts({
                            "ToastProvider.useCallback[addToast]": (prev)=>prev.filter({
                                    "ToastProvider.useCallback[addToast]": (toast)=>toast.id !== id
                                }["ToastProvider.useCallback[addToast]"])
                        }["ToastProvider.useCallback[addToast]"]);
                    }
                }["ToastProvider.useCallback[addToast]"], duration);
            }
            return id;
        }
    }["ToastProvider.useCallback[addToast]"], []);
    const removeToast = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "ToastProvider.useCallback[removeToast]": (id)=>{
            setToasts({
                "ToastProvider.useCallback[removeToast]": (prev)=>prev.filter({
                        "ToastProvider.useCallback[removeToast]": (toast)=>toast.id !== id
                    }["ToastProvider.useCallback[removeToast]"])
            }["ToastProvider.useCallback[removeToast]"]);
        }
    }["ToastProvider.useCallback[removeToast]"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ToastContext.Provider, {
        value: {
            addToast,
            removeToast
        },
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "pointer-events-none fixed top-0 right-0 z-[200] flex max-h-screen w-full flex-col-reverse p-4 sm:top-auto sm:right-0 sm:bottom-0 sm:flex-col md:max-w-[420px]",
                children: toasts.map((toast)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Toast, {
                        ...toast,
                        onClose: ()=>removeToast(toast.id)
                    }, toast.id, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
                        lineNumber: 35,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
                lineNumber: 33,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
        lineNumber: 31,
        columnNumber: 5
    }, this);
}
_s(ToastProvider, "tmfEFb4ovUrwhRRzkxJL7vA7ka4=");
_c = ToastProvider;
function useToast() {
    _s1();
    const context = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"](ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
}
_s1(useToast, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
const toastVariants = {
    default: "bg-white border-gray-300 shadow-xl",
    success: "bg-green-500 border-green-600 text-white shadow-xl",
    error: "bg-red-500 border-red-600 text-white shadow-xl",
    warning: "bg-yellow-500 border-yellow-600 text-white shadow-xl"
};
function Toast({ title, description, variant = 'default', onClose }) {
    const variantStyles = toastVariants[variant] || toastVariants.default;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all mb-2 ${variantStyles}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-1",
                children: [
                    title && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-sm font-bold",
                        children: title
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
                        lineNumber: 65,
                        columnNumber: 19
                    }, this),
                    description && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-sm font-medium",
                        children: description
                    }, void 0, false, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
                        lineNumber: 66,
                        columnNumber: 25
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
                lineNumber: 64,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                onClick: onClose,
                className: "absolute right-2 top-2 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                    className: "h-4 w-4"
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
                    lineNumber: 72,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
                lineNumber: 68,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/ui/toast.jsx",
        lineNumber: 61,
        columnNumber: 5
    }, this);
}
_c1 = Toast;
var _c, _c1;
__turbopack_context__.k.register(_c, "ToastProvider");
__turbopack_context__.k.register(_c1, "Toast");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/ui/confirm.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ConfirmProvider",
    ()=>ConfirmProvider,
    "useConfirm",
    ()=>useConfirm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
/**
 * App-wide custom confirm / prompt / alert dialogs — a themed replacement for
 * the browser's window.confirm/prompt/alert. Promise-based so callers can
 * `await` a decision inline.
 *
 *   const { confirm, prompt, alert } = useConfirm();
 *
 *   if (!(await confirm({ title, message, tone: 'danger' }))) return;
 *
 *   const reason = await prompt({ title, message, label: 'Reason', required: true });
 *   if (reason == null) return;          // cancelled
 *
 *   await alert({ title, message });     // single OK button
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/@radix-ui/react-dialog/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-client] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/info.js [app-client] (ecmascript) <export default as Info>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-client] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-client] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/lucide-react/dist/esm/icons/x.js [app-client] (ecmascript) <export default as X>");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
const ConfirmContext = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"](null);
const TONES = {
    default: {
        ring: 'bg-blue-100 text-blue-600',
        btn: 'bg-blue-600 hover:bg-blue-700',
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__["Info"]
    },
    danger: {
        ring: 'bg-red-100 text-red-600',
        btn: 'bg-red-600 hover:bg-red-700',
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"]
    },
    warning: {
        ring: 'bg-amber-100 text-amber-600',
        btn: 'bg-amber-500 hover:bg-amber-600',
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"]
    },
    delete: {
        ring: 'bg-red-100 text-red-600',
        btn: 'bg-red-600 hover:bg-red-700',
        Icon: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"]
    }
};
function ConfirmProvider({ children }) {
    _s();
    const [dialog, setDialog] = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [value, setValue] = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]('');
    const [busy, setBusy] = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const resolver = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](null);
    const open = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "ConfirmProvider.useCallback[open]": (opts)=>{
            return new Promise({
                "ConfirmProvider.useCallback[open]": (resolve)=>{
                    resolver.current = resolve;
                    setValue(opts?.defaultValue ?? '');
                    setBusy(false);
                    setDialog({
                        mode: opts.mode || 'confirm',
                        title: opts.title || 'Are you sure?',
                        message: opts.message || '',
                        tone: opts.tone || (opts.mode === 'alert' ? 'default' : 'warning'),
                        confirmLabel: opts.confirmLabel || (opts.mode === 'alert' ? 'OK' : 'Confirm'),
                        cancelLabel: opts.cancelLabel || 'Cancel',
                        label: opts.label || null,
                        placeholder: opts.placeholder || '',
                        required: opts.required !== false && opts.mode === 'prompt',
                        multiline: !!opts.multiline
                    });
                }
            }["ConfirmProvider.useCallback[open]"]);
        }
    }["ConfirmProvider.useCallback[open]"], []);
    const settle = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "ConfirmProvider.useCallback[settle]": (result)=>{
            const resolve = resolver.current;
            resolver.current = null;
            setDialog(null);
            setValue('');
            setBusy(false);
            resolve?.(result);
        }
    }["ConfirmProvider.useCallback[settle]"], []);
    const api = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"]({
        "ConfirmProvider.useMemo[api]": ()=>({
                confirm: ({
                    "ConfirmProvider.useMemo[api]": (opts = {})=>open({
                            ...opts,
                            mode: 'confirm'
                        })
                })["ConfirmProvider.useMemo[api]"],
                prompt: ({
                    "ConfirmProvider.useMemo[api]": (opts = {})=>open({
                            ...opts,
                            mode: 'prompt'
                        })
                })["ConfirmProvider.useMemo[api]"],
                alert: ({
                    "ConfirmProvider.useMemo[api]": (opts = {})=>open({
                            ...opts,
                            mode: 'alert'
                        })
                })["ConfirmProvider.useMemo[api]"]
            })
    }["ConfirmProvider.useMemo[api]"], [
        open
    ]);
    const onCancel = ()=>{
        if (busy) return;
        settle(dialog.mode === 'prompt' ? null : false);
    };
    const onConfirm = ()=>{
        if (dialog.mode === 'prompt') {
            const trimmed = String(value).trim();
            if (dialog.required && !trimmed) return;
            settle(trimmed);
        } else {
            settle(true);
        }
    };
    const tone = dialog ? TONES[dialog.tone] || TONES.default : TONES.default;
    const ToneIcon = tone.Icon;
    const confirmDisabled = busy || dialog?.mode === 'prompt' && dialog.required && !String(value).trim();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ConfirmContext.Provider, {
        value: api,
        children: [
            children,
            dialog && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Root"], {
                open: true,
                onOpenChange: (next)=>{
                    if (!next) onCancel();
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Portal"], {
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Content"], {
                        "aria-describedby": undefined,
                        className: "fixed inset-0 z-[120] flex items-end justify-center sm:items-center",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "absolute inset-0 bg-slate-900/50 backdrop-blur-[1px] animate-in fade-in duration-150",
                                onClick: onCancel
                            }, void 0, false, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                lineNumber: 99,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative z-10 w-full max-w-md rounded-t-2xl bg-white p-5 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200 sm:rounded-2xl sm:p-6",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: onCancel,
                                        className: "absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700",
                                        "aria-label": "Close",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                            className: "h-4 w-4"
                                        }, void 0, false, {
                                            fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                            lineNumber: 110,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                        lineNumber: 104,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-start gap-3.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: `shrink-0 rounded-xl p-2.5 ${tone.ring}`,
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ToneIcon, {
                                                    className: "h-5 w-5"
                                                }, void 0, false, {
                                                    fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                    lineNumber: 115,
                                                    columnNumber: 17
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                lineNumber: 114,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "min-w-0 flex-1 pr-4",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Title"], {
                                                        asChild: true,
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                            className: "text-lg font-bold text-slate-900",
                                                            children: dialog.title
                                                        }, void 0, false, {
                                                            fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                            lineNumber: 118,
                                                            columnNumber: 44
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                        lineNumber: 118,
                                                        columnNumber: 17
                                                    }, this),
                                                    dialog.message && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "mt-1 whitespace-pre-line text-sm text-slate-600",
                                                        children: dialog.message
                                                    }, void 0, false, {
                                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                        lineNumber: 120,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                lineNumber: 117,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                        lineNumber: 113,
                                        columnNumber: 13
                                    }, this),
                                    dialog.mode === 'prompt' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mt-4",
                                        children: [
                                            dialog.label && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "mb-1 block text-xs font-semibold text-slate-700",
                                                children: [
                                                    dialog.label,
                                                    dialog.required && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-red-500",
                                                        children: " *"
                                                    }, void 0, false, {
                                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                        lineNumber: 129,
                                                        columnNumber: 55
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                lineNumber: 128,
                                                columnNumber: 19
                                            }, this),
                                            dialog.multiline ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                                autoFocus: true,
                                                rows: 3,
                                                value: value,
                                                onChange: (e)=>setValue(e.target.value),
                                                placeholder: dialog.placeholder,
                                                className: "w-full resize-none rounded-xl border-2 border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-400 focus:outline-none"
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                lineNumber: 133,
                                                columnNumber: 19
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                autoFocus: true,
                                                type: "text",
                                                value: value,
                                                onChange: (e)=>setValue(e.target.value),
                                                onKeyDown: (e)=>{
                                                    if (e.key === 'Enter' && !confirmDisabled) onConfirm();
                                                },
                                                placeholder: dialog.placeholder,
                                                className: "w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-400 focus:outline-none"
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                lineNumber: 142,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                        lineNumber: 126,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
                                        children: [
                                            dialog.mode !== 'alert' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: onCancel,
                                                disabled: busy,
                                                className: "rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 sm:min-w-[110px]",
                                                children: dialog.cancelLabel
                                            }, void 0, false, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                lineNumber: 157,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: onConfirm,
                                                disabled: confirmDisabled,
                                                className: `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 sm:min-w-[110px] ${tone.btn}`,
                                                children: [
                                                    busy && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        className: "h-4 w-4 animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                        lineNumber: 172,
                                                        columnNumber: 26
                                                    }, this),
                                                    dialog.confirmLabel
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                                lineNumber: 166,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                        lineNumber: 155,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                                lineNumber: 103,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                        lineNumber: 98,
                        columnNumber: 9
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                    lineNumber: 97,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
                lineNumber: 96,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Desktop/99shop-system-main/components/ui/confirm.jsx",
        lineNumber: 92,
        columnNumber: 5
    }, this);
}
_s(ConfirmProvider, "T/FutyhX+QlA56z5GU5qbHYXwzU=");
_c = ConfirmProvider;
function useConfirm() {
    _s1();
    const ctx = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"](ConfirmContext);
    if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
    return ctx;
}
_s1(useConfirm, "/dMy7t63NXD4eYACoT93CePwGrg=");
var _c;
__turbopack_context__.k.register(_c, "ConfirmProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/staff-providers.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>StaffProviders
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2d$context$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/auth-context.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$context$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/lib/calendar-context.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$ui$2f$toast$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/ui/toast.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$ui$2f$confirm$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/99shop-system-main/components/ui/confirm.jsx [app-client] (ecmascript)");
'use client';
;
;
;
;
;
function StaffProviders({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$auth$2d$context$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AuthProvider"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$lib$2f$calendar$2d$context$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CalendarSystemProvider"], {
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$ui$2f$toast$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ToastProvider"], {
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$99shop$2d$system$2d$main$2f$components$2f$ui$2f$confirm$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ConfirmProvider"], {
                    children: children
                }, void 0, false, {
                    fileName: "[project]/Desktop/99shop-system-main/components/staff-providers.jsx",
                    lineNumber: 7,
                    columnNumber: 63
                }, this)
            }, void 0, false, {
                fileName: "[project]/Desktop/99shop-system-main/components/staff-providers.jsx",
                lineNumber: 7,
                columnNumber: 48
            }, this)
        }, void 0, false, {
            fileName: "[project]/Desktop/99shop-system-main/components/staff-providers.jsx",
            lineNumber: 7,
            columnNumber: 24
        }, this)
    }, void 0, false, {
        fileName: "[project]/Desktop/99shop-system-main/components/staff-providers.jsx",
        lineNumber: 7,
        columnNumber: 10
    }, this);
}
_c = StaffProviders;
var _c;
__turbopack_context__.k.register(_c, "StaffProviders");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/Desktop/99shop-system-main/components/staff-providers.jsx [app-client] (ecmascript, next/dynamic entry)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/99shop-system-main/components/staff-providers.jsx [app-client] (ecmascript)"));
}),
]);

//# sourceMappingURL=Desktop_99shop-system-main_843f5917._.js.map