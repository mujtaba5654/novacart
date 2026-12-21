import { formatCurrency } from "@/lib/orders";
import type { CartItem } from "@/lib/types";
import { cartSubtotalCents } from "@/lib/orders";

export function CartSummary({ items, action }: { items: CartItem[]; action?: React.ReactNode }) {
  const subtotal = cartSubtotalCents(items) / 100;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Order summary</h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-600">Subtotal</dt>
          <dd className="font-semibold text-slate-900">{formatCurrency(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-600">Delivery</dt>
          <dd className="text-slate-500">Calculated after checkout</dd>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
          <dt className="font-semibold text-slate-900">Total</dt>
          <dd className="font-black text-slate-900">{formatCurrency(subtotal)}</dd>
        </div>
      </dl>
      {action ? <div className="mt-6">{action}</div> : null}
      <p className="mt-4 text-xs text-slate-500">Single currency: USD. No payment is collected in this demo.</p>
    </div>
  );
}
