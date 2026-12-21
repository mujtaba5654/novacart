import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/orders";
import { ServiceError } from "@/lib/service-error";
import { requirePagePermission } from "@/server/guards";
import { getCustomerDetail } from "@/server/services/customer.service";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDetailPage({ params }: { params: { id: string } }) {
  await requirePagePermission("customers.view");

  const customer = await getCustomerDetail(params.id).catch((error: unknown) => {
    if (error instanceof ServiceError && error.status === 404) notFound();
    throw error;
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin customers</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{customer.name}</h1>
          <p className="mt-1 text-sm text-slate-600">{customer.email}</p>
        </div>
        <ButtonLink href="/admin/customers" variant="secondary">Back to customers</ButtonLink>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Profile</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">Joined</dt>
            <dd className="mt-1 text-slate-800">{new Date(customer.createdAt).toLocaleDateString("en-US")}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">Status</dt>
            <dd className="mt-1 text-slate-800">{customer.isActive ? "Active" : "Inactive"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">Lifetime spend</dt>
            <dd className="mt-1 font-semibold text-slate-900">{formatCurrency(customer.totalSpent, "USD")}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-semibold text-slate-900">Order history</h2>
          <p className="mt-1 text-sm text-slate-600">{customer.orderCount} orders placed by this customer.</p>
        </div>
        {customer.orders.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500" role="status">No orders have been placed by this customer yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customer.orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${order.id}`} className="font-semibold text-brand hover:underline">
                        {order.orderRef}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{new Date(order.createdAt).toLocaleDateString("en-US")}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{formatCurrency(order.total, "USD")}</td>
                    <td className="px-4 py-3 text-slate-600">{order.status.charAt(0) + order.status.slice(1).toLowerCase()}</td>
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
