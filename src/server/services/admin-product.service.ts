import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { fromCents } from "@/lib/orders";
import type { AdminProductDto, ProductStatusFilter } from "@/lib/types";
import { validateAdminProduct } from "@/lib/validation";
import {
  countProductOrderReferences,
  findAdminProductById,
  findAdminProducts,
  findProductCategoryById,
  type ProductRecord,
} from "../repositories/product.repository";

type ErrorCode = "NOT_FOUND" | "VALIDATION_ERROR" | "SLUG_CONFLICT" | "PRODUCT_IN_USE";

export class AdminProductError extends Error {
  readonly code: ErrorCode;
  readonly details?: string;
  readonly fields?: Record<string, string>;

  constructor(code: ErrorCode, details?: string, fields?: Record<string, string>) {
    super(details ?? code);
    this.name = "AdminProductError";
    this.code = code;
    this.details = details;
    this.fields = fields;
  }
}

function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === code;
}

function parseInput(body: Record<string, unknown>, partial: boolean) {
  try {
    return validateAdminProduct(body, partial);
  } catch (error) {
    const details = error instanceof Error && "details" in error
      ? (error as { details?: unknown }).details
      : undefined;
    const fields = details && typeof details === "object" && "fields" in details
      ? (details as { fields?: Record<string, string> }).fields
      : undefined;
    throw new AdminProductError(
      "VALIDATION_ERROR",
      error instanceof Error ? error.message : "Invalid product details",
      fields,
    );
  }
}

export function toAdminProductDto(product: ProductRecord): AdminProductDto {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: fromCents(product.priceCents),
    currency: product.currency,
    imageUrl: product.imageUrl,
    categoryId: product.categoryId,
    category: { id: product.category.id, name: product.category.name, slug: product.category.slug },
    isAvailable: product.isAvailable,
    isFeatured: product.isFeatured,
    stockQuantity: product.stockQuantity,
    lowStockThreshold: product.lowStockThreshold,
    isLowStock: product.isAvailable && product.stockQuantity <= product.lowStockThreshold,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

function slugify(name: string): string {
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || "product";
}

async function uniqueSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name);
  let candidate = base;
  let suffix = 2;

  for (;;) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    const suffixText = `-${suffix}`;
    candidate = `${base.slice(0, Math.max(1, 80 - suffixText.length))}${suffixText}`;
    suffix += 1;
  }
}

async function requireCategory(categoryId: string): Promise<void> {
  const category = await findProductCategoryById(categoryId);
  if (!category) throw new AdminProductError("VALIDATION_ERROR", "Category not found");
}

export interface AdminProductListOptions {
  q?: string;
  categoryId?: string;
  status?: ProductStatusFilter;
  page: number;
  pageSize: number;
}

export async function listAdminProducts(options: AdminProductListOptions) {
  const page = Math.max(1, Math.floor(options.page));
  const pageSize = Math.min(Math.max(1, Math.floor(options.pageSize)), 100);
  const { items, total } = await findAdminProducts({ ...options, page, pageSize });

  return {
    items: items.map(toAdminProductDto),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminProduct(id: string): Promise<AdminProductDto> {
  const product = await findAdminProductById(id);
  if (!product) throw new AdminProductError("NOT_FOUND", "Product not found");
  return toAdminProductDto(product);
}

export async function createAdminProduct(body: Record<string, unknown>): Promise<AdminProductDto> {
  const input = parseInput(body, false);
  await requireCategory(input.categoryId!);
  const slug = await uniqueSlug(input.name!);

  try {
    const product = await prisma.product.create({
      data: {
        name: input.name!,
        slug,
        description: input.description!,
        priceCents: Math.round(input.price! * 100),
        currency: "USD",
        imageUrl: input.imageUrl!,
        categoryId: input.categoryId!,
        isAvailable: input.isAvailable ?? true,
        isFeatured: input.isFeatured ?? false,
        stockQuantity: input.stockQuantity ?? 0,
        lowStockThreshold: input.lowStockThreshold ?? 5,
      },
      include: { category: true },
    });
    return toAdminProductDto(product);
  } catch (error) {
    if (hasPrismaCode(error, "P2002")) throw new AdminProductError("SLUG_CONFLICT", "A product with that name already exists");
    if (hasPrismaCode(error, "P2003")) throw new AdminProductError("VALIDATION_ERROR", "Category not found");
    throw error;
  }
}

export async function updateAdminProduct(id: string, body: Record<string, unknown>): Promise<AdminProductDto> {
  const existing = await findAdminProductById(id);
  if (!existing) throw new AdminProductError("NOT_FOUND", "Product not found");

  const input = parseInput(body, true);
  if (input.categoryId !== undefined) await requireCategory(input.categoryId);

  const data: Prisma.ProductUncheckedUpdateInput = {};
  if (input.name !== undefined) {
    data.name = input.name;
    if (input.name !== existing.name) data.slug = await uniqueSlug(input.name, id);
  }
  if (input.description !== undefined) data.description = input.description;
  if (input.price !== undefined) data.priceCents = Math.round(input.price * 100);
  if (input.categoryId !== undefined) data.categoryId = input.categoryId;
  if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;
  if (input.isAvailable !== undefined) data.isAvailable = input.isAvailable;
  if (input.isFeatured !== undefined) data.isFeatured = input.isFeatured;
  if (input.stockQuantity !== undefined) data.stockQuantity = input.stockQuantity;
  if (input.lowStockThreshold !== undefined) data.lowStockThreshold = input.lowStockThreshold;

  try {
    const product = await prisma.product.update({ where: { id }, data, include: { category: true } });
    return toAdminProductDto(product);
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) throw new AdminProductError("NOT_FOUND", "Product not found");
    if (hasPrismaCode(error, "P2002")) throw new AdminProductError("SLUG_CONFLICT", "A product with that name already exists");
    if (hasPrismaCode(error, "P2003")) throw new AdminProductError("VALIDATION_ERROR", "Category not found");
    throw error;
  }
}

export async function deleteAdminProduct(id: string): Promise<void> {
  const existing = await findAdminProductById(id);
  if (!existing) throw new AdminProductError("NOT_FOUND", "Product not found");
  if ((await countProductOrderReferences(id)) > 0) {
    throw new AdminProductError("PRODUCT_IN_USE", "Product is referenced by existing orders and cannot be deleted");
  }

  try {
    await prisma.product.delete({ where: { id } });
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) throw new AdminProductError("NOT_FOUND", "Product not found");
    if (hasPrismaCode(error, "P2003")) throw new AdminProductError("PRODUCT_IN_USE", "Product is referenced by existing orders and cannot be deleted");
    throw error;
  }
}
