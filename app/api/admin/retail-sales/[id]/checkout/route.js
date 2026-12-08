import { commerceSaleVisibility, assertHeldOwner } from '@/lib/commerce-visibility.js';
import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { checkoutSale, checkoutNewSale } from '@/lib/retail-sales.js';
import { approverFor, numberSetting, DEFAULT_DISCOUNT_LIMIT_PERCENT } from '@/lib/retail-void.js';
import { assertSaleInScope, branchScope, saleRegisterId, sellingBranch } from '@/lib/locations/branch.js';

// Every trust boundary (discount, price override, credit) is re-checked here,
// server-side, from the authenticated user's role — never from a client-sent
// boolean. checkoutSale() itself also refuses to apply what it isn't told is
// authorized, so a route wired without these checks fails closed, not open.
export async function POST(request, context) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier', 'manager'], permission: 'retail_pos.use', locationAware: 'company' });
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const data = await request.json();
    const idempotencyKey = String(data.idempotency_key || '').trim().slice(0, 100);
    if (!idempotencyKey) return NextResponse.json({ error: 'Missing checkout key. Please retry.' }, { status: 400 });

    const db = Database.getInstance();
    const approver = await approverFor(db, auth.user, data);
    let allowDiscount = false;
    if (Number(data.discount_amount) > 0 || (data.lines || []).some((line) => Number(line.manual_discount_amount) > 0)) {
      const d = await requireAuth(request, { roles: ['admin', 'cashier', 'manager'], permission: 'retail_sale.discount' });
      // A manager's PIN stands in for the discount permission.
      if (d.error && !approver) return d.error;
      allowDiscount = true;
    }

    let allowPriceOverride = false;
    if (data.allowPriceOverride) {
      const p = await requireAuth(request, { roles: ['admin', 'cashier', 'manager'], permission: 'retail_sale.price_override' });
      if (p.error) return p.error;
      allowPriceOverride = true;
    }

    let allowCredit = false;
    if ((data.payments || []).some((p) => String(p.method).toLowerCase() === 'credit')) {
      const c = await requireAuth(request, { roles: ['admin', 'cashier', 'manager'], permission: 'retail_sale.credit' });
      if (c.error) return c.error;
      allowCredit = true;
    }

    let allowCreditOverride = false;
    if (data.credit_override_reason) {
      const approval = await requireAuth(request, { roles: ['admin', 'manager'], permission: 'retail_sale.credit_override' });
      if (approval.error) return approval.error;
      allowCreditOverride = true;
    }

    // 'new' = a cart that was never held; it is created and paid in one go.
    const isNew = id === 'new';
    // Branch from the validated selection: its sales floor supplies the stock and
    // its open register takes the cash. A held sale is completed only at its own branch.
    const scope = await branchScope(db, request, auth);
    // A retry of a completed checkout returns the original sale (checkoutSale), even if the register has closed since.
    const replay = await db.get("SELECT id FROM retail_sales WHERE idempotency_key = ? AND status = 'COMPLETED'", [idempotencyKey]);
    if (replay) await assertSaleInScope(db, scope, replay.id);
    const sell = replay ? { placeId: null } : await sellingBranch(db, scope);
    const drawerId = replay ? null : await saleRegisterId(db, sell);
    if (!isNew) {
      if (!replay) await assertSaleInScope(db, scope, id, { placeId: sell.placeId });
      await assertHeldOwner(db, id, auth.user);
    }
    const opts = {
      payments: data.payments,
      lines: data.lines,
      discountAmount: data.discount_amount,
      discountReason: data.discount_reason,
      customerId: data.customer_id,
      couponCode: data.coupon_code,
      redeemLoyaltyPoints: data.redeem_loyalty_points,
      cashierId: auth.user.id,
      allowPriceOverride,
      allowCredit,
      allowCreditOverride,
      creditOverrideReason: data.credit_override_reason,
      allowDiscount,
      discountApproval: { approverId: approver?.id, limitPercent: await numberSetting(db, 'cashier_discount_limit_percent', DEFAULT_DISCOUNT_LIMIT_PERCENT) },
      idempotencyKey,
      drawerId,
    };
    const sale = isNew
      ? await checkoutNewSale(db, { lines: data.lines, customer_id: data.customer_id ?? null, cashierId: auth.user.id, location_id: sell.placeId }, opts)
      : await checkoutSale(db, id, opts);
    return NextResponse.json({ message: 'Sale completed', retail_sale: commerceSaleVisibility(sale, auth.user.role) });
  } catch (error) {
    return handleRouteError(error, 'Failed to complete sale');
  }
}
