import { describe, it, expect } from "vitest";
import { computePriceCorridor } from "./corridor";
import { PriceReport } from "@/types";

function makeReport(id: string, price: number, hoursAgo: number = 1): PriceReport {
  const ts = new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();
  return {
    id,
    itemId: "gpu-1",
    shopId: `s-${id}`,
    marketZoneId: "z1",
    basePrice: price,
    finalPriceWithTax: price,
    includesGst: true,
    cashDiscountGiven: false,
    cardSurchargeFee: 0,
    stockStatus: "IN_STOCK",
    isSealedPack: true,
    hasTaxInvoice: true,
    freshnessScore: 1.0,
    corroborationScore: 0.9,
    isOutlier: false,
    reportedAt: ts,
    createdAt: ts,
  };
}

describe("Bhavrik Price Corridor Computation", () => {
  it("calculates realistic median corridor and cash/GST breakdown", () => {
    const mockReports: PriceReport[] = [
      makeReport("1", 26900, 1),
      makeReport("2", 27140, 4),
      makeReport("3", 27376, 12),
    ];

    const corridor = computePriceCorridor("gpu-1", "z1", mockReports, 18.0);

    expect(corridor.minVerifiedPrice).toBe(26900);
    expect(corridor.maxVerifiedPrice).toBe(27376);
    expect(corridor.confidenceGrade).toBe("HIGH");
    expect(corridor.activeReportCount).toBe(3);
    expect(corridor.cashExpectedPrice).toBeLessThan(corridor.gstInvoicePrice);
    expect(corridor.latestStockStatus).toBe("IN_STOCK");
  });

  it("excludes statistical IQR outliers from both corridor bounds and weighted median", () => {
    const mockReports: PriceReport[] = [
      makeReport("1", 26800, 1),
      makeReport("2", 27000, 2),
      makeReport("3", 27200, 3),
      makeReport("4", 27400, 4),
      makeReport("5", 99000, 0.1), // Extreme outlier that shouldn't bias median
    ];

    const corridor = computePriceCorridor("gpu-1", "z1", mockReports, 18.0);

    expect(corridor.maxVerifiedPrice).toBeLessThanOrEqual(27400);
    expect(corridor.medianPrice).toBeLessThanOrEqual(27400);
    expect(corridor.activeReportCount).toBe(4);
  });
});
