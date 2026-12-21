import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/server/api-error";
import { guardPermission } from "@/server/guards";
import { listCustomers } from "@/server/services/customer.service";

export async function GET(request: Request) {
  const { response } = await guardPermission("customers.view");
  if (response) return response;

  try {
    const params = new URL(request.url).searchParams;
    const result = await listCustomers({
      q: params.get("q") ?? undefined,
      from: params.get("from") ?? undefined,
      to: params.get("to") ?? undefined,
      page: params.get("page") ?? undefined,
      pageSize: params.get("pageSize") ?? undefined,
    });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiErrorResponse(error, "Unable to load customers");
  }
}
