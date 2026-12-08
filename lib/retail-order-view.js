/** The legacy workflow status is kept for compatibility; dimensions stay independent. */
export function orderDimensions(order) {
  const { status } = order;
  return {status,channel:'ONLINE',order_status:status==='DELIVERED'?'COMPLETED':['PENDING','CANCELLED'].includes(status)?status:'CONFIRMED',
    fulfillment_status:({PENDING:'UNFULFILLED',CONFIRMED:'UNFULFILLED',PROCESSING:'PREPARING',READY:order.fulfillment_type==='PICKUP'?'READY_FOR_PICKUP':'READY_FOR_DELIVERY',SHIPPED:'OUT_FOR_DELIVERY',DELIVERED:'FULFILLED'})[status]||'UNFULFILLED'};
}
export function staffOrderView(order) {
  const {owner_hash,request_hash,idempotency_key,quote_json,...safe}=order;
  return {...safe,...orderDimensions(order)};
}
