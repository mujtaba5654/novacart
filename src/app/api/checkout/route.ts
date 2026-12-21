import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ServiceError } from "@/lib/service-error";
import { placeOrder } from "@/server/services/order.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await getCurrentUser();
    const order = await placeOrder(body, user?.id ?? null);
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message, details: error.details } },
        { status: error.status },
      );
    }
    return NextResponse.json({ error: { code: "SERVER_ERROR", message: "Unable to place order" } }, { status: 500 });
  }
}
