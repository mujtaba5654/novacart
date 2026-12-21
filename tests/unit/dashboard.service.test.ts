import { describe, expect, it } from "vitest";
import {
  buildSalesSummary,
  isLowStock,
  revenueCents,
  toRecentOrderSummary,
} from "@/server/services/dashboard.service";

const now = new Date("2026-12-19T12:00:00.000Z");

function order(totalCents: number, status: string, daysAgo: number) {
  return {
    id: `order-${totalCents}-${daysAgo}`,
    orderRef: `NC-${totalCents}-${daysAgo}`,
    customerName: "Test Customer",
    totalCents,
    currency: "USD",
    status,
    createdAt: new Date(now.getTime() - daysAgo * 86_400_000),
  };
}

describe("dashboard aggregation", () => {
  it("excludes cancelled orders from revenue", () => {
    const orders = [order(10_000, "PENDING", 1), order(5_000, "DELIVERED", 2), order(9_000, "CANCELLED", 3)];
    expect(revenueCents(orders)).toBe(15_000);
  });

  it("builds a 30-day sales summary using the same revenue rule", () => {
    const summary = buildSalesSummary(
      [
        order(10_000, "CONFIRMED", 1),
        order(5_000, "PENDING", 10),
        order(7_000, "PENDING", 45),
        order(9_000, "CANCELLED", 2),
      ],
      now,
    );
    expect(summary).toEqual({ period: "LAST_30_DAYS", revenueCents: 15_000, orders: 2 });
  });

  it("returns zero values for an empty dataset", () => {
    expect(revenueCents([])).toBe(0);
    expect(buildSalesSummary([], now)).toEqual({ period: "LAST_30_DAYS", revenueCents: 0, orders: 0 });
    expect(toRecentOrderSummary([], 5)).toEqual([]);
  });

  it("limits recent orders and maps money values", () => {
    const recent = toRecentOrderSummary(
      [order(1_000, "PENDING", 1), order(2_000, "CONFIRMED", 2), order(3_000, "DELIVERED", 3)],
      2,
    );
    expect(recent).toHaveLength(2);
    expect(recent[0]).toMatchObject({ total: 10, status: "PENDING" });
  });
});

describe("low-stock detection", () => {
  it("flags available products at or below their threshold only", () => {
    expect(isLowStock({ isAvailable: true, stockQuantity: 5, lowStockThreshold: 5 })).toBe(true);
    expect(isLowStock({ isAvailable: true, stockQuantity: 6, lowStockThreshold: 5 })).toBe(false);
    expect(isLowStock({ isAvailable: false, stockQuantity: 0, lowStockThreshold: 5 })).toBe(false);
  });
});
