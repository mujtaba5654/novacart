import { NextResponse } from "next/server";
import type { ProductStatusFilter } from "@/lib/types";
import { guardPermission } from "@/server/guards";
import { createAdminProduct, listAdminProducts } from "@/server/services/admin-product.service";

function errorResponse(error: unknown) {
  if (error instanceof Error && "code" in error) {
    const code = String((error as { code?: unknown }).code);
    const details = (error as { details?: unknown }).details;
    const message = typeof details === "string" && details.length > 0 ? details : code;
    const fields = (error as { fields?: unknown }).fields;
    const status =
      code === "NOT_FOUND" || code === "VALIDATION_ERROR"
        ? code === "NOT_FOUND" ? 404 : 400
        : code === "SLUG_CONFLICT" || code === "PRODUCT_IN_USE" ? 409 : 500;
    return NextResponse.json(
      { error: { code, message, ...(fields && typeof fields === "object" ? { fields } : {}) } },
      { status },
    );
  }
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong" } }, { status: 500 });
}

function positiveInt(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function listOptions(request: Request) {
  const params = new URL(request.url).searchParams;
  const rawStatus = params.get("status")?.toUpperCase();
  const statuses: ProductStatusFilter[] = ["AVAILABLE", "HIDDEN", "LOW_STOCK", "ALL"];
  const status = statuses.includes(rawStatus as ProductStatusFilter)
    ? (rawStatus as ProductStatusFilter)
    : "ALL";

  const legacyLimit = positiveInt(params.get("limit"));
  const legacyOffset = Number(params.get("offset") ?? 0);
  const requestedPage = positiveInt(params.get("page"));
  const requestedPageSize = positiveInt(params.get("pageSize"));

  const pageSize = Math.min(requestedPageSize ?? legacyLimit ?? 20, 100);
  const page = requestedPage ?? (legacyLimit && Number.isFinite(legacyOffset) && legacyOffset >= 0
    ? Math.floor(legacyOffset / legacyLimit) + 1
    : 1);

  return {
    q: params.get("q") ?? undefined,
    categoryId: params.get("categoryId") ?? undefined,
    status,
    page: Math.max(1, page),
    pageSize: Math.max(1, pageSize),
  };
}

export async function GET(request: Request) {
  const { response } = await guardPermission("products.manage", request);
  if (response) return response;

  try {
    const result = await listAdminProducts(listOptions(request));
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  const { response } = await guardPermission("products.manage", request);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid request body" } },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid request body" } },
      { status: 400 },
    );
  }

  try {
    const product = await createAdminProduct(body as Record<string, unknown>);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
