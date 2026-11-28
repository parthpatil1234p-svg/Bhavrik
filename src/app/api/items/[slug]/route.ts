import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CounterChecklistItem } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const zoneSlug = searchParams.get("zone") || "nehru-place";

    const itemDetail = db.getItemBySlug(slug, zoneSlug);

    if (!itemDetail) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ITEM_NOT_FOUND",
            message: `Product with slug '${slug}' was not found in the catalog.`,
          },
        },
        { status: 404 }
      );
    }

    // Dynamic 3-Point Counter Defense Checklist tailored to local traps
    const counterDefenseChecklist: CounterChecklistItem[] = [
      {
        id: "chk_gst",
        title: "Confirm 18% GST Invoice Included",
        description: `Ensure the quoted rate of ₹${itemDetail.corridor.medianPrice.toLocaleString("en-IN")} includes the official 18% GST bill. Many shops verbally quote pre-tax cash rates (₹${itemDetail.corridor.cashExpectedPrice.toLocaleString("en-IN")}) to lure buyers in.`,
        critical: true,
      },
      {
        id: "chk_seal",
        title: "Inspect Factory Tamper-Evident Seal",
        description: `Do not let the store staff carry the box to the back room or slit the seal before you verify the serial number on the outer packaging matches your final tax invoice.`,
        critical: true,
      },
      {
        id: "chk_payment",
        title: "Verify Payment Mode Surcharge",
        description: `UPI and Cash transactions have 0% surcharge. Confirm there is no 1.5% to 2% credit card machine swipe fee added at the register.`,
        critical: false,
      },
    ];

    return NextResponse.json({
      success: true,
      data: {
        ...itemDetail,
        counterDefenseChecklist,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "ITEM_DETAIL_FAILED",
          message: error instanceof Error ? error.message : "Failed to fetch item details.",
        },
      },
      { status: 500 }
    );
  }
}
