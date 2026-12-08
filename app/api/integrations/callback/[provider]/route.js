import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { handleProviderCallback } from '@/lib/integrations/payments.js';
import { rateLimitStore } from '@/lib/retail-public-security.js';
import { ensureRetailCommerceSchema } from '@/lib/retail-commerce-schema.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const MAX_BODY = 64 * 1024;

/**
 * Payment provider callbacks. Only providers whose adapter implements an
 * authenticated callback (and that are switched on) answer; everything else
 * is a 404. The adapter verifies signatures/tokens and replay windows; the
 * money rules are in lib/integrations/payments.js.
 */
export async function POST(request, context) {
  try {
    const { provider } = await context.params;
    const db = Database.getInstance();
    await ensureRetailCommerceSchema(db);
    await rateLimitStore(db, `provider-callback:${String(provider).slice(0, 30)}`, 300);
    if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return NextResponse.json({ error: 'Too large.' }, { status: 413 });
    const body = await request.text();
    if (body.length > MAX_BODY) return NextResponse.json({ error: 'Too large.' }, { status: 413 });
    const headers = Object.fromEntries([...request.headers.entries()].map(([k, v]) => [k.toLowerCase(), v]));
    const out = await handleProviderCallback(db, provider, { headers, body });
    return NextResponse.json(out.response, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    const status = [400, 401, 404, 429].includes(error.status) ? error.status : 500;
    return NextResponse.json({ error: status === 500 ? 'Could not process the callback.' : error.message }, { status });
  }
}
