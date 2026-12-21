import { describe, expect, it } from "vitest";
import { calculateAdjustment, validateAdjustmentQuantity } from "@/server/services/inventory.service";

describe("inventory adjustments", () => {
  it("rejects negative or non-numeric target quantities", () => {
    expect(() => validateAdjustmentQuantity(-1)).toThrow(/cannot be negative/i);
    expect(() => validateAdjustmentQuantity(Number.NaN)).toThrow(/whole number/i);
    expect(validateAdjustmentQuantity(0)).toBe(0);
  });

  it("calculates both absolute and delta adjustments", () => {
    expect(calculateAdjustment(10, { quantity: 4 })).toMatchObject({ previousQuantity: 10, newQuantity: 4, delta: -6 });
    expect(calculateAdjustment(10, { delta: 3 })).toMatchObject({ previousQuantity: 10, newQuantity: 13, delta: 3 });
    // Regression: a negative delta that keeps stock >= 0 is a valid decrease.
    expect(calculateAdjustment(10, { delta: -3 })).toMatchObject({ previousQuantity: 10, newQuantity: 7, delta: -3 });
  });

  it("rejects a delta that would make stock negative", () => {
    expect(() => calculateAdjustment(2, { delta: -3 })).toThrow(/negative/i);
  });

  it("captures complete history data for an adjustment", () => {
    const adjustment = calculateAdjustment(5, { quantity: 8 }, "admin-1", "Stock count", new Date("2026-12-20T10:00:00Z"));
    expect(adjustment).toEqual({
      productId: "",
      previousQuantity: 5,
      newQuantity: 8,
      delta: 3,
      reason: "Stock count",
      actorId: "admin-1",
      createdAt: new Date("2026-12-20T10:00:00Z"),
    });
  });
});
