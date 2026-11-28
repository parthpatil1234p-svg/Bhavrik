import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const zoneSlug = searchParams.get("zone") || undefined;
    const query = searchParams.get("query") || undefined;
    const categorySlug = searchParams.get("category") || undefined;

    const items = db.getItems(zoneSlug, query, categorySlug);
    const categories = db.getCategories();

    return NextResponse.json({
      success: true,
      data: {
        items,
        categories,
      },
      meta: {
        total: items.length,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "ITEMS_QUERY_FAILED",
          message: error instanceof Error ? error.message : "Failed to query market items.",
        },
      },
      { status: 500 }
    );
  }
}
