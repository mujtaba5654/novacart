"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CartSummary } from "@/components/cart/CartSummary";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CART_CHANGED_EVENT, readCart } from "@/lib/cart";
import type { CartItem } from "@/lib/types";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setItems(readCart());
      setLoaded(true);
    };
    refresh();
    window.addEventListener(CART_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CART_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">Your cart</h1>
      <p className="mt-2 text-sm text-slate-600">Review quantities and totals before checkout.</p>

      {!loaded ? null : items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your cart is empty"
            message="Browse the store and add something you love to get started."
            action={<ButtonLink href="/products">Shop products</ButtonLink>}
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-2 shadow-sm">
            {items.map((item) => (
              <CartItemRow key={item.productId} item={item} />
            ))}
            <div className="py-4 text-sm">
              <Link href="/products" className="font-semibold text-brand hover:underline">
                ← Continue shopping
              </Link>
            </div>
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <CartSummary
              items={items}
              action={<ButtonLink href="/checkout" className="w-full">Proceed to checkout</ButtonLink>}
            />
          </div>
        </div>
      )}
    </div>
  );
}
