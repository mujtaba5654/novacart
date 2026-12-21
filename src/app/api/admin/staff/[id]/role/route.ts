import { NextResponse } from "next/server";
import { apiErrorResponse, validationErrorResponse } from "@/server/api-error";
import { guardPermission } from "@/server/guards";
import { changeStaffRole } from "@/server/services/staff.service";

interface RouteContext {
  params: { id: string };
}

export async function POST(request: Request, { params }: RouteContext) {
  const { response } = await guardPermission("staff.manage", request);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return validationErrorResponse();
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return validationErrorResponse();

  try {
    const account = await changeStaffRole(params.id, (body as Record<string, unknown>).role);
    return NextResponse.json({ account });
  } catch (error) {
    return apiErrorResponse(error, "Unable to update staff role");
  }
}
