import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/db";
import { fromCents } from "@/lib/orders";
import type {
  ApprovedReviewDto,
  CategoryDto,
  ProductDetail,
  ProductStatusFilter,
  ProductSummary,
} from "@/lib/types";

export type ProductRecord = Prisma.ProductGetPayload<{ include: { category: true } }>;

export interface ProductQuery {
  q?: string;
  category?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
  includeUnavailable?: boolean;
}

export interface AdminProductQuery {
  q?: string;
  categoryId?: string;
  status?: ProductStatusFilter;
  page: number;
  pageSize: number;
}

function mapCategory(category: { id: string; name: string; slug: string }): CategoryDto {
  return { id: category.id, name: category.name, slug: category.slug };
}

export function mapProduct(product: {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
  stockQuantity: number;
  lowStockThreshold: number;
  category: { id: string; name: string; slug: string };
}): ProductSummary {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: fromCents(product.priceCents),
    currency: product.currency,
    imageUrl: product.imageUrl,
    category: mapCategory(product.category),
    description: product.description,
    isAvailable: product.isAvailable,
    isFeatured: product.isFeatured,
    stockQuantity: product.stockQuantity,
    lowStockThreshold: product.lowStockThreshold,
    isLowStock: product.isAvailable && product.stockQuantity <= product.lowStockThreshold,
  };
}

export async function findProducts(query: ProductQuery = {}) {
  const limit = Math.min(Math.max(query.limit ?? 50, 1), 100);
  const offset = Math.max(query.offset ?? 0, 0);
  const where = {
    ...(query.includeUnavailable ? {} : { isAvailable: true }),
    ...(query.featured ? { isFeatured: true } : {}),
    ...(query.category ? { category: { slug: query.category } } : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" as const } },
            { description: { contains: query.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [records, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      skip: offset,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return { items: records.map(mapProduct), total, limit, offset };
}

export async function findProductBySlug(slug: string): Promise<ProductDetail | null> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!product) return null;
  const reviews: ApprovedReviewDto[] = product.reviews.map((review) => ({
    id: review.id,
    reviewerName: review.reviewerName,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt.toISOString(),
  }));
  return {
    ...mapProduct(product),
    description: product.description,
    createdAt: product.createdAt.toISOString(),
    reviews,
  };
}

export async function findProductsByIds(ids: string[]) {
  return prisma.product.findMany({
    where: { id: { in: ids } },
    include: { category: true },
  });
}

export async function findCategories(): Promise<CategoryDto[]> {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return categories.map(mapCategory);
}

function adminProductWhere(query: AdminProductQuery): Prisma.ProductWhereInput {
  const search = query.q?.trim();
  const status = query.status ?? "ALL";

  return {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { slug: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(status === "AVAILABLE" || status === "LOW_STOCK" ? { isAvailable: true } : {}),
    ...(status === "HIDDEN" ? { isAvailable: false } : {}),
  };
}

export async function findAdminProducts(
  query: AdminProductQuery,
  client: PrismaClient = prisma,
): Promise<{ items: ProductRecord[]; total: number }> {
  const status = query.status ?? "ALL";
  const where = adminProductWhere(query);
  const [items, total] = await client.$transaction([
    client.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: "desc" },
      ...(status === "LOW_STOCK" ? {} : { skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
    }),
    client.product.count({ where }),
  ]);

  if (status !== "LOW_STOCK") return { items, total };

  const lowStockItems = items.filter(
    (product) => product.stockQuantity <= product.lowStockThreshold,
  );
  return {
    items: lowStockItems.slice((query.page - 1) * query.pageSize, query.page * query.pageSize),
    total: lowStockItems.length,
  };
}

export async function findAdminProductById(id: string, client: PrismaClient = prisma): Promise<ProductRecord | null> {
  return client.product.findUnique({ where: { id }, include: { category: true } });
}

export async function findProductCategoryById(id: string, client: PrismaClient = prisma) {
  return client.category.findUnique({ where: { id }, select: { id: true } });
}

export async function countProductOrderReferences(id: string, client: PrismaClient = prisma): Promise<number> {
  return client.orderItem.count({ where: { productId: id } });
}
