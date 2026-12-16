import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import { payoff } from "../../lib/calc/debt-payoff";
// Budget=80. Month one charges 1 interest on B. Snowball clears A and rolls 30 to B.
const debts = [
  { name: "A", balance: 50, apr: 0, minimum: 10 },
  { name: "B", balance: 100, apr: 12, minimum: 20 },
];
it("recycles minimums and extra within the month", () => {
  const a = payoff(debts, 50, "snowball"),
    b = payoff(debts, 50, "avalanche");
  expect(a.rows[0].payments.map(fixed)).toEqual(["50.00", "30.00"]);
  expect(a.months).toBe(2);
  expect(fixed(a.interest)).toBe("1.71");
  expect(fixed(b.interest)).toBe("1.31");
  expect(b.rows.at(-1)?.balance.eq(0)).toBe(true);
});
// At or below the $1 charge balance cannot decline.
it.each([0, 1])("rejects an inadequate payment %i", (minimum) =>
  expect(() => payoff([{ ...debts[1], minimum }], 0, "snowball")).toThrow(
    /interest/,
  ),
);
