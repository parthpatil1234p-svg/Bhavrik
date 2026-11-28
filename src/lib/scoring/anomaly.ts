/**
 * Bhavrik Anomaly & Troll Rejection Engine
 * Prevents fraudulent/joke reports (e.g., ₹1 or ₹9,99,999) from skewing local price bands.
 */

export interface OutlierValidationResult {
  isOutlier: boolean;
  reason?: string;
  clampedPrice: number;
}

/**
 * Validates a single price against hard bounds and reference baseline.
 */
export function validatePriceBounds(
  price: number,
  typicalBaseline: number
): OutlierValidationResult {
  if (price < 100) {
    return {
      isOutlier: true,
      reason: "Price is below minimum allowed threshold (₹100). Likely a troll entry.",
      clampedPrice: price,
    };
  }

  if (price > 1000000) {
    return {
      isOutlier: true,
      reason: "Price exceeds realistic hardware upper bound (₹10,00,000).",
      clampedPrice: price,
    };
  }

  if (typicalBaseline > 0) {
    const minThreshold = typicalBaseline * 0.35; // Cannot be lower than 35% of baseline (e.g. ₹9k for ₹27k GPU)
    const maxThreshold = typicalBaseline * 2.2;  // Cannot exceed 220% of baseline

    if (price < minThreshold) {
      return {
        isOutlier: true,
        reason: `Price ₹${price} is suspiciously low compared to market rate (₹${typicalBaseline}). Suspected bait or used/damaged part.`,
        clampedPrice: price,
      };
    }

    if (price > maxThreshold) {
      return {
        isOutlier: true,
        reason: `Price ₹${price} significantly exceeds typical market price (₹${typicalBaseline}).`,
        clampedPrice: price,
      };
    }
  }

  return {
    isOutlier: false,
    clampedPrice: price,
  };
}

/**
 * Filter an array of numbers using Interquartile Range (IQR).
 */
export function filterIqrOutliers(prices: number[]): number[] {
  if (prices.length < 4) {
    return prices;
  }

  const sorted = [...prices].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;

  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;

  return sorted.filter((p) => p >= lowerBound && p <= upperBound);
}
