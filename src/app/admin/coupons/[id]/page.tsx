import { ButtonLink } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/orders";
import { requirePagePermission } from "@/server/guards";
import { getCoupon } from "@/server/services/coupon.service";
import { CouponForm } from "@/components/forms/CouponForm";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminCouponDetailPage({ params }: { params: { id: string } }) {
  await requirePagePermission("coupons.manage");
  const coupon = await getCoupon(params.id).catch((error: unknown) => {
    if (error instanceof Error && error.message === "NOT_FOUND") notFound();
    throw error;
  });

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin promotions</p><h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{coupon.code}</h1></div>
        <ButtonLink href="/admin/coupons" variant="secondary">Back to coupons</ButtonLink>
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs uppercase text-slate-500">Discount</p><p className="mt-1 font-semibold text-slate-900">{coupon.type === "PERCENT" ? `${coupon.value}%` : formatCurrency(coupon.value)}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs uppercase text-slate-500">Usage</p><p className="mt-1 font-semibold text-slate-900">{coupon.usageCount}{coupon.usageLimit !== null ? ` / ${coupon.usageLimit}` : ""}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs uppercase text-slate-500">Status</p><p className="mt-1 font-semibold text-slate-900">{coupon.isActive ? "Active" : "Inactive"}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs uppercase text-slate-500">Ends</p><p className="mt-1 font-semibold text-slate-900">{new Date(coupon.endsAt).toLocaleDateString("en-US")}</p></div>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h2 className="mb-4 text-lg font-semibold text-slate-900">Edit coupon</h2><CouponForm coupon={coupon} /></section>
    </div>
  );
}
