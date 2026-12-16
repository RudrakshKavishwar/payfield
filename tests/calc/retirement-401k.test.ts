import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { retirement } from "../../lib/calc/retirement-401k";
// End-year cash flows: 100*1.1+1000+250=1360, then 1360*1.1+1375=2871.
it("grows pay and caps match", () => {
  const a = retirement(100, 10000, 10, 10, 50, 5, 10, 10, 2);
  expect(fixed(a.balance)).toBe("2871.00");
  expect(fixed(a.real)).toBe("2372.73");
});
// IRS regular employee limit, no catch-up. Employer contribution is separate.
it("flags excess", () => {
  const a = retirement(0, 200000, 0, 30, 100, 5, 0, 0, 1);
  expect(a.firstOver).toBe(1);
  expect(fixed(a.employee)).toBe("24500.00");
  expect(fixed(a.balance)).toBe("34500.00");
});
