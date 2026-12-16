import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { auto } from "../../lib/calc/auto-loan";
// Python Decimal: (30000-5000)*1.06+250-1000=25750. i=.054/12. M=P*i/(1-(1+i)^-60).
it("taxes after trade when selected", () => {
  const a = auto(30000, 5000, 1000, 6, 250, 5.4, 60, "2026-12", true);
  expect(fixed(a.payment)).toBe("490.67");
  expect(fixed(a.interest)).toBe("3690.04");
});
// (10000 + 500 - 1500)/12
it("can tax before trade and handle zero rate", () => {
  expect(
    fixed(auto(10000, 1500, 0, 5, 0, 0, 12, "2026-01", false).payment),
  ).toBe("750.00");
});
