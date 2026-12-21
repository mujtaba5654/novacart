import { describe, expect, it } from "vitest";
import { canTransitionOrder, formatCurrency, fromCents, isOrderStatus, toCents } from "@/lib/orders";

describe("order helpers", () => {
  it("converts between dollars and cents without floating drift", () => {
    expect(toCents(19.99)).toBe(1999);
    expect(fromCents(1999)).toBe(19.99);
    expect(formatCurrency(19.99)).toBe("$19.99");
  });

  it("validates order status values and transitions", () => {
    expect(isOrderStatus("CONFIRMED")).toBe(true);
    expect(isOrderStatus("SHIPPED")).toBe(false);
    expect(canTransitionOrder("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransitionOrder("PENDING", "DELIVERED")).toBe(false);
    expect(canTransitionOrder("CONFIRMED", "DELIVERED")).toBe(true);
    expect(canTransitionOrder("DELIVERED", "PENDING")).toBe(false);
  });
});
