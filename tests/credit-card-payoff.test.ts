import { describe, expect, it } from "vitest";
import { creditCardPayoff } from "../lib/calc/credit-card-payoff";

describe("credit card payoff", () => {
  it("compares zero-interest payments and payoff dates", () => {
    // 1,000 / 100 = 10 monthly payments; 1,000 / 150 rounds up to 7.
    const result = creditCardPayoff("1000", "0", "100", "50", "2027-01");
    expect(result.baseline.months).toBe(10);
    expect(result.baseline.date).toBe("2027-10");
    expect(result.accelerated.months).toBe(7);
    expect(result.accelerated.date).toBe("2027-07");
    expect(result.monthsSaved).toBe(3);
    expect(result.interestSaved?.toString()).toBe("0");
  });
  it("computes monthly interest and flags payments below interest", () => {
    // At 12% APR, 100 accrues 1 in month one, leaving 51 after a 50 payment.
    // Month two adds 0.51 and month three adds 0.0151, totaling 1.5251.
    const result = creditCardPayoff("100", "12", "50", "50", "2027-01");
    expect(result.baseline.interest?.toString()).toBe("1.5251");
    expect(result.accelerated.interest?.toString()).toBe("1.01");
    const low = creditCardPayoff("1000", "24", "20", "10", "2027-01");
    expect(low.baseline.error).toContain("must exceed monthly interest");
    expect(low.accelerated.months).not.toBeNull();
  });
  it("handles zero balance and rejects missing dates", () => {
    expect(
      creditCardPayoff("0", "0", "0", "0", "2027-01").baseline.months,
    ).toBe(0);
    expect(() => creditCardPayoff("100", "12", "50", "0", "")).toThrow();
  });
});
