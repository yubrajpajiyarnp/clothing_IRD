import {NextResponse} from 'next/server';
import Database from '@/lib/db/index';
import {requireAuth,handleRouteError} from '@/lib/api-guard.js';
import {listCashVariances,reviewCashVariance} from '@/lib/cash-variance-review.js';
import {refreshCashClosingConfig,assertCashClosingAllowed} from '@/lib/cash-closing-policy.js';
import {branchFinanceScope} from '@/lib/locations/branch.js';
import {scopeHeading} from '@/lib/locations/journal-branch.js';
async function authorized(request){
  const auth=await requireAuth(request,{roles:['admin','manager'],permission:'business_days.view'});
  if(auth.error)return auth;
  const db=Database.getInstance();await refreshCashClosingConfig(db);assertCashClosingAllowed(auth.user);
  return {...auth,db};
}
export async function GET(request){try{const auth=await authorized(request);if(auth.error)return auth.error;
  // Store sessions count the main store's registers only (branch tills close in Registers & cash),
  // so these differences are the main store's. A selection without it sees none here.
  const scope=await branchFinanceScope(auth.db,request,auth);
  const main=Number(scope.ctx?.access?.defaultLocationId);
  const heading={...scopeHeading(scope),branch:scope.companyWide?'All locations':'Main store'};
  if(!scope.companyWide&&!scope.locationIds.includes(main))return NextResponse.json({variances:[],pagination:{page:1,has_more:false},
    scope:'Store sessions cover the main store only. This branch’s register differences are in Registers & cash.',report_scope:scopeHeading(scope)},{headers:{'Cache-Control':'private, no-store'}});
  return NextResponse.json({...await listCashVariances(auth.db,Object.fromEntries(new URL(request.url).searchParams)),report_scope:heading},{headers:{'Cache-Control':'private, no-store'}});
}catch(e){return handleRouteError(e,'Could not load cash differences.');}}
export async function POST(request){try{const auth=await authorized(request);if(auth.error)return auth.error;
  return NextResponse.json({review:await reviewCashVariance(auth.db,await request.json(),auth.user)});
}catch(e){return handleRouteError(e,'Could not save cash review.');}}
