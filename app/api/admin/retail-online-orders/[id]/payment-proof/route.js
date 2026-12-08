import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureOnlinePaymentSchema, readProofImage } from '@/lib/retail-online-qr-payments.js';

export const runtime = 'nodejs';

/** GET ?request=<id>: the customer's payment screenshot, for staff who verify payments only. */
export async function GET(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier'], permission: 'retail_online_orders.verify_payment' });
    if (auth.error) return auth.error;
    const { id } = await context.params;
    const requestId = Number(new URL(request.url).searchParams.get('request'));
    const db = Database.getInstance();
    await ensureOnlinePaymentSchema(db);
    const row = await db.get('SELECT proof_file FROM retail_online_payment_requests WHERE id = ? AND order_id = ?', [requestId || -1, Number(id) || -1]);
    const image = row?.proof_file ? readProofImage(row.proof_file) : null;
    if (!image) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return new NextResponse(image.buffer, { headers: {
      'Content-Type': image.mime, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline', 'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
    } });
  } catch (error) {
    return handleRouteError(error, 'Could not load the screenshot.');
  }
}
