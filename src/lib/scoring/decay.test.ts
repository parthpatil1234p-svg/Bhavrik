import { describe, it, expect } from "vitest";
import { calculateFreshnessWeight, getFreshnessBadge } from "./decay";

describe("Bhavrik Freshness Decay Scoring", () => {
  it("assigns >90% freshness score to quotes reported within 4 hours", () => {
    const now = new Date();
    const twoHoursAgo = new Date(now.getTime() - 2 * 3600 * 1000);
    const score = calculateFreshnessWeight(twoHoursAgo, now);

    expect(score).toBeGreaterThanOrEqual(0.95);
    const badge = getFreshnessBadge(score);
    expect(badge.label).toContain("Live Today");
  });

  it("decays to ~70% after 24 hours", () => {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 3600 * 1000);
    const score = calculateFreshnessWeight(oneDayAgo, now);

    expect(score).toBeGreaterThanOrEqual(0.65);
    expect(score).toBeLessThanOrEqual(0.75);
    const badge = getFreshnessBadge(score);
    expect(badge.label).toContain("Yesterday");
  });

  it("decays to stale (<20%) after 10 days", () => {
    const now = new Date();
    const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 3600 * 1000);
    const score = calculateFreshnessWeight(tenDaysAgo, now);

    expect(score).toBeLessThan(0.25);
    const badge = getFreshnessBadge(score);
    expect(badge.label).toContain("Stale");
  });
});
