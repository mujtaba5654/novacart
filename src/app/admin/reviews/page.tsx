import { ButtonLink } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { ReviewTable } from "@/components/admin/ReviewTable";
import { requirePagePermission } from "@/server/guards";
import { listReviews } from "@/server/services/review.service";

export const dynamic = "force-dynamic";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminReviewsPage({
  searchParams = {},
}: {
  searchParams?: { q?: string | string[]; status?: string | string[]; page?: string | string[] };
}) {
  await requirePagePermission("reviews.moderate");
  const q = first(searchParams.q)?.trim() ?? "";
  const status = first(searchParams.status) ?? "ALL";
  const rawPage = Number(first(searchParams.page) ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const result = await listReviews({ q: q || undefined, status, page, pageSize: 20 });
  const hrefForPage = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status !== "ALL") params.set("status", status);
    params.set("page", String(targetPage));
    return `/admin/reviews?${params.toString()}`;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin content</p><h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Reviews</h1><p className="mt-1 text-sm text-slate-600">{result.total} reviews in moderation.</p></div>
        <ButtonLink href="/admin" variant="secondary">Back to dashboard</ButtonLink>
      </div>

      <form method="get" className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_180px_auto]">
        <Field label="Search reviews"><Input name="q" defaultValue={q} placeholder="Product, reviewer, or comment" /></Field>
        <Field label="Status">
          <select name="status" defaultValue={status} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="ALL">All</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option>
          </select>
        </Field>
        <div className="flex items-end gap-2"><button type="submit" className="h-10 flex-1 rounded-md bg-brand px-4 text-sm font-semibold text-white">Apply</button><ButtonLink href="/admin/reviews" variant="secondary">Clear</ButtonLink></div>
      </form>

      <ReviewTable reviews={result.items} page={result.page} pageSize={result.pageSize} total={result.total} pageCount={result.pageCount} hrefForPage={hrefForPage} />
      {result.items.length === 0 ? <p className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No reviews match these filters.</p> : null}
    </div>
  );
}
