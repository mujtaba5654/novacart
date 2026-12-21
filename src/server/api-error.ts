import { NextResponse } from "next/server";
import { ServiceError } from "@/lib/service-error";

interface ErrorWithCode {
  code?: unknown;
  status?: unknown;
  message?: unknown;
  details?: unknown;
}

/**
 * Maps known service errors to the existing { error: { code, message, details } } API shape.
 * Unknown errors are intentionally redacted.
 */
export function apiErrorResponse(
  error: unknown,
  fallbackMessage = "Something went wrong",
): NextResponse {
  if (error instanceof ServiceError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) } },
      { status: error.status },
    );
  }

  if (error instanceof Error) {
    const candidate = error as Error & ErrorWithCode;
    if (typeof candidate.code === "string" && typeof candidate.status === "number") {
      return NextResponse.json(
        { error: { code: candidate.code, message: candidate.message } },
        { status: candidate.status },
      );
    }
  }

  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: fallbackMessage } }, { status: 500 });
}

export function validationErrorResponse(message = "Invalid request body"): NextResponse {
  return NextResponse.json({ error: { code: "VALIDATION_ERROR", message } }, { status: 400 });
}
