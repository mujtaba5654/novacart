import { beforeEach, describe, expect, it, vi } from "vitest";
import { CART_CHANGED_EVENT, addToCart, cartCount, clearCart, readCart, removeFromCart, setCartQuantity } from "@/lib/cart";
import { cartSubtotalCents, lineTotalCents } from "@/lib/orders";
import type { CartItem } from "@/lib/types";

const item: CartItem = {
  productId: "prod-1",
  name: "Test Product",
  price: 12.5,
  imageUrl: "/test.png",
  quantity: 1,
};

describe("cart", () => {
  let store: Map<string, string>;

  beforeEach(() => {
    store = new Map();
    vi.stubGlobal("window", {
      sessionStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
      },
      dispatchEvent: vi.fn(),
    });
  });

  it("adds a product and merges repeated adds into one line", () => {
    addToCart(item);
    addToCart({ ...item, quantity: 2 });
    const items = readCart();
    expect(items).toHaveLength(1);
    expect(items[0]?.quantity).toBe(3);
    expect(cartCount(items)).toBe(3);
    expect(window.dispatchEvent).toHaveBeenCalledWith(new Event(CART_CHANGED_EVENT));
  });

  it("removes an item when quantity is set below one", () => {
    addToCart(item);
    expect(setCartQuantity("prod-1", 0)).toEqual([]);
    expect(readCart()).toEqual([]);
  });

  it("removes a specific item and clears the cart", () => {
    addToCart(item);
    addToCart({ ...item, productId: "prod-2", name: "Second" });
    expect(removeFromCart("prod-1").map((entry) => entry.productId)).toEqual(["prod-2"]);
    clearCart();
    expect(readCart()).toEqual([]);
  });

  it("calculates line and cart totals from price snapshots", () => {
    expect(lineTotalCents(12.5, 3)).toBe(3750);
    expect(cartSubtotalCents([{ ...item, quantity: 2 }, { ...item, productId: "prod-2", price: 5, quantity: 1 }])).toBe(3000);
  });
});
