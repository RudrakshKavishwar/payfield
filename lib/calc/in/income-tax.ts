import record from "../../../data/in/income-tax.json";
import {
  type Value,
  amount,
  d,
  D,
  pct,
  total,
  ageBand,
  check,
  floorZero,
} from "./money";
import { hraExemption, type Hra } from "./hra-exemption";
const rules = record.data;
export type Regime = "old" | "new";
export type Resident = {
  salary: Value;
  age: number;
  otherIncome?: Value;
  savingsInterest?: Value;
  timeInterest?: Value;
  hra?: Hra;
  professionalTax?: Value;
  section80C?: Value;
  healthFamily?: Value;
  familySenior?: boolean;
  healthParents?: Value;
  parentSenior?: boolean;
  npsExtra?: Value;
  homeInterest?: Value;
  homeCategory?: "qualifying" | "other";
};
function progressive(base: ReturnType<typeof d>, rows: number[][]) {
  return total(
    rows.map(([from, rate], i) =>
      floorZero(D.min(base, rows[i + 1]?.[0] ?? base).minus(from)).mul(
        pct(rate),
      ),
    ),
  );
}
export function residentTax(v: Resident, regime: Regime) {
  const band = ageBand(v.age, rules),
    plan = rules[regime],
    old = regime === "old",
    caps = rules.caps;
  const salary = amount(v.salary),
    savings = amount(v.savingsInterest ?? 0),
    interest = savings.plus(amount(v.timeInterest ?? 0));
  const gross = salary.plus(interest).plus(amount(v.otherIncome ?? 0));
  if (v.hra)
    check(
      amount(v.hra.salary).plus(amount(v.hra.received)).lte(salary),
      "HRA and qualifying salary must be included in gross salary",
    );
  const hra = old && v.hra ? hraExemption(v.hra).exempt : d(0);
  const standard = D.min(salary.minus(hra), plan.standard);
  const capped = (value: Value | undefined, cap: number) =>
    D.min(amount(value ?? 0), old ? cap : 0);
  const deductions = {
    hra,
    standard,
    professionalTax: old
      ? D.min(amount(v.professionalTax ?? 0), salary.minus(hra).minus(standard))
      : d(0),
    section80C: capped(v.section80C, caps.savings),
    family: capped(
      v.healthFamily,
      band || v.familySenior ? caps.seniorHealth : caps.health,
    ),
    parents: capped(
      v.healthParents,
      v.parentSenior ? caps.seniorHealth : caps.health,
    ),
    npsExtra: capped(v.npsExtra, caps.npsExtra),
    home: capped(
      v.homeInterest,
      v.homeCategory === "qualifying" ? caps.home : caps.homeOther,
    ),
    interest: capped(
      band ? interest : savings,
      band ? caps.seniorInterest : caps.savingsInterest,
    ),
  };
  const deduction = D.min(gross, total(Object.values(deductions))),
    taxable = gross.minus(deduction);
  const rows = old
    ? [[rules.old.first[band], rules.old.initialRate], ...plan.slabs]
    : plan.slabs;
  const basic = progressive(taxable, rows);
  const rebate = taxable.lte(plan.rebateLimit)
    ? D.min(plan.rebateMax, basic)
    : old
      ? d(0)
      : floorZero(basic.minus(taxable.minus(plan.rebateLimit)));
  const after = basic.minus(rebate);
  // At each surcharge boundary preserve tax including the preceding surcharge.
  const tier = plan.surcharge.findLastIndex(([from]) => taxable.gt(from));
  let surcharge = d(0),
    relief = d(0);
  if (tier >= 0) {
    const [boundary, rate] = plan.surcharge[tier];
    const prior = progressive(d(boundary), rows).mul(
      pct(plan.surcharge[tier - 1]?.[1] ?? 0).plus(1),
    );
    surcharge = after.mul(pct(rate));
    relief = floorZero(
      after.plus(surcharge).minus(prior).minus(taxable.minus(boundary)),
    );
  }
  const beforeCess = after.plus(surcharge).minus(relief),
    cess = beforeCess.mul(pct(rules.cess)),
    tax = beforeCess.plus(cess);
  return {
    regime,
    gross,
    deductions,
    deduction,
    taxable,
    basic,
    rebate,
    surcharge,
    relief,
    cess,
    tax,
    net: gross.minus(tax),
    effectiveRate: gross.isZero() ? d(0) : tax.div(gross),
  };
}
export function incomeTax(input: Resident) {
  const old = residentTax(input, "old"),
    modern = residentTax(input, "new");
  return {
    old,
    new: modern,
    cheaper: old.tax.eq(modern.tax)
      ? "equal"
      : old.tax.lt(modern.tax)
        ? "old"
        : "new",
    saving: old.tax.minus(modern.tax).abs(),
  };
}
