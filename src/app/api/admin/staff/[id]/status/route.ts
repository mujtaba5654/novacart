import { NextResponse } from "next/server";
import { apiErrorResponse, validationErrorResponse } from "@/server/api-error";
import { guardPermission } from "@/server/guards";
import { changeStaffStatus } from "@/server/services/staff.service";

interface RouteContext {
  params: { id: string };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { response } = await guardPermission("staff.manage", request);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return validationErrorResponse();
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return validationErrorResponse();

  const { isActive } = body as Record<string, unknown>;
  if (typeof isActive !== "boolean") {
    return validationErrorResponse("isActive must be true or false");
  }

  try {
    const account = await changeStaffStatus(params.id, isActive);
    return NextResponse.json({ account });
  } catch (error) {
    return apiErrorResponse(error, "Unable to update staff status");
  }
}
