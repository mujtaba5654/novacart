import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { Filters } from "@/components/products/Filters";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getCategories, listProducts } from "@/server/services/product.service";

export const dynamic = "force-dynamic";

type SearchParams = { q?: string | string[]; category?: string | string[] };

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const q = first(searchParams.q)?.trim() ?? "";
  const category = first(searchParams.category) ?? "";
  const [result, categories] = await Promise.all([
    listProducts({ q: q || undefined, category: category || undefined, limit: 100 }),
    getCategories(),
  ]);
  const activeCategory = categories.find((item) => item.slug === category)?.slug;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">Storefront</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Browse products</h1>
          <p className="mt-2 text-sm text-slate-600">{result.total} product{result.total === 1 ? "" : "s"} available</p>
        </div>
        <form action="/products" method="get" className="flex w-full max-w-sm gap-2" role="search">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          {category ? <input type="hidden" name="category" value={category} /> : null}
          <button type="submit" className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
            Search
          </button>
        </form>
      </div>

      <div className="mt-8">
        <Filters categories={categories} activeCategory={activeCategory} query={q || undefined} />
      </div>

      <div className="mt-8">
        {result.items.length > 0 ? (
          <ProductGrid products={result.items} />
        ) : (
          <EmptyState
            title="No products found"
            message={q || category ? "Try another search term or clear the filter to see everything." : "Check back soon for new products."}
            action={<ButtonLink href="/products" variant="secondary">Clear filters</ButtonLink>}
          />
        )}
      </div>
    </div>
  );
}
