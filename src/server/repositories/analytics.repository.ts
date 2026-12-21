import { prisma } from "@/lib/db";
import type { AnalyticsOrderLike } from "../services/analytics.service";

function rangeBounds(range: { from: string; to: string }) {
  return {
    gte: new Date(`${range.from}T00:00:00.000Z`),
    lte: new Date(`${range.to}T23:59:59.999Z`),
  };
}

/** Thinnest possible Prisma helper: orders in range with the snapshots analytics needs. */
export async function loadAnalyticsOrders(range: { from: string; to: string }): Promise<AnalyticsOrderLike[]> {
  const orders = await prisma.order.findMany({
    where: { createdAt: rangeBounds(range) },
    select: {
      createdAt: true,
      status: true,
      totalCents: true,
      items: {
        select: { productId: true, productName: true, quantity: true, lineTotalCents: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return orders.map((order) => ({
    createdAt: order.createdAt,
    status: order.status,
    totalCents: order.totalCents,
    items: order.items,
  }));
}
