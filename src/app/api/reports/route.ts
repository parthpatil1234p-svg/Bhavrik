import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  getIdempotentResponse,
  isValidStockStatus,
  sanitizePlainText,
  setIdempotentResponse,
} from "@/lib/security";
import { RapidReportInput } from "@/types";

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request.headers);
  const rate = checkRateLimit(`reports:${clientIp}`);

  const rateHeaders = {
    "X-RateLimit-Limit": String(rate.limit),
    "X-RateLimit-Remaining": String(rate.remaining),
    "X-RateLimit-Reset": String(rate.resetUnixSeconds),
  };

  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: `Too many reports submitted. Please retry after ${rate.retryAfterSeconds}s.`,
        },
      },
      {
        status: 429,
        headers: {
          ...rateHeaders,
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  const idempotencyKey = request.headers.get("idempotency-key")?.trim();
  if (idempotencyKey) {
    const cached = getIdempotentResponse(`reports:${idempotencyKey}`);
    if (cached) {
      return NextResponse.json(cached.body, {
        status: cached.status,
        headers: {
          ...rateHeaders,
          "X-Idempotent-Replayed": "true",
        },
      });
    }
  }

  let body: Partial<RapidReportInput>;
  try {
    body = (await request.json()) as Partial<RapidReportInput>;
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON.",
        },
      },
      { status: 400, headers: rateHeaders }
    );
  }

  const itemSlug = typeof body.itemSlug === "string" ? sanitizePlainText(body.itemSlug, 80) : "";
  const zoneSlug = typeof body.zoneSlug === "string" ? sanitizePlainText(body.zoneSlug, 80) : "nehru-place";
  const shopName = typeof body.shopName === "string" ? sanitizePlainText(body.shopName, 100) : "";
  const basePrice = body.basePrice;

  if (!itemSlug || shopName.length < 2 || typeof basePrice !== "number" || !Number.isFinite(basePrice)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_REPORT_INPUT",
          message:
            "Missing or invalid required fields: itemSlug, shopName (min 2 chars), and finite basePrice are mandatory.",
        },
      },
      { status: 400, headers: rateHeaders }
    );
  }

  if (basePrice < 50 || basePrice > 1000000) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UNREALISTIC_PRICE",
          message: `Reported price of ₹${basePrice} is outside realistic boundaries (₹50 - ₹10,00,000).`,
        },
      },
      { status: 422, headers: rateHeaders }
    );
  }

  const stockStatus = body.stockStatus ?? "IN_STOCK";
  if (!isValidStockStatus(stockStatus)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_STOCK_STATUS",
          message: "stockStatus must be one of IN_STOCK, LOW_STOCK, or CHECK_FIRST.",
        },
      },
      { status: 400, headers: rateHeaders }
    );
  }

  try {
    const result = db.addReport({
      itemSlug,
      zoneSlug,
      shopName,
      basePrice: Math.round(basePrice),
      includesGst: Boolean(body.includesGst),
      stockStatus,
      cashDiscountGiven: Boolean(body.cashDiscountGiven),
      proofPhotoBase64:
        typeof body.proofPhotoBase64 === "string" ? body.proofPhotoBase64.slice(0, 200) : undefined,
    });

    const responsePayload = {
      success: true,
      data: {
        reportId: result.report.id,
        isOutlier: result.report.isOutlier,
        updatedCorridor: result.corridor,
        message: result.report.isOutlier
          ? "Report accepted for audit. It is flagged as an outlier and will not immediately distort market median."
          : "Bhav updated successfully! Live market corridor refreshed.",
      },
    };

    if (idempotencyKey) {
      setIdempotentResponse(`reports:${idempotencyKey}`, 201, responsePayload);
    }

    return NextResponse.json(responsePayload, { status: 201, headers: rateHeaders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to record field price report.";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json(
      {
        success: false,
        error: {
          code: status === 404 ? "RESOURCE_NOT_FOUND" : "REPORT_SUBMISSION_FAILED",
          message,
        },
      },
      { status, headers: rateHeaders }
    );
  }
}
