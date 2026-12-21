import { NextResponse } from "next/server";
import { isOrderStatus } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";
import { validateDateRange } from "@/lib/validation";
import { apiErrorResponse, validationErrorResponse } from "@/server/api-error";
import { guardPermission } from "@/server/guards";
import { listAdminOrders } from "@/server/services/admin-order.service";

function parsePositiveInt(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export async function GET(request: Request) {
  const { response } = await guardPermission("orders.manage");
  if (response) return response;

  const params = new URL(request.url).searchParams;
  const rawStatus = params.get("status");
  let status: OrderStatus | undefined;
  if (rawStatus && rawStatus !== "ALL") {
    if (!isOrderStatus(rawStatus)) return validationErrorResponse("Invalid order status");
    status = rawStatus;
  }

  let dates: { from?: Date; to?: Date };
  try {
    dates = validateDateRange(params.get("from"), params.get("to"));
  } catch (error) {
    return apiErrorResponse(error, "Invalid date range");
  }

  const rawOffset = params.get("offset");
  const offset = rawOffset !== null && Number.isFinite(Number(rawOffset)) ? Math.max(0, Math.floor(Number(rawOffset))) : undefined;

  try {
    const result = await listAdminOrders({
      status,
      ...dates,
      q: params.get("q") ?? undefined,
      page: parsePositiveInt(params.get("page")),
      pageSize: parsePositiveInt(params.get("pageSize")),
      limit: parsePositiveInt(params.get("limit")),
      offset,
    });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiErrorResponse(error, "Unable to load orders");
  }
}
