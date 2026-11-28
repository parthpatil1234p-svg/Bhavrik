import { PriceReport, ComputedPriceBand, ConfidenceGrade } from "@/types";
import { calculateFreshnessWeight } from "./decay";
import { filterIqrOutliers } from "./anomaly";

/**
 * Computes the Ground Truth Price Corridor (भाव) from verified reports.
 */
export function computePriceCorridor(
  itemId: string,
  marketZoneId: string,
  reports: PriceReport[],
  standardGSTRate: number = 18.0
): ComputedPriceBand {
  // 1. Filter out flagged troll/outlier reports
  const validReports = reports.filter((r) => !r.isOutlier && r.itemId === itemId && r.marketZoneId === marketZoneId);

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
    };
  }

  // 2. Extract final normalized price (with tax if invoiced, or base price)
  const normalizedPrices = validReports.map((r) => r.finalPriceWithTax || r.basePrice);
  const cleanPrices = filterIqrOutliers(normalizedPrices);

  // 3. Compute weighted median using freshness scores
  const weightedList: { price: number; weight: number }[] = validReports
    .map((r) => ({
      price: r.finalPriceWithTax || r.basePrice,
      weight: calculateFreshnessWeight(r.reportedAt),
    }))
    .sort((a, b) => a.price - b.price);

  let totalWeight = 0;
  for (const item of weightedList) {
    totalWeight += item.weight;
  }

  let cumulativeWeight = 0;
  let medianPrice = cleanPrices[Math.floor(cleanPrices.length / 2)];

  for (const item of weightedList) {
    cumulativeWeight += item.weight;
    if (cumulativeWeight >= totalWeight / 2) {
      medianPrice = item.price;
      break;
    }
  }

  const minVerifiedPrice = Math.min(...cleanPrices);
  const maxVerifiedPrice = Math.max(...cleanPrices);

  // 4. Calculate cash (pre-tax quote) vs GST Invoice total
  const cashExpectedPrice = Math.round(medianPrice / (1 + standardGSTRate / 100));
  const gstInvoicePrice = Math.round(medianPrice);

  // 5. Determine Confidence Grade
  // High: 3+ reports, most recent < 24h
  // Medium: 1-2 reports, recent < 72h
  // Stale: older than 7 days
  const mostRecentReport = validReports.reduce((latest, current) => {
    return new Date(current.reportedAt) > new Date(latest.reportedAt) ? current : latest;
  }, validReports[0]);

  const minutesAgo = Math.max(
    0,
    Math.floor((Date.now() - new Date(mostRecentReport.reportedAt).getTime()) / (1000 * 60))
  );

  const topFreshness = calculateFreshnessWeight(mostRecentReport.reportedAt);

  let confidenceGrade: ConfidenceGrade = "STALE";
  if (validReports.length >= 3 && topFreshness >= 0.6) {
    confidenceGrade = "HIGH";
  } else if (validReports.length >= 1 && topFreshness >= 0.3) {
    confidenceGrade = "MEDIUM";
  }

  return {
    itemId,
    marketZoneId,
    minVerifiedPrice,
    medianPrice,
    maxVerifiedPrice,
    cashExpectedPrice,
    gstInvoicePrice,
    activeReportCount: validReports.length,
    confidenceGrade,
    freshnessPercentage: Math.round(topFreshness * 100),
    lastVerifiedMinutesAgo: minutesAgo,
  };
}
