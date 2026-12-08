'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { friendlyFromError } from '@/lib/friendly-message';
import { apiJson } from '@/lib/authed-fetch';
import { money } from '@/components/accounting/ledger-table';
import { formatNepalDisplay } from '@/lib/report-dates.js';
import { Breadcrumb, statementAmount } from '@/components/accounting/report-kit';

// Presentation only: every figure is one field of /api/admin/finance-dashboard, shown as returned.
const GROUPS = [
  { title: 'Sales and profit', cards: [
    { key: 'sales_today', label: 'Sales today', href: '/admin/general-ledger' },
    { key: 'sales_week', label: 'Sales this week', href: '/admin/financial-reports' },
    { key: 'sales_month', label: 'Sales this month', href: '/admin/financial-reports' },
    { key: 'profit_today', label: 'Net profit today', href: '/admin/financial-reports', signed: true },
    { key: 'profit_month', label: 'Net profit this month', href: '/admin/financial-reports', signed: true },
    { key: 'expenses_today', label: 'Expenses today', href: '/admin/expenses' },
  ] },
  { title: 'Cash and bank', cards: [
    { key: 'cash_in_drawer', label: 'Cash balance', href: '/admin/cash-book', signed: true },
    { key: 'bank_balance', label: 'Bank balance', href: '/admin/bank-book', signed: true },
    { key: 'cash_in_today', label: 'Cash in today', href: '/admin/cash-book' },
    { key: 'cash_out_today', label: 'Cash out today', href: '/admin/cash-book' },
  ] },
  { title: 'Owed and held', cards: [
    { key: 'outstanding_ar', label: 'Customers owe us (receivable)', href: '/admin/accounts-receivable' },
    { key: 'outstanding_ap', label: 'We owe suppliers (payable)', href: '/admin/accounts-payable' },
    { key: 'inventory_value', label: 'Stock value', href: '/admin/inventory' },
  ] },
];

export default function FinanceDashboardPage() {
  const { addToast } = useToast();
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiJson('/api/admin/finance-dashboard')
      .then(setD)
      .catch((e) => addToast(friendlyFromError(e, 'load_failed')))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maxSales = Math.max(1, ...((d?.sales_trend || []).map((x) => x.sales)));
  const maxCat = Math.max(1, ...((d?.top_expense_categories || []).map((x) => x.total)));

  return (
    <AdminLayout>
      <header className="border-b border-gray-200 bg-white px-4 py-5 sm:px-6 lg:px-8">
        <Breadcrumb items={[['Finance'], ['Dashboard']]} />
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Finance dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">Financial health at a glance · Nepal time{d?.today ? ` · ${formatNepalDisplay(d.today)}` : ''}</p>
          </div>
          <nav className="flex flex-wrap gap-2 text-sm" aria-label="Finance reports">
            {[['Financial reports', '/admin/financial-reports'], ['General ledger', '/admin/general-ledger'], ['Cash book', '/admin/cash-book'], ['Bank book', '/admin/bank-book']].map(([l, h]) => (
              <Link key={h} href={h} className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50">{l}</Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
        {GROUPS.map((g) => (
          <section key={g.title} aria-labelledby={`fd-${g.title}`}>
            <h2 id={`fd-${g.title}`} className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{g.title}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {g.cards.map((c) => (
                <Link key={c.key} href={c.href} className="group rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm transition hover:border-gray-300 hover:shadow">
                  <p className="text-sm text-gray-500">{c.label}</p>
                  <p className="mt-1.5 text-2xl font-semibold tabular-nums text-gray-900">{loading ? '…' : c.signed ? statementAmount(d?.[c.key] ?? 0) : money(d?.[c.key])}</p>
                  <p className="mt-1 text-xs text-gray-400 group-hover:text-gray-600">View details →</p>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-semibold text-gray-900">Sales, last 7 days (Nepal time)</h2>
            {(d?.sales_trend || []).length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">No sales recorded yet.</p>
            ) : (
              <div className="flex items-end gap-2" style={{ height: 160 }}>
                {d.sales_trend.map((x) => (
                  <div key={x.date} className="flex flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[10px] text-gray-400">{x.sales ? money(x.sales).replace('Rs ', '') : ''}</span>
                    <div className="w-full rounded-t bg-gray-700" style={{ height: `${(x.sales / maxSales) * 120}px`, minHeight: x.sales ? 3 : 0 }} />
                    <span className="text-[10px] text-gray-500">{formatNepalDisplay(x.date).split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-semibold text-gray-900">Top expense categories today</h2>
            {(d?.top_expense_categories || []).length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">No expenses logged today.</p>
            ) : (
              <div className="space-y-3">
                {d.top_expense_categories.map((c) => (
                  <div key={c.category}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-gray-700">{c.category}</span>
                      <span className="tabular-nums font-medium text-gray-900">{money(c.total)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100"><div className="h-2 rounded-full bg-gray-500" style={{ width: `${(c.total / maxCat) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {(d?.recent_large_transactions || []).length > 0 && (
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Recent large transactions</h2>
            <div className="divide-y divide-gray-100">
              {d.recent_large_transactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <p className="text-gray-900">{t.memo || t.source || 'Journal'}</p>
                    <p className="text-xs text-gray-400">{t.date} · {t.source}</p>
                  </div>
                  <span className="tabular-nums font-medium text-gray-900">{money(t.amount)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AdminLayout>
  );
}
