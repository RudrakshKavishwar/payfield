import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { compare } from "../../lib/calc/salary-after-tax-by-state";
// Texas wage tax is zero. A missing input may never outrank a computed net.
it("sorts known values, preserves all 51 jurisdictions and separates missing data", () => {
  const input = {
    pay: 75000,
    frequency: "monthly",
    hourly: false,
    hours: 40,
    retirement: 0,
    asPercent: true,
    other: 0,
    health: 0,
    credit: 0,
    dependents: 0,
    status: "single",
  } as const;
  const rows = compare(input, "net", false);
  expect(rows).toHaveLength(51);
  expect(fixed(rows.find((r) => r.code === "TX")!.tax!)).toBe("0.00");
  expect(rows[0].net?.gt(rows.find((r) => r.code === "NC")!.net!)).toBe(true);
  expect(compare(input, "name", true)[0].name).toBe("Alabama");
  expect(compare(input, "tax", true)[0].tax?.eq(0)).toBe(true);
});
