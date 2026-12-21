"use client";

import { useState } from "react";
import type { ProductSummary } from "@/lib/types";
import { addToCart } from "@/lib/cart";

export function AddToCartButton({ product, compact = false }: { product: ProductSummary; compact?: boolean }) {
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: 1,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={compact ? "rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark" : "w-full rounded-md bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-dark"}
    >
      {added ? "Added!" : compact ? "Add" : "Add to cart"}
    </button>
  );
}
