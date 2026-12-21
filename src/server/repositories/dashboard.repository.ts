import { prisma } from "@/lib/db";
import type { DashboardOrderLike, LowStockLike } from "../services/dashboard.service";

export interface DashboardRawData {
  orders: DashboardOrderLike[];
  productCount: number;
  customerCount: number;
  lowStockProducts: Array<LowStockLike & { id: string; name: string }>;
}

export async function loadDashboardData(): Promise<DashboardRawData> {
  const [orders, productCount, customerCount, products] = await prisma.$transaction([
    prisma.order.findMany({
      select: {
        id: true,
        orderRef: true,
        customerName: true,
        totalCents: true,
        currency: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({
      where: { isAvailable: true },
      select: { id: true, name: true, stockQuantity: true, lowStockThreshold: true, isAvailable: true },
      orderBy: { stockQuantity: "asc" },
    }),
  ]);

  return {
    orders,
    productCount,
    customerCount,
    lowStockProducts: products,
  };
}
