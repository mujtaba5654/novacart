import { NextResponse } from "next/server";
import { createSessionCookie } from "@/lib/auth";
import { toFieldErrors, validateLogin } from "@/lib/validation";
import { verifyCredentialsWithStatus } from "@/server/services/user.service";

function errorResponse(code: string, message: string, fields?: Record<string, string>, status = 400) {
  return NextResponse.json({ error: { code, message, ...(fields ? { fields } : {}) } }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("VALIDATION_ERROR", "Invalid request body", { form: "Invalid request body" });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return errorResponse("VALIDATION_ERROR", "Invalid request body", { form: "Invalid request body" });
  }

  let input;
  try {
    input = validateLogin(body as Record<string, unknown>);
  } catch (error) {
    return errorResponse(
      "VALIDATION_ERROR",
      error instanceof Error ? error.message : "Please check your details",
      toFieldErrors(error),
    );
  }

  try {
    const result = await verifyCredentialsWithStatus(input.email, input.password);
    if (result.status === "INVALID") {
      return errorResponse("INVALID_CREDENTIALS", "Invalid email or password", undefined, 401);
    }
    if (result.status === "INACTIVE") {
      return errorResponse("INACTIVE_ACCOUNT", "This account is inactive. Contact a Super Admin.", undefined, 403);
    }
    createSessionCookie(result.account.id);
    return NextResponse.json({ account: result.account });
  } catch {
    return errorResponse("INTERNAL_ERROR", "Unable to sign in right now", undefined, 500);
  }
}
