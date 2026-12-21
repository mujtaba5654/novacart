import { NextResponse } from "next/server";
import { getProductBySlug } from "@/server/services/product.service";

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  try {
    const product = await getProductBySlug(params.slug);
    if (!product) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Product not found" } }, { status: 404 });
    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: { code: "SERVER_ERROR", message: "Unable to load product" } }, { status: 500 });
  }
}
