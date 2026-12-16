import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { usd, percent, positive } from "../../lib/calc/money";
// Half a cent rounds away from zero in either direction.
it("uses exact half-up at presentation", () => {
  expect(fixed("-1.005")).toBe("-1.01");
  expect(usd("1234567.125")).toBe("$1,234,567.13");
  expect(percent(".12345")).toBe("12.35%");
  expect(() => positive(-1)).toThrow();
});

// Display-only check: less than half a cent must not produce negative zero.
it("normalizes negative sub-cent amounts", () => {
  expect(fixed("-0.004")).toBe("0.00");
  expect(fixed("-0.005")).toBe("-0.01");
});
