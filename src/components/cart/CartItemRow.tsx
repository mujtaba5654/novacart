"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { setCartQuantity, removeFromCart } from "@/lib/cart";
import { formatCurrency, lineTotalCents } from "@/lib/orders";
import type { CartItem } from "@/lib/types";

export function CartItemRow({ item }: { item: CartItem }) {
  const lineTotal = lineTotalCents(item.price, item.quantity) / 100;

  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 py-5 sm:flex-row sm:items-center">
      <Link href={`/products/${item.productId}`} className="shrink-0">
        <img src={item.imageUrl} alt={item.name} className="h-24 w-24 rounded-lg object-cover" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900">{item.name}</p>
        <p className="mt-1 text-sm text-slate-500">{formatCurrency(item.price)} each</p>
      </div>
      <div className="flex items-center gap-3">
        <label className="sr-only" htmlFor={`qty-${item.productId}`}>Quantity for {item.name}</label>
        <input
          id={`qty-${item.productId}`}
          type="number"
          min="1"
          value={item.quantity}
          onChange={(event) => setCartQuantity(item.productId, Number(event.target.value))}
          className="w-20 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
        <button
          type="button"
          onClick={() => removeFromCart(item.productId)}
          className="text-sm font-medium text-red-600 hover:underline"
        >
          Remove
        </button>
      </div>
      <p className="w-24 text-right font-semibold text-slate-900 sm:w-28">{formatCurrency(lineTotal)}</p>
    </div>
  );
}
