import type { Prisma, PrismaClient } from "@prisma/client";
import { ServiceError } from "@/lib/service-error";
import type {
  InventoryAdjustmentDto,
  InventoryAdjustmentResult,
  InventoryItemDto,
  Paginated,
} from "@/lib/types";
import { validateInventoryAdjustment, validatePagination, validateSearchText, type InventoryAdjustmentInput } from "@/lib/validation";
import { prisma } from "@/lib/db";
import {
  createAdjustment,
  findAdjustments,
  findInventoryProducts,
  findProductForAdjustment,
  findRecentAdjustments,
  type AdjustmentRecord,
  type InventoryProductRecord,
} from "../repositories/inventory.repository";

export function validateAdjustmentQuantity(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed)) throw new ServiceError("Quantity must be a whole number", "VALIDATION_ERROR", 400, { fields: { quantity: "Quantity must be a whole number" } });
  if (parsed < 0) throw new ServiceError("Quantity cannot be negative", "VALIDATION_ERROR", 400, { fields: { quantity: "Quantity cannot be negative" } });
  return parsed;
}

export interface CalculatedAdjustment {
  productId: string;
  previousQuantity: number;
  newQuantity: number;
  delta: number;
  reason: string | null;
  actorId: string | null;
  createdAt?: Date;
}

export function calculateAdjustment(
  previousQuantity: number,
  input: InventoryAdjustmentInput,
  actorId: string | null = null,
  reason: string | null = null,
  createdAt?: Date,
): CalculatedAdjustment {
  // An absolute quantity must be non-negative; a delta may be negative (stock decrease)
  // as long as the resulting stock does not drop below zero.
  let target: number;
  if (input.quantity !== undefined) {
    target = validateAdjustmentQuantity(input.quantity);
  } else {
    const delta = typeof input.delta === "number" ? input.delta : Number(input.delta ?? 0);
    if (!Number.isInteger(delta)) {
      throw new ServiceError("Delta must be a whole number", "VALIDATION_ERROR", 400, { fields: { delta: "Delta must be a whole number" } });
    }
    target = previousQuantity + delta;
  }
  if (target < 0) throw new ServiceError("Stock cannot become negative", "VALIDATION_ERROR", 400, { fields: { delta: "Stock cannot become negative" } });
  if (input.delta === 0) throw new ServiceError("Delta must not be zero", "VALIDATION_ERROR", 400, { fields: { delta: "Delta must not be zero" } });

  return {
    productId: "",
    previousQuantity,
    newQuantity: target,
    delta: target - previousQuantity,
    reason,
    actorId,
    ...(createdAt ? { createdAt } : {}),
  };
}

function toItemDto(product: InventoryProductRecord): InventoryItemDto {
  return {
    productId: product.id,
    name: product.name,
    skuSlug: product.slug,
    stockQuantity: product.stockQuantity,
    lowStockThreshold: product.lowStockThreshold,
    isLowStock: product.isAvailable && product.stockQuantity <= product.lowStockThreshold,
    updatedAt: product.updatedAt.toISOString(),
  };
}

function toAdjustmentDto(record: AdjustmentRecord): InventoryAdjustmentDto {
  return {
    id: record.id,
    productId: record.productId,
    productName: record.product.name,
    previousQuantity: record.previousQuantity,
    newQuantity: record.newQuantity,
    delta: record.delta,
    reason: record.reason,
    actorId: record.actorId,
    actorName: record.actor?.name ?? null,
    createdAt: record.createdAt.toISOString(),
  };
}

export async function listInventory(input: {
  q?: unknown;
  lowStockOnly?: unknown;
  page?: unknown;
  pageSize?: unknown;
} = {}): Promise<Paginated<InventoryItemDto>> {
  const q = validateSearchText(input.q, "Search", 100);
  const { page, pageSize } = validatePagination({ page: input.page ?? 1, pageSize: input.pageSize ?? 20 });
  const { items, total } = await findInventoryProducts({
    q,
    lowStockOnly: input.lowStockOnly === true || input.lowStockOnly === "true",
    page,
    pageSize,
  });
  return {
    items: items.map(toItemDto),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function adjustStock(productId: string, rawInput: unknown, actorId: string): Promise<InventoryAdjustmentResult> {
  const input = validateInventoryAdjustment(
    rawInput && typeof rawInput === "object" && !Array.isArray(rawInput) ? rawInput as Record<string, unknown> : {},
  );

  const result = await prisma.$transaction(async (tx) => {
    const product = await findProductForAdjustment(productId, tx);
    if (!product) throw new ServiceError("Product not found", "NOT_FOUND", 404);

    const calculated = calculateAdjustment(product.stockQuantity, input, actorId, input.reason ?? null);
    const updated = await tx.product.update({
      where: { id: productId },
      data: { stockQuantity: calculated.newQuantity },
      select: { stockQuantity: true },
    });
    if (updated.stockQuantity !== calculated.newQuantity) {
      throw new ServiceError("Stock changed concurrently; please retry", "CONFLICT", 409);
    }

    const adjustment = await createAdjustment({
      productId,
      actorId,
      previousQuantity: calculated.previousQuantity,
      newQuantity: calculated.newQuantity,
      delta: calculated.delta,
      reason: calculated.reason,
    }, tx);
    return { calculated, adjustmentId: adjustment.id };
  });

  return {
    productId,
    previousQuantity: result.calculated.previousQuantity,
    newQuantity: result.calculated.newQuantity,
    delta: result.calculated.delta,
    adjustmentId: result.adjustmentId,
  };
}

export async function getAdjustmentHistory(
  productId: string,
  input: { page?: unknown; pageSize?: unknown } = {},
): Promise<Paginated<InventoryAdjustmentDto>> {
  const product = await findProductForAdjustment(productId);
  if (!product) throw new ServiceError("Product not found", "NOT_FOUND", 404);
  const { page, pageSize } = validatePagination({ page: input.page ?? 1, pageSize: input.pageSize ?? 20 });
  const { items, total } = await findAdjustments(productId, { page, pageSize });
  return {
    items: items.map(toAdjustmentDto),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getRecentAdjustments(limit = 20): Promise<InventoryAdjustmentDto[]> {
  return (await findRecentAdjustments(limit)).map(toAdjustmentDto);
}

/** System-origin adjustment written atomically by checkout. */
export async function recordOrderPlacementAdjustment(
  productId: string,
  previousQuantity: number,
  newQuantity: number,
  quantityOrdered: number,
  client: PrismaClient | Prisma.TransactionClient = prisma,
) {
  return createAdjustment({
    productId,
    actorId: null,
    previousQuantity,
    newQuantity,
    delta: -quantityOrdered,
    reason: "ORDER_PLACED",
    createdAt: new Date(),
  }, client);
}
