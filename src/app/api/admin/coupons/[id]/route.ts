import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";
import { guardPermission } from "@/server/guards";
import { getCoupon, updateCouponRecord } from "@/server/services/coupon.service";

interface RouteContext { params: { id: string } }

function errorResponse(error: unknown) {
  if (error instanceof ServiceError) {
    return NextResponse.json({ error: { code: error.code, message: error.message, details: error.details } }, { status: error.status });
  }
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to process coupon" } }, { status: 500 });
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { response } = await guardPermission("coupons.manage");
  if (response) return response;
  try {
    return NextResponse.json(await getCoupon(params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const guard = await guardPermission("coupons.manage", request);
  if (guard.response) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid request body" } }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid request body" } }, { status: 400 });
  }

  try {
    return NextResponse.json(await updateCouponRecord(params.id, body as Record<string, unknown>));
  } catch (error) {
    return errorResponse(error);
  }
}
