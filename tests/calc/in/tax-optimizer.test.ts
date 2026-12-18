import { it, expect } from "vitest";
import fc from "fast-check";
import data from "../../../data/in/income-tax.json";
import { residentTax } from "../../../lib/calc/in/income-tax";
import { d, D } from "../../../lib/calc/in/money";
import {
  available,
  optimize,
  keys,
  type Scenario,
} from "../../../lib/calc/in/tax-optimizer";
import {
  comparison,
  defaults,
  grouped,
} from "../../../lib/calc/in/tax-optimizer-view";
import { explain } from "../../../lib/explain";
import { parseFacts } from "../../../lib/ai/guard";
const rules = data.data,
  caps = rules.caps;
const ages = [35, rules.senior, rules.superSenior];
// Exhaustive reference. Independently enumerate zero, half and full room in
// each of the five expense categories. Interest is either all earned or all
// unclaimed, with gross unchanged. The statutory engine clamps each claim.
// Compare every candidate's liability and keep the smallest of the two plans.
function brute(salary: number, age: number) {
  const fixed = {
    salary,
    age,
    homeCategory: "qualifying" as const,
    parentSenior: true,
  };
  const interest = caps.savingsInterest;
  const modern = residentTax(
    { ...fixed, savingsInterest: interest },
    "new",
  ).tax;
  let old = d(Infinity);
  const levels = (n: number) => [0, n / 2, n];
  for (const section80C of levels(caps.savings))
    for (const healthFamily of levels(caps.seniorHealth))
      for (const healthParents of levels(caps.seniorHealth))
        for (const npsExtra of levels(caps.npsExtra))
          for (const homeInterest of levels(caps.home))
            for (const savingsInterest of [0, interest]) {
              const result = residentTax(
                {
                  ...fixed,
                  section80C,
                  healthFamily,
                  healthParents,
                  npsExtra,
                  homeInterest,
                  savingsInterest,
                  otherIncome: interest - savingsInterest,
                },
                "old",
              );
              old = D.min(old, result.tax);
            }
  return { old, modern };
}
// Ten salaries per age band. Include zero salary, both rebate edges,
// regular brackets and a salary immediately above every old surcharge band.
const salaries = [
  0,
  rules.old.rebateLimit,
  rules.old.rebateLimit + rules.old.standard + 1,
  rules.new.rebateLimit,
  rules.new.rebateLimit + rules.new.standard + 1,
  1800000,
  ...rules.old.surcharge.map(([x]) => x + rules.old.standard + 1),
];
it.each(ages.flatMap((age) => salaries.map((salary) => ({ age, salary }))))(
  "matches brute force at $salary, age $age",
  ({ age, salary }) => {
    const result = optimize({
      salary,
      age,
      parentSenior: true,
      homeCategory: "qualifying",
      savingsInterest: caps.savingsInterest,
      room: Object.fromEntries(keys.map((k) => [k, 1000000])),
    });
    const expected = brute(salary, age);
    expect(result.old.tax.eq(expected.old)).toBe(true);
    expect(result.modern.tax.eq(expected.modern)).toBe(true);
    expect(result.minimum.eq(D.min(expected.old, expected.modern))).toBe(true);
  },
);
// At the rebate limit salary = limit + automatic deduction. Add one rupee
// to taxable income, then remove it with a claim in the old regime. New
// regime rebate relief limits the increase before cess to the excess.
it.each(["old", "new"] as const)(
  "checks %s rebate and surcharge relief boundaries",
  (regime) => {
    const plan = rules[regime];
    const run = (base: number) => {
      const r = optimize({ age: 35, salary: base + plan.standard });
      return regime === "old" ? r.old : r.modern;
    };
    expect(run(plan.rebateLimit).tax.isZero()).toBe(true);
    expect(run(plan.rebateLimit - 1).tax.isZero()).toBe(true);
    const above = run(plan.rebateLimit + 1);
    expect(above.tax.gt(0)).toBe(true);
    if (regime === "old")
      expect(
        optimize({
          age: 35,
          salary: plan.rebateLimit + plan.standard + 1,
          room: { section80C: 1 },
        }).old.tax.isZero(),
      ).toBe(true);
    else expect(above.tax.minus(above.cess).eq(1)).toBe(true);
    // At the exact threshold the lower surcharge applies. One rupee beyond
    // it, relief restricts the pre-cess increase to that same rupee.
    for (const [x] of plan.surcharge) {
      const at = run(x),
        next = run(x + 1);
      expect(at.relief.isZero()).toBe(true);
      expect(next.relief.gt(0)).toBe(true);
      expect(next.tax.minus(next.cess).minus(at.tax.minus(at.cess)).eq(1)).toBe(
        true,
      );
    }
  },
);
// For a synthetic salary with a confirmed allowance, move one paisa below
// the returned crossing. Old must stop winning while new remains fixed.
it("finds the first strict crossing without moving income", () => {
  const input = {
    salary: 1500000,
    age: 35,
    hra: { salary: 850000, received: 425000, rent: 510000, metro: true },
    room: { section80C: caps.savings },
  };
  const r = optimize(input);
  const extra = r.breakEven!.additional;
  expect(extra.gt(0)).toBe(true);
  expect(
    optimize({
      ...input,
      room: { section80C: extra.minus(".01") },
    }).old.tax.gte(r.modern.tax),
  ).toBe(true);
  expect(optimize({ ...input, room: { section80C: extra } }).bestRegime).toBe(
    "old",
  );
  expect(r.evaluations).toBeLessThanOrEqual(70);
  expect(
    optimize({
      ...input,
      claimed: { section80C: extra },
    }).breakEven?.additional.isZero(),
  ).toBe(true);
});
// Empty income produces no tax. A missing cap disables the deduction.
it("keeps ties, null caps and overclaims explicit", () => {
  const v = {
    salary: 0,
    age: rules.superSenior,
    claimed: { section80C: 1000000 },
    room: { section80C: 1000 },
  };
  const r = optimize(v);
  expect(r.bestRegime).toBe("equal");
  expect(r.breakEven).toBeNull();
  expect(r.minimum.isZero()).toBe(true);
  expect(r.claims.section80C.eq(caps.savings)).toBe(true);
  const row = available(v, { ...caps, savings: null })[0];
  expect(row.excluded && row.room.isZero() && row.claimed.isZero()).toBe(true);
});
// Select random subsets of each available increment. Direct tax on that
// feasible subset cannot beat the optimum. Raise salary with all else fixed.
it("preserves feasibility and monotonicity", () => {
  const money = fc.integer({ min: 0, max: 300000 });
  const amounts = fc.record({
    section80C: money,
    healthFamily: money,
    healthParents: money,
    npsExtra: money,
    homeInterest: money,
    interest: money,
  });
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 80000000 }),
      fc.constantFrom(...ages),
      amounts,
      amounts,
      amounts,
      money,
      money,
      fc.boolean(),
      fc.boolean(),
      (
        salary,
        age,
        claimed,
        room,
        choice,
        savingsInterest,
        timeInterest,
        parentSenior,
        familySenior,
      ) => {
        const v: Scenario = {
          age,
          salary,
          claimed,
          room,
          savingsInterest,
          timeInterest,
          familySenior,
          parentSenior,
        };
        const r = optimize(v);
        const candidate = Object.fromEntries(
          r.ranking.map((row) => {
            expect(r.claims[row.key].lte(row.cap)).toBe(true);
            expect(row.claimed.plus(row.room).lte(row.cap)).toBe(true);
            return [
              row.key,
              row.claimed.plus(D.min(row.room, choice[row.key])),
            ];
          }),
        );
        const { interest, ...deductions } = candidate;
        const feasible = residentTax(
          {
            salary,
            age,
            parentSenior,
            familySenior,
            ...deductions,
            savingsInterest: interest,
            otherIncome: d(savingsInterest).plus(timeInterest).minus(interest),
          },
          "old",
        );
        expect(r.old.tax.lte(feasible.tax)).toBe(true);
        expect(r.minimum.eq(D.min(r.old.tax, r.modern.tax))).toBe(true);
        expect(r.taxSaved.gte(0)).toBe(true);
        const higher = optimize({ ...v, salary: salary + 1 });
        expect(
          higher.minimum.gte(r.minimum) &&
            higher.old.tax.gte(r.old.tax) &&
            higher.modern.tax.gte(r.modern.tax),
        ).toBe(true);
      },
    ),
    { numRuns: 120, seed: 852 },
  );
});
// The display view must use the engine's formatted money, with no invented facts.
it("provides grouped INR and valid explanation facts", () => {
  const result = comparison(defaults);
  expect(grouped("12345678.01")).toBe("1,23,45,678.01");
  const { text, facts } = explain("tax-saving-optimizer", result.output);
  expect(parseFacts(facts)).toEqual(facts);
  for (const amount of Object.values(facts.figures))
    expect(text).toContain(amount);
});
