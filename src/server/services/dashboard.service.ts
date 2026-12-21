import { fromCents } from "@/lib/orders";
import { hasPermission } from "@/lib/permissions";
import type { DashboardDto, NormalizedRole, OrderStatus } from "@/lib/types";
import { loadDashboardData } from "../repositories/dashboard.repository";
import { defaultAnalyticsRange, getAnalytics } from "./analytics.service";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export interface DashboardOrderLike {
  id?: string;
  orderRef?: string;
  customerName?: string;
  totalCents: number;
  currency?: string;
  status: string;
  createdAt: Date | string;
}

export interface LowStockLike {
  isAvailable: boolean;
  stockQuantity: number;
  lowStockThreshold: number;
}

function statusOf(value: string): OrderStatus {
  return value === "PENDING" || value === "CONFIRMED" || value === "DELIVERED" || value === "CANCELLED"
    ? value
    : "PENDING";
}

function timeOf(value: Date | string): number {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}

export function revenueCents(orders: Array<{ totalCents: number; status: string }>): number {
  return orders
    .filter((order) => statusOf(order.status) !== "CANCELLED")
    .reduce((total, order) => total + order.totalCents, 0);
}

export function buildSalesSummary(
  orders: DashboardOrderLike[],
  now: Date | string = new Date(),
): { period: "LAST_30_DAYS"; revenueCents: number; orders: number } {
  const cutoff = (now instanceof Date ? now.getTime() : new Date(now).getTime()) - THIRTY_DAYS_MS;
  const included = orders.filter((order) => {
    const createdAt = timeOf(order.createdAt);
    return Number.isFinite(createdAt) && createdAt >= cutoff && statusOf(order.status) !== "CANCELLED";
  });

  return {
    period: "LAST_30_DAYS",
    revenueCents: revenueCents(included),
    orders: included.length,
  };
}

export function toRecentOrderSummary(
  orders: DashboardOrderLike[],
  limit = 5,
): DashboardDto["recentOrders"] {
  return [...orders]
    .sort((a, b) => timeOf(b.createdAt) - timeOf(a.createdAt))
    .slice(0, limit)
    .map((order) => ({
      id: order.id ?? "",
      orderRef: order.orderRef ?? "",
      customerName: order.customerName ?? "Guest customer",
      total: fromCents(order.totalCents),
      currency: order.currency ?? "USD",
      status: statusOf(order.status),
      createdAt: order.createdAt instanceof Date ? order.createdAt.toISOString() : order.createdAt,
    }));
}

export function isLowStock(product: LowStockLike): boolean {
  return product.isAvailable && product.stockQuantity <= product.lowStockThreshold;
}

export function dashboardActions(role: NormalizedRole) {
  return {
    products: hasPermission(role, "products.manage"),
    orders: hasPermission(role, "orders.manage"),
    customers: hasPermission(role, "customers.view"),
    analytics: hasPermission(role, "analytics.view"),
    inventory: hasPermission(role, "inventory.manage"),
  };
}

export async function getDashboardData(): Promise<DashboardDto> {
  const data = await loadDashboardData();
  const range = defaultAnalyticsRange();
  const analytics = await getAnalytics(range);
  const summary = {
    revenueCents: Math.round(analytics.totals.revenue * 100),
    orders: analytics.totals.orders,
  };

  return {
    totals: {
      revenue: fromCents(revenueCents(data.orders)),
      orders: data.orders.length,
      customers: data.customerCount,
      products: data.productCount,
    },
    salesSummary: {
      period: "LAST_30_DAYS",
      revenue: fromCents(summary.revenueCents),
      orders: summary.orders,
    },
    recentOrders: toRecentOrderSummary(data.orders, 5),
    lowStock: data.lowStockProducts
      .filter(isLowStock)
      .slice(0, 10)
      .map((product) => ({
        id: product.id,
        name: product.name,
        stockQuantity: product.stockQuantity,
        lowStockThreshold: product.lowStockThreshold,
      })),
  };
}
