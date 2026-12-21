import type { CartItem } from "./types";

export const CART_STORAGE_KEY = "novacart-cart-v1";
export const CART_CHANGED_EVENT = "novacart:cart-changed";

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    typeof item.imageUrl === "string" &&
    typeof item.quantity === "number"
  );
}

function notify() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CART_CHANGED_EVENT));
}

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  notify();
}

export function addToCart(item: CartItem): CartItem[] {
  const items = readCart();
  const existing = items.find((entry) => entry.productId === item.productId);
  const next = existing
    ? items.map((entry) =>
        entry.productId === item.productId
          ? { ...entry, quantity: entry.quantity + item.quantity }
          : entry,
      )
    : [...items, item];
  writeCart(next);
  return next;
}

export function setCartQuantity(productId: string, quantity: number): CartItem[] {
  const next =
    quantity < 1
      ? readCart().filter((item) => item.productId !== productId)
      : readCart().map((item) => (item.productId === productId ? { ...item, quantity } : item));
  writeCart(next);
  return next;
}

export function removeFromCart(productId: string): CartItem[] {
  const next = readCart().filter((item) => item.productId !== productId);
  writeCart(next);
  return next;
}

export function clearCart(): void {
  writeCart([]);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
