import { PriceReport, ComputedPriceBand, ConfidenceGrade } from "@/types";
import { calculateFreshnessWeight } from "./decay";
import { filterIqrOutliers } from "./anomaly";

/**
 * Computes the Ground Truth Price Corridor (भाव) from verified reports.
 * Applies IQR outlier filtering before computing the freshness-weighted median.
 */
export function computePriceCorridor(
  itemId: string,
  marketZoneId: string,
  reports: PriceReport[],
  standardGSTRate: number = 18.0
): ComputedPriceBand {
  const validReports = reports.filter(
    (r) => !r.isOutlier && r.itemId === itemId && r.marketZoneId === marketZoneId
  );

  if (validReports.length === 0) {
    return {
      itemId,
      marketZoneId,
      minVerifiedPrice: 0,
      medianPrice: 0,
      maxVerifiedPrice: 0,
      cashExpectedPrice: 0,
      gstInvoicePrice: 0,
      activeReportCount: 0,
      confidenceGrade: "STALE",
      freshnessPercentage: 0,
      lastVerifiedMinutesAgo: 9999,
      latestStockStatus: undefined,
    };
  }

  // Filter statistical IQR outliers before computing corridor bounds and weighted median
  const normalizedPrices = validReports.map((r) => r.finalPriceWithTax || r.basePrice);
  const cleanPrices = filterIqrOutliers(normalizedPrices);
  const minClean = Math.min(...cleanPrices);
  const maxClean = Math.max(...cleanPrices);

  const inlierReports = validReports.filter((r) => {
    const p = r.finalPriceWithTax || r.basePrice;
    return p >= minClean && p <= maxClean;
  });

  const weightedList = inlierReports
    .map((r) => ({
      price: r.finalPriceWithTax || r.basePrice,
      weight: calculateFreshnessWeight(r.reportedAt),
    }))
    .sort((a, b) => a.price - b.price);

  const totalWeight = weightedList.reduce((acc, item) => acc + item.weight, 0);

  let cumulativeWeight = 0;
  let medianPrice = cleanPrices[Math.floor(cleanPrices.length / 2)];

  for (const item of weightedList) {
    cumulativeWeight += item.weight;
    if (cumulativeWeight >= totalWeight / 2) {
      medianPrice = item.price;
      break;
    }
  }

  const cashExpectedPrice = Math.round(medianPrice / (1 + standardGSTRate / 100));
  const gstInvoicePrice = Math.round(medianPrice);

  const mostRecentReport = inlierReports.reduce((latest, current) => {
    return new Date(current.reportedAt) > new Date(latest.reportedAt) ? current : latest;
  }, inlierReports[0]);

  const minutesAgo = Math.max(
    0,
    Math.floor((Date.now() - new Date(mostRecentReport.reportedAt).getTime()) / (1000 * 60))
  );

  const topFreshness = calculateFreshnessWeight(mostRecentReport.reportedAt);

  let confidenceGrade: ConfidenceGrade = "STALE";
  if (inlierReports.length >= 3 && topFreshness >= 0.6) {
    confidenceGrade = "HIGH";
  } else if (inlierReports.length >= 1 && topFreshness >= 0.3) {
    confidenceGrade = "MEDIUM";
  }

  return {
    itemId,
    marketZoneId,
    minVerifiedPrice: minClean,
    medianPrice,
    maxVerifiedPrice: maxClean,
    cashExpectedPrice,
    gstInvoicePrice,
    activeReportCount: inlierReports.length,
    confidenceGrade,
    freshnessPercentage: Math.round(topFreshness * 100),
    lastVerifiedMinutesAgo: minutesAgo,
    latestStockStatus: mostRecentReport.stockStatus,
  };
}
