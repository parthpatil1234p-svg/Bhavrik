/**
 * Bhavrik Freshness Decay Scoring Engine
 * Freshness decays exponentially: S = e^(-lambda * delta_hours)
 * Half-life lambda = 0.015 (approx ~46 hours half-life)
 * - Under 3 hours: ~95% freshness (Green pulse)
 * - 24 hours: ~70% freshness (Amber)
 * - 48 hours: ~48% freshness
 * - >7 days: <10% (Stale / Historical reference)
 */

export const DECAY_LAMBDA = 0.015;

/**
 * Calculates freshness weight [0.0 - 1.0] based on hours elapsed.
 */
export function calculateFreshnessWeight(reportedDate: string | Date, referenceDate: Date = new Date()): number {
  const reported = typeof reportedDate === "string" ? new Date(reportedDate) : reportedDate;
  const diffMs = Math.max(0, referenceDate.getTime() - reported.getTime());
  const diffHours = diffMs / (1000 * 60 * 60);

  const freshness = Math.exp(-DECAY_LAMBDA * diffHours);
  return Number(Math.max(0.01, Math.min(1.0, freshness)).toFixed(4));
}

/**
 * Returns a human-friendly freshness percentage and color label.
 */
export function getFreshnessBadge(freshnessScore: number): {
  percentage: number;
  label: string;
  colorClass: string;
} {
  const percentage = Math.round(freshnessScore * 100);

  if (percentage >= 85) {
    return {
      percentage,
      label: "Live Today • High Freshness",
      colorClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    };
  }

  if (percentage >= 50) {
    return {
      percentage,
      label: "Recent • Verified Yesterday",
      colorClass: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    };
  }

  return {
    percentage,
    label: "Stale • Check Shop First",
    colorClass: "bg-slate-500/10 text-slate-400 border-slate-500/30",
  };
}
