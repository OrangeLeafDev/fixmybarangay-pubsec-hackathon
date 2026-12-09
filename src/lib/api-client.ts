import type { ApiErrorBody } from "@/types";

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Shared typed fetch helper used by Dev 1 and Dev 2 UI modules.
 * Sends Firebase ID token (or simulation bearer token in explicit local simulation mode).
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const mergedHeaders = new Headers(headers);

  if (token) {
    mergedHeaders.set("Authorization", `Bearer ${token}`);
  }
  if (
    rest.body &&
    !(rest.body instanceof FormData) &&
    !mergedHeaders.has("Content-Type")
  ) {
    mergedHeaders.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...rest,
    headers: mergedHeaders,
    cache: "no-store",
  });

  if (!response.ok) {
    let errorBody: ApiErrorBody | null = null;
    try {
      errorBody = (await response.json()) as ApiErrorBody;
    } catch {
      // Fallback to HTTP status message
    }
    throw new ApiClientError(
      errorBody?.error?.code ?? "HTTP_ERROR",
      errorBody?.error?.message ??
        `Request failed with status ${response.status}`,
      response.status
    );
  }

  return (await response.json()) as T;
}
