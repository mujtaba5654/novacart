import { NextResponse } from "next/server";
import { isOrderStatus } from "@/lib/orders";
import { guardPermission } from "@/server/guards";
import { AdminOrderError, updateOrderStatus } from "@/server/services/admin-order.service";

interface RouteContext {
  params: { id: string };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const guard = await guardPermission("orders.manage", request);
  if (guard.response) return guard.response;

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

  const status = (body as Record<string, unknown>).status;
  if (!isOrderStatus(status)) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid order status" } },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await updateOrderStatus(params.id, status, guard.user.id));
  } catch (error) {
    if (error instanceof AdminOrderError) {
      const statusCode = error.code === "NOT_FOUND" ? 404 : 400;
      return NextResponse.json(
        { error: { code: error.code, message: error.details ?? error.message } },
        { status: statusCode },
      );
    }
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong" } }, { status: 500 });
  }
}
