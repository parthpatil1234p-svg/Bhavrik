import { NextRequest, NextResponse } from "next/server";
import { parseQuotationSlipText } from "@/lib/ocr/parser";

const MAX_OCR_TEXT_LENGTH = 10000;

export async function POST(request: NextRequest) {
  let body: { text?: unknown };
  try {
    body = (await request.json()) as { text?: unknown };
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON.",
        },
      },
      { status: 400 }
    );
  }

  const rawText = typeof body.text === "string" ? body.text.trim() : "";

  if (!rawText) {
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

  if (rawText.length > MAX_OCR_TEXT_LENGTH) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "OCR_INPUT_TOO_LARGE",
          message: `Slip text exceeds maximum allowed length of ${MAX_OCR_TEXT_LENGTH} characters.`,
        },
      },
      { status: 413 }
    );
  }

  try {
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
