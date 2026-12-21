import { NextResponse } from "next/server";
import { guardPermission } from "@/server/guards";
import { AdminOrderError, getAdminOrder } from "@/server/services/admin-order.service";

interface RouteContext {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { response } = await guardPermission("orders.manage");
  if (response) return response;

  try {
    return NextResponse.json(await getAdminOrder(params.id));
  } catch (error) {
    if (error instanceof AdminOrderError && error.code === "NOT_FOUND") {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Order not found" } }, { status: 404 });
    }
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong" } }, { status: 500 });
  }
}
