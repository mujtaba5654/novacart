import { NextResponse } from "next/server";
import { guardPermission } from "@/server/guards";
import { listStaff } from "@/server/services/staff.service";

export async function GET() {
  const { response } = await guardPermission("staff.manage");
  if (response) return response;
  return NextResponse.json({ items: await listStaff() }, { headers: { "Cache-Control": "no-store" } });
}
