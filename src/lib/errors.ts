import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { ApiErrorBody, ApiErrorCode } from "@/types";

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  INVALID_INPUT: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  STATE_CONFLICT: 409,
  RATE_LIMITED: 429,
  DEPENDENCY_UNAVAILABLE: 503,
  INTERNAL_ERROR: 500,
};

export class AppError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;

  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status ?? STATUS_BY_CODE[code];
  }
}

export function errorJsonResponse(
  code: ApiErrorCode,
  message: string,
  status?: number,
  headers?: Record<string, string>
): NextResponse<ApiErrorBody> {
  const resolvedStatus = status ?? STATUS_BY_CODE[code];
  return NextResponse.json<ApiErrorBody>(
    { error: { code, message } },
    {
      status: resolvedStatus,
      headers: {
        "Cache-Control": "no-store",
        ...headers,
      },
    }
  );
}

/**
 * Centralized API error serializer.
 * Never exposes stack traces, internal credentials, or request payloads.
 */
export function handleApiError(err: unknown): NextResponse<ApiErrorBody> {
  if (err instanceof AppError) {
    return errorJsonResponse(err.code, err.message, err.status);
  }

  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    const field = firstIssue?.path.length ? `${firstIssue.path.join(".")}: ` : "";
    const message = firstIssue
      ? `${field}${firstIssue.message}`
      : "Invalid request payload.";
    return errorJsonResponse("INVALID_INPUT", message, 400);
  }

  if (err instanceof SyntaxError) {
    return errorJsonResponse("INVALID_INPUT", "Request body must contain valid JSON.", 400);
  }

  return errorJsonResponse(
    "INTERNAL_ERROR",
    "An unexpected server error occurred. Please try again.",
    500
  );
}
