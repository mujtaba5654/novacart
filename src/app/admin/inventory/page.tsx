import { ButtonLink } from "@/components/ui/Button";
import { Pagination } from "@/components/admin/Pagination";
import { Field, Input } from "@/components/ui/Input";
import { requirePagePermission } from "@/server/guards";
import { listInventory } from "@/server/services/inventory.service";
import Link from "next/link";

export const dynamic = "force-dynamic";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminInventoryPage({
  searchParams = {},
}: {
  searchParams?: { q?: string | string[]; lowStockOnly?: string | string[]; page?: string | string[] };
}) {
  await requirePagePermission("inventory.manage");
  const q = first(searchParams.q)?.trim() ?? "";
  const lowStockOnly = first(searchParams.lowStockOnly) === "true";
  const rawPage = Number(first(searchParams.page) ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const result = await listInventory({ q: q || undefined, lowStockOnly, page, pageSize: 20 });
  const hrefForPage = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (lowStockOnly) params.set("lowStockOnly", "true");
    params.set("page", String(targetPage));
    return `/admin/inventory?${params.toString()}`;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin operations</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Inventory management</h1>
          <p className="mt-1 text-sm text-slate-600">{result.total} products tracked.</p>
        </div>
        <ButtonLink href="/admin" variant="secondary">Back to dashboard</ButtonLink>
      </div>

      <form method="get" className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto_auto]">
        <Field label="Search inventory">
          <Input name="q" defaultValue={q} placeholder="Product name or slug" />
        </Field>
        <label className="flex items-end gap-2 pb-2 text-sm text-slate-700">
          <input type="checkbox" name="lowStockOnly" value="true" defaultChecked={lowStockOnly} className="h-4 w-4" />
          Low stock only
        </label>
        <div className="flex items-end"><button type="submit" className="h-10 w-full rounded-md bg-brand px-4 text-sm font-semibold text-white hover:bg-brand/90">Apply</button></div>
      </form>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Threshold</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">History</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.items.map((item) => (
                <tr key={item.productId}>
                  <td className="px-4 py-3 font-medium text-slate-900">{item.name}<p className="text-xs text-slate-500">{item.skuSlug}</p></td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{item.stockQuantity}</td>
                  <td className="px-4 py-3 text-slate-600">{item.lowStockThreshold}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${item.isLowStock ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                      {item.isLowStock ? "Low stock" : "Healthy"}
                    </span>
                  </td>
                  <td className="px-4 py-3"><Link href={`/admin/inventory/${item.productId}/history`} className="text-brand hover:underline">View history</Link></td>
                </tr>
              ))}
              {result.items.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">No inventory items match these filters.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 p-4">
          <Pagination page={result.page} pageSize={result.pageSize} total={result.total} pageCount={result.pageCount} hrefForPage={hrefForPage} />
        </div>
      </section>
    </div>
  );
}
