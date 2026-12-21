import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ServiceError } from "@/lib/service-error";
import { prisma } from "@/lib/db";
import { submitReview } from "@/server/services/review.service";

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  try {
    const product = await prisma.product.findUnique({ where: { slug: params.slug }, select: { id: true, isAvailable: true } });
    if (!product || !product.isAvailable) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Product not found" } }, { status: 404 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid request body" } }, { status: 400 });
    }
    const user = await getCurrentUser();
    const review = await submitReview(product.id, body, user?.id ?? null, user?.name ?? "Guest customer");
    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: { code: error.code, message: error.message, details: error.details } }, { status: error.status });
    }
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to submit review" } }, { status: 500 });
  }
}
