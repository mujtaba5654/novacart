import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";
import { guardPermission } from "@/server/guards";
import { listInventory } from "@/server/services/inventory.service";

export async function GET(request: Request) {
  const { response } = await guardPermission("inventory.manage");
  if (response) return response;

  try {
    const params = new URL(request.url).searchParams;
    const result = await listInventory({
      q: params.get("q") ?? undefined,
      lowStockOnly: params.get("lowStockOnly") ?? undefined,
      page: params.get("page") ?? undefined,
      pageSize: params.get("pageSize") ?? undefined,
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: { code: error.code, message: error.message, details: error.details } }, { status: error.status });
    }
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to load inventory" } }, { status: 500 });
  }
}
