import { ButtonLink } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { CouponTable } from "@/components/admin/CouponTable";
import { Pagination } from "@/components/admin/Pagination";
import { requirePagePermission } from "@/server/guards";
import { listCoupons } from "@/server/services/coupon.service";

export const dynamic = "force-dynamic";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminCouponsPage({
  searchParams = {},
}: {
  searchParams?: { q?: string | string[]; status?: string | string[]; page?: string | string[] };
}) {
  await requirePagePermission("coupons.manage");
  const q = first(searchParams.q)?.trim() ?? "";
  const status = first(searchParams.status) ?? "ALL";
  const rawPage = Number(first(searchParams.page) ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const result = await listCoupons({ q: q || undefined, status: status === "ALL" ? undefined : status, page, pageSize: 20 });
  const hrefForPage = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status !== "ALL") params.set("status", status);
    params.set("page", String(targetPage));
    return `/admin/coupons?${params.toString()}`;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin promotions</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Coupons</h1>
          <p className="mt-1 text-sm text-slate-600">{result.total} coupons in your system.</p>
        </div>
        <ButtonLink href="/admin/coupons/new">Create coupon</ButtonLink>
      </div>

      <form method="get" className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_180px_auto]">
        <Field label="Search code"><Input name="q" defaultValue={q} placeholder="SAVE10" /></Field>
        <Field label="Status">
          <select name="status" defaultValue={status} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="ALL">All</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="EXPIRED">Expired</option>
          </select>
        </Field>
        <div className="flex items-end gap-2"><button type="submit" className="h-10 flex-1 rounded-md bg-brand px-4 text-sm font-semibold text-white">Apply</button><ButtonLink href="/admin/coupons" variant="secondary">Clear</ButtonLink></div>
      </form>

      <CouponTable coupons={result.items} />
      {result.items.length === 0 ? <p className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No coupons match these filters.</p> : null}
      <div className="mt-4"><Pagination page={result.page} pageSize={result.pageSize} total={result.total} pageCount={result.pageCount} hrefForPage={hrefForPage} /></div>
    </div>
  );
}
