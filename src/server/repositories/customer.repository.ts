import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export interface CustomerQuery {
  q?: string;
  from?: Date;
  to?: Date;
  page: number;
  pageSize: number;
}

export async function findCustomers(query: CustomerQuery) {
  const search = query.q?.trim();
  const where: Prisma.UserWhereInput = {
    role: "CUSTOMER",
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(query.from || query.to
      ? {
          createdAt: {
            ...(query.from ? { gte: query.from } : {}),
            ...(query.to ? { lte: query.to } : {}),
          },
        }
      : {}),
  };

  return prisma.$transaction([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        _count: { select: { orders: true } },
        orders: { select: { totalCents: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.user.count({ where }),
  ]);
}

export async function findCustomerById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      role: true,
      createdAt: true,
      orders: {
        select: {
          id: true,
          orderRef: true,
          createdAt: true,
          totalCents: true,
          status: true,
          currency: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}
