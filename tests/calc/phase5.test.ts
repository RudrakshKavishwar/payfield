import { it, expect } from "vitest";
import Decimal from "decimal.js";
import { mortgage } from "../../lib/calc/mortgage";
import { auto } from "../../lib/calc/auto-loan";
import { compound } from "../../lib/calc/compound-interest";
import { salaryHourly } from "../../lib/calc/salary-hourly";
import { retirement } from "../../lib/calc/retirement-401k";
import { payoff } from "../../lib/calc/debt-payoff";
import { rent } from "../../lib/calc/rent-affordability";
import { living, metros } from "../../lib/calc/cost-of-living";
import { paycheck, type Pay } from "../../lib/calc/paycheck";
const Q = Decimal.clone({ precision: 45 });
const q = (x: Decimal.Value) => new Q(x);
// Independent discounted cash flows: principal equals sum of each discounted
// payment. Count months from the start of December, including year rollover.
it.each([0, 6, 12])(
  "reconciles both loan engines by present value at %s percent",
  (apr) => {
    const home = mortgage(
      240000,
      36000,
      apr,
      15,
      1,
      1200,
      60,
      1,
      135,
      "2026-12",
    );
    const car = auto(28000, 3000, 1500, 8, 350, apr, 60, "2026-12", true);
    expect(car.principal.eq(25850)).toBe(true);
    expect(home.first.minus(home.rows[0].payment).eq(530)).toBe(true);
    for (const plan of [home, car]) {
      const factor = q(1).plus(q(apr).div(1200));
      const pv = plan.rows.reduce(
        (v, r, i) => v.plus(q(r.payment.toString()).div(factor.pow(i + 1))),
        q(0),
      );
      expect(pv.toFixed(2)).toBe(plan.principal.toFixed(2));
      expect(plan.rows[1].month).toBe("2027-01");
      expect(plan.rows.at(-1)?.balance.isZero()).toBe(true);
      expect(
        plan.rows
          .reduce((v, r) => v.plus(r.payment.toString()), q(0))
          .minus(plan.principal.toString())
          .minus(plan.interest.toString())
          .abs()
          .lt("0.0000000001"),
      ).toBe(true);
    }
    expect(
      home.rows
        .filter((r) => r.opening.lte(192000))
        .every((r) => r.pmi.isZero()),
    ).toBe(true);
  },
);
// JS extended ISO years must never be truncated to a false payoff date.
it("rejects an unrepresentable payoff month", () =>
  expect(() => auto(1000, 0, 0, 0, 0, 0, 12, "9999-12", false)).toThrow(
    /year/,
  ));
// Synthetic 37.5 h x 48 weeks x $32.25, 4 paid days, annual divided by 12.
it("round trips seasonal pay and a compressed workweek", () => {
  const a = salaryHourly("32.25", true, "37.5", 48, 4);
  expect(a.annual.eq(58050)).toBe(true);
  expect(a.daily.eq("302.34375")).toBe(true);
  expect(salaryHourly(58050, false, "37.5", 48, 4).hourly.eq("32.25")).toBe(
    true,
  );
  expect(a.monthly.eq("4837.50")).toBe(true);
});
// 30 percent of 6,000, half of 4,200 less 1,300, three times 1,895 for twelve months.
it("separates gross, take-home and landlord rent tests", () => {
  const a = rent(72000, 4200, 1300, 1895);
  expect(
    [a.traditional, a.budget, a.required].map((x) => x.toString()),
  ).toEqual(["1800", "800", "68220"]);
  expect(rent(72000, 4200, 2500, 1895).budget.isZero()).toBe(true);
});
// Compare an explicit sum of independently grown deposits against the annuity formula.
it.each([1, 2, 4, 12, 365])(
  "sums monthly cash flows with frequency %s",
  (frequency) => {
    for (const begin of [true, false]) {
      const f = q(".0725").div(frequency).plus(1).pow(q(frequency).div(12));
      let expected = q(475).mul(f.pow(36));
      for (let m = 0; m < 36; m++)
        expected = expected.plus(f.pow(m + Number(begin)).mul(70));
      expect(
        compound(475, 70, "7.25", frequency, 3, begin).balance.toFixed(2),
      ).toBe(expected.toFixed(2));
    }
  },
);
// IRS regular 2026 limit. $24k in year one, then $24,500. Match half
// of the first 5% of salary. Apply investment return before year-end funding.
it("caps the second deposit and discounts to current dollars", () => {
  const r = retirement(1000, 120000, 10, 20, 50, 5, 5, 2, 2);
  const target = q(28050).mul("1.05").plus(27800);
  expect(r.firstOver).toBe(2);
  expect(r.balance.eq(target)).toBe(true);
  expect(r.real.toFixed(2)).toBe(target.div("1.0404").toFixed(2));
});
// Independent monthly budget $160. Snowball spends $137.50 on the smaller
// loan, avalanche spends $10. The high-rate loan accrues $10 initially.
it.each(["avalanche", "snowball"] as const)(
  "conserves principal plus interest for %s",
  (strategy) => {
    const r = payoff(
      [
        { name: "low", balance: "137.50", minimum: 10, apr: 0 },
        { name: "high", balance: 500, minimum: 20, apr: 24 },
      ],
      130,
      strategy,
    );
    expect(
      r.rows[0].payments[0].eq(strategy === "snowball" ? "137.5" : 10),
    ).toBe(true);
    let owed = q("637.50");
    for (const row of r.rows) {
      const spent = row.payments.reduce((a, x) => a.plus(x.toString()), q(0));
      expect(spent.lte(160)).toBe(true);
      owed = owed.plus(row.interest.toString()).minus(spent);
      expect(owed.toFixed(2)).toBe(row.balance.toFixed(2));
    }
    expect(owed.abs().lt("1e-30")).toBe(true);
  },
);
// BEA MARPP. One thousand times the origin index must map to one thousand
// times each destination index. Also reconcile every category by cross product.
it("cross-checks every metro against one common origin", () => {
  const a = metros[0];
  for (const b of metros) {
    const v = living(q(a.rppIndex!).mul(1000), a.slug, b.slug);
    expect(v.salary.toFixed(2)).toBe(q(b.rppIndex!).mul(1000).toFixed(2));
    for (const x of v.categories)
      expect(x.ratio.mul(x.from).toFixed(6)).toBe(q(x.to).toFixed(6));
  }
});
const run = (
  state: string,
  pay: Decimal.Value,
  status: Pay["status"] = "single",
  dependents = 0,
) =>
  paycheck({
    pay,
    state,
    status,
    dependents,
    frequency: "monthly",
    hours: 40,
    hourly: false,
    credit: 0,
    asPercent: false,
    retirement: 0,
    other: 0,
    health: 0,
  });
// IL exemption cutoff, NJ filing threshold inclusive, VA exclusive.
// RI 1040ES first step retains 80% of 11,200 + 5,250. SC H4216 midpoint
// retains half the 15,000 deduction. M1 A: 3% of 93,400 plus 10% of 1,000.
it.each([
  ["IL", 250000, "247075"],
  ["IL", "250000.01", "250000.01"],
  ["RI", 261001, "247841"],
  ["RI", 290801, "290801"],
  ["SC", 67500, "60000"],
  ["SC", 95000, "95000"],
  ["MN", 338800, "326402"],
  ["MN", 1110000, "1106940"],
  // ME worksheets 6a and 6b. Half the deduction then half the exemption.
  ["ME", 139750, "126600"],
  ["ME", 403500, "400850"],
  // OR 316.695: first reduction and total elimination of the subtraction.
  ["OR", 125000, "115100"],
  ["OR", 145000, "142100"],
] as const)("%s allowance at %s", (state, pay, base) =>
  expect(run(state, pay).base?.eq(base)).toBe(true),
);
it.each([
  ["NJ", 10000],
  ["VA", 11949],
] as const)("handles %s filing threshold", (state, pay) => {
  expect(run(state, pay).annual.stateTax.isZero()).toBe(true);
  expect(run(state, pay + 1).annual.stateTax.isPositive()).toBe(true);
  expect(run(state, pay + 1).annual.stateTax.gt(0)).toBe(true);
});
// NY IT-2105 worksheet 7 at full recovery, then worksheet 8. CT Table C
// first increment adds 25 plus tax on a dollar at 5.5%.
it("computes tax recapture and add-backs", () => {
  expect(run("NY", 160000).annual.stateTax.eq(8968)).toBe(true);
  expect(run("NY", 25000001).annual.stateTax.eq(q(24992001).mul(".109"))).toBe(
    true,
  );
  expect(
    run("CT", 56501)
      .annual.stateTax.minus(run("CT", 56500).annual.stateTax)
      .eq("25.055"),
  ).toBe(true);
});
