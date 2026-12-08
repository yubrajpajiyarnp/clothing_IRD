import { Orders } from '@/components/store/storefront';
import { orderPageContext } from '@/lib/store-support-contact.js';
export const metadata={title:'Track your order',robots:{index:false,follow:false}};
export default async function Page(){const ctx=await orderPageContext();return <Orders {...ctx}/>;}
