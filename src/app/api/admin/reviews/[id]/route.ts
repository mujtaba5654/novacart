import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";
import { guardPermission } from "@/server/guards";
import { getReview, moderateReviewStatus } from "@/server/services/review.service";

interface RouteContext { params: { id: string } }

function errorResponse(error: unknown) {
  if (error instanceof ServiceError) {
    return NextResponse.json({ error: { code: error.code, message: error.message, details: error.details } }, { status: error.status });
  }
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to process review" } }, { status: 500 });
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { response } = await guardPermission("reviews.moderate");
  if (response) return response;
  try {
    return NextResponse.json(await getReview(params.id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const guard = await guardPermission("reviews.moderate", request);
  if (guard.response) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid request body" } }, { status: 400 });
  }
  try {
    return NextResponse.json(await moderateReviewStatus(params.id, body, guard.user.id));
  } catch (error) {
    return errorResponse(error);
  }
}
