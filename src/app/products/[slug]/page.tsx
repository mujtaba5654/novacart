import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { ReviewSubmissionForm } from "@/components/forms/ReviewSubmissionForm";
import { formatCurrency } from "@/lib/orders";
import { getProductBySlug } from "@/server/services/product.service";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/products" className="hover:text-brand">Products</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-700">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
          <img src={product.imageUrl} alt={product.name} className="aspect-square w-full rounded-xl object-cover" />
        </div>
        <div className="flex flex-col">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">{product.category.name}</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-3xl font-black text-slate-900">{formatCurrency(product.price, product.currency)}</p>
          <p className="mt-2 text-sm font-medium">
            {!product.isAvailable || product.stockQuantity <= 0 ? (
              <span className="text-slate-400">Currently unavailable</span>
            ) : product.isLowStock ? (
              <span className="text-amber-700">Low stock — only {product.stockQuantity} left</span>
            ) : (
              <span className="text-emerald-700">In stock</span>
            )}
          </p>
          <p className="mt-6 text-base leading-7 text-slate-600">{product.description}</p>
          <div className="mt-8 border-t border-slate-200 pt-6">
            {product.isAvailable && product.stockQuantity > 0 ? (
              <div className="max-w-xs">
                <AddToCartButton product={product} />
                <p className="mt-3 text-xs text-slate-500">Free demo checkout — no payment is collected.</p>
              </div>
            ) : (
              <p className="rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-600">This product is currently unavailable.</p>
            )}
          </div>
        </div>
      </div>

      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Customer reviews</h2>
          {product.reviews.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No approved reviews yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {product.reviews.map((review) => (
                <article key={review.id} className="py-4">
                  <p className="text-sm font-semibold text-slate-900">{review.reviewerName} <span className="text-amber-600"><span aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}</span></span></p>
                  <p className="mt-1 text-sm text-slate-600">{review.comment}</p>
                  <p className="mt-1 text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString("en-US")}</p>
                </article>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Write a review</h2>
          <p className="mt-1 text-sm text-slate-600">Reviews are published after moderation.</p>
          <div className="mt-4"><ReviewSubmissionForm slug={params.slug} /></div>
        </div>
      </section>
    </div>
  );
}
