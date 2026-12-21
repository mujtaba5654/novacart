import type { AdminProductInput, CheckoutInput, CouponType } from "./types";
import { ServiceError } from "./service-error";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const couponCodeRegex = /^[A-Z0-9_-]{3,40}$/;

export function requireNonEmpty(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${field} is required`);
  }
  return value.trim();
}

export function validateEmail(value: unknown): string {
  const email = requireNonEmpty(value, "Email").toLowerCase();
  if (!emailRegex.test(email)) throw new Error("Enter a valid email address");
  return email;
}

export function validatePassword(value: unknown): string {
  const password = requireNonEmpty(value, "Password");
  if (password.length < 8) throw new Error("Password must be at least 8 characters");
  return password;
}

export function validateSignup(body: Record<string, unknown>) {
  const name = requireNonEmpty(body.name, "Name");
  if (name.length < 2 || name.length > 80) throw new Error("Name must be 2-80 characters");
  const email = validateEmail(body.email);
  const password = validatePassword(body.password);
  if (body.confirmPassword !== password) throw new Error("Passwords do not match");
  return { name, email, password };
}

export function validateLogin(body: Record<string, unknown>) {
  return { email: validateEmail(body.email), password: requireNonEmpty(body.password, "Password") };
}

function validationError(message: string, field?: string): ServiceError {
  return new ServiceError(message, "VALIDATION_ERROR", 400, field ? { fields: { [field]: message } } : undefined);
}

function parseInteger(value: unknown, field: string): number {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;
  if (!Number.isInteger(parsed)) throw validationError(`${field} must be a whole number`, field);
  return parsed;
}

function validateNonNegativeInteger(value: unknown, field: string, fallback?: number): number {
  if (value === undefined && fallback !== undefined) return fallback;
  const parsed = parseInteger(value, field);
  if (parsed < 0) throw validationError(`${field} cannot be negative`, field);
  return parsed;
}

export function validateImageReference(value: unknown): string {
  const imageUrl = requireNonEmpty(value, "Image URL");
  if (imageUrl.length > 2048) throw validationError("Image URL is too long", "imageUrl");
  // "//host" and "/\host" are protocol-relative in browsers, not app paths.
  if (imageUrl.startsWith("//") || imageUrl.startsWith("/\\")) {
    throw validationError("Image URL must be an http(s) URL or an app path", "imageUrl");
  }
  if (imageUrl.startsWith("/")) return imageUrl;
  try {
    const parsed = new URL(imageUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("unsupported protocol");
    }
    return imageUrl;
  } catch {
    throw validationError("Image URL must be an http(s) URL or an app path", "imageUrl");
  }
}

export function validateSearchText(value: unknown, field = "Search", maxLength = 100): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") throw validationError(`${field} must be text`, field);
  const trimmed = value.trim();
  if (trimmed.length > maxLength) throw validationError(`${field} must be ${maxLength} characters or fewer`, field);
  return trimmed || undefined;
}

export interface DateRangeInput {
  from?: Date;
  to?: Date;
}

function parseDateInput(value: unknown, field: string, endOfDay = false): Date | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") throw validationError(`${field} must be a date`, field);
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(endOfDay && dateOnly ? `${value}T23:59:59.999Z` : value);
  if (Number.isNaN(date.getTime())) throw validationError(`${field} must be a valid date`, field);
  return date;
}

export function validateDateRange(fromValue: unknown, toValue: unknown): DateRangeInput {
  const from = parseDateInput(fromValue, "From date");
  const to = parseDateInput(toValue, "To date", true);
  if (from && to && to.getTime() < from.getTime()) {
    throw validationError("To date must be on or after from date", "to");
  }
  return { from, to };
}

export interface PaginationInput {
  page: number;
  pageSize: number;
  offset: number;
}

export function validatePagination(
  query: Record<string, unknown>,
  defaults: { page?: number; pageSize?: number; maxPageSize?: number } = {},
): PaginationInput {
  const maxPageSize = defaults.maxPageSize ?? 100;
  const defaultPageSize = defaults.pageSize ?? 20;
  const rawPage = query.page ?? defaults.page ?? 1;
  const rawPageSize = query.pageSize ?? defaultPageSize;
  const page = validateNonNegativeInteger(rawPage, "page", 1);
  const pageSize = validateNonNegativeInteger(rawPageSize, "pageSize", defaultPageSize);
  if (page < 1) throw validationError("page must be at least 1", "page");
  if (pageSize < 1 || pageSize > maxPageSize) {
    throw validationError(`pageSize must be between 1 and ${maxPageSize}`, "pageSize");
  }
  return { page, pageSize, offset: (page - 1) * pageSize };
}

function validateItems(items: unknown): Array<{ productId: string; quantity: number }> {
  if (!Array.isArray(items) || items.length === 0) throw new Error("Cart is empty");
  return items.map((item) => {
    if (!item || typeof item !== "object") throw new Error("Invalid cart item");
    const raw = item as Record<string, unknown>;
    const productId = requireNonEmpty(raw.productId, "Product");
    const quantity = Number(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Invalid quantity");
    return { productId, quantity };
  });
}

export function validateCheckout(body: Record<string, unknown>): CheckoutInput {
  const items = validateItems(body.items);
  const customer = (body.customer ?? {}) as Record<string, unknown>;
  const delivery = (body.delivery ?? {}) as Record<string, unknown>;
  const name = requireNonEmpty(customer.name, "Full name");
  if (name.length < 2 || name.length > 80) throw new Error("Full name must be 2-80 characters");
  const phone = requireNonEmpty(customer.phone, "Phone number");
  if (phone.replace(/\D/g, "").length < 7) throw new Error("Enter a valid phone number");

  const priceSnapshots: Record<string, number> = {};
  if (body.priceSnapshots && typeof body.priceSnapshots === "object") {
    for (const [productId, price] of Object.entries(body.priceSnapshots as Record<string, unknown>)) {
      if (typeof price === "number" && Number.isFinite(price) && price > 0) priceSnapshots[productId] = price;
    }
  }

  const couponCode = typeof body.couponCode === "string" && body.couponCode.trim()
    ? validateCouponCode(body.couponCode)
    : null;

  return {
    items,
    priceSnapshots,
    couponCode,
    customer: { name, email: validateEmail(customer.email), phone },
    delivery: {
      addressLine1: requireNonEmpty(delivery.addressLine1, "Address"),
      addressLine2: typeof delivery.addressLine2 === "string" ? delivery.addressLine2.trim() : null,
      city: requireNonEmpty(delivery.city, "City"),
      postalCode: requireNonEmpty(delivery.postalCode, "Postal code"),
      notes: typeof delivery.notes === "string" ? delivery.notes.trim() : null,
    },
  };
}

export function validateAdminProduct(body: Record<string, unknown>, partial = false): Partial<AdminProductInput> {
  const result: Partial<AdminProductInput> = {};

  if (!partial || body.name !== undefined) {
    const name = requireNonEmpty(body.name, "Name");
    if (name.length < 2 || name.length > 120) throw validationError("Name must be 2-120 characters", "name");
    result.name = name;
  }
  if (!partial || body.description !== undefined) {
    const description = requireNonEmpty(body.description, "Description");
    if (description.length < 10 || description.length > 2000) {
      throw validationError("Description must be 10-2000 characters", "description");
    }
    result.description = description;
  }
  if (!partial || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0) throw validationError("Price must be greater than zero", "price");
    result.price = Math.round(price * 100) / 100;
  }
  if (!partial || body.categoryId !== undefined) {
    result.categoryId = requireNonEmpty(body.categoryId, "Category");
  }
  if (!partial || body.imageUrl !== undefined) result.imageUrl = validateImageReference(body.imageUrl);
  if (!partial || body.stockQuantity !== undefined) {
    result.stockQuantity = validateNonNegativeInteger(body.stockQuantity, "stockQuantity", 0);
  }
  if (!partial || body.lowStockThreshold !== undefined) {
    result.lowStockThreshold = validateNonNegativeInteger(body.lowStockThreshold, "lowStockThreshold", 5);
  }
  if (!partial || body.isAvailable !== undefined) result.isAvailable = body.isAvailable !== false;
  if (!partial || body.isFeatured !== undefined) result.isFeatured = body.isFeatured === true;

  return result;
}

export interface InventoryAdjustmentInput {
  quantity?: number;
  delta?: number;
  reason?: string | null;
}

export function validateInventoryAdjustment(body: Record<string, unknown>): InventoryAdjustmentInput {
  const hasQuantity = body.quantity !== undefined;
  const hasDelta = body.delta !== undefined;
  if (hasQuantity === hasDelta) {
    throw validationError("Provide exactly one of quantity or delta", hasQuantity ? "delta" : "quantity");
  }

  const result: InventoryAdjustmentInput = {};
  if (hasQuantity) result.quantity = validateNonNegativeInteger(body.quantity, "quantity");
  if (hasDelta) result.delta = parseInteger(body.delta, "delta");

  if (body.reason === undefined || body.reason === null || body.reason === "") {
    result.reason = null;
  } else {
    if (typeof body.reason !== "string") throw validationError("Reason must be text", "reason");
    const reason = body.reason.trim();
    if (reason.length > 500) throw validationError("Reason must be 500 characters or fewer", "reason");
    result.reason = reason;
  }
  return result;
}

export interface CouponInput {
  code?: string;
  type?: CouponType;
  value?: number;
  startsAt?: Date;
  endsAt?: Date;
  usageLimit?: number | null;
  isActive?: boolean;
}

export function validateCouponCode(value: unknown): string {
  const code = requireNonEmpty(value, "Code").toUpperCase();
  if (!couponCodeRegex.test(code)) {
    throw validationError("Coupon code must be 3-40 letters, numbers, hyphens, or underscores", "code");
  }
  return code;
}

export function validateCouponInput(body: Record<string, unknown>, partial = false): CouponInput {
  const result: CouponInput = {};
  if (!partial || body.code !== undefined) result.code = validateCouponCode(body.code);

  let type: CouponType = "PERCENT";
  if (!partial || body.type !== undefined) {
    if (body.type !== "PERCENT" && body.type !== "FIXED") {
      throw validationError("Coupon type must be PERCENT or FIXED", "type");
    }
    type = body.type;
    result.type = type;
  }

  if (!partial || body.value !== undefined) {
    const value = validateNonNegativeInteger(body.value, "value");
    if (type === "PERCENT" && (value < 1 || value > 100)) {
      throw validationError("Percentage discount must be between 1 and 100", "value");
    }
    if (type === "FIXED" && value < 1) throw validationError("Fixed discount must be greater than zero", "value");
    result.value = value;
  }

  if (!partial || body.startsAt !== undefined) {
    const startsAt = parseDateInput(body.startsAt, "startsAt");
    if (!startsAt) throw validationError("Start date is required", "startsAt");
    result.startsAt = startsAt;
  }
  if (!partial || body.endsAt !== undefined) {
    const endsAt = parseDateInput(body.endsAt, "endsAt", true);
    if (!endsAt) throw validationError("End date is required", "endsAt");
    result.endsAt = endsAt;
  }
  if (result.startsAt && result.endsAt && result.endsAt.getTime() < result.startsAt.getTime()) {
    throw validationError("End date must be on or after start date", "endsAt");
  }

  if (!partial || body.usageLimit !== undefined) {
    if (body.usageLimit === undefined || body.usageLimit === null || body.usageLimit === "") {
      result.usageLimit = null;
    } else {
      result.usageLimit = validateNonNegativeInteger(body.usageLimit, "usageLimit");
    }
  }
  if (!partial || body.isActive !== undefined) result.isActive = body.isActive !== false;
  return result;
}

export interface ReviewSubmissionInput {
  reviewerName?: string;
  rating: number;
  comment: string;
}

export function validateReviewSubmission(body: Record<string, unknown>): ReviewSubmissionInput {
  let reviewerName: string | undefined;
  if (body.reviewerName !== undefined && body.reviewerName !== null && body.reviewerName !== "") {
    reviewerName = requireNonEmpty(body.reviewerName, "Reviewer name");
    if (reviewerName.length < 2 || reviewerName.length > 80) {
      throw validationError("Reviewer name must be 2-80 characters", "reviewerName");
    }
  }

  const rating = parseInteger(body.rating, "rating");
  if (rating < 1 || rating > 5) throw validationError("Rating must be between 1 and 5", "rating");

  const comment = requireNonEmpty(body.comment, "Comment");
  if (comment.length < 10 || comment.length > 1000) {
    throw validationError("Comment must be 10-1000 characters", "comment");
  }
  if (/(.)\1{9,}/.test(comment) || /(\b\w+\b)(\s+\1){5,}/i.test(comment)) {
    throw validationError("Comment appears to be repeated content", "comment");
  }

  return { reviewerName, rating, comment };
}

export function validateReviewModeration(body: Record<string, unknown>): "APPROVED" | "REJECTED" {
  if (body.status !== "APPROVED" && body.status !== "REJECTED") {
    throw validationError("Status must be APPROVED or REJECTED", "status");
  }
  return body.status;
}

export function validateStaffRole(value: unknown): "SUPER_ADMIN" | "PRODUCT_MANAGER" | "ORDER_MANAGER" | "INVENTORY_MANAGER" | "CUSTOMER" {
  const allowed = ["SUPER_ADMIN", "PRODUCT_MANAGER", "ORDER_MANAGER", "INVENTORY_MANAGER", "CUSTOMER"] as const;
  if (typeof value !== "string" || !allowed.includes(value as (typeof allowed)[number])) {
    throw validationError("Invalid staff role", "role");
  }
  return value as (typeof allowed)[number];
}

export function validateStaffStatus(body: Record<string, unknown>): boolean {
  if (typeof body.isActive !== "boolean") throw validationError("isActive must be true or false", "isActive");
  return body.isActive;
}

export function validateCategoryInput(body: Record<string, unknown>, partial = false) {
  const result: { name?: string; slug?: string } = {};
  if (!partial || body.name !== undefined) {
    const name = requireNonEmpty(body.name, "Name");
    if (name.length < 2 || name.length > 80) throw validationError("Name must be 2-80 characters", "name");
    result.name = name;
  }
  if (!partial || body.slug !== undefined) {
    const slug = requireNonEmpty(body.slug, "Slug")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!slug) throw validationError("Slug must contain letters or numbers", "slug");
    result.slug = slug;
  }
  return result;
}

export function toFieldErrors(error: unknown): Record<string, string> {
  const message = error instanceof Error ? error.message : "Something went wrong";
  const details = error instanceof ServiceError && error.details && typeof error.details === "object"
    ? (error.details as { fields?: Record<string, string> }).fields
    : undefined;
  if (details && Object.keys(details).length > 0) return details;

  const field = message.toLowerCase().includes("image")
    ? "imageUrl"
    : message.toLowerCase().includes("stock")
      ? "stockQuantity"
      : message.toLowerCase().includes("email")
        ? "email"
        : message.toLowerCase().includes("password")
          ? "password"
          : message.toLowerCase().includes("phone")
            ? "phone"
            : message.toLowerCase().includes("address")
              ? "addressLine1"
              : message.toLowerCase().includes("city")
                ? "city"
                : message.toLowerCase().includes("postal")
                  ? "postalCode"
                  : "form";
  return { [field]: message };
}
