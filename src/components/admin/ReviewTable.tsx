import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ReviewModerationForm } from "@/components/forms/ReviewModerationForm";
import { Pagination } from "@/components/admin/Pagination";
import type { ReviewDto } from "@/lib/types";

interface ReviewTableProps {
  reviews: ReviewDto[];
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
  hrefForPage: (page: number) => string;
}

interface ApiError { error?: { message?: string } }

export function ReviewTable({ reviews, page, pageSize, total, pageCount, hrefForPage }: ReviewTableProps) {
  if (reviews.length === 0) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Reviewer</th><th className="px-4 py-3">Rating</th><th className="px-4 py-3">Comment</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reviews.map((review) => (
              <tr key={review.id}>
                <td className="px-4 py-3"><Link href={`/products/${review.productId}`} className="font-medium text-brand hover:underline">{review.productName}</Link></td>
                <td className="px-4 py-3 text-slate-700">{review.reviewerName}<p className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString("en-US")}</p></td>
                <td className="px-4 py-3 text-amber-600"><span aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}</span></td>
                <td className="max-w-xs px-4 py-3 text-slate-600">{review.comment}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{review.status}</span></td>
                <td className="px-4 py-3"><ReviewModerationForm review={review} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-200 p-4">
        <Pagination page={page} pageSize={pageSize} total={total} pageCount={pageCount} hrefForPage={hrefForPage} />
      </div>
    </section>
  );
}

export type { ApiError };
