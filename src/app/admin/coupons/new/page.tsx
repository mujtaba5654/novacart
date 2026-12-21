import { ButtonLink } from "@/components/ui/Button";
import { requirePagePermission } from "@/server/guards";
import { CouponForm } from "@/components/forms/CouponForm";

export default async function NewCouponPage() {
  await requirePagePermission("coupons.manage");
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-brand">Admin promotions</p><h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Create coupon</h1></div>
        <ButtonLink href="/admin/coupons" variant="secondary">Back to coupons</ButtonLink>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><CouponForm /></section>
    </div>
  );
}
