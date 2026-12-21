import { NextResponse } from "next/server";
import { guardPermission } from "@/server/guards";
import { getDashboardData } from "@/server/services/dashboard.service";
import { apiErrorResponse } from "@/server/api-error";

export async function GET() {
  const { response } = await guardPermission("dashboard.view");
  if (response) return response;

  try {
    return NextResponse.json(await getDashboardData(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiErrorResponse(error, "Unable to load dashboard data");
  }
}
