import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { fromCents, isOrderStatus } from "@/lib/orders";
import type {
  AdminOrderDetail,
  AdminOrderItemDto,
  AdminOrderSummary,
  OrderStatus,
} from "@/lib/types";
import { createHistoryEntry } from "../repositories/order-history.repository";
import { findAdminOrderById, findAdminOrders } from "../repositories/order.repository";
import { assertTransition, makeHistoryEntry, OrderHistoryError, statusOf, toHistoryDto } from "./order-history.service";

type ErrorCode = "NOT_FOUND" | "INVALID_TRANSITION" | "VALIDATION_ERROR";

export class AdminOrderError extends Error {
  readonly code: ErrorCode;
  readonly details?: string;

  constructor(code: ErrorCode, details?: string) {
    super(code);
    this.name = "AdminOrderError";
    this.code = code;
    this.details = details;
  }
}

export interface AdminOrderListOptions {
  status?: OrderStatus;
  from?: Date;
  to?: Date;
  q?: string;
  page?: number;
  pageSize?: number;
  /** Legacy cursor-style pagination, still accepted by the API. */
  limit?: number;
  offset?: number;
}

export interface AdminOrderListResult {
  items: AdminOrderSummary[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  limit: number;
  offset: number;
}

interface AdminOrderBase {
  id: string;
  orderRef: string;
  createdAt: Date;
  customerName: string;
  email: string;
  subtotalCents: number;
  couponDiscountCents: number;
  totalCents: number;
  currency: string;
  status: string;
  _count: { items: number };
}

interface AdminOrderItem {
  id: string;
  productId: string;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

interface AdminOrderFull extends AdminOrderBase {
  userId: string | null;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  postalCode: string;
  notes: string | null;
  updatedAt: Date;
  couponCodeSnapshot: string | null;
  items: AdminOrderItem[];
  statusHistory: Parameters<typeof toHistoryDto>[0][];
}

function toSummary(order: AdminOrderBase): AdminOrderSummary {
  return {
    id: order.id,
    orderRef: order.orderRef,
    createdAt: order.createdAt.toISOString(),
    customerName: order.customerName,
    email: order.email,
    itemCount: order._count.items,
    subtotal: fromCents(order.subtotalCents),
    discount: fromCents(order.couponDiscountCents),
    total: fromCents(order.totalCents),
    currency: order.currency,
    status: statusOf(order.status),
  };
}

function toDetail(order: AdminOrderFull): AdminOrderDetail {
  return {
    ...toSummary(order),
    userId: order.userId,
    phone: order.phone,
    addressLine1: order.addressLine1,
    addressLine2: order.addressLine2,
    city: order.city,
    postalCode: order.postalCode,
    notes: order.notes,
    updatedAt: order.updatedAt.toISOString(),
    coupon: order.couponCodeSnapshot
      ? { code: order.couponCodeSnapshot, discount: fromCents(order.couponDiscountCents) }
      : null,
    items: order.items.map((item): AdminOrderItemDto => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      unitPrice: fromCents(item.unitPriceCents),
      quantity: item.quantity,
      lineTotal: fromCents(item.lineTotalCents),
    })),
    statusHistory: order.statusHistory.map(toHistoryDto),
  };
}

function normalizePagination(options: AdminOrderListOptions) {
  const rawPageSize = Number(options.pageSize);
  const legacyLimit = Number(options.limit);
  const legacyPageSize = Number.isInteger(legacyLimit) && legacyLimit > 0 ? Math.min(legacyLimit, 100) : undefined;
  const pageSize = Number.isInteger(rawPageSize) && rawPageSize > 0
    ? Math.min(rawPageSize, 100)
    : legacyPageSize ?? 50;

  const rawPage = Number(options.page);
  const legacyOffset = Number(options.offset);
  const page = Number.isInteger(rawPage) && rawPage > 0
    ? rawPage
    : Number.isInteger(legacyOffset) && legacyOffset >= 0
      ? Math.floor(legacyOffset / pageSize) + 1
      : 1;

  return { page, pageSize, skip: (page - 1) * pageSize };
}

function buildWhere(options: AdminOrderListOptions): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = {};
  if (options.status) where.status = options.status;

  if (options.from || options.to) {
    const createdAt: Prisma.DateTimeFilter = {};
    if (options.from) createdAt.gte = options.from;
    if (options.to) createdAt.lte = options.to;
    where.createdAt = createdAt;
  }

  const q = options.q?.trim();
  if (q) {
    where.OR = [
      { orderRef: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }

  return where;
}

export async function listAdminOrders(options: AdminOrderListOptions = {}): Promise<AdminOrderListResult> {
  const { page, pageSize, skip } = normalizePagination(options);
  const where = buildWhere(options);
  const [orders, total] = await findAdminOrders({ where, skip, take: pageSize });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return {
    items: orders.map((order) => toSummary(order as unknown as AdminOrderBase)),
    total,
    page,
    pageSize,
    pageCount,
    limit: pageSize,
    offset: skip,
  };
}

export async function getAdminOrder(id: string): Promise<AdminOrderDetail> {
  const order = await findAdminOrderById(id);
  if (!order) throw new AdminOrderError("NOT_FOUND", "Order not found");
  return toDetail(order as unknown as AdminOrderFull);
}

export async function updateOrderStatus(id: string, status: unknown, actorId: string): Promise<AdminOrderSummary> {
  if (!isOrderStatus(status)) throw new AdminOrderError("VALIDATION_ERROR", "Invalid order status");

  const updated = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, select: { status: true } });
    if (!order) throw new AdminOrderError("NOT_FOUND", "Order not found");

    const current = statusOf(order.status);
    try {
      assertTransition(current, status);
    } catch (error) {
      if (error instanceof OrderHistoryError) {
        throw new AdminOrderError("INVALID_TRANSITION", error.message);
      }
      throw error;
    }

    await createHistoryEntry(makeHistoryEntry({ orderId: id, actorId, fromStatus: current, toStatus: status }), tx);

    return tx.order.update({
      where: { id },
      data: { status },
      include: { _count: { select: { items: true } } },
    });
  });

  return toSummary(updated as unknown as AdminOrderBase);
}
