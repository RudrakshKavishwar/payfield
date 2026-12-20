import { test, expect } from "vitest";
import { inflation, inflationResult } from "../lib/calc/inflation";
import { parseFacts } from "../lib/ai/guard";
import { explain } from "../lib/explain";
import { usd } from "../lib/calc/money";
import { inr } from "../lib/calc/in/money";
test("annual price growth and cash purchasing power are reciprocal", () => {
  // 121 × 1.1² = 146.41 and 121 / 1.1² = 100. No intermediate rounding.
  const r = inflation("121", "10", 2);
  expect(r.cost.toString()).toBe("146.41");
  expect(r.balances.map((x) => x.toNumber())).toEqual([121, 110, 100]);
  expect(r.loss.toNumber()).toBe(21);
  expect(r.increase.toNumber()).toBe(0.21);
});
test("mixed currencies cannot be explained as a single result", () => {
  const facts = explain("inflation", inflationResult(100, 5, 1, usd)).facts;
  facts.figures["Buying power lost"] = "₹4.76";
  expect(parseFacts(facts)).toBeNull();
});
test("flat prices and zero balance", () => {
  // At 0%, all 101 chart points retain the initial 15.35.
  expect(inflation("15.35", 0, 100).balances.every((b) => b.eq("15.35"))).toBe(
    true,
  );
  expect(inflation(0, 5, 1).cost.isZero()).toBe(true);
});
test("local formatting, including half-up cents", () => {
  // 100000 x 1.05 = 105000. 1 x 1.005 = 1.005, displayed as 1.01.
  expect(
    inflationResult(100000, 5, 1, inr).metrics[
      "Future cost of the same purchases"
    ],
  ).toBe("₹1,05,000.00");
  expect(
    inflationResult(1, "0.5", 1, usd).metrics[
      "Future cost of the same purchases"
    ],
  ).toBe("$1.01");
});
test("reject invalid inputs", () => {
  for (const [a, r, y] of [
    [-1, 5, 1],
    [10, -1, 1],
    [10, 101, 1],
    [10, 0, 0],
    [1, 1, 1.5],
    [10, 5, 101],
  ])
    expect(() => inflation(a, r, y)).toThrow();
});
