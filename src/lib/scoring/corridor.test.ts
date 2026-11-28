import { describe, it, expect } from "vitest";
import { computePriceCorridor } from "./corridor";
import { PriceReport } from "@/types";

describe("Bhavrik Price Corridor Computation", () => {
  const mockReports: PriceReport[] = [
    {
      id: "1",
      itemId: "gpu-1",
      shopId: "s1",
      marketZoneId: "z1",
      basePrice: 22800,
      finalPriceWithTax: 26900,
      includesGst: true,
      cashDiscountGiven: true,
      cardSurchargeFee: 0,
      stockStatus: "IN_STOCK",
      isSealedPack: true,
      hasTaxInvoice: true,
      freshnessScore: 1.0,
      corroborationScore: 0.9,
      isOutlier: false,
      reportedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      itemId: "gpu-1",
      shopId: "s2",
      marketZoneId: "z1",
      basePrice: 23000,
      finalPriceWithTax: 27140,
      includesGst: true,
      cashDiscountGiven: false,
      cardSurchargeFee: 0,
      stockStatus: "IN_STOCK",
      isSealedPack: true,
      hasTaxInvoice: true,
      freshnessScore: 0.95,
      corroborationScore: 0.9,
      isOutlier: false,
      reportedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    },
    {
      id: "3",
      itemId: "gpu-1",
      shopId: "s3",
      marketZoneId: "z1",
      basePrice: 23200,
      finalPriceWithTax: 27376,
      includesGst: true,
      cashDiscountGiven: false,
      cardSurchargeFee: 0,
      stockStatus: "IN_STOCK",
      isSealedPack: true,
      hasTaxInvoice: true,
      freshnessScore: 0.9,
      corroborationScore: 0.85,
      isOutlier: false,
      reportedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    },
  ];

  it("calculates realistic median corridor and cash/GST breakdown", () => {
    const corridor = computePriceCorridor("gpu-1", "z1", mockReports, 18.0);

    expect(corridor.minVerifiedPrice).toBe(26900);
    expect(corridor.maxVerifiedPrice).toBe(27376);
    expect(corridor.confidenceGrade).toBe("HIGH");
    expect(corridor.activeReportCount).toBe(3);
    expect(corridor.cashExpectedPrice).toBeLessThan(corridor.gstInvoicePrice);
  });
});
