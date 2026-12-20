import { describe, expect, it } from "vitest";
import { emergencyFund } from "../lib/calc/emergency-fund";

describe("emergency fund", () => {
  it("calculates a goal and rounds the time up to a whole month", () => {
    // 3,000 × 6 = 18,000, less 1,000 saved leaves 17,000; 17,000 / 600 rounds up to 29.
    const result = emergencyFund("3000", 6, "1000", "600");
    expect(result.target.toString()).toBe("18000");
    expect(result.remaining.toString()).toBe("17000");
    expect(result.monthsToGoal).toBe(29);
  });
  it("handles a completed goal and no monthly contributions", () => {
    expect(emergencyFund("100", 3, "400", "0").monthsToGoal).toBe(0);
    expect(emergencyFund("100", 3, "0", "0").monthsToGoal).toBeNull();
  });
  it("rejects invalid inputs", () => {
    expect(() => emergencyFund("-1", 3, "0", "1")).toThrow();
    expect(() => emergencyFund("100", 1.5, "0", "1")).toThrow();
  });
});
