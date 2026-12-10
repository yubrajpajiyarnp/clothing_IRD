import { NextResponse } from 'next/server';
import Database from '@/lib/db/index';
import { requireAuth, handleRouteError } from '@/lib/api-guard.js';
import { ensureRetailCommerceSchema } from '@/lib/retail-commerce-schema.js';
import { posCategoryLevel, posProduct } from '@/lib/pos-catalog.js';
import { branchScope, displayPlaceId } from '@/lib/locations/branch.js';

/** GET ?category=<id|none> (omit for the top level; add view=collections to flatten collections), or ?product=<id>. Read-only POS browser data. */
export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: ['admin', 'cashier', 'manager'], permission: 'retail_pos.use', locationAware: 'company' });
    if (auth.error) return auth.error;
    const db = Database.getInstance();
    await ensureRetailCommerceSchema(db);
    const params = new URL(request.url).searchParams;
    // Stock shown is the selected branch's sales floor; checkout re-checks it there.
    const stockLocationId = await displayPlaceId(db, await branchScope(db, request, auth));
    const data = params.get('product')
      ? await posProduct(db, params.get('product'), { stockLocationId })
      : await posCategoryLevel(db, { categoryId: params.get('category') || null, page: params.get('page'), stockLocationId, collections: params.get('view') === 'collections' });
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return handleRouteError(error, 'Could not load products.');
  }
}
