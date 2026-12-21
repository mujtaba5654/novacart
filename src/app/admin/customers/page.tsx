import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CustomerTable } from "@/components/admin/CustomerTable";
import { Field, Input } from "@/components/ui/Input";
import { requirePagePermission } from "@/server/guards";
import { listCustomers } from "@/server/services/customer.service";

export const dynamic = "force-dynamic";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function validDate(value: string | undefined): string {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime()) ? value : "";
}

export default async function AdminCustomersPage({
  searchParams = {},
}: {
  searchParams?: { q?: string | string[]; from?: string | string[]; to?: string | string[]; page?: string | string[] };
}) {
  await requirePagePermission("customers.view");

  const q = first(searchParams.q)?.trim() ?? "";
  const from = validDate(first(searchParams.from));
  const to = validDate(first(searchParams.to));
  const rawPage = Number(first(searchParams.page) ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const result = await listCustomers({ q: q || undefined, from, to, page, pageSize: 20 });
  const hrefForPage = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    params.set("page", String(targetPage));
    return `/admin/customers?${params.toString()}`;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin operations</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Customers</h1>
          <p className="mt-1 text-sm text-slate-600">{result.total} registered customers.</p>
        </div>
        <ButtonLink href="/admin" variant="secondary">Back to dashboard</ButtonLink>
      </div>

      <form method="get" className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Search customers">
          <Input id="customer-search" name="q" defaultValue={q} placeholder="Name or email" />
        </Field>
        <Field label="Registered from">
          <Input name="from" type="date" defaultValue={from} />
        </Field>
        <Field label="Registered to">
          <Input name="to" type="date" defaultValue={to} />
        </Field>
        <div className="flex items-end gap-2">
          <Button type="submit" className="flex-1">Apply filters</Button>
          <ButtonLink href="/admin/customers" variant="secondary">Clear</ButtonLink>
        </div>
      </form>

      <CustomerTable customers={result.items} page={result.page} pageSize={result.pageSize} total={result.total} pageCount={result.pageCount} hrefForPage={hrefForPage} />

      {result.items.length === 0 ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500" role="status">
          No customers match your search. <Link href="/admin/customers" className="text-brand hover:underline">Clear search</Link>
        </div>
      ) : null}
    </div>
  );
}
