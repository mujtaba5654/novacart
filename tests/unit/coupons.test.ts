import { describe, expect, it } from "vitest";
import { applyCouponDiscount, evaluateCoupon, calculationCents, mergeCouponUpdate } from "@/server/services/coupon.service";
import { validateCouponInput } from "@/lib/validation";
import type { CouponDto } from "@/lib/types";

function coupon(overrides: Partial<CouponDto> = {}): CouponDto {
  const base: CouponDto = {
    id: "coupon-1",
    code: "SAVE10",
    type: "PERCENT",
    value: 10,
    startsAt: "2026-01-01T00:00:00.000Z",
    endsAt: "2026-12-31T23:59:59.999Z",
    usageLimit: 5,
    usageCount: 0,
    isActive: true,
    isExpired: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
  return { ...base, ...overrides };
}

describe("coupon rules", () => {
  const now = new Date("2026-12-20T12:00:00.000Z");

  it("accepts an active, in-window, under-limit coupon", () => {
    expect(evaluateCoupon(coupon(), now)?.ok).toBe(true);
  });

  it("rejects inactive, not-started, expired, and over-limit coupons", () => {
    expect(evaluateCoupon(coupon({ isActive: false }), now)?.reason).toMatch(/inactive/i);
    expect(evaluateCoupon(coupon({ startsAt: "2026-12-25T00:00:00.000Z" }), now)?.reason).toMatch(/not started/i);
    expect(evaluateCoupon(coupon({ endsAt: "2026-12-19T00:00:00.000Z", isExpired: true }), now)?.reason).toMatch(/expired/i);
    expect(evaluateCoupon(coupon({ usageLimit: 5, usageCount: 5 }), now)?.reason).toMatch(/limit/i);
  });

  it("caps percentage and fixed discounts at the subtotal", () => {
    expect(applyCouponDiscount(10000, coupon({ type: "PERCENT", value: 10 })).discountCents).toBe(1000);
    expect(applyCouponDiscount(1000, coupon({ type: "FIXED", value: 5000 })).discountCents).toBe(1000);
    expect(applyCouponDiscount(10000, coupon({ type: "FIXED", value: 2500 })).discountCents).toBe(2500);
    expect(calculationCents(10000, 2500).totalCents).toBe(7500);
  });

  it("validates partial updates against the stored coupon", () => {
    const stored = {
      code: "SAVE500",
      type: "FIXED",
      value: 500,
      startsAt: new Date("2026-06-01T00:00:00.000Z"),
      endsAt: new Date("2026-12-31T23:59:59.999Z"),
      usageLimit: null,
      isActive: true,
    };
    // Switching a FIXED 500 coupon to PERCENT alone would mean 500% off.
    expect(() => validateCouponInput(mergeCouponUpdate(stored, { type: "PERCENT" }))).toThrow(/between 1 and 100/i);
    // Moving only the end date before the stored start date is rejected.
    expect(() => validateCouponInput(mergeCouponUpdate(stored, { endsAt: "2026-05-01" }))).toThrow(/on or after start/i);
    // A valid partial update still passes.
    expect(validateCouponInput(mergeCouponUpdate(stored, { isActive: false })).isActive).toBe(false);
  });
});
