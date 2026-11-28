import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const zones = db.getMarketZones();
    return NextResponse.json({
      success: true,
      data: zones,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: error instanceof Error ? error.message : "Failed to fetch market zones.",
        },
      },
      { status: 500 }
    );
  }
}
