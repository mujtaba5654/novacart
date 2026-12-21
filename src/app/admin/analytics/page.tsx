import { AnalyticsFilters } from "@/components/admin/AnalyticsFilters";
import { SalesTrendChart } from "@/components/admin/SalesTrendChart";
import { TopProductsTable } from "@/components/admin/TopProductsTable";
import { StatCard } from "@/components/admin/StatCard";
import { formatCurrency } from "@/lib/orders";
import { requirePagePermission } from "@/server/guards";
import { defaultAnalyticsRange, getAnalytics, toAnalyticsRange } from "@/server/services/analytics.service";

export const dynamic = "force-dynamic";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminAnalyticsPage({
  searchParams = {},
}: {
  searchParams?: { from?: string | string[]; to?: string | string[] };
}) {
  await requirePagePermission("analytics.view");
  const fromValue = first(searchParams.from);
  const toValue = first(searchParams.to);
  let range = defaultAnalyticsRange();
  if (fromValue || toValue) {
    try {
      range = toAnalyticsRange({ from: fromValue, to: toValue });
    } catch {
      range = defaultAnalyticsRange();
    }
  }
  const analytics = await getAnalytics(range);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin reporting</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Sales analytics</h1>
        <p className="mt-1 text-sm text-slate-600">{range.from} to {range.to} · cancelled orders excluded</p>
      </div>

      <div className="mb-6"><AnalyticsFilters initialFrom={range.from} initialTo={range.to} /></div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard label="Revenue" value={formatCurrency(analytics.totals.revenue)} description="Non-cancelled orders in range" />
        <StatCard label="Orders" value={analytics.totals.orders} description="Placed in range" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Sales trend</h2>
          <div className="mt-4"><SalesTrendChart trend={analytics.trend} /></div>
        </section>
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Top products</h2>
          <div className="mt-4"><TopProductsTable products={analytics.topProducts} /></div>
        </section>
      </div>
    </div>
  );
}
