import { NextRequest, NextResponse } from "next/server";
import { listProducts } from "@/server/services/product.service";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const q = params.get("q")?.trim() || undefined;
    const category = params.get("category")?.trim() || undefined;
    const featured = params.get("featured") === "true";
    const limit = Number(params.get("limit") ?? 50);
    const offset = Number(params.get("offset") ?? 0);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isInteger(offset) || offset < 0) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid pagination parameters" } }, { status: 400 });
    }
    const result = await listProducts({ q, category, featured, limit, offset });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: { code: "SERVER_ERROR", message: "Unable to load products" } }, { status: 500 });
  }
}
