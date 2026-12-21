import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ServiceError } from "@/lib/service-error";
import { fromCents } from "@/lib/orders";
import type { CouponDto, CouponType } from "@/lib/types";
import { validateCouponInput, validatePagination, validateSearchText } from "@/lib/validation";
import {
  findCouponByCode,
  findCoupons,
  findCouponById,
  createCoupon,
  updateCoupon,
  incrementUsage,
  type CouponRecord,
  type CreateCouponData,
} from "../repositories/coupon.repository";

export interface CouponEvaluation {
  ok: boolean;
  reason?: string;
  code?: string;
}

export interface DiscountCalculation {
  discountCents: number;
  totalCents: number;
}

export function toCouponDto(record: CouponRecord, now = new Date()): CouponDto {
  return {
    id: record.id,
    code: record.code,
    type: record.type as CouponType,
    value: record.value,
    startsAt: record.startsAt.toISOString(),
    endsAt: record.endsAt.toISOString(),
    usageLimit: record.usageLimit,
    usageCount: record.usageCount,
    isActive: record.isActive,
    isExpired: record.endsAt.getTime() < now.getTime(),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function evaluateCoupon(coupon: CouponDto, now = new Date()): CouponEvaluation {
  if (!coupon.isActive) return { ok: false, reason: "This coupon is inactive." };
  if (new Date(coupon.startsAt).getTime() > now.getTime()) return { ok: false, reason: "This coupon has not started yet." };
  if (new Date(coupon.endsAt).getTime() < now.getTime()) return { ok: false, reason: "This coupon has expired." };
  if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
    return { ok: false, reason: "This coupon has reached its usage limit." };
  }
  return { ok: true, code: coupon.code };
}

export function calculationCents(subtotalCents: number, discountCents: number): DiscountCalculation {
  const capped = Math.max(0, Math.min(discountCents, subtotalCents));
  return { discountCents: capped, totalCents: Math.max(0, subtotalCents - capped) };
}

export function applyCouponDiscount(subtotalCents: number, coupon: CouponDto): DiscountCalculation {
  const rawDiscount = coupon.type === "PERCENT"
    ? Math.round(subtotalCents * coupon.value / 100)
    : coupon.value;
  return calculationCents(subtotalCents, rawDiscount);
}

export async function getCoupon(id: string): Promise<CouponDto> {
  const record = await findCouponById(id);
  if (!record) throw new ServiceError("Coupon not found", "NOT_FOUND", 404);
  return toCouponDto(record);
}

export async function listCoupons(input: {
  q?: unknown;
  status?: unknown;
  page?: unknown;
  pageSize?: unknown;
} = {}): Promise<{ items: CouponDto[]; total: number; page: number; pageSize: number; pageCount: number }> {
  const q = validateSearchText(input.q, "Search", 40);
  const { page, pageSize } = validatePagination({ page: input.page ?? 1, pageSize: input.pageSize ?? 20 });
  const status = typeof input.status === "string" ? input.status.toUpperCase() : undefined;
  const [records, total] = await findCoupons({ q, status, page, pageSize });
  return {
    items: records.map((record) => toCouponDto(record)),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

function parseCouponBody(body: Record<string, unknown>, partial: boolean) {
  try {
    return validateCouponInput(body, partial);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid coupon details";
    const fields = error instanceof ServiceError && error.details && typeof error.details === "object"
      ? (error.details as { fields?: Record<string, string> }).fields
      : undefined;
    throw new ServiceError(message, "VALIDATION_ERROR", 400, fields ? { fields } : undefined);
  }
}

export async function createCouponRecord(body: Record<string, unknown>, creatorId: string): Promise<CouponDto> {
  const input = parseCouponBody(body, false);
  const code = input.code!;
  if (await findCouponByCode(code)) {
    throw new ServiceError("Coupon code already exists", "CONFLICT", 409, { fields: { code: "Coupon code already exists" } });
  }
  const record = await createCoupon({
    code,
    type: input.type!,
    value: input.value!,
    startsAt: input.startsAt!,
    endsAt: input.endsAt!,
    usageLimit: input.usageLimit ?? null,
    isActive: input.isActive ?? true,
    createdById: creatorId,
  });
  return toCouponDto(record);
}

/**
 * Merges a partial PATCH body over the stored coupon so the full rule set
 * (percent 1-100, end on/after start, etc.) is validated against the result,
 * not just the fields that changed.
 */
export function mergeCouponUpdate(
  existing: Pick<CouponRecord, "code" | "type" | "value" | "startsAt" | "endsAt" | "usageLimit" | "isActive">,
  body: Record<string, unknown>,
): Record<string, unknown> {
  return {
    code: existing.code,
    type: existing.type,
    value: existing.value,
    startsAt: existing.startsAt.toISOString(),
    endsAt: existing.endsAt.toISOString(),
    usageLimit: existing.usageLimit,
    isActive: existing.isActive,
    ...Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined)),
  };
}

export async function updateCouponRecord(id: string, body: Record<string, unknown>): Promise<CouponDto> {
  const existing = await findCouponById(id);
  if (!existing) throw new ServiceError("Coupon not found", "NOT_FOUND", 404);
  // Validate changed fields first (clear field-level errors), then the merged result.
  const input = parseCouponBody(body, true);
  parseCouponBody(mergeCouponUpdate(existing, body), false);
  if (input.code && input.code !== existing.code && await findCouponByCode(input.code)) {
    throw new ServiceError("Coupon code already exists", "CONFLICT", 409, { fields: { code: "Coupon code already exists" } });
  }
  const data: Partial<CreateCouponData> = {
    ...(input.code ? { code: input.code } : {}),
    ...(input.type ? { type: input.type } : {}),
    ...(input.value !== undefined ? { value: input.value } : {}),
    ...(input.startsAt ? { startsAt: input.startsAt } : {}),
    ...(input.endsAt ? { endsAt: input.endsAt } : {}),
    ...(input.usageLimit !== undefined ? { usageLimit: input.usageLimit } : {}),
    ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
  };
  return toCouponDto(await updateCoupon(id, data));
}

/** Validates and atomically reserves one use of a coupon during checkout. */
export async function validateAndConsumeCoupon(
  code: string,
  subtotalCents: number,
  client: PrismaClient | Prisma.TransactionClient = prisma,
) {
  const coupon = await findCouponByCode(code, client);
  if (!coupon) throw new ServiceError("Coupon not found", "INVALID_COUPON", 400, { fields: { couponCode: "Coupon not found" } });
  const evaluation = evaluateCoupon(toCouponDto(coupon));
  if (!evaluation.ok) {
    throw new ServiceError(evaluation.reason ?? "Coupon cannot be used", "INVALID_COUPON", 400, {
      fields: { couponCode: evaluation.reason ?? "Coupon cannot be used" },
    });
  }
  const claimed = await client.coupon.updateMany({
    where: {
      id: coupon.id,
      isActive: true,
      usageCount: coupon.usageLimit === null ? coupon.usageCount : { lt: coupon.usageLimit },
    },
    data: { usageCount: { increment: 1 } },
  });
  if (claimed.count !== 1) {
    throw new ServiceError("This coupon is no longer available", "INVALID_COUPON", 409, {
      fields: { couponCode: "This coupon is no longer available" },
    });
  }
  const discount = applyCouponDiscount(subtotalCents, toCouponDto({ ...coupon, usageCount: coupon.usageCount + 1 }));
  return { couponCode: coupon.code, discountCents: discount.discountCents, totalCents: discount.totalCents };
}
