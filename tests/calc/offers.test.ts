import { expect, it } from "vitest";
import { compareOffers, distribution } from "../../lib/calc/offers";
import { usOffer } from "../../lib/calc/us-offer";
import { indiaOffer } from "../../lib/calc/in/offer";
import { initial } from "../../lib/calc/fields";
import { calculate } from "../../lib/calc/results";
import { compute, forms } from "../../lib/calc/in/ui";
import { total } from "../../lib/calc/money";
// Reconcile the unrounded slices to gross pay and compare against the existing calculator output.
it("matches salary and hourly paychecks", () => {
  const base = initial("paycheck");
  for (const v of [
    base,
    {
      ...base,
      state: "CA",
      basis: "hourly",
      pay: "37.81",
      health: "83.19",
      retirement: "4.25",
    },
  ]) {
    const o = usOffer(v);
    expect(total(o.parts.map((p) => p[1])).eq(o.gross)).toBe(true);
    expect(distribution(o)[0].amount).toBe(
      calculate("paycheck", v, []).metrics["Annual net"],
    );
  }
  expect(distribution(usOffer({ ...base, pay: "0" }))).toEqual([]);
});
it("matches Indian CTC with both regimes, manual PT and PF", () => {
  const base = Object.fromEntries(
    forms["in-hand-salary"].map(([k, , x]) => [k, x]),
  );
  for (const v of [
    base,
    {
      ...base,
      regime: "Old",
      state: "Other",
      pt: "1130",
      cap: "No",
      savings: "25000",
      employer: "24600",
    },
  ]) {
    const o = indiaOffer(v);
    expect(total(o.parts.map((p) => p[1])).eq(o.gross)).toBe(true);
    expect(distribution(o)[0].amount).toBe(
      compute("in-hand-salary", v).items[1][1],
    );
  }
});
it("separates benefits from cash, swaps direction and rejects invalid costs", () => {
  // Identical pay. A spends 150 more per month, B retains 1800 more per year.
  const a = usOffer(initial("paycheck")),
    x = { cost: "1000", benefits: "5000" },
    y = { cost: "850", benefits: "0" };
  expect(compareOffers(a, a, x, y).summary).toContain("B leaves $150.00");
  expect(compareOffers(a, a, y, x).summary).toContain("A leaves $150.00");
  expect(compareOffers(a, a, x, x).summary).toContain("same cash");
  expect(() => compareOffers(a, a, { ...x, cost: "-1" }, y)).toThrow();
});
