import { describe, it, expect } from "vitest";
import { validatePriceBounds, filterIqrOutliers } from "./anomaly";

describe("Bhavrik Anomaly & Troll Rejection", () => {
  const typicalGpuMsrp = 28000;

  it("flags impossible troll prices (<₹100) as outliers", () => {
    const result = validatePriceBounds(1, typicalGpuMsrp);
    expect(result.isOutlier).toBe(true);
    expect(result.reason).toContain("minimum allowed threshold");
  });

  it("flags suspiciously low bait listings (<35% of market rate)", () => {
    const result = validatePriceBounds(5000, typicalGpuMsrp);
    expect(result.isOutlier).toBe(true);
    expect(result.reason).toContain("suspiciously low");
  });

  it("accepts competitive market quotes within healthy band", () => {
    const result = validatePriceBounds(26500, typicalGpuMsrp);
    expect(result.isOutlier).toBe(false);
  });

  it("filters severe statistical outliers using IQR", () => {
    const prices = [26500, 26800, 27000, 27100, 27200, 27500, 99999];
    const filtered = filterIqrOutliers(prices);
    expect(filtered).not.toContain(99999);
    expect(filtered.length).toBe(6);
  });
});
