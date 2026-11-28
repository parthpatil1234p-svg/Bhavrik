import { NextRequest, NextResponse } from "next/server";
import { parseQuotationSlipText } from "@/lib/ocr/parser";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawText = body.text || "";

    if (!rawText.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "EMPTY_OCR_INPUT",
            message: "No readable slip text provided for parsing.",
          },
        },
        { status: 400 }
      );
    }

    const result = parseQuotationSlipText(rawText);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "OCR_PARSING_FAILED",
          message: error instanceof Error ? error.message : "Failed to parse receipt text.",
        },
      },
      { status: 500 }
    );
  }
}
