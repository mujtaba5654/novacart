import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";
import { guardPermission } from "@/server/guards";
import { defaultAnalyticsRange, getAnalytics, toAnalyticsRange } from "@/server/services/analytics.service";

export async function GET(request: Request) {
  const { response } = await guardPermission("analytics.view");
  if (response) return response;

  try {
    const params = new URL(request.url).searchParams;
    const range = params.get("from") || params.get("to")
      ? toAnalyticsRange({ from: params.get("from") ?? undefined, to: params.get("to") ?? undefined })
      : defaultAnalyticsRange();
    return NextResponse.json(await getAnalytics(range));
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: { code: error.code, message: error.message, details: error.details } }, { status: error.status });
    }
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to load analytics" } }, { status: 500 });
  }
}
