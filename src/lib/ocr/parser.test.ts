import { describe, it, expect } from "vitest";
import { parseQuotationSlipText } from "./parser";

describe("Bhavrik OCR Slip Parser", () => {
  it("detects shop name and RTX 4060 price from noisy estimate slip text", () => {
    const sampleText = `
      ESTIMATE MEMO
      COST TO COST COMPUTER
      NEHRU PLACE, NEW DELHI
      ITEM: ZOTAC RTX 4060 TWIN EDGE 8GB
      QTY: 1
      RATE: RS. 22800.00
      GST 18%: RS. 4104.00
      TOTAL AMOUNT: RS. 26900/-
    `;

    const parsed = parseQuotationSlipText(sampleText);

    expect(parsed.detectedShop).toBe("Cost to Cost Computer");
    expect(parsed.detectedItem).toBe("GeForce RTX 4060 8GB");
    expect(parsed.extractedTotal).toBe(26900);
    expect(parsed.extractedGst).toBeGreaterThan(4000);
    expect(parsed.confidence).toBeGreaterThan(0.8);
  });
});
