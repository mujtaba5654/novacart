import { ServiceError } from "@/lib/service-error";
import type { ReviewDto, ReviewStatus } from "@/lib/types";
import { validatePagination, validateReviewModeration, validateReviewSubmission } from "@/lib/validation";
import {
  createReview,
  findReviewById,
  findReviews,
  moderateReview,
  type ReviewRecord,
} from "../repositories/review.repository";

export function normalizeReviewStatus(value: string): ReviewStatus {
  return value === "APPROVED" || value === "REJECTED" ? value : "PENDING";
}

export function reviewIsPublic(status: string): boolean {
  return status === "APPROVED";
}

export function toReviewDto(record: ReviewRecord): ReviewDto {
  return {
    id: record.id,
    productId: record.productId,
    productName: record.product.name,
    reviewerName: record.reviewerName,
    rating: record.rating,
    comment: record.comment,
    status: normalizeReviewStatus(record.status),
    createdAt: record.createdAt.toISOString(),
    moderatedAt: record.moderatedAt?.toISOString() ?? null,
    moderatorName: record.moderator?.name ?? null,
  };
}

export async function listReviews(input: {
  q?: unknown;
  status?: unknown;
  page?: unknown;
  pageSize?: unknown;
} = {}): Promise<{ items: ReviewDto[]; total: number; page: number; pageSize: number; pageCount: number }> {
  const q = typeof input.q === "string" ? input.q.trim().slice(0, 100) : undefined;
  const status = typeof input.status === "string" && input.status !== "ALL" ? input.status.toUpperCase() : undefined;
  const { page, pageSize } = validatePagination({ page: input.page ?? 1, pageSize: input.pageSize ?? 20 });
  const [records, total] = await findReviews({ q, status, page, pageSize });
  return {
    items: records.map(toReviewDto),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getReview(id: string): Promise<ReviewDto> {
  const record = await findReviewById(id);
  if (!record) throw new ServiceError("Review not found", "NOT_FOUND", 404);
  return toReviewDto(record);
}

export async function submitReview(productId: string, rawBody: unknown, userId: string | null, fallbackName: string): Promise<ReviewDto> {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    throw new ServiceError("Invalid review details", "VALIDATION_ERROR", 400);
  }
  let input;
  try {
    input = validateReviewSubmission(rawBody as Record<string, unknown>);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid review details";
    // Keep the validator's own field (rating, reviewerName or comment) for field-level feedback.
    const fields = error instanceof ServiceError && error.details && typeof error.details === "object"
      ? (error.details as { fields?: Record<string, string> }).fields
      : undefined;
    throw new ServiceError(message, "VALIDATION_ERROR", 400, { fields: fields ?? { comment: message } });
  }
  const created = await createReview({
    productId,
    userId,
    reviewerName: input.reviewerName ?? fallbackName,
    rating: input.rating,
    comment: input.comment,
  });
  const record = await findReviewById(created.id);
  if (!record) throw new ServiceError("Unable to load submitted review", "INTERNAL_ERROR", 500);
  return toReviewDto(record);
}

export async function moderateReviewStatus(id: string, rawBody: unknown, moderatorId: string): Promise<ReviewDto> {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    throw new ServiceError("Invalid moderation request", "VALIDATION_ERROR", 400);
  }
  let status: "APPROVED" | "REJECTED";
  try {
    status = validateReviewModeration(rawBody as Record<string, unknown>);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid moderation status";
    throw new ServiceError(message, "VALIDATION_ERROR", 400, { fields: { status: message } });
  }
  const existing = await findReviewById(id);
  if (!existing) throw new ServiceError("Review not found", "NOT_FOUND", 404);
  return toReviewDto(await moderateReview(id, status, moderatorId));
}
