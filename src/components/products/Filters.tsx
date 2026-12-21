import Link from "next/link";
import type { CategoryDto } from "@/lib/types";

export function Filters({
  categories,
  activeCategory,
  query,
}: {
  categories: CategoryDto[];
  activeCategory?: string;
  query?: string;
}) {
  const buildHref = (slug?: string) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (slug) params.set("category", slug);
    const search = params.toString();
    return `/products${search ? `?${search}` : ""}`;
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={buildHref()} className={`rounded-full border px-3 py-1.5 text-sm ${!activeCategory ? "border-brand bg-brand text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand"}`}>
        All
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={buildHref(category.slug)}
          className={`rounded-full border px-3 py-1.5 text-sm ${activeCategory === category.slug ? "border-brand bg-brand text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand"}`}
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
