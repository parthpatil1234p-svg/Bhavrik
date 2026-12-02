import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { POST as postReport } from "./route";
import { resetSecurityStores } from "@/lib/security";

function buildRequest(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost:3000/api/reports", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "10.0.0.42",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/reports API Contract & Security", () => {
  beforeEach(() => {
    resetSecurityStores();
  });

  it("rejects malformed JSON with 400 INVALID_JSON", async () => {
    const res = await postReport(buildRequest("{bad json"));
    const json = await res.json();
    expect(res.status).toBe(400);
    expect(json.error.code).toBe("INVALID_JSON");
  });

  it("rejects troll/unrealistic prices like ₹1 with 422", async () => {
    const res = await postReport(
      buildRequest({
        itemSlug: "geforce-rtx-4060-8gb",
        zoneSlug: "nehru-place",
        shopName: "Test Shop",
        basePrice: 1,
        includesGst: true,
        stockStatus: "IN_STOCK",
      })
    );
    expect(res.status).toBe(422);
  });

  it("rejects invalid stockStatus enum with 400", async () => {
    const res = await postReport(
      buildRequest({
        itemSlug: "geforce-rtx-4060-8gb",
        zoneSlug: "nehru-place",
        shopName: "Test Shop",
        basePrice: 27000,
        includesGst: true,
        stockStatus: "FAKE_ENUM",
      })
    );
    const json = await res.json();
    expect(res.status).toBe(400);
    expect(json.error.code).toBe("INVALID_STOCK_STATUS");
  });

  it("replays identical Idempotency-Key responses without duplicating entries", async () => {
    const payload = {
      itemSlug: "geforce-rtx-4060-8gb",
      zoneSlug: "nehru-place",
      shopName: "SMC International",
      basePrice: 27000,
      includesGst: true,
      stockStatus: "IN_STOCK",
    };

    const first = await postReport(buildRequest(payload, { "Idempotency-Key": "idem-123" }));
    const firstJson = await first.json();
    expect(first.status).toBe(201);

    const second = await postReport(buildRequest(payload, { "Idempotency-Key": "idem-123" }));
    const secondJson = await second.json();
    expect(second.status).toBe(201);
    expect(second.headers.get("X-Idempotent-Replayed")).toBe("true");
    expect(secondJson.data.reportId).toBe(firstJson.data.reportId);
  });
});
