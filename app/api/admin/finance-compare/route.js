import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { isPermissionAllowedSync } from '@/lib/permissions.js';
import { getLocationAccess } from '@/lib/locations/scope.js';
import { scopePlaceIds } from '@/lib/locations/branch.js';
import { ensureJournalBranchSchema, tagUntaggedJournals } from '@/lib/locations/journal-branch.js';
import { compareBranches, resolveCompareRange } from '@/lib/branch-compare.js';

const headers = { 'Cache-Control': 'private, no-store' };
const fail = (message, status, code) => Object.assign(new Error(message), { status, expose: true, code });
const MAX = 12;

/**
 * Finance › Compare (read-only). The branches compared are chosen on the page,
 * never from the sidebar branch: organization-wide staff may compare any
 * branch, others only branches their access covers. Nothing here changes the
 * caller's selected branch, register or POS context.
 *
 * GET                       → branches the caller may compare
 * GET ?branches=1,2&range=… → the comparison (see lib/branch-compare.js)
 */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'accountant'], permission: 'financial_reports.access', locationAware: true });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    const access = auth.access || await getLocationAccess(db, auth.user);
    if (!access?.isDefaultOrganization) throw fail('Compare belongs to the company that runs the main store.', 403);
    const allowed = new Set(access.locationIds.map(Number));
    const entities = new Map((await db.all('SELECT id, legal_name, trade_name FROM legal_entities')).map((e) => [Number(e.id), e.trade_name || e.legal_name]));
    const available = [];
    for (const l of access.tree.locations) {
      if (l.status === 'archived' || !(access.orgWide || allowed.has(Number(l.id)))) continue;
      const placeIds = await scopePlaceIds(db, { unscoped: false, locationIds: [Number(l.id)] });
      if (!placeIds?.length) continue; // no stock place: nothing to compare
      available.push({ id: Number(l.id), name: l.name, code: l.code, is_main: Number(l.is_default) === 1, ownership: l.ownership,
        legal_entity: entities.get(Number(l.legal_entity_id)) || null, placeIds });
    }
    const params = new URL(request.url).searchParams;
    const list = available.map(({ placeIds, ...b }) => b);
    if (!params.get('branches')) return NextResponse.json({ branches: list, org_wide: !!access.orgWide }, { headers });

    const ids = [...new Set(params.get('branches').split(',').map(Number).filter((n) => Number.isSafeInteger(n) && n > 0))];
    if (!ids.length) throw fail('Choose at least one branch.', 400);
    if (ids.length > MAX) throw fail(`Compare up to ${MAX} branches at a time.`, 400);
    const chosen = ids.map((id) => available.find((b) => b.id === id));
    if (chosen.some((b) => !b)) throw fail('You can compare only branches your access covers.', 403, 'branch_forbidden');
    // Branch P&L reads the journal branch tags (approved policy); fail closed if they are not ready.
    if (!(await ensureJournalBranchSchema(db).catch(() => false)) || !(await tagUntaggedJournals(db))) {
      throw fail('Branch finance is not set up on this server yet. Ask your technician to run the database update.', 503, 'branch_finance_missing');
    }
    const range = resolveCompareRange(params);
    const mainId = access.tree.defaultLocationId;
    const result = await compareBranches(db, { branches: chosen, range, mainId, profit: isPermissionAllowedSync(auth.user.role, 'retail_sale.view_profit') });
    return NextResponse.json({ ...result, branches_meta: chosen.map(({ placeIds, ...b }) => b), currency: 'NPR', generated_at: new Date().toISOString() }, { headers });
  } catch (error) {
    return handleRouteError(error, 'Could not compare branches.');
  }
}
