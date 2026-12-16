import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { compound } from "../../lib/calc/compound-interest";
// Python Decimal: 1000*1.005^120 +150*(1.005^120-1)/.005.
it("uses the monthly annuity formula", () =>
  expect(fixed(compound(1000, 150, 6, 12, 10, false).balance)).toBe(
    "26401.30",
  ));
// Each deposit earns one extra month. Zero interest just adds deposits.
it("supports beginning deposits and zero rate", () => {
  expect(fixed(compound(0, 100, 12, 12, 1, true).balance)).toBe("1280.93");
  expect(fixed(compound(20, 5, 0, 365, 1, false).balance)).toBe("80.00");
  expect(fixed(compound(100, 0, 10, 1, 2, false).balance)).toBe("121.00");
});
