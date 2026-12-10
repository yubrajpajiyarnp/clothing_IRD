import { syncPaymentRequest } from '@/lib/retail-online-qr-payments.js';
import { NextResponse } from 'next/server';
import Database from '@/lib/db/index.js';
import { ensureRetailCommerceSchema } from '@/lib/retail-commerce-schema.js';
import { ensureRetailSalesSchema } from '@/lib/retail-sales.js';
import { customerProfilesEnabled } from '@/lib/customer-profile-settings.js';
import { addProductReview, getProductReviews, getRecentReviewPrompts } from '@/lib/product-reviews.js';
import { publicCatalog,publicProduct,quoteOnlineCart,commerceError,cleanPublicLines,onlineSettings } from '@/lib/retail-storefront.js';
import { branchAvailability } from '@/lib/clubbing.js';
import { storeIdentity,publicBody,rateLimitStore,newSecret,cookieOptions,customerSession,cookieValue,hashToken,registerCustomerProfile,resetCustomerProfilePassword,saveProfileRecoveryPhone } from '@/lib/retail-public-security.js';
import { publicOrder,publicOrderList,placePublicOrder,cancelPublicOrder,repricePublicOrder,trackPublicOrder,resolvePublicOrder } from '@/lib/retail-public-orders.js';
import { ensureOrderTrackingSchemaOnce } from '@/lib/retail-order-tracking.js';
import { getCustomerCart,mergeCustomerCart,saveCustomerCart,clearCustomerCart } from '@/lib/store-customer-cart.js';
const reply=(body,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
const failure=error=>reply({error:error.status?error.message:'Could not complete this request.'},error.status||500);
const profileActionLimits = { account: 60, register: 15, 'reset-password': 30, 'recovery-phone': 30 };
export async function GET(request,context){
  try{
    const {action}=await context.params,db=Database.getInstance(),params=new URL(request.url).searchParams;
    await ensureRetailCommerceSchema(db);
    await rateLimitStore(db,'public-read',3000);
    if (action === 'reviews') return reply(await getProductReviews(db, params.get('product_id'), params.get('before')));
    if (action === 'history' && !await customerProfilesEnabled(db)) throw commerceError('Not found.', 404);
    if(['order','orders','track'].includes(action))await ensureOrderTrackingSchemaOnce(db);
    const identity=await storeIdentity(db,request);
    if(action==='catalog')return reply(await publicCatalog(db,Object.fromEntries(params),identity));
    if(action==='product')return reply(await publicProduct(db,params.get('slug'),{page:params.get('page'),customerId:identity.customerId}));
    // Every visitor keeps a guest cookie, so an order still works as a guest if customer profiles are switched off mid-session.
    if(action==='session'){const response=reply({customer:identity.account,profiles_enabled:await customerProfilesEnabled(db)});if(!cookieValue(request,'shop99_guest'))response.cookies.set('shop99_guest',newSecret(),{...cookieOptions,maxAge:30*86400});return response;}
    // A signed-in profile may open any order it owns; ownership is checked in SQL.
    // The signed-in customer's saved bag (their own only: keyed by the session's customer).
    if(action==='cart'){if(!await customerProfilesEnabled(db))throw commerceError('Not found.',404);if(!identity.customerId)throw commerceError('Sign in to see your saved bag.',401);return reply(await getCustomerCart(db,identity.customerId));}
    if(action==='order')return reply(await publicOrder(db,params.get('id'),identity,{account:true}));
    if(action==='track')return reply(await trackPublicOrder(db,{order_number:params.get('order_number'),phone:params.get('phone')}));
    if(action==='history'){
      if(!identity.customerId)throw commerceError('Sign in to see account history.',401);
      if (db.driver === 'sqlite') await ensureRetailSalesSchema(db);
      const sales=await db.all(`SELECT id,sale_number,channel,grand_total,amount_paid,amount_due,completed_at,created_at,
        CASE WHEN EXISTS (SELECT 1 FROM retail_sale_audit a WHERE a.retail_sale_id = retail_sales.id AND a.event = 'VOIDED') THEN 1 ELSE 0 END AS is_voided
        FROM retail_sales WHERE customer_id=? AND status='COMPLETED'
        ORDER BY COALESCE(completed_at,created_at) DESC,id DESC LIMIT 50`,[identity.customerId]);
      const linesBySale = new Map(sales.map(sale => [sale.id, []]));
      if (sales.length) {
        const ids = sales.map(sale => sale.id);
        const lines = await db.all(`
          SELECT l.id,l.retail_sale_id,l.product_name_snapshot,l.variant_name_snapshot,l.quantity,l.net_amount
          FROM retail_sale_lines l
          JOIN retail_sales s ON s.id=l.retail_sale_id
          WHERE s.customer_id=? AND s.status='COMPLETED'
            AND s.id IN (${ids.map(() => '?').join(',')})
          ORDER BY l.id`, [identity.customerId, ...ids]);
        for (const { retail_sale_id, ...line } of lines) linesBySale.get(retail_sale_id).push(line);
      }
      const loyalty=await db.all('SELECT type,points,balance_after,created_at FROM loyalty_transactions WHERE customer_id=? ORDER BY id DESC LIMIT 50',[identity.customerId]);
      const credit=await db.all('SELECT type,amount,balance_after,created_at FROM store_credit_transactions WHERE customer_id=? ORDER BY id DESC LIMIT 50',[identity.customerId]);
      const reviewPrompts = await getRecentReviewPrompts(db, identity);
      return reply({
        sales: sales.map(sale => ({
          ...sale,
          is_voided: Boolean(Number(sale.is_voided)),
          lines: linesBySale.get(sale.id),
        })),
        loyalty,
        credit,
        reviewPrompts,
      });
    }
    if(action==='orders'){
      if(!identity.ownerHash)throw commerceError('Sign in or use your checkout browser.',401);
      return reply({orders:await publicOrderList(db,identity),signed_in:Boolean(identity.customerId)});
    }
    throw commerceError('Not found.',404);
  }catch(error){return failure(error);}
}
export async function POST(request,context){
  try{
    const {action}=await context.params,db=Database.getInstance(),body=await publicBody(request);
    await ensureRetailCommerceSchema(db);
    const profileAction = Object.hasOwn(profileActionLimits, action);
    if (profileAction && !await customerProfilesEnabled(db)) throw commerceError('Not found.', 404);
    await rateLimitStore(db,'public-write:'+action,profileAction ? profileActionLimits[action] : 300);
    if(action==='account'){const token=await customerSession(db,body),response=reply({ok:true});response.cookies.set('shop99_customer',token,{...cookieOptions,maxAge:7*86400});return response;}
    if (action === 'register') {
      const token = await registerCustomerProfile(db, body);
      const response = reply({ ok: true }, 201);
      response.cookies.set('shop99_customer', token, { ...cookieOptions, maxAge: 7 * 86400 });
      return response;
    }
    if (action === 'reset-password') {
      await resetCustomerProfilePassword(db, body);
      const response = reply({ ok: true });
      response.cookies.set('shop99_customer', '', { ...cookieOptions, maxAge: 0 });
      return response;
    }
    if (action === 'recovery-phone') {
      await saveProfileRecoveryPhone(db, request, body);
      return reply({ ok: true });
    }
    if(action==='logout'){const token=cookieValue(request,'shop99_customer');if(token)await db.run('DELETE FROM retail_customer_sessions WHERE token_hash=?',[hashToken(token)]);const response=reply({ok:true});response.cookies.set('shop99_customer','',{...cookieOptions,maxAge:0});return response;}
    if(action==='track'){
      await rateLimitStore(db,'public-track',60);
      await ensureOrderTrackingSchemaOnce(db);
      return reply(await trackPublicOrder(db,body));
    }
    // Branches that can supply one exact SKU, and which combine with the bag. No stock quantities are returned.
    if(action==='branches'){
      await onlineSettings(db);
      const bag=Array.isArray(body.lines)&&body.lines.length?cleanPublicLines(body.lines):[];
      return reply(await branchAvailability(db,{variantId:body.variant_id,quantity:body.quantity,bag}));
    }
    const identity=await storeIdentity(db,request);
    if(action==='renew-payment'){
      const order=await resolvePublicOrder(db,body,identity);
      await rateLimitStore(db,`renew-payment:${order.id}`,10,3600);
      try {
        const payment=await syncPaymentRequest(db,order.id,{renew:true});
        if(payment?.unpayable_reason==='reconcile_pending') throw commerceError('We are checking your earlier payment. Please do not pay again. Try later or contact the store.',409);
      } catch (error) {
        if(error.code==='insufficient_stock') throw commerceError('Some items are out of stock. Your order is still pending. Try again later or contact the store.',409);
        throw error;
      }
      return reply(await order.view());
    }
    if(!identity.ownerHash)throw commerceError('Refresh this page to start a secure shopping session.',401);
    if (action === 'reviews') {
      await rateLimitStore(db, 'product-reviews:' + identity.ownerHash, 10, 3600);
      return reply(await addProductReview(db, body.product_id, identity, body), 201);
    }
    await rateLimitStore(db,'owner:'+identity.ownerHash+':'+action,action==='orders'?5:60);
    if(action==='quote')return reply(await quoteOnlineCart(db,body,identity));
    if(action==='cart-merge'||action==='cart'){
      if(!await customerProfilesEnabled(db))throw commerceError('Not found.',404);
      if(!identity.customerId)throw commerceError('Your sign-in has expired. Your bag is kept on this device.',401);
      try{return reply(action==='cart-merge'?await mergeCustomerCart(db,identity.customerId,body):await saveCustomerCart(db,identity.customerId,body));}
      catch(error){if(error.cart)return reply({error:error.message,cart:error.cart},409);throw error;}
    }
    if(action==='orders'){
      const order=await placePublicOrder(db,body,identity);
      // Only after the order is confirmed: the account bag empties (a failure here never fails the order).
      if(identity.customerId)await clearCustomerCart(db,identity.customerId).catch(()=>{});
      return reply(order,201);
    }
    if(action==='cancel')return reply(await cancelPublicOrder(db,body.id,identity));
    if(action==='reprice')return reply(await repricePublicOrder(db,body,identity));
    if(action==='return-request'){
      const order=await publicOrder(db,body.id,identity);if(!order.return_help)throw commerceError('Only fulfilled orders can be returned.',409);
      const reason=String(body.reason||'').trim();if(reason.length<5||reason.length>500)throw commerceError('Enter a return reason of 5–500 characters.');
      await db.transaction(async tx=>{await tx.get(`SELECT id FROM retail_online_orders WHERE id=?${tx.driver==='postgres'?' FOR UPDATE':''}`,[order.id]);if(!await tx.get("SELECT id FROM retail_online_events WHERE order_id=? AND event='RETURN_REQUESTED'",[order.id]))await tx.run('INSERT INTO retail_online_events(order_id,event,detail) VALUES (?,?,?)',[order.id,'RETURN_REQUESTED',reason]);});
      return reply({ok:true,message:'Return request recorded. Contact the store to arrange inspection and refund.'});
    }
    throw commerceError('Not found.',404);
  }catch(error){return failure(error);}
}
