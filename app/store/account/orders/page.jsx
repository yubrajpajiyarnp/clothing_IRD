import { MyOrders } from '@/components/store/storefront';
export const metadata = { title: 'My orders', robots: { index: false, follow: false } };
/** Under /store/account, so it exists only while customer profiles are on (see the account layout). */
export default function Page() { return <MyOrders />; }
