import { NextResponse } from "next/server";
import { getCategories } from "@/server/services/product.service";

export async function GET() {
  try {
    return NextResponse.json({ items: await getCategories() });
  } catch {
    return NextResponse.json({ error: { code: "SERVER_ERROR", message: "Unable to load categories" } }, { status: 500 });
  }
}
