import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/db";

type Client = PrismaClient | Prisma.TransactionClient;

export interface InventoryProductRecord {
  id: string;
  name: string;
  slug: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  updatedAt: Date;
}

export interface AdjustmentRecord {
  id: string;
  productId: string;
  previousQuantity: number;
  newQuantity: number;
  delta: number;
  reason: string | null;
  actorId: string | null;
  createdAt: Date;
  product: { name: string };
  actor: { name: string } | null;
}

const productSelect = {
  id: true,
  name: true,
  slug: true,
  stockQuantity: true,
  lowStockThreshold: true,
  isAvailable: true,
  updatedAt: true,
} satisfies Prisma.ProductSelect;

export async function findInventoryProducts(
  options: {
    q?: string;
    lowStockOnly?: boolean;
    page: number;
    pageSize: number;
  },
  client: Client = prisma,
): Promise<{ items: InventoryProductRecord[]; total: number }> {
  const search = options.q?.trim();
  const where: Prisma.ProductWhereInput = {
    ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { slug: { contains: search, mode: "insensitive" } }] } : {}),
    ...(options.lowStockOnly ? { isAvailable: true } : {}),
  };

  if (options.lowStockOnly) {
    // Prisma cannot compare two columns in a where clause; filter low-stock rows
    // before paginating so totals and page slices stay consistent.
    const rows = await client.product.findMany({
      where,
      select: productSelect,
      orderBy: [{ stockQuantity: "asc" }, { name: "asc" }],
    });
    const lowStock = rows.filter((row) => row.stockQuantity <= row.lowStockThreshold);
    return {
      items: lowStock.slice((options.page - 1) * options.pageSize, options.page * options.pageSize),
      total: lowStock.length,
    };
  }

  const [rows, total] = await Promise.all([
    client.product.findMany({
      where,
      select: productSelect,
      orderBy: [{ stockQuantity: "asc" }, { name: "asc" }],
      skip: (options.page - 1) * options.pageSize,
      take: options.pageSize,
    }),
    client.product.count({ where }),
  ]);
  return { items: rows, total };
}

export async function findProductForAdjustment(productId: string, client: Client = prisma) {
  return client.product.findUnique({
    where: { id: productId },
    select: productSelect,
  });
}

export async function createAdjustment(
  data: {
    productId: string;
    actorId: string | null;
    previousQuantity: number;
    newQuantity: number;
    delta: number;
    reason: string | null;
    createdAt?: Date;
  },
  client: Client = prisma,
) {
  return client.inventoryAdjustment.create({
    data: {
      productId: data.productId,
      actorId: data.actorId,
      previousQuantity: data.previousQuantity,
      newQuantity: data.newQuantity,
      delta: data.delta,
      reason: data.reason,
      ...(data.createdAt ? { createdAt: data.createdAt } : {}),
    },
  });
}

export async function findAdjustments(
  productId: string,
  options: { page: number; pageSize: number },
  client: Client = prisma,
): Promise<{ items: AdjustmentRecord[]; total: number }> {
  const [items, total] = await Promise.all([
    client.inventoryAdjustment.findMany({
      where: { productId },
      include: { product: { select: { name: true } }, actor: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (options.page - 1) * options.pageSize,
      take: options.pageSize,
    }),
    client.inventoryAdjustment.count({ where: { productId } }),
  ]);
  return { items, total };
}

export async function findRecentAdjustments(limit = 20, client: Client = prisma) {
  return client.inventoryAdjustment.findMany({
    include: { product: { select: { name: true } }, actor: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
