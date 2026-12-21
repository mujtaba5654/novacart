import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/db";

type Client = PrismaClient | Prisma.TransactionClient;

export type ReviewRecord = {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  status: string;
  userId: string | null;
  moderatedById: string | null;
  moderatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  product: { name: string };
  moderator: { name: string } | null;
};

export interface ReviewQuery {
  q?: string;
  status?: string;
  page: number;
  pageSize: number;
}

export async function findReviews(query: ReviewQuery, client: Client = prisma) {
  const search = query.q?.trim();
  const where: Prisma.ProductReviewWhereInput = {
    ...(query.status && query.status !== "ALL" ? { status: query.status } : {}),
    ...(search ? {
      OR: [
        { reviewerName: { contains: search, mode: "insensitive" } },
        { comment: { contains: search, mode: "insensitive" } },
        { product: { name: { contains: search, mode: "insensitive" } } },
      ],
    } : {}),
  };
  return Promise.all([
    client.productReview.findMany({
      where,
      include: { product: { select: { name: true } }, moderator: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    client.productReview.count({ where }),
  ]);
}

export async function findReviewById(id: string, client: Client = prisma) {
  return client.productReview.findUnique({
    where: { id },
    include: { product: { select: { name: true } }, moderator: { select: { name: true } } },
  });
}

export async function createReview(data: {
  productId: string;
  userId: string | null;
  reviewerName: string;
  rating: number;
  comment: string;
}, client: Client = prisma) {
  return client.productReview.create({
    data: { ...data, status: "PENDING" },
    include: { product: { select: { name: true } }, moderator: { select: { name: true } } },
  });
}

export async function moderateReview(id: string, status: string, moderatorId: string, client: Client = prisma) {
  return client.productReview.update({
    where: { id },
    data: { status, moderatedById: moderatorId, moderatedAt: new Date() },
    include: { product: { select: { name: true } }, moderator: { select: { name: true } } },
  });
}
