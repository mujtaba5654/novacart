import { fromCents } from "@/lib/orders";
import { ServiceError } from "@/lib/service-error";
import type { AnalyticsDto } from "@/lib/types";

export type AnalyticsRange = AnalyticsDto["range"];

export interface AnalyticsOrderItemLike {
  productId: string;
  productName: string;
  quantity: number;
  lineTotalCents: number;
}

export interface AnalyticsOrderLike {
  createdAt: Date | string;
  status: string;
  totalCents: number;
  items: AnalyticsOrderItemLike[];
}

/** Date inputs accepted from query strings/validation helpers. */
export interface AnalyticsDateInput {
  from?: Date | string;
  to?: Date | string;
}

function timeOf(value: Date | string): number {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}

function isCancelled(status: string): boolean {
  return status.toUpperCase() === "CANCELLED";
}

/** UTC calendar day (YYYY-MM-DD) for a timestamp. */
export function toDateOnly(value: Date | string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ServiceError("Invalid date", "VALIDATION_ERROR", 400);
  }
  return date.toISOString().slice(0, 10);
}

/** Inclusive last 30 calendar days, ending today (UTC). */
export function defaultAnalyticsRange(now: Date | string = new Date()): AnalyticsRange {
  const to = toDateOnly(now);
  const firstDay = new Date(`${to}T00:00:00.000Z`);
  firstDay.setUTCDate(firstDay.getUTCDate() - 29);
  return { from: firstDay.toISOString().slice(0, 10), to };
}

/** Converts validated from/to dates to the API's date-only range. Missing bounds use the default. */
export function toAnalyticsRange(input: AnalyticsDateInput = {}, now: Date | string = new Date()): AnalyticsRange {
  const fallback = defaultAnalyticsRange(now);
  const range: AnalyticsRange = {
    from: input.from ? toDateOnly(input.from) : fallback.from,
    to: input.to ? toDateOnly(input.to) : fallback.to,
  };
  if (range.to < range.from) {
    throw new ServiceError("To date must be on or after from date", "VALIDATION_ERROR", 400, {
      fields: { to: "To date must be on or after from date" },
    });
  }
  return range;
}

/** Revenue from non-cancelled orders, in cents. */
export function revenueCents(orders: Array<{ totalCents: number; status: string }>): number {
  return orders
    .filter((order) => !isCancelled(order.status))
    .reduce((sum, order) => sum + order.totalCents, 0);
}

/**
 * Pure aggregation used by the analytics API/page and reusable by the dashboard.
 * Orders are filtered again by inclusive calendar date so callers can pass any
 * superset of rows safely.
 */
export function buildAnalytics(orders: AnalyticsOrderLike[], range: AnalyticsRange): AnalyticsDto {
  const included = orders.filter((order) => {
    const createdAt = timeOf(order.createdAt);
    if (!Number.isFinite(createdAt)) return false;
    const day = toDateOnly(order.createdAt);
    return day >= range.from && day <= range.to && !isCancelled(order.status);
  });

  const trend = new Map<string, { revenueCents: number; orders: number }>();
  const products = new Map<string, { name: string; unitsSold: number; revenueCents: number }>();

  for (const order of included) {
    const day = toDateOnly(order.createdAt);
    const point = trend.get(day) ?? { revenueCents: 0, orders: 0 };
    point.revenueCents += order.totalCents;
    point.orders += 1;
    trend.set(day, point);

    for (const item of order.items ?? []) {
      const product = products.get(item.productId) ?? { name: item.productName, unitsSold: 0, revenueCents: 0 };
      product.unitsSold += item.quantity;
      product.revenueCents += item.lineTotalCents;
      products.set(item.productId, product);
    }
  }

  return {
    range,
    totals: { revenue: fromCents(revenueCents(included)), orders: included.length },
    trend: Array.from(trend.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, point]) => ({ date, revenue: fromCents(point.revenueCents), orders: point.orders })),
    topProducts: Array.from(products.entries())
      .map(([productId, product]) => ({
        productId,
        name: product.name,
        unitsSold: product.unitsSold,
        revenue: fromCents(product.revenueCents),
      }))
      .sort(
        (a, b) =>
          b.unitsSold - a.unitsSold ||
          b.revenue - a.revenue ||
          a.name.localeCompare(b.name),
      ),
  };
}

/** Loads the range's orders and builds the DTO. Repository is loaded lazily so pure helpers stay DB-free. */
export async function getAnalytics(range: AnalyticsRange = defaultAnalyticsRange()): Promise<AnalyticsDto> {
  const { loadAnalyticsOrders } = await import("../repositories/analytics.repository");
  return buildAnalytics(await loadAnalyticsOrders(range), range);
}
