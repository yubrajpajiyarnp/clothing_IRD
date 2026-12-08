import { cashSafePayload, assertCashClosingAllowed } from '@/lib/cash-closing-policy.js';
import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureAccountingSchema, accountBalance } from '@/lib/accounting.js';
import {
  listDrawers,
  listSessions,
  openSession,
  closeSession,
  createDrawer,
  recordCashMovement,
  listCashMovements,
  listBankAccounts,
  CASH_IN_TYPES,
  CASH_OUT_TYPES,
} from '@/lib/accounting-cash.js';
import { currentBusinessDayId } from '@/lib/business-days.js';

import { branchScope, requireBranch, scopeRegisterIds } from '@/lib/locations/branch.js';
import { assignRegister } from '@/lib/locations/service.js';

const DRAWER_ROLES = ['admin', 'cashier'];

/**
 * Registers of the selected branches. `restricted` is false when the selection
 * covers every register (a single store, or "All locations" for headquarters),
 * so those keep the original behaviour exactly.
 */
async function registerScope(db, request, auth) {
  const scope = await branchScope(db, request, auth);
  const allowed = await scopeRegisterIds(db, scope);
  const all = (await listDrawers(db)).map((d) => Number(d.id));
  const restricted = !!allowed && all.some((id) => !allowed.includes(id));
  const check = (drawerId) => {
    if (drawerId && allowed && !allowed.includes(Number(drawerId))) throw Object.assign(new Error('That register belongs to another branch.'), { status: 404, expose: true });
  };
  return { scope, allowed, restricted, check };
}

/** Register an action works on: the one named (if in scope), else the branch's open or first register. */
async function pickRegister(db, rs, requested, what) {
  if (requested) { rs.check(requested); return Number(requested); }
  if (rs.scope.unscoped) return null; // no location tables: the original default rule
  requireBranch(rs.scope, what);
  const ids = rs.allowed.length ? rs.allowed : [-1];
  const open = await db.get(`SELECT drawer_id FROM drawer_sessions WHERE status = 'open' AND drawer_id IN (${ids.map(() => '?').join(',')}) ORDER BY id DESC LIMIT 1`, ids);
  if (open) return Number(open.drawer_id);
  const first = await db.get(`SELECT id FROM cash_drawers WHERE is_active = 1 AND id IN (${ids.map(() => '?').join(',')}) ORDER BY id LIMIT 1`, ids);
  if (!first) throw Object.assign(new Error(`${rs.scope.branch.name} has no register yet. Add one while this branch is selected.`), { status: 409, code: 'register_missing', expose: true });
  return Number(first.id);
}

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: DRAWER_ROLES, permission: 'cash_drawer.manage', locationAware: 'company' });
    if (auth.error) return auth.error;
    const respond = (value, options) => NextResponse.json(cashSafePayload(value, auth.user), options);
    const db = Database.getInstance();
    await ensureAccountingSchema(db);
    const q = new URL(request.url).searchParams;
    const rs = await registerScope(db, request, auth);
    rs.check(q.get('drawer_id'));
    // Restricted to some branches: history is one of their registers at a time (never the whole company's).
    const drawerFilter = q.get('drawer_id') || (rs.restricted ? String(rs.allowed[0] ?? -1) : null);
    const [drawers, sessionResult, movementResult, banks] = await Promise.all([
      listDrawers(db).then((rows) => (rs.allowed ? rows.filter((d) => rs.allowed.includes(Number(d.id))) : rows)),
      listSessions(db, {
        paged: true,
        drawerId: drawerFilter, page: q.get('session_page'), pageSize: q.get('session_page_size'),
        search: q.get('session_search'), from: q.get('session_from'), to: q.get('session_to'), status: q.get('session_status'),
      }),
      listCashMovements(db, {
        paged: true,
        drawerId: drawerFilter || null, page: q.get('movement_page'), pageSize: q.get('movement_page_size'),
        search: q.get('movement_search'), from: q.get('movement_from'), to: q.get('movement_to'), direction: q.get('movement_direction'),
      }),
      listBankAccounts(db),
    ]);
    const open = await db.get(
      `SELECT s.*, d.name AS drawer_name, u.full_name AS opened_by_name
       FROM drawer_sessions s JOIN cash_drawers d ON d.id=s.drawer_id
       LEFT JOIN users u ON u.id=s.opened_by
       WHERE s.status='open' ${drawerFilter ? 'AND s.drawer_id=?' : ''} ORDER BY s.id DESC LIMIT 1`,
      drawerFilter ? [drawerFilter] : []
    ) || null;
    let expected_cash = null;
    if (open?.drawer_id) {
      expected_cash = await accountBalance(db, '1010', { drawerId: open.drawer_id });
    }
    return respond({
      drawers,
      sessions: sessionResult.rows,
      session_pagination: sessionResult.pagination,
      open,
      expected_cash,
      movements: movementResult.rows,
      movement_pagination: movementResult.pagination,
      banks,
      cash_in_types: Object.entries(CASH_IN_TYPES).map(([value, meta]) => ({
        value,
        label: meta.label,
        needs_bank: Boolean(meta.needsBank),
      })),
      cash_out_types: Object.entries(CASH_OUT_TYPES).map(([value, meta]) => ({
        value,
        label: meta.label,
        needs_bank: Boolean(meta.needsBank),
      })),
    });
  } catch (error) {
    return handleRouteError(error, 'Failed to load cash drawer');
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: DRAWER_ROLES, permission: 'cash_drawer.manage', locationAware: 'company' });
    if (auth.error) return auth.error;
    const respond = (value, options) => NextResponse.json(cashSafePayload(value, auth.user), options);
    const db = Database.getInstance();
    await ensureAccountingSchema(db);
    const data = await request.json();
    const rs = await registerScope(db, request, auth);

    if (data.action === 'add_drawer') {
      if (auth.user?.role !== 'admin') {
        return respond({ error: 'Only admin can add drawers.' }, { status: 403 });
      }
      const drawer = await createDrawer(db, data.name);
      // Added while a branch is selected: the register belongs to that branch (audited).
      if (rs.scope.branch && !rs.scope.isMain) await assignRegister(db, rs.scope.access, auth.user, drawer.id, rs.scope.branch.id);
      return respond({ drawer }, { status: 201 });
    }

    if (data.action === 'cash_in' || data.action === 'cash_out') {
      const businessDayId = await currentBusinessDayId(db, { required: true });
      const result = await recordCashMovement(db, {
        direction: data.action === 'cash_in' ? 'in' : 'out',
        movement_type: data.movement_type,
        amount: data.amount,
        reason: data.reason || data.note,
        created_by: auth.user?.id || null,
        drawer_id: await pickRegister(db, rs, data.drawer_id, 'record cash in or out'),
        bank_account_id: data.bank_account_id || null,
        external_ref: data.external_ref || null,
        business_day_id: businessDayId,
      });
      const expected_cash = await accountBalance(db, '1010', { drawerId: result.drawer_id });
      return respond({
        message: data.action === 'cash_in' ? 'Cash in recorded.' : 'Cash out recorded.',
        ...result,
        expected_cash,
      }, { status: 201 });
    }

    const businessDayId = await currentBusinessDayId(db, { required: true });
    const session = await openSession(db, { ...data, drawer_id: await pickRegister(db, rs, data.drawer_id, 'open a register'), opened_by: auth.user?.id || null, business_day_id: businessDayId });
    return respond({ message: 'Drawer opened.', session }, { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Failed to update cash drawer');
  }
}

export async function PUT(request) {
  try {
    const auth = await requireAuth(request, { roles: DRAWER_ROLES, permission: 'cash_drawer.manage', locationAware: 'company' });
    if (auth.error) return auth.error;
    const respond = (value, options) => NextResponse.json(cashSafePayload(value, auth.user), options);
    const db = Database.getInstance();
    await ensureAccountingSchema(db);
    await currentBusinessDayId(db, { required: true });
    const data = await request.json();
    const rs = await registerScope(db, request, auth);
    const target = await db.get('SELECT drawer_id FROM drawer_sessions WHERE id = ?', [data.session_id]);
    if (target) rs.check(target.drawer_id);
    assertCashClosingAllowed(auth.user);
    const session = await closeSession(db, { ...data, closed_by: auth.user?.id || null });
    return respond({ message: 'Drawer closed.', session });
  } catch (error) {
    return handleRouteError(error, 'Failed to close drawer');
  }
}
