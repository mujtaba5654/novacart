import { describe, expect, it } from "vitest";
import { buildAnalytics, defaultAnalyticsRange, toAnalyticsRange, toDateOnly } from "@/server/services/analytics.service";

const range = { from: "2026-12-01", to: "2026-12-31" };

const orders = [
  {
    createdAt: new Date("2026-12-05T10:00:00Z"),
    status: "DELIVERED",
    totalCents: 5000,
    items: [{ productId: "p1", productName: "Alpha", quantity: 2, lineTotalCents: 5000 }],
  },
  {
    createdAt: new Date("2026-12-10T10:00:00Z"),
    status: "CANCELLED",
    totalCents: 9000,
    items: [{ productId: "p2", productName: "Beta", quantity: 9, lineTotalCents: 9000 }],
  },
  {
    createdAt: new Date("2026-12-10T12:00:00Z"),
    status: "CONFIRMED",
    totalCents: 2500,
    items: [{ productId: "p1", productName: "Alpha", quantity: 1, lineTotalCents: 2500 }],
  },
  {
    createdAt: new Date("2026-11-30T10:00:00Z"),
    status: "DELIVERED",
    totalCents: 10000,
    items: [{ productId: "p2", productName: "Beta", quantity: 10, lineTotalCents: 10000 }],
  },
];

describe("sales analytics", () => {
  it("filters by inclusive UTC date range and excludes cancelled orders", () => {
    const result = buildAnalytics(orders, range);
    expect(result.totals).toEqual({ revenue: 75, orders: 2 });
    expect(result.trend).toEqual([
      { date: "2026-12-05", revenue: 50, orders: 1 },
      { date: "2026-12-10", revenue: 25, orders: 1 },
    ]);
  });

  it("groups product performance by units and revenue", () => {
    const result = buildAnalytics(orders, range);
    expect(result.topProducts).toEqual([
      { productId: "p1", name: "Alpha", unitsSold: 3, revenue: 75 },
    ]);
  });

  it("returns an empty zero state for an empty range", () => {
    const result = buildAnalytics(orders, { from: "2026-01-01", to: "2026-01-31" });
    expect(result.totals).toEqual({ revenue: 0, orders: 0 });
    expect(result.trend).toEqual([]);
    expect(result.topProducts).toEqual([]);
  });

  it("normalizes and validates date-only ranges", () => {
    expect(toDateOnly(new Date("2026-12-05T23:30:00Z"))).toBe("2026-12-05");
    expect(toAnalyticsRange({ from: "2026-12-01", to: "2026-12-31" })).toEqual(range);
    expect(() => toAnalyticsRange({ from: "2026-12-31", to: "2026-12-01" })).toThrow(/on or after/i);
    expect(defaultAnalyticsRange("2026-12-21T00:00:00Z")).toEqual({ from: "2026-11-22", to: "2026-12-21" });
  });
});
