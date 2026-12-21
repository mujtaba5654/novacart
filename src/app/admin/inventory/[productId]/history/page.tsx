import { ButtonLink } from "@/components/ui/Button";
import { InventoryAdjustmentForm } from "@/components/forms/InventoryAdjustmentForm";
import { Pagination } from "@/components/admin/Pagination";
import { requirePagePermission } from "@/server/guards";
import { getAdjustmentHistory } from "@/server/services/inventory.service";
import { findProductForAdjustment } from "@/server/repositories/inventory.repository";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function InventoryHistoryPage({
  params,
  searchParams = {},
}: {
  params: { productId: string };
  searchParams?: { page?: string | string[] };
}) {
  await requirePagePermission("inventory.manage");
  const product = await findProductForAdjustment(params.productId);
  if (!product) notFound();

  const rawPage = Number(Array.isArray(searchParams.page) ? searchParams.page[0] : searchParams.page ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const history = await getAdjustmentHistory(params.productId, { page, pageSize: 20 });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Inventory history</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{product.name}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Current stock: {product.stockQuantity} &middot; Threshold: {product.lowStockThreshold}
          </p>
        </div>
        <ButtonLink href="/admin/inventory" variant="secondary">Back to inventory</ButtonLink>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Adjust stock</h2>
          <div className="mt-4">
            <InventoryAdjustmentForm productId={product.id} currentQuantity={product.stockQuantity} />
          </div>
        </section>

        <section className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-900">Change history</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Change</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.items.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3 text-slate-600">{new Date(entry.createdAt).toLocaleString("en-US")}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {entry.previousQuantity} &rarr; {entry.newQuantity} ({entry.delta > 0 ? "+" : ""}{entry.delta})
                    </td>
                    <td className="px-4 py-3 text-slate-600">{entry.reason ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{entry.actorName ?? "System"}</td>
                  </tr>
                ))}
                {history.items.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-500">No adjustments recorded yet.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-200 p-4">
            <Pagination
              page={history.page}
              pageSize={history.pageSize}
              total={history.total}
              pageCount={history.pageCount}
              hrefForPage={(targetPage) => `/admin/inventory/${product.id}/history?page=${targetPage}`}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
