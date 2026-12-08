import { NextResponse } from 'next/server';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { checkRateLimit } from '@/lib/rate-limit.js';
import { publicCertificate, signQzMessage } from '@/lib/hardware/qz-signing.js';

/**
 * QZ Tray trusted signing for signed-in POS users.
 * GET: the public certificate (204 when signing is not configured, so QZ
 * Tray keeps its normal prompt). POST { message }: sign one validated
 * printing call; the server hashes the message itself (lib/hardware/qz-signing.js).
 */
const AUTH = { roles: ['admin', 'cashier'], permission: 'retail_pos.use' };

export async function GET(request) {
  try {
    const auth = await requireAuth(request, AUTH);
    if (auth.error) return auth.error;
    const certificate = publicCertificate();
    if (!certificate) return new NextResponse(null, { status: 204 });
    return new NextResponse(certificate, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not load the QZ certificate.');
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, AUTH);
    if (auth.error) return auth.error;
    const limit = await checkRateLimit({ key: `qz-sign:${auth.user.id}`, limit: 240, windowSeconds: 60 });
    if (!limit.ok) return NextResponse.json({ error: 'Too many print requests. Wait a moment.' }, { status: 429 });
    const body = await request.json().catch(() => ({}));
    const { signature, call } = signQzMessage(body?.message);
    return NextResponse.json({ signature, call });
  } catch (error) {
    return handleRouteError(error, 'Could not sign the print request.');
  }
}
