import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { salaryHourly } from "../../lib/calc/salary-hourly";
// 25 x 40 x 52 = 52000. Workday = 8 hours.
it("converts both directions", () => {
  expect(fixed(salaryHourly(25, true, 40, 52).annual)).toBe("52000.00");
  expect(fixed(salaryHourly(52000, false, 40, 52).daily)).toBe("200.00");
  expect(() => salaryHourly(0, false, 0, 52)).toThrow();
});
