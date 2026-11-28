import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { RapidReportInput } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RapidReportInput;

    // Strict boundary and sanity validation
    if (!body.itemSlug || !body.shopName || typeof body.basePrice !== "number") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_REPORT_INPUT",
            message: "Missing required fields: itemSlug, shopName, and basePrice are mandatory.",
          },
        },
        { status: 400 }
      );
    }

    if (body.basePrice < 50 || body.basePrice > 1000000) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNREALISTIC_PRICE",
            message: `Reported price of ₹${body.basePrice} is outside realistic boundaries (₹50 - ₹10,00,000).`,
          },
        },
        { status: 422 }
      );
    }

    // Submit report and recalculate corridor
    const result = db.addReport({
      itemSlug: body.itemSlug,
      zoneSlug: body.zoneSlug || "nehru-place",
      shopName: body.shopName.trim(),
      basePrice: body.basePrice,
      includesGst: Boolean(body.includesGst),
      stockStatus: body.stockStatus || "IN_STOCK",
      cashDiscountGiven: Boolean(body.cashDiscountGiven),
      proofPhotoBase64: body.proofPhotoBase64,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          reportId: result.report.id,
          isOutlier: result.report.isOutlier,
          updatedCorridor: result.corridor,
          message: result.report.isOutlier
            ? "Report accepted for audit. It is flagged as an outlier and will not immediately distort market median."
            : "Bhav updated successfully! Live market corridor refreshed.",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "REPORT_SUBMISSION_FAILED",
          message: error instanceof Error ? error.message : "Failed to record field price report.",
        },
      },
      { status: 500 }
    );
  }
}
