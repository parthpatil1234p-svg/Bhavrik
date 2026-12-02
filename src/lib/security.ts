import { StockStatus } from "@/types";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface IdempotencyEntry<T = unknown> {
  status: number;
  body: T;
  expiresAt: number;
}

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const IDEMPOTENCY_TTL_MS = 60 * 1000; // 60 seconds

const globalForSecurity = global as unknown as {
  bhavrikRateLimits?: Map<string, RateLimitEntry>;
  bhavrikIdempotency?: Map<string, IdempotencyEntry>;
};

const rateLimitStore = globalForSecurity.bhavrikRateLimits ?? new Map<string, RateLimitEntry>();
const idempotencyStore = globalForSecurity.bhavrikIdempotency ?? new Map<string, IdempotencyEntry>();

if (process.env.NODE_ENV !== "production") {
  globalForSecurity.bhavrikRateLimits = rateLimitStore;
  globalForSecurity.bhavrikIdempotency = idempotencyStore;
}

export const ALLOWED_STOCK_STATUSES: readonly StockStatus[] = [
  "IN_STOCK",
  "LOW_STOCK",
  "CHECK_FIRST",
] as const;

export function isValidStockStatus(value: unknown): value is StockStatus {
  return typeof value === "string" && (ALLOWED_STOCK_STATUSES as readonly string[]).includes(value);
}

/**
 * Extracts best-effort client identifier for rate limiting.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return headers.get("x-real-ip")?.trim() || "local-client";
}

/**
 * Sliding-bucket rate limiter returning limit metadata headers.
 */
export function checkRateLimit(
  clientKey: string,
  maxRequests: number = Number(process.env.RATE_LIMIT_MAX_PER_HOUR) || 30,
  now: number = Date.now()
): {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetUnixSeconds: number;
  retryAfterSeconds: number;
} {
  const existing = rateLimitStore.get(clientKey);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + RATE_LIMIT_WINDOW_MS;
    rateLimitStore.set(clientKey, { count: 1, resetAt });
    return {
      allowed: true,
      limit: maxRequests,
      remaining: Math.max(0, maxRequests - 1),
      resetUnixSeconds: Math.ceil(resetAt / 1000),
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      resetUnixSeconds: Math.ceil(existing.resetAt / 1000),
      retryAfterSeconds,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    limit: maxRequests,
    remaining: Math.max(0, maxRequests - existing.count),
    resetUnixSeconds: Math.ceil(existing.resetAt / 1000),
    retryAfterSeconds: 0,
  };
}

/**
 * Looks up a cached idempotent response within its TTL.
 */
export function getIdempotentResponse(key: string, now: number = Date.now()): IdempotencyEntry | null {
  const entry = idempotencyStore.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= now) {
    idempotencyStore.delete(key);
    return null;
  }
  return entry;
}

/**
 * Stores a response for an Idempotency-Key and prunes expired keys.
 */
export function setIdempotentResponse<T>(
  key: string,
  status: number,
  body: T,
  now: number = Date.now()
): void {
  if (idempotencyStore.size > 500) {
    for (const [k, v] of idempotencyStore.entries()) {
      if (v.expiresAt <= now) {
        idempotencyStore.delete(k);
      }
    }
  }
  idempotencyStore.set(key, {
    status,
    body,
    expiresAt: now + IDEMPOTENCY_TTL_MS,
  });
}

/**
 * Clears in-memory security stores (used in automated tests).
 */
export function resetSecurityStores(): void {
  rateLimitStore.clear();
  idempotencyStore.clear();
}

/**
 * Strips control characters from user-supplied text fields.
 */
export function sanitizePlainText(input: string, maxLength: number = 100): string {
  return input
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}
