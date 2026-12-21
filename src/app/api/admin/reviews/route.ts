import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";
import { getCurrentUser } from "@/lib/auth";
import { guardPermission } from "@/server/guards";
import { listReviews, moderateReviewStatus } from "@/server/services/review.service";

function errorResponse(error: unknown) {
  if (error instanceof ServiceError) {
    return NextResponse.json({ error: { code: error.code, message: error.message, details: error.details } }, { status: error.status });
  }
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to process reviews" } }, { status: 500 });
}

export async function GET(request: Request) {
  const { response } = await guardPermission("reviews.moderate");
  if (response) return response;
  try {
    const params = new URL(request.url).searchParams;
    return NextResponse.json(await listReviews({
      q: params.get("q") ?? undefined,
      status: params.get("status") ?? undefined,
      page: params.get("page") ?? undefined,
      pageSize: params.get("pageSize") ?? undefined,
    }));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  const guard = await guardPermission("reviews.moderate", request);
  if (guard.response) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid request body" } }, { status: 400 });
  }
  const id = body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>).id
    : undefined;
  if (typeof id !== "string") {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Review id is required" } }, { status: 400 });
  }

  try {
    return NextResponse.json(await moderateReviewStatus(id, body, guard.user.id));
  } catch (error) {
    return errorResponse(error);
  }
}
