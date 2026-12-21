import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const account = await getCurrentUser();
  return NextResponse.json({ account }, { headers: { "Cache-Control": "no-store" } });
}
