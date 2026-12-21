import { NextResponse } from "next/server";
import { createSessionCookie } from "@/lib/auth";
import { toFieldErrors, validateSignup } from "@/lib/validation";
import { registerCustomer } from "@/server/services/user.service";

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
    input = validateSignup(body as Record<string, unknown>);
  } catch (error) {
    return errorResponse(
      "VALIDATION_ERROR",
      error instanceof Error ? error.message : "Please check your details",
      toFieldErrors(error),
    );
  }

  try {
    const account = await registerCustomer(input);
    createSessionCookie(account.id);
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_IN_USE") {
      return errorResponse(
        "EMAIL_IN_USE",
        "An account with that email already exists",
        { email: "Email is already registered" },
        409,
      );
    }
    return errorResponse("INTERNAL_ERROR", "Unable to create your account", undefined, 500);
  }
}
