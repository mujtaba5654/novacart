import { canTransitionOrder, isOrderStatus } from "@/lib/orders";
import type { OrderStatus, OrderStatusHistoryDto } from "@/lib/types";
import { listHistoryForOrder } from "../repositories/order-history.repository";

export interface HistoryEntryInput {
  orderId: string;
  actorId: string;
  fromStatus: OrderStatus;
  toStatus: OrderStatus;
  now?: Date;
}

export interface HistoryEntryRecord {
  orderId: string;
  actorId: string;
  fromStatus: OrderStatus;
  toStatus: OrderStatus;
  createdAt: Date;
}

interface StoredHistoryRecord {
  id: string;
  actorId: string;
  fromStatus: string;
  toStatus: string;
  createdAt: Date;
  actor: { name: string };
}

export class OrderHistoryError extends Error {
  readonly code: "INVALID_TRANSITION";

  constructor(message: string) {
    super(message);
    this.name = "OrderHistoryError";
    this.code = "INVALID_TRANSITION";
  }
}

export function statusOf(value: string): OrderStatus {
  return isOrderStatus(value) ? value : "PENDING";
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransitionOrder(from, to)) {
    throw new OrderHistoryError(`Cannot change status from ${from} to ${to}`);
  }
}

export function makeHistoryEntry(input: HistoryEntryInput): HistoryEntryRecord {
  return {
    orderId: input.orderId,
    actorId: input.actorId,
    fromStatus: input.fromStatus,
    toStatus: input.toStatus,
    createdAt: input.now ?? new Date(),
  };
}

export function toHistoryDto(record: StoredHistoryRecord): OrderStatusHistoryDto {
  return {
    id: record.id,
    fromStatus: statusOf(record.fromStatus),
    toStatus: statusOf(record.toStatus),
    actorId: record.actorId,
    actorName: record.actor.name,
    createdAt: record.createdAt.toISOString(),
  };
}

export async function listOrderHistory(orderId: string): Promise<OrderStatusHistoryDto[]> {
  const records = await listHistoryForOrder(orderId);
  return records.map((record) => toHistoryDto(record));
}
