'use client';

/**
 * Counter QR for the amount paid by QR. The server issues it (provider chosen
 * in Integration, amount recorded, settled with the sale exactly once). When
 * the server cannot issue one (offline, QR off for the counter), the merchant
 * QR is drawn locally as before. That payment is then confirmed by the
 * cashier only and has no QR record.
 *
 * A QR that may already be paid is never dropped: the server checks it before
 * replacing or cancelling it, and refuses (`qr_already_paid`,
 * `qr_check_pending`). The hook then keeps that QR and reports `blocked`.
 */
import { useEffect, useRef, useState } from 'react';
import { apiJson } from '@/lib/authed-fetch';
import { usePaymentQr } from '@/lib/payment-qr';

const DEBOUNCE_MS = 350;
const POLL_MS = 3000;
const BLOCKING = new Set(['qr_already_paid', 'qr_check_pending']);
const live = (r) => r && (r.status === 'AWAITING_PAYMENT' || r.status === 'VERIFIED');
const sameAmount = (a, b) => Math.round(Number(a) * 100) === Math.round(Number(b) * 100);

export function usePosQrRequest(enabled, amount, settings) {
  const value = Math.round((Number(amount) || 0) * 100) / 100;
  const want = enabled && value > 0.009;
  const [state, setState] = useState({ request: null, error: '', amount: 0, blocked: '' });
  const openId = useRef(null);
  const current = useRef(null);
  useEffect(() => { current.current = state.request; }, [state.request]);
  const local = usePaymentQr(want && state.error && !state.blocked ? settings : null, value);

  // Issue (or replace) the request when the amount settles. A QR already issued
  // for this amount (for example, reopened after closing the dialog) is reused.
  useEffect(() => {
    if (!want) return undefined;
    let active = true;
    const timer = setTimeout(() => {
      const existing = current.current;
      if (live(existing) && sameAmount(existing.amount, value)) {
        setState((s) => ({ ...s, amount: value, error: '', blocked: '' }));
        return;
      }
      apiJson('/api/admin/payment-qr/pos-requests', { method: 'POST', body: JSON.stringify({ amount: value, replaces: openId.current }) })
        .then((out) => {
          if (!active) return;
          openId.current = out.request.id;
          setState({ request: out.request, error: '', amount: value, blocked: '' });
        })
        .catch((e) => {
          if (!active) return;
          if (BLOCKING.has(e.code)) setState((s) => ({ ...s, blocked: e.error || 'The previous QR may already be paid.' }));
          else setState({ request: null, error: e.error || 'QR could not be issued.', amount: value, blocked: '' });
        });
    }, DEBOUNCE_MS);
    return () => { active = false; clearTimeout(timer); };
  }, [want, value]);

  // Leaving the payment screen: cancel an unused QR so it cannot be paid later.
  // A QR the server refuses to cancel (possibly paid) is kept for this bill.
  useEffect(() => {
    if (want || !openId.current) return;
    const id = openId.current;
    apiJson(`/api/admin/payment-qr/pos-requests/${id}`, { method: 'DELETE' })
      .then(() => {
        openId.current = null;
        // Forget it, so reopening the payment screen never shows the cancelled QR.
        setState((s) => (s.request?.id === id ? { request: null, error: '', amount: 0, blocked: '' } : s));
      })
      .catch((e) => {
        if (BLOCKING.has(e.code)) return;
        openId.current = null;
        setState((s) => (s.request?.id === id ? { request: null, error: '', amount: 0, blocked: '' } : s));
      });
  }, [want]);

  // Automatic providers: follow the provider's confirmation.
  const request = state.request;
  const polling = want && request && request.verification === 'automatic' && request.status === 'AWAITING_PAYMENT';
  useEffect(() => {
    if (!polling) return undefined;
    const timer = setInterval(() => {
      apiJson(`/api/admin/payment-qr/pos-requests/${request.id}`)
        .then((out) => setState((s) => (s.request?.id === out.request.id ? { ...s, request: out.request } : s)))
        .catch(() => {});
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [polling, request?.id]);

  if (!want) return { image: '', amountInQr: false, requestId: null };
  const shown = request && {
    image: request.qr_image || '', amountInQr: request.amount_in_qr, requestId: request.id, reference: request.reference,
    status: request.status, verification: request.verification, providerName: request.provider_name, amount: request.amount,
    expiresAt: request.expires_at,
  };
  if (state.blocked && shown) return { ...shown, blocked: state.blocked };
  if (shown && state.amount === value) return shown;
  if (state.error && state.amount === value) return { image: local.image, amountInQr: local.amountInQr, requestId: null, offline: true, error: state.error };
  return { image: '', amountInQr: false, requestId: null, loading: true };
}
