/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ProductSummary } from "@/lib/types";
import { formatCurrency } from "@/lib/orders";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-slate-100">
        <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand">{product.category.name}</p>
        <Link href={`/products/${product.slug}`} className="mt-1 font-semibold text-slate-900 hover:text-brand">
          {product.name}
        </Link>
        <p className="mt-2 line-clamp-2 text-sm text-slate-500">{product.description ?? ""}</p>
        <Link href={`/products/${product.slug}`} className="mt-2 text-xs font-semibold text-brand hover:underline" aria-label={`View details for ${product.name}`}>
          View details
        </Link>
        <p className="mt-2 text-xs font-medium">
          {!product.isAvailable || product.stockQuantity <= 0 ? (
            <span className="text-slate-400">Unavailable</span>
          ) : product.isLowStock ? (
            <span className="text-amber-700">Low stock — {product.stockQuantity} left</span>
          ) : (
            <span className="text-emerald-700">In stock</span>
          )}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-lg font-bold text-slate-900">{formatCurrency(product.price, product.currency)}</span>
          {product.isAvailable && product.stockQuantity > 0 ? (
            <AddToCartButton product={product} compact />
          ) : (
            <span className="text-xs font-medium text-slate-400">Unavailable</span>
          )}
        </div>
      </div>
    </article>
  );
}
