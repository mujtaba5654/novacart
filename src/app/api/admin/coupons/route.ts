import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";
import { guardPermission } from "@/server/guards";
import { createCouponRecord, listCoupons } from "@/server/services/coupon.service";

function errorResponse(error: unknown) {
  if (error instanceof ServiceError) {
    return NextResponse.json({ error: { code: error.code, message: error.message, details: error.details } }, { status: error.status });
  }
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to process coupons" } }, { status: 500 });
}

export async function GET(request: Request) {
  const { response } = await guardPermission("coupons.manage");
  if (response) return response;

  try {
    const params = new URL(request.url).searchParams;
    return NextResponse.json(await listCoupons({
      q: params.get("q") ?? undefined,
      status: params.get("status") ?? undefined,
      page: params.get("page") ?? undefined,
      pageSize: params.get("pageSize") ?? undefined,
    }));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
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
    return NextResponse.json(await createCouponRecord(body as Record<string, unknown>, guard.user.id), { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
