import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { CouponType } from "@/lib/types";

type Client = PrismaClient | Prisma.TransactionClient;

export type CouponRecord = {
  id: string;
  code: string;
  type: string;
  value: number;
  startsAt: Date;
  endsAt: Date;
  usageLimit: number | null;
  usageCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export async function findCoupons(options: {
  q?: string;
  status?: string;
  page: number;
  pageSize: number;
}, client: Client = prisma) {
  const search = options.q?.trim();
  const now = new Date();
  const where: Prisma.CouponWhereInput = {
    ...(search ? { code: { contains: search.toUpperCase(), mode: "insensitive" } } : {}),
    ...(options.status === "ACTIVE" ? { isActive: true, endsAt: { gte: now } } : {}),
    ...(options.status === "INACTIVE" ? { isActive: false } : {}),
    ...(options.status === "EXPIRED" ? { endsAt: { lt: now } } : {}),
  };
  return Promise.all([
    client.coupon.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (options.page - 1) * options.pageSize,
      take: options.pageSize,
    }),
    client.coupon.count({ where }),
  ]);
}

export async function findCouponById(id: string, client: Client = prisma) {
  return client.coupon.findUnique({ where: { id } });
}

export async function findCouponByCode(code: string, client: Client = prisma) {
  return client.coupon.findUnique({ where: { code: code.toUpperCase() } });
}

export interface CreateCouponData {
  code: string;
  type: CouponType;
  value: number;
  startsAt: Date;
  endsAt: Date;
  usageLimit: number | null;
  isActive: boolean;
  createdById: string;
}

export async function createCoupon(data: CreateCouponData, client: Client = prisma) {
  return client.coupon.create({ data });
}

export async function updateCoupon(id: string, data: Partial<CreateCouponData>, client: Client = prisma) {
  return client.coupon.update({ where: { id }, data });
}

export async function incrementUsage(id: string, client: Client = prisma) {
  return client.coupon.update({ where: { id }, data: { usageCount: { increment: 1 } } });
}
