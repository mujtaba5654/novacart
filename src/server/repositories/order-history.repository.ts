import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/db";

type Client = PrismaClient | Prisma.TransactionClient;

export interface HistoryInsert {
  orderId: string;
  actorId: string;
  fromStatus: string;
  toStatus: string;
  createdAt?: Date;
}

/** Creates one status-history row. Accepts a transaction client so it can be written atomically with the order update. */
export async function createHistoryEntry(data: HistoryInsert, client: Client = prisma) {
  return client.orderStatusHistory.create({
    data: {
      orderId: data.orderId,
      actorId: data.actorId,
      fromStatus: data.fromStatus,
      toStatus: data.toStatus,
      ...(data.createdAt ? { createdAt: data.createdAt } : {}),
    },
  });
}

export async function listHistoryForOrder(orderId: string) {
  return prisma.orderStatusHistory.findMany({
    where: { orderId },
    include: { actor: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  });
}
