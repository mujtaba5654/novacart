import Link from "next/link";
import { formatCurrency } from "@/lib/orders";
import type { CouponDto } from "@/lib/types";

export function CouponTable({ coupons }: { coupons: CouponDto[] }) {
  if (coupons.length === 0) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Discount</th><th className="px-4 py-3">Valid</th><th className="px-4 py-3">Usage</th><th className="px-4 py-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td className="px-4 py-3"><Link href={`/admin/coupons/${coupon.id}`} className="font-semibold text-brand hover:underline">{coupon.code}</Link></td>
                <td className="px-4 py-3 text-slate-600">{coupon.type === "PERCENT" ? `${coupon.value}%` : formatCurrency(coupon.value)}</td>
                <td className="px-4 py-3 text-slate-600">{new Date(coupon.startsAt).toLocaleDateString("en-US")} – {new Date(coupon.endsAt).toLocaleDateString("en-US")}</td>
                <td className="px-4 py-3 text-slate-600">{coupon.usageCount}{coupon.usageLimit !== null ? ` / ${coupon.usageLimit}` : ""}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${coupon.isActive && !coupon.isExpired ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {coupon.isExpired ? "Expired" : coupon.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
