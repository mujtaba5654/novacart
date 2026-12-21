import { Button, ButtonLink } from "@/components/ui/Button";
import { AdminProductForm, type CategoryOption } from "@/components/forms/AdminProductForm";
import { Pagination } from "@/components/admin/Pagination";
import { Field, Input } from "@/components/ui/Input";
import { formatCurrency } from "@/lib/orders";
import { prisma } from "@/lib/db";
import type { ProductStatusFilter } from "@/lib/types";
import { requirePagePermission } from "@/server/guards";
import { listAdminProducts } from "@/server/services/admin-product.service";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams?: {
    q?: string | string[];
    categoryId?: string | string[];
    status?: string | string[];
    page?: string | string[];
  };
}

const STATUSES: Array<{ value: ProductStatusFilter; label: string }> = [
  { value: "ALL", label: "All products" },
  { value: "AVAILABLE", label: "Available" },
  { value: "HIDDEN", label: "Hidden" },
  { value: "LOW_STOCK", label: "Low stock" },
];

const selectClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminProductsPage({ searchParams = {} }: ProductsPageProps) {
  await requirePagePermission("products.manage");

  const q = first(searchParams.q)?.trim() ?? "";
  const categoryId = first(searchParams.categoryId) ?? "";
  const rawStatus = first(searchParams.status)?.toUpperCase();
  const status: ProductStatusFilter = STATUSES.some((option) => option.value === rawStatus)
    ? (rawStatus as ProductStatusFilter)
    : "ALL";
  const rawPage = Number(first(searchParams.page) ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize = 20;

  const [result, categories] = await Promise.all([
    listAdminProducts({ q: q || undefined, categoryId: categoryId || undefined, status, page, pageSize }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  const categoryOptions: CategoryOption[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
  }));

  const hrefForPage = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categoryId) params.set("categoryId", categoryId);
    if (status !== "ALL") params.set("status", status);
    params.set("page", String(targetPage));
    return `/admin/products?${params.toString()}`;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin catalog</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-slate-600">{result.total} products in your catalog.</p>
        </div>
        <ButtonLink href="/admin" variant="secondary">
          Back to dashboard
        </ButtonLink>
      </div>

      <form method="get" className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Search products">
          <Input id="product-search" name="q" defaultValue={q} placeholder="Name, slug, or description" />
        </Field>
        <Field label="Category filter">
          <select id="product-category-filter" name="categoryId" className={selectClass} defaultValue={categoryId}>
            <option value="">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Status filter">
          <select id="product-status-filter" name="status" className={selectClass} defaultValue={status}>
            {STATUSES.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </Field>
        <div className="flex items-end gap-2">
          <Button type="submit" className="flex-1">Apply filters</Button>
          <ButtonLink href="/admin/products" variant="secondary">Clear</ButtonLink>
        </div>
      </form>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.items.map((product) => (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={product.imageUrl} alt="" className="h-10 w-10 rounded-md object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{product.name}</p>
                          <p className="truncate text-xs text-slate-500">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{product.category.name}</td>
                    <td className="px-4 py-3">
                      {formatCurrency(product.price, product.currency)}
                      {product.isFeatured ? <span className="ml-2 text-xs text-brand">Featured</span> : null}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {product.stockQuantity}
                      {product.isLowStock ? (
                        <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">Low stock</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          product.isAvailable ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {product.isAvailable ? "Available" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/products/${product.id}`} className="font-semibold text-brand hover:underline">
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
                {result.items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                      No products match these filters. Add one with the form or clear the filters.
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

        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Add a product</h2>
          <p className="mt-1 text-sm text-slate-600">New products appear in the storefront immediately when available.</p>
          <div className="mt-5">
            <AdminProductForm categories={categoryOptions} />
          </div>
        </section>
      </div>
    </div>
  );
}
