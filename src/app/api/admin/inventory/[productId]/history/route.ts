import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";
import { guardPermission } from "@/server/guards";
import { getAdjustmentHistory } from "@/server/services/inventory.service";

export async function GET(_request: Request, { params }: { params: { productId: string } }) {
  const { response } = await guardPermission("inventory.manage");
  if (response) return response;

  try {
    return NextResponse.json({ items: await getAdjustmentHistory(params.productId) });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
    }
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to load inventory history" } }, { status: 500 });
  }
}
