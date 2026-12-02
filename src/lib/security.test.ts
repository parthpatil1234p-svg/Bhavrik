import { describe, it, expect, beforeEach } from "vitest";
import {
  checkRateLimit,
  getIdempotentResponse,
  isValidStockStatus,
  resetSecurityStores,
  sanitizePlainText,
  setIdempotentResponse,
} from "./security";

describe("Bhavrik Security & Validation Utilities", () => {
  beforeEach(() => {
    resetSecurityStores();
  });

  it("enforces sliding-window rate limits per client", () => {
    const now = 1_000_000;
    expect(checkRateLimit("ip:1.2.3.4", 2, now).allowed).toBe(true);
    expect(checkRateLimit("ip:1.2.3.4", 2, now + 100).allowed).toBe(true);
    const blocked = checkRateLimit("ip:1.2.3.4", 2, now + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("caches idempotent responses within TTL and expires after TTL", () => {
    const now = 5_000_000;
    setIdempotentResponse("k1", 201, { ok: true }, now);
    expect(getIdempotentResponse("k1", now + 1000)?.status).toBe(201);
    expect(getIdempotentResponse("k1", now + 61_000)).toBeNull();
  });

  it("sanitizes plain text and validates stock status enums", () => {
    expect(sanitizePlainText("  <script>Cost to Cost\u0000  ", 50)).toBe("scriptCost to Cost");
    expect(isValidStockStatus("IN_STOCK")).toBe(true);
    expect(isValidStockStatus("DROP_TABLE")).toBe(false);
  });
});
