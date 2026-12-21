import { Button, ButtonLink } from "@/components/ui/Button";
import { Pagination } from "@/components/admin/Pagination";
import { Field, Input } from "@/components/ui/Input";
import { formatCurrency, isOrderStatus } from "@/lib/orders";
import { validateDateRange } from "@/lib/validation";
import type { OrderStatus } from "@/lib/types";
import { requirePagePermission } from "@/server/guards";
import { listAdminOrders } from "@/server/services/admin-order.service";
import Link from "next/link";

export const dynamic = "force-dynamic";

const STATUSES: Array<{ value: string; label: string }> = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

const selectClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function validDate(value: string | undefined): string {
  return value && !Number.isNaN(new Date(value).getTime()) ? value : "";
}

export default async function AdminOrdersPage({
  searchParams = {},
}: {
  searchParams?: { q?: string | string[]; status?: string | string[]; from?: string | string[]; to?: string | string[]; page?: string | string[] };
}) {
  await requirePagePermission("orders.manage");

  const q = first(searchParams.q)?.trim() ?? "";
  const rawStatus = first(searchParams.status)?.toUpperCase();
  const status: OrderStatus | undefined = rawStatus && isOrderStatus(rawStatus) ? rawStatus : undefined;
  const from = validDate(first(searchParams.from));
  const to = validDate(first(searchParams.to));
  let dates: { from?: Date; to?: Date } = {};
  try {
    dates = validateDateRange(from || undefined, to || undefined);
  } catch {
    dates = {};
  }
  const rawPage = Number(first(searchParams.page) ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize = 20;

  const result = await listAdminOrders({
    q: q || undefined,
    status,
    ...dates,
    page,
    pageSize,
  });

  const hrefForPage = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    params.set("page", String(targetPage));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin operations</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Orders</h1>
          <p className="mt-1 text-sm text-slate-600">{result.total} orders in your system.</p>
        </div>
        <ButtonLink href="/admin" variant="secondary">Back to dashboard</ButtonLink>
      </div>

      <form method="get" className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Search orders">
          <Input id="order-search" name="q" defaultValue={q} placeholder="Reference, name, or email" />
        </Field>
        <Field label="Status">
          <select id="order-status-filter" name="status" className={selectClass} defaultValue={status ?? "ALL"}>
            {STATUSES.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </Field>
        <Field label="From date">
          <Input id="order-from" name="from" type="date" defaultValue={from} />
        </Field>
        <Field label="To date">
          <Input id="order-to" name="to" type="date" defaultValue={to} />
        </Field>
        <div className="flex items-end gap-2">
          <Button type="submit" className="flex-1">Apply filters</Button>
          <ButtonLink href="/admin/orders" variant="secondary">Clear</ButtonLink>
        </div>
      </form>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.items.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${order.id}`} className="font-semibold text-brand hover:underline">
                      {order.orderRef}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{order.customerName}</p>
                    <p className="text-xs text-slate-500">{order.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{new Date(order.createdAt).toLocaleDateString("en-US")}</td>
                  <td className="px-4 py-3 text-slate-600">{order.itemCount}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{formatCurrency(order.total, order.currency)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyles[order.status] ?? "bg-slate-100 text-slate-600"}`}>
                      {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                </tr>
              ))}
              {result.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    No orders match these filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 p-4">
          <Pagination
            page={result.page}
            pageSize={result.pageSize}
            total={result.total}
            pageCount={result.pageCount}
            hrefForPage={hrefForPage}
          />
        </div>
      </section>
    </div>
  );
}
