import { describe, expect, it } from "vitest";
import { ORDER_TRANSITIONS, canTransitionOrder } from "@/lib/orders";

describe("order status rules", () => {
  it("allows only documented admin transitions", () => {
    expect(ORDER_TRANSITIONS.PENDING).toEqual(["CONFIRMED", "CANCELLED"]);
    expect(canTransitionOrder("PENDING", "CANCELLED")).toBe(true);
    expect(canTransitionOrder("CONFIRMED", "CANCELLED")).toBe(true);
    expect(canTransitionOrder("CANCELLED", "CONFIRMED")).toBe(false);
  });
});
