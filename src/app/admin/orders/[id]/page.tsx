import { ButtonLink } from "@/components/ui/Button";
import { OrderStatusForm } from "@/components/forms/OrderStatusForm";
import { formatCurrency } from "@/lib/orders";
import { requirePagePermission } from "@/server/guards";
import { getAdminOrder } from "@/server/services/admin-order.service";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  await requirePagePermission("orders.manage");

  const order = await getAdminOrder(params.id).catch((error: unknown) => {
    if (error instanceof Error && error.message === "NOT_FOUND") notFound();
    throw error;
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin orders</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{order.orderRef}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Placed {new Date(order.createdAt).toLocaleString("en-US")} · Current status: {order.status}
          </p>
        </div>
        <ButtonLink href="/admin/orders" variant="secondary">
          Back to orders
        </ButtonLink>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Items</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="pb-2">Product</th>
                    <th className="pb-2">Unit price</th>
                    <th className="pb-2">Qty</th>
                    <th className="pb-2 text-right">Line total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 font-medium text-slate-900">{item.productName}</td>
                      <td className="py-3 text-slate-600">{formatCurrency(item.unitPrice, order.currency)}</td>
                      <td className="py-3 text-slate-600">{item.quantity}</td>
                      <td className="py-3 text-right">{formatCurrency(item.lineTotal, order.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 space-y-1 border-t border-slate-200 pt-4 text-sm">
              <p className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal, order.currency)}</span>
              </p>
              {order.discount > 0 || order.coupon ? (
                <p className="flex justify-between text-slate-600">
                  <span>Discount{order.coupon ? ` (${order.coupon.code})` : ""}</span>
                  <span>-{formatCurrency(order.discount, order.currency)}</span>
                </p>
              ) : null}
              <p className="flex justify-between text-base font-semibold text-slate-900">
                <span>Total</span>
                <span>{formatCurrency(order.total, order.currency)}</span>
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Customer &amp; delivery</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Name</dt>
                <dd className="mt-1 text-slate-800">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Email</dt>
                <dd className="mt-1 text-slate-800">{order.email}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Phone</dt>
                <dd className="mt-1 text-slate-800">{order.phone}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Address</dt>
                <dd className="mt-1 text-slate-800">
                  {order.addressLine1}
                  {order.addressLine2 ? <>, {order.addressLine2}</> : null}
                  <br />
                  {order.city} {order.postalCode}
                </dd>
              </div>
              {order.notes ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs uppercase tracking-wide text-slate-500">Notes</dt>
                  <dd className="mt-1 text-slate-800">{order.notes}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Status history</h2>
            {order.statusHistory.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No status changes recorded yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {order.statusHistory.map((entry) => (
                  <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <span className="font-medium text-slate-800">
                      {entry.fromStatus} → {entry.toStatus}
                    </span>
                    <span className="text-xs text-slate-500">
                      {entry.actorName} · {new Date(entry.createdAt).toLocaleString("en-US")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Update status</h2>
          <p className="mt-1 text-sm text-slate-600">Status changes follow the allowed order workflow.</p>
          <div data-order-current-status={order.status} className="mt-5">
            <OrderStatusForm orderId={order.id} status={order.status} />
          </div>
        </section>
      </div>
    </div>
  );
}
