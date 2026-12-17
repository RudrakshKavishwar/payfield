import { expect, it } from "vitest";
import fc from "fast-check";
import {
  residentTax,
  incomeTax,
  type Regime,
} from "../../../lib/calc/in/income-tax";
import { inr } from "../../../lib/calc/in/money";
import { validateIndia } from "../../../lib/data/india";
import raw from "../../../data/in/income-tax.json";
// Ordinary income only (no salary deduction). Finance Act 2026 Sch I Part III,
// ITA ss 156 & 202. Independent expected rupees BEFORE 4% cess.
// Old: 250k*5% + 500k*20% =112500 at 1m. New: 20k+40k+60k+80k+100k at 2.4m.
// At each surcharge boundary add only the 1000 excess to preceding tax including surcharge.
const cases: [Regime, number, number, number][] = [
  ["old", 0, 35, 0],
  ["old", 250000, 35, 0],
  ["old", 500000, 35, 0],
  ["old", 500001, 35, 12500.2],
  ["old", 1000000, 35, 112500],
  ["old", 1000000, 60, 110000],
  ["old", 1000000, 80, 100000],
  ["old", 5000000, 35, 1312500],
  ["old", 5001000, 35, 1313500],
  ["old", 10001000, 35, 2812500 * 1.1 + 1000],
  ["old", 20001000, 35, 6684375 + 1000],
  ["old", 50001000, 35, 14812500 * 1.25 + 1000],
  ["new", 0, 35, 0],
  ["new", 400000, 35, 0],
  ["new", 800000, 35, 0],
  ["new", 1200000, 35, 0],
  ["new", 1200001, 35, 1],
  ["new", 1600000, 35, 120000],
  ["new", 2000000, 35, 200000],
  ["new", 2400000, 35, 300000],
  ["new", 5000000, 35, 1080000],
  ["new", 5001000, 35, 1081000],
  ["new", 10001000, 35, 2838000 + 1000],
  ["new", 20001000, 35, 6417000 + 1000],
  // Beyond five crore: new surcharge stays 25%, old reaches 37%.
  ["new", 60000000, 35, 17580000 * 1.25],
  ["old", 60000000, 35, 17812500 * 1.37],
];
it.each(cases)("%s income %i age %i", (regime, otherIncome, age, expected) => {
  const result = residentTax({ salary: 0, otherIncome, age }, regime);
  expect(result.tax.toNumber()).toBeCloseTo(expected * 1.04, 6);
});
it("compares capped deductions and standard amounts", () => {
  // ITA 19,22,123-126,153. Old caps 50+150+25+50+50+200+10 thousand, new 75.
  const result = incomeTax({
    salary: 1275000,
    age: 40,
    section80C: 300000,
    healthFamily: 60000,
    healthParents: 60000,
    parentSenior: true,
    npsExtra: 90000,
    homeInterest: 300000,
    homeCategory: "qualifying",
    savingsInterest: 20000,
  });
  expect(result.old.deduction.toNumber()).toBe(535000);
  expect(result.new.deduction.toNumber()).toBe(75000);
  expect(result.cheaper).toBe("new");
  expect(incomeTax({ salary: 1275000, age: 45 }).new.tax.toString()).toBe("0");
});
it.each(["new", "old"] as const)(
  "monotone %s liability and net bounded by gross",
  (regime) => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100000000 }),
        fc.integer({ min: 1, max: 100000 }),
        fc.integer({ min: 18, max: 95 }),
        (salary, step, age) => {
          const a = residentTax({ salary, age }, regime),
            b = residentTax({ salary: salary + step, age }, regime);
          return (
            a.tax.gte(0) &&
            b.tax.gte(a.tax) &&
            a.net.lte(a.gross) &&
            b.net.lte(b.gross)
          );
        },
      ),
      { numRuns: 500 },
    );
  },
);
it("groups INR and rejects nonofficial data or reversed slabs", () => {
  expect(inr("1234567.125")).toBe("₹12,34,567.13");
  expect(inr("-10000000")).toBe("-₹1,00,00,000.00");
  expect(() =>
    validateIndia("in/income-tax.json", {
      ...raw,
      source: "https://incometax.gov.in.example",
    }),
  ).toThrow();
  const copy = structuredClone(raw);
  copy.data.new.slabs.reverse();
  expect(() => validateIndia("in/income-tax.json", copy)).toThrow();
});

// ITA section 22(2)(b) and 153. Other borrowing and eligible senior deposits.
it("uses the lower home limit unless qualifying and caps senior deposit interest", () => {
  const r = incomeTax({
    age: 61,
    salary: 1000000,
    timeInterest: 120000,
    homeInterest: 90000,
  });
  expect(r.old.deductions.home.toNumber()).toBe(30000);
  expect(r.old.deductions.interest.toNumber()).toBe(50000);
  expect(r.new.deductions.home.toNumber()).toBe(0);
});
