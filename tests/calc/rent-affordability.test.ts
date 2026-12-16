import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { rent } from "../../lib/calc/rent-affordability";
// 30% of 5k, half of 4k less 800, and 1800 x 36.
it("distinguishes gross, take-home and rent tests", () => {
  expect(Object.values(rent(60000, 4000, 800, 1800)).map(fixed)).toEqual([
    "1500.00",
    "1200.00",
    "64800.00",
  ]);
  expect(rent(0, 0, 10, 0).budget.isZero()).toBe(true);
});
