import { Orders } from '@/components/store/storefront';
import { orderPageContext } from '@/lib/store-support-contact.js';
export const metadata={title:'Order details',robots:{index:false,follow:false}};
export default async function Page({params}){const {id}=await params;const ctx=await orderPageContext();return <Orders id={id} {...ctx}/>;}
