import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { CheckoutInput, OrderStatus } from "@/lib/types";

export interface CreateOrderRecord {
  orderRef: string;
  input: CheckoutInput;
  userId: string | null;
  lines: Array<{
    productId: string;
    productName: string;
    unitPriceCents: number;
    quantity: number;
    lineTotalCents: number;
  }>;
  subtotalCents: number;
  totalCents: number;
  couponCodeSnapshot?: string | null;
  couponDiscountCents?: number;
}

export async function createOrder(record: CreateOrderRecord, client: Prisma.TransactionClient = prisma) {
  return client.order.create({
    data: {
      orderRef: record.orderRef,
      userId: record.userId,
      customerName: record.input.customer.name,
      email: record.input.customer.email,
      phone: record.input.customer.phone,
      addressLine1: record.input.delivery.addressLine1,
      addressLine2: record.input.delivery.addressLine2,
      city: record.input.delivery.city,
      postalCode: record.input.delivery.postalCode,
      notes: record.input.delivery.notes,
      subtotalCents: record.subtotalCents,
      totalCents: record.totalCents,
      couponCodeSnapshot: record.couponCodeSnapshot ?? null,
      couponDiscountCents: record.couponDiscountCents ?? 0,
      currency: "USD",
      status: "PENDING",
      items: {
        create: record.lines.map((line) => ({
          productId: line.productId,
          productName: line.productName,
          unitPriceCents: line.unitPriceCents,
          quantity: line.quantity,
          lineTotalCents: line.lineTotalCents,
        })),
      },
    },
    include: { items: true },
  });
}

export async function listOrders(status?: OrderStatus) {
  return prisma.order.findMany({
    where: status ? { status } : undefined,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function findOrderById(id: string) {
  return prisma.order.findUnique({ where: { id }, include: { items: true } });
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return prisma.order.update({ where: { id }, data: { status }, include: { items: true } });
}

export interface AdminOrderQuery {
  where: Prisma.OrderWhereInput;
  skip: number;
  take: number;
}

/** Admin list query: paginated summaries plus the unpaginated total in one transaction. */
export async function findAdminOrders(query: AdminOrderQuery) {
  return prisma.$transaction([
    prisma.order.findMany({
      where: query.where,
      include: { _count: { select: { items: true } } },
      orderBy: { createdAt: "desc" },
      skip: query.skip,
      take: query.take,
    }),
    prisma.order.count({ where: query.where }),
  ]);
}

/** Admin detail query with item and status-history projections. */
export async function findAdminOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      _count: { select: { items: true } },
      statusHistory: {
        include: { actor: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}
