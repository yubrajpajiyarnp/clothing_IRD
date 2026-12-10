import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { getLocationAccess } from '@/lib/locations/scope.js';
import { ensureRetailTransfersSchema } from '@/lib/retail-transfers.js';
import {
  branchBalances, branchStatement, createTransaction, decideTransaction, ensureInterBranchSchema, getTransaction, interBranchBranches,
  interBranchSettings, isOrgAdmin, KIND_LABEL, listTransactions, overview, searchVariants, setBranchSettings, setInterBranchSettings, visibleIds,
} from '@/lib/inter-branch.js';

const headers = { 'Cache-Control': 'private, no-store' };
const fail = (message, status) => Object.assign(new Error(message), { status, expose: true });

/**
 * Inter-Branch Transactions (Locations & franchises). Not tied to the sidebar
 * branch: headquarters administrators work across every branch; others only
 * with the branches their access covers. Every rule is re-checked in
 * lib/inter-branch.js. Memo ledger only: nothing here posts a journal.
 */
async function context(request) {
  const auth = await requireAuth(request, { roles: ['admin', 'manager'], permission: 'retail_inventory.view', locationAware: true });
  if (auth.error) return { error: auth.error };
  const db = Database.getInstance();
  await ensureRetailTransfersSchema(db);
  await ensureInterBranchSchema(db);
  const access = auth.access || await getLocationAccess(db, auth.user);
  if (!access?.isDefaultOrganization) throw fail('Inter-branch transactions belong to the company that runs the main store.', 403);
  return { db, ctx: { access, user: auth.user } };
}

export async function GET(request) {
  try {
    const c = await context(request);
    if (c.error) return c.error;
    const { db, ctx } = c;
    const p = new URL(request.url).searchParams;
    const view = p.get('view') || 'overview';
    const ids = visibleIds(ctx);
    const branches = (await interBranchBranches(db)).filter((b) => !ids || ids.includes(b.id));
    if (view === 'transactions') return NextResponse.json({ transactions: await listTransactions(db, ctx, { kind: p.get('kind') || '', status: p.get('status') || '', q: p.get('q') || '', branch: p.get('branch') || '' }) }, { headers });
    if (view === 'transaction') return NextResponse.json({ transaction: await getTransaction(db, ctx, p.get('id')) }, { headers });
    if (view === 'statement') return NextResponse.json(await branchStatement(db, ctx, p.get('branch'), { counterparty: p.get('counterparty') || null, from: p.get('from') || null, to: p.get('to') || null }), { headers });
    if (view === 'balances') return NextResponse.json({ balances: await branchBalances(db, ctx) }, { headers });
    if (view === 'variants') return NextResponse.json({ variants: await searchVariants(db, p.get('q')) }, { headers });
    return NextResponse.json({
      ...(await overview(db, ctx)), branches, all_branches: await interBranchBranches(db), kinds: KIND_LABEL,
      settings: await interBranchSettings(db), is_hq_admin: isOrgAdmin(ctx), me: ctx.user.id,
    }, { headers });
  } catch (error) {
    return handleRouteError(error, 'Could not load inter-branch transactions.');
  }
}

/** POST { action: create | approve | reject | cancel | branch_settings | settings, ... } */
export async function POST(request) {
  try {
    const c = await context(request);
    if (c.error) return c.error;
    const { db, ctx } = c;
    const body = await request.json().catch(() => ({}));
    if (body.action === 'create') return NextResponse.json({ transaction: await createTransaction(db, ctx, body) }, { status: 201, headers });
    if (['approve', 'reject', 'cancel'].includes(body.action)) return NextResponse.json({ transaction: await decideTransaction(db, ctx, body.id, body.action, body.note || '') }, { headers });
    if (body.action === 'branch_settings') { await setBranchSettings(db, ctx, body.location_id, body); return NextResponse.json({ ok: true }, { headers }); }
    if (body.action === 'settings') { await setInterBranchSettings(db, ctx, body); return NextResponse.json({ ok: true }, { headers }); }
    throw fail('Unknown action.', 400);
  } catch (error) {
    return handleRouteError(error, 'Could not save the inter-branch transaction.');
  }
}
