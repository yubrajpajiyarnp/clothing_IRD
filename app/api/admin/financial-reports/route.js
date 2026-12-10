import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureAccountingSchema } from '@/lib/accounting.js';
import { trialBalance, profitAndLoss, balanceSheet, cashFlowStatement } from '@/lib/accounting-reports.js';
import { branchFinanceScope } from '@/lib/locations/branch.js';
import { scopeHeading } from '@/lib/locations/journal-branch.js';

/**
 * ?report=pnl|balance-sheet|trial-balance|cash-flow (&from&to). All derived from journals.
 * P&L follows the selected branch (its journals only, same calculation). Balance
 * Sheet, Trial Balance and Cash Flow are company-wide by policy (2026-12-09):
 * branch balances would need inter-branch accounting. They say so in `scope`.
 */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier', 'accountant'], permission: 'financial_reports.access' });
    if (auth.error) return auth.error;

    const db = Database.getInstance();
    await ensureAccountingSchema(db);
    const q = new URL(request.url).searchParams;
    const from = q.get('from') || null;
    const to = q.get('to') || null;
    const report = q.get('report') || 'pnl';

    const scope = await branchFinanceScope(db, request, auth);
    const companyOnly = { ...scopeHeading({ ...scope, companyWide: true, label: 'All locations', code: null }),
      branch_selected: scope.companyWide ? null : scope.label, per_branch: false };
    if (report === 'pnl') return NextResponse.json({ report: await profitAndLoss(db, { from, to, scope }), scope: { ...scopeHeading(scope), per_branch: true } });
    if (report === 'balance-sheet') return NextResponse.json({ report: await balanceSheet(db, { to }), scope: companyOnly });
    if (report === 'trial-balance') return NextResponse.json({ report: await trialBalance(db, { to }), scope: companyOnly });
    if (report === 'cash-flow') return NextResponse.json({ report: await cashFlowStatement(db, { from, to }), scope: companyOnly });
    return NextResponse.json({ error: 'Unknown report' }, { status: 400 });
  } catch (error) {
    return handleRouteError(error, 'Failed to build report');
  }
}
