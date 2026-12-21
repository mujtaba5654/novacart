import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";
import { guardPermission } from "@/server/guards";
import { adjustStock } from "@/server/services/inventory.service";

export async function POST(request: Request, { params }: { params: { productId: string } }) {
  const guard = await guardPermission("inventory.manage", request);
  if (guard.response) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid request body" } }, { status: 400 });
  }

  try {
    return NextResponse.json(await adjustStock(params.productId, body, guard.user.id), { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: { code: error.code, message: error.message, details: error.details } }, { status: error.status });
    }
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to adjust stock" } }, { status: 500 });
  }
}
