import { AppError } from "@/lib/errors";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();

/**
 * Single-instance in-memory sliding/fixed-window rate limiter.
 * Limitation: for multi-instance production deployments, replace with Redis or
 * distributed store (documented in SECURITY_PRIVACY.md and IMPLEMENTATION_STATUS.md).
 */
export function enforceRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): void {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (existing.count >= maxRequests) {
    throw new AppError(
      "RATE_LIMITED",
      "Too many requests. Please wait briefly before trying again.",
      429
    );
  }

  existing.count += 1;
}
