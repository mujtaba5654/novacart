"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CartSummary } from "@/components/cart/CartSummary";
import { CheckoutForm } from "@/components/forms/CheckoutForm";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CART_CHANGED_EVENT, readCart } from "@/lib/cart";
import { formatCurrency } from "@/lib/orders";
import type { CartItem, OrderConfirmation } from "@/lib/types";

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [order, setOrder] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    const refresh = () => {
      setItems(readCart());
      setLoaded(true);
    };
    refresh();
    window.addEventListener(CART_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(CART_CHANGED_EVENT, refresh);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">Checkout</h1>
      <p className="mt-2 text-sm text-slate-600">Confirm your details and place your order.</p>

      {order ? (
        <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-xl text-white">✓</div>
          <h2 className="mt-4 text-2xl font-bold text-emerald-900">Order confirmed!</h2>
          <p className="mt-2 text-sm text-emerald-800">
            Your order reference is <strong>{order.orderRef}</strong>. A confirmation has been recorded for this demo.
          </p>
          <div className="mx-auto mt-6 max-w-xl rounded-lg bg-white p-5 text-left text-sm shadow-sm">
            <p className="font-semibold text-slate-900">Order summary</p>
            <ul className="mt-3 space-y-2">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-4">
                  <span>{item.quantity} × {item.productName}</span>
                  <span className="font-semibold">{formatCurrency(item.lineTotal, order.currency)}</span>
                </li>
              ))}
            </ul>
            {order.couponCode ? (
              <p className="mt-4 flex justify-between gap-4 border-t border-slate-200 pt-3 text-sm text-slate-600">
                <span>Coupon {order.couponCode}</span>
                <span>−{formatCurrency(order.discount, order.currency)}</span>
              </p>
            ) : null}
            <p className="mt-4 border-t border-slate-200 pt-3 text-right text-base font-black">
              Total: {formatCurrency(order.total, order.currency)}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/products">Continue shopping</ButtonLink>
            <Link href="/admin/orders" className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white">View orders (admin)</Link>
          </div>
        </div>
      ) : !loaded ? null : items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Nothing to check out"
            message="Add products to your cart before completing checkout."
            action={<ButtonLink href="/products">Shop products</ButtonLink>}
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <CheckoutForm items={items} onSuccess={setOrder} />
          <div className="lg:sticky lg:top-24 lg:self-start">
            <CartSummary items={items} />
          </div>
        </div>
      )}
    </div>
  );
}
