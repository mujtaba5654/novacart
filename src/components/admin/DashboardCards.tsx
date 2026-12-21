import Link from "next/link";
import { formatCurrency } from "@/lib/orders";
import { dashboardActions } from "@/server/services/dashboard.service";
import type { DashboardDto, NormalizedRole } from "@/lib/types";
import { StatCard } from "./StatCard";

interface DashboardCardsProps {
  data: DashboardDto;
  role: NormalizedRole;
}

export function DashboardCards({ data, role }: DashboardCardsProps) {
  const actions = dashboardActions(role);
  const cards = [
    {
      label: "Revenue",
      value: formatCurrency(data.totals.revenue),
      description: "Excludes cancelled orders",
      href: actions.analytics ? "/admin/analytics" : undefined,
      tone: "default" as const,
    },
    {
      label: "Orders",
      value: data.totals.orders,
      description: `${data.salesSummary.orders} in the last 30 days`,
      href: actions.orders ? "/admin/orders" : undefined,
      tone: "default" as const,
    },
    {
      label: "Customers",
      value: data.totals.customers,
      description: "Registered accounts",
      href: actions.customers ? "/admin/customers" : undefined,
      tone: "default" as const,
    },
    {
      label: "Products",
      value: data.totals.products,
      description: data.lowStock.length > 0
        ? `${data.lowStock.length} low-stock item${data.lowStock.length === 1 ? "" : "s"}`
        : "Catalog items",
      href: actions.products ? "/admin/products" : undefined,
      tone: "default" as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            description={card.description}
            href={card.href}
            tone={card.tone}
          />
        ))}
      </div>

      {data.lowStock.length > 0 ? (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-amber-900">Low-stock alerts</h2>
              <p className="mt-1 text-xs text-amber-800">Available products at or below their threshold.</p>
            </div>
            {actions.inventory ? (
              <Link href="/admin/inventory" className="text-sm font-semibold text-amber-900 hover:underline">
                Manage inventory
              </Link>
            ) : null}
          </div>
          <ul className="mt-3 space-y-1 text-sm text-amber-900">
            {data.lowStock.map((product) => (
              <li key={product.id}>
                <span className="font-medium">{product.name}</span> — {product.stockQuantity} left (threshold {product.lowStockThreshold})
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">Recent orders</h2>
          {actions.orders ? (
            <Link href="/admin/orders" className="text-sm font-semibold text-brand hover:underline">
              View all orders
            </Link>
          ) : null}
        </div>
        {data.recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No orders have been placed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-2 pr-4 font-medium text-slate-800">{order.orderRef}</td>
                    <td className="py-2 pr-4 text-slate-600">{order.customerName}</td>
                    <td className="py-2 pr-4">{formatCurrency(order.total, order.currency)}</td>
                    <td className="py-2 text-slate-600">{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
