import { contributions } from "../../../lib/calc/in/epf-gratuity";
import { expect, it } from "vitest";
import { hraExemption } from "../../../lib/calc/in/hra-exemption";
import {
  professionalTax,
  inHandSalary,
} from "../../../lib/calc/in/in-hand-salary";
import { emi } from "../../../lib/calc/in/emi";
import { sip } from "../../../lib/calc/in/sip";
import { deposits } from "../../../lib/calc/in/lumpsum-fd-rd";
import { gst } from "../../../lib/calc/in/gst";
import { epfGratuity, gratuity } from "../../../lib/calc/in/epf-gratuity";
import { ppf } from "../../../lib/calc/in/ppf";
it("applies all three HRA limits", () => {
  // IT Rules p244: lower of received, rent less 10k and 50k or 40k.
  const a = { salary: 100000, received: 55000, rent: 70000, metro: true };
  expect(hraExemption(a).exempt.toNumber()).toBe(50000);
  expect(hraExemption({ ...a, metro: false }).exempt.toNumber()).toBe(40000);
  expect(hraExemption({ ...a, rent: 9000 }).exempt.toNumber()).toBe(0);
  expect(hraExemption({ ...a, received: 5000 }).exempt.toNumber()).toBe(5000);
});
it("distinguishes PT salary limits and requires missing PT", () => {
  // Maharashtra Schedule I 11*200+300, Telangana Schedule first two taxable tiers.
  expect(
    professionalTax(25000, { state: "MH", category: "women" }).toNumber(),
  ).toBe(0);
  expect(
    professionalTax(25001, { state: "MH", category: "women" }).toNumber(),
  ).toBe(2500);
  expect(
    professionalTax(10000, { state: "MH", category: "men" }).toNumber(),
  ).toBe(2100);
  expect(professionalTax(20000, { state: "TG" }).toNumber()).toBe(1800);
  expect(professionalTax(20001, { state: "TG" }).toNumber()).toBe(2400);
  expect(() => professionalTax(50000, { state: "OTHER" })).toThrow();
  expect(
    professionalTax(50000, { state: "OTHER", annualProfessionalTax: 0 }).eq(0),
  ).toBe(true);
});
it("reconciles take-home and tax without deducting variable salary twice", () => {
  // EPFO 12% * 15k * 12 twice. CTC minus employer PF and 20k accrual = 1158400. Rebate wipes tax.
  const offer = {
    ctc: 1200000,
    age: 40,
    basicPercent: 40,
    hraPercent: 50,
    annualRent: 240000,
    metro: true,
    regime: "new" as const,
    capped: true,
    gratuityCost: 20000,
    variable: 100000,
    state: "MH",
    category: "men" as const,
  };
  const result = inHandSalary(offer);
  expect(
    result.annual.employee.eq(contributions(40000, true).employee.mul(12)),
  ).toBe(true);
  expect(result.annual.employer.toNumber()).toBe(21600);
  expect(result.annual.net.toNumber()).toBe(1134300);
  expect(result.monthly.toNumber()).toBe(94525);
  expect(
    result.rows.every((row) =>
      row.monthly.mul(12).minus(row.annual).abs().lt("1e-20"),
    ),
  ).toBe(true);
  // Old HRA = 240000 - 48000. Full employee PF = 480000*12%.
  const old = inHandSalary({
    ...offer,
    capped: false,
    employerPf: 30000,
    regime: "old",
  });
  expect(old.assessment.deductions.hra.toNumber()).toBe(192000);
  expect(old.assessment.deductions.section80C.toNumber()).toBe(57600);
  expect(() => inHandSalary({ ...offer, variable: 900000 })).toThrow();
});
it("discounts EMIs to principal and handles early closure", () => {
  // PV = payment times the sum of monthly discount factors.
  const loan = {
    kind: "home" as const,
    principal: 500000,
    months: 60,
    annualRate: 12,
    fee: 2000,
  };
  const r = emi(loan);
  expect(
    r.payment.toNumber() *
      Array.from({ length: 60 }, (_, i) => 1.01 ** (-i - 1)).reduce(
        (s, x) => s + x,
      ),
  ).toBeCloseTo(500000, 2);
  expect(r.totalInterest.toNumber()).toBeCloseTo(
    60 * r.payment.toNumber() - 500000,
    2,
  );
  expect(r.schedule.at(-1)?.balance.eq(0)).toBe(true);
  const early = emi({ ...loan, prepayments: { 1: 999999 } });
  expect(early.schedule.length).toBe(1);
  expect(early.total.toNumber()).toBe(507000);
  expect(emi({ ...loan, annualRate: 0, months: 10 }).payment.toNumber()).toBe(
    50000,
  );
});
it("sums beginning-month deposits and deflates the result", () => {
  // Year two is stepped by 10%. Compound each deposit independently to month 24.
  const r = sip({
    monthly: 1000,
    annualReturn: 12,
    years: 2,
    stepUp: 10,
    inflation: 5,
  });
  const value = Array.from(
    { length: 24 },
    (_, i) => (i < 12 ? 1000 : 1100) * 1.12 ** ((24 - i) / 12),
  ).reduce((a, b) => a + b);
  expect(r.invested.toNumber()).toBe(25200);
  expect(r.value.toNumber()).toBeCloseTo(value, 2);
  expect(r.real.toNumber()).toBeCloseTo(value / 1.05 ** 2, 2);
});
it("checks bank interest by year, including RD and senior thresholds", () => {
  // ITA s393. FD quarterly factor 1.02^4. RD compounds remaining months at quarterly equivalent.
  const x = {
    kind: "fd" as const,
    age: 59,
    years: 1,
    annualRate: 8,
    amount: 1000000,
  };
  expect(deposits(x).balance.toNumber()).toBeCloseTo(1000000 * 1.02 ** 4, 2);
  expect(deposits(x).tds).toBe(true);
  expect(deposits({ ...x, years: 2 }).schedule.map((row) => row.tds)).toEqual([
    true,
    false,
  ]);
  expect(deposits({ ...x, age: 60 }).tds).toBe(false);
  expect(deposits({ ...x, annualRate: 5, frequency: 1 }).tds).toBe(false);
  expect(deposits({ ...x, kind: "lumpsum" }).balance.toNumber()).toBe(1080000);
  expect(
    deposits({ ...x, kind: "rd", amount: 1000 }).balance.toNumber(),
  ).toBeCloseTo(
    Array.from({ length: 12 }, (_, i) => 1000 * 1.02 ** ((12 - i) / 3)).reduce(
      (a, b) => a + b,
    ),
    2,
  );
});
it("reverses GST and splits domestic components", () => {
  // CBIC illustration: 18% on 1000 = 90 + 90 or 180 IGST.
  const r = gst(1000, 18, false, false);
  expect([r.cgst, r.sgst, r.igst].map((x) => x.toNumber())).toEqual([
    90, 90, 0,
  ]);
  expect(gst(r.total, 18, true, true).igst.toNumber()).toBe(180);
});
it("requires an EPF rate and applies eligibility and the ceiling", () => {
  // Social Security Code s53. Six months exactly is discarded. 26000/26*15*5.
  expect(gratuity(26000, 59).toNumber()).toBe(0);
  expect(gratuity(26000, 66).toNumber()).toBe(75000);
  expect(gratuity(26000, 67).toNumber()).toBe(90000);
  expect(gratuity(1000000, 120).toNumber()).toBe(2000000);
  const v = {
    monthlyBasic: 10000,
    capped: true,
    epsMember: true,
    years: 1,
    lastMonthlyWage: 26000,
    serviceMonths: 60,
  };
  expect(() => epfGratuity(v)).toThrow();
  // 1200+1200-833 per month. Assumed 12% earns 1% for 66 monthly intervals.
  expect(
    epfGratuity({ ...v, interestPercent: 12 }).balance.toNumber(),
  ).toBeCloseTo(1567 * 12.66, 2);
});
it("checks PPF deposit limits and April cutoff", () => {
  // PPF Scheme rules 4-7. Early deposits earn 12 months, late deposits 11.
  expect(ppf(10000, 2).balance.toNumber()).toBeCloseTo(
    (10710 + 10000) * 1.071,
    2,
  );
  expect(ppf(10000, 1, 6).balance.toNumber()).toBeCloseTo(
    10000 + (710 * 11) / 12,
    2,
  );
  for (const x of [450, 501, 150050]) expect(() => ppf(x)).toThrow();
});

// Gujarat schedule 1(B): above Rs 12,000 only, Rs 200 per month.
it("checks Gujarat at the wage threshold", () => {
  expect(professionalTax(12000, { state: "GJ" }).eq(0)).toBe(true);
  expect(professionalTax(12001, { state: "GJ" }).eq(2400)).toBe(true);
});
