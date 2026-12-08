import AdminLayout from '@/components/admin/admin-layout';

// Staff screens never belong in search results.
export const metadata = { title: 'Staff', robots: { index: false, follow: false } };

export const dynamic = 'force-dynamic';

/**
 * The staff workspace has its own design system (app/globals.css, "Staff
 * workspace"), independent of the storefront template, so a website redesign
 * can never change how the counter and back office look.
 */
export default function AdminRouteLayout({ children }) {
  return <AdminLayout>{children}</AdminLayout>;
}
