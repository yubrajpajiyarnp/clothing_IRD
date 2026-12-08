import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import Database from '@/lib/db/index.js';
import { ensureRetailCommerceSchema } from '@/lib/retail-commerce-schema.js';
import { ensureRetailOnlineOrderSchema } from '@/lib/retail-online-orders.js';
import { assertStoreOrigin, rateLimitStore, storeIdentity } from '@/lib/retail-public-security.js';
import { commerceError } from '@/lib/retail-storefront.js';
import { resolvePublicOrder } from '@/lib/retail-public-orders.js';
import { saveProofImage, submitPaymentProof } from '@/lib/retail-online-qr-payments.js';
import { getUploadsDir } from '@/lib/uploads.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const reply = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' } });

/**
 * POST /api/storefront/payment-proof (multipart): the customer says they paid.
 * Fields: order_id (checkout browser) or order_number + phone (Track order),
 * reference (transaction id), file (optional screenshot).
 * Queues the payment for staff verification. Never marks anything paid.
 */
export async function POST(request) {
  let stored = null;
  try {
    assertStoreOrigin(request);
    if (Number(request.headers.get('content-length') || 0) > MAX_REQUEST_BYTES) throw commerceError('The screenshot must be under 5 MB.', 413);
    const db = Database.getInstance();
    await ensureRetailCommerceSchema(db);
    await ensureRetailOnlineOrderSchema(db);
    await rateLimitStore(db, 'public-write:payment-proof', 120);
    const form = await request.formData().catch(() => null);
    if (!form) throw commerceError('Invalid request.');
    const text = (name) => { const value = form.get(name); return typeof value === 'string' ? value.slice(0, 200) : ''; };
    const identity = await storeIdentity(db, request);
    const order = await resolvePublicOrder(db, { id: text('order_id') || null, order_number: text('order_number'), phone: text('phone') }, identity);
    await rateLimitStore(db, `payment-proof:${order.id}`, 10, 3600);
    const file = form.get('file');
    if (file && typeof file !== 'string' && file.size > 0) {
      if (file.size > 5 * 1024 * 1024) throw commerceError('The screenshot must be under 5 MB.', 413);
      stored = saveProofImage(Buffer.from(await file.arrayBuffer()));
    }
    await submitPaymentProof(db, order.id, { reference: text('reference'), proofFile: stored });
    stored = null; // Kept: it now belongs to the payment request.
    return reply(await order.view());
  } catch (error) {
    if (stored) { try { fs.unlinkSync(path.join(getUploadsDir(), 'payment-proofs', stored)); } catch {} }
    return reply({ error: error.status ? error.message : 'Could not send your payment details.' }, error.status || 500);
  }
}
