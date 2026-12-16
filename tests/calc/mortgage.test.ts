import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { mortgage } from "../../lib/calc/mortgage";
// Python Decimal precision 65: i=.065/12, M=320000*i/(1-(1+i)^-360), interest=360M-320000.
it("matches a closed form and includes escrow without PMI at 20%", () => {
  const a = mortgage(400000, 80000, 6.5, 30, 1.2, 1200, 75, 1, 0, "2026-01");
  expect(fixed(a.payment)).toBe("2022.62");
  expect(fixed(a.interest)).toBe("408142.36");
  expect(fixed(a.first)).toBe("2597.62");
  expect(a.payoff).toBe("2055-12");
  expect(a.rows.at(-1)?.balance.isZero()).toBe(true);
});
// 900 financed, 75 scheduled plus 25 extra, first month's PMI = 900*.012/12.
it("drops PMI at target and shortens zero-interest term", () => {
  const a = mortgage(1000, 100, 0, 1, 0, 0, 0, 1.2, 25, "2026-11");
  expect(fixed(a.pmi)).toBe("0.90");
  expect(a.rows[1].pmi.isZero()).toBe(true);
  expect(a.payoff).toBe("2027-07");
  expect(() => mortgage(100, 200, 1, 1, 0, 0, 0, 0, 0, "2026-01")).toThrow();
});
