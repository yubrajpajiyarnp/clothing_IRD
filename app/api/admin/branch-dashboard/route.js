import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { isPermissionAllowedSync } from '@/lib/permissions.js';
import { nepalDateString } from '@/lib/report-dates.js';
import { branchFinanceScope, scopePlaceIds, SELLING_TYPES } from '@/lib/locations/branch.js';
import { scopeHeading } from '@/lib/locations/journal-branch.js';
import { getBranchDashboard } from '@/lib/branch-dashboard.js';

const RANGES = ['today', 'yesterday', '7d', '14d', '30d', 'month', 'custom'];
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const shift = (iso, days) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };

function resolveRange(params) {
  const today = nepalDateString(new Date());
  const key = RANGES.includes(params.get('range')) ? params.get('range') : 'today';
  let from = today; let to = today;
  if (key === 'yesterday') { from = shift(today, -1); to = from; }
  if (key === '7d') from = shift(today, -6);
  if (key === '14d') from = shift(today, -13);
  if (key === '30d') from = shift(today, -29);
  if (key === 'month') from = `${today.slice(0, 7)}-01`;
  if (key === 'custom') {
    from = params.get('from'); to = params.get('to');
    if (!ISO.test(from || '') || !ISO.test(to || '') || from > to || shift(from, 366) < to) {
      throw Object.assign(new Error('Choose a valid date range of up to one year.'), { status: 400, expose: true });
    }
  }
  // Single days show the last 14 days of trend; longer ranges trend over themselves.
  const trendFrom = from === to ? shift(to, -13) : from;
  return { key, from, to, trendFrom, today };
}

/**
 * GET ?range=today|yesterday|7d|14d|30d|month|custom(&from&to)
 * Executive dashboard for the branch(es) selected in the sidebar. The server
 * decides the scope from the caller's authorized selection: a branch, several
 * branches, or the whole company ("All locations", company-wide users only).
 */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'manager', 'accountant'], permission: 'dashboard.view', locationAware: 'company' });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    const range = resolveRange(new URL(request.url).searchParams);
    const finance = await branchFinanceScope(db, request, auth);
    const ctx = finance.ctx;
    const can = (key) => isPermissionAllowedSync(auth.user.role, key);

    let branches;
    if (ctx.unscoped) {
      branches = [{ id: 0, name: 'Main store', code: 'MAIN', is_main: true, placeIds: [null] }];
    } else {
      const tree = ctx.access.tree;
      const selling = tree.locations.filter((l) => ctx.locationIds.includes(Number(l.id)) && l.status !== 'archived'
        && l.ownership === 'company' && (Number(l.is_default) === 1 || SELLING_TYPES.has(l.location_type)));
      branches = await Promise.all(selling.map(async (l) => ({ id: Number(l.id), name: l.name, code: l.code, is_main: Number(l.is_default) === 1,
        placeIds: await scopePlaceIds(db, { unscoped: false, locationIds: [Number(l.id)] }) })));
    }
    const placeIds = finance.companyWide ? null : await scopePlaceIds(db, ctx);
    const data = await getBranchDashboard(db, { ...range, placeIds, branches, financeScope: finance,
      mainId: ctx.access?.defaultLocationId ?? null, companyWide: finance.companyWide, can });
    return NextResponse.json({
      ...data,
      range: { key: range.key, from: range.from, to: range.to, today: range.today },
      scope: { ...scopeHeading(finance), branch_count: branches.length },
      can_bill: !!ctx.branch || !!ctx.unscoped,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not load the dashboard.');
  }
}
