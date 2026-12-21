import { NextResponse } from "next/server";
import { guardPermission } from "@/server/guards";
import { deleteAdminProduct, getAdminProduct, updateAdminProduct } from "@/server/services/admin-product.service";

function errorResponse(error: unknown) {
  if (error instanceof Error && "code" in error) {
    const code = String((error as { code?: unknown }).code);
    const details = (error as { details?: unknown }).details;
    const message = typeof details === "string" && details.length > 0 ? details : code;
    const fields = (error as { fields?: unknown }).fields;
    const status =
      code === "NOT_FOUND" ? 404
      : code === "VALIDATION_ERROR" ? 400
      : code === "SLUG_CONFLICT" || code === "PRODUCT_IN_USE" ? 409
      : 500;
    return NextResponse.json(
      { error: { code, message, ...(fields && typeof fields === "object" ? { fields } : {}) } },
      { status },
    );
  }
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong" } }, { status: 500 });
}

interface RouteContext {
  params: { id: string };
}

export async function GET(request: Request, { params }: RouteContext) {
  const { response } = await guardPermission("products.manage", request);
  if (response) return response;

  try {
    return NextResponse.json(await getAdminProduct(params.id), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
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
    return NextResponse.json(await updateAdminProduct(params.id, body as Record<string, unknown>));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const { response } = await guardPermission("products.manage", request);
  if (response) return response;

  try {
    await deleteAdminProduct(params.id);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return errorResponse(error);
  }
}
