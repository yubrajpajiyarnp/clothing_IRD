import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { toCsv } from '@/lib/csv.js';
import { listPaymentTransactions, TRANSACTION_CSV_HEADERS, transactionCsvRow } from '@/lib/integrations/transactions.js';

/** GET ?channel&provider&status&q&from&to[&format=csv]: QR payment transactions. Admin only. */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (auth.error) return auth.error;
    const q = new URL(request.url).searchParams;
    const filters = Object.fromEntries(['channel', 'provider', 'status', 'q', 'from', 'to'].map((k) => [k, q.get(k) || '']));
    const csv = q.get('format') === 'csv';
    const data = await listPaymentTransactions(Database.getInstance(), { ...filters, limit: csv ? 500 : 200 });
    if (csv) {
      return new NextResponse(toCsv(TRANSACTION_CSV_HEADERS, data.transactions.map(transactionCsvRow)), {
        headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="payment-transactions.csv"', 'Cache-Control': 'no-store' },
      });
    }
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not load payment transactions.');
  }
}
