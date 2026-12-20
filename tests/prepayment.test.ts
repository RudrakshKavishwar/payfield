import { expect, it } from "vitest";
import { initial } from "../lib/calc/fields";
import { calculate } from "../lib/calc/results";
import { compute } from "../lib/calc/in/ui";
it.each(["auto-loan", "mortgage", "student-loan-payoff"] as const)(
  "compares %s with the same scheduled payment",
  (slug) => {
    // At zero interest 1200/12=100 a month. Paying another 100 halves the term.
    const v = {
      ...initial(slug),
      price: "1200",
      trade: "0",
      down: "0",
      apr: "0",
      months: "12",
      years: "1",
      balance: "1200",
      extra: "100",
    };
    const r = calculate(slug, v, []).prepayment!;
    expect([r.months, r.width, r.saved]).toEqual([6, 50, "$0.00"]);
    expect(calculate(slug, { ...v, extra: "0" }, []).prepayment!.months).toBe(
      0,
    );
  },
);
it("caps an oversized EMI prepayment at the remaining balance", () => {
  // First month costs 1% of 1200. Prepay in full, leaving no future interest.
  const r = compute("emi", {
    kind: "home",
    principal: "1200",
    rate: "12",
    months: "12",
    fee: "100",
    extra: "2000",
    month: "1",
  }).prepayment!;
  expect(r.months).toBe(11);
  expect(r.after).toBe("₹12.00");
  expect(r.saved).toBe("₹67.42");
});
