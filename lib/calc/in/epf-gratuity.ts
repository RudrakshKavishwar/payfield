import employment from "../../../data/in/employment.json";
import { amount, D, d, pct, check, count, type Value } from "./money";
const pf = employment.data;
export function contributions(
  basic: Value,
  capped: boolean,
  employer?: Value,
  months: 1 | 12 = 1,
) {
  const wage = amount(basic),
    base = capped ? D.min(wage, d(pf.wageCeiling).mul(months)) : wage;
  return {
    employee: base.mul(pct(pf.employee)),
    employer:
      employer === undefined ? base.mul(pct(pf.employer)) : amount(employer),
  };
}
export function gratuity(lastMonthlyWage: Value, serviceMonths: number) {
  const g = pf.gratuity;
  check(
    Number.isInteger(serviceMonths) && serviceMonths >= 0,
    "Invalid service months",
  );
  const years =
    serviceMonths < g.minYears * 12
      ? 0
      : Math.floor(serviceMonths / 12) +
        Number(serviceMonths % 12 > g.afterMonths);
  return D.min(
    g.ceiling,
    amount(lastMonthlyWage).mul(g.days).mul(years).div(g.divisor),
  );
}
export function epfGratuity(v: {
  monthlyBasic: Value;
  capped: boolean;
  epsMember: boolean;
  employerMonthly?: Value;
  opening?: Value;
  years: number;
  interestPercent?: Value;
  lastMonthlyWage: Value;
  serviceMonths: number;
}) {
  const interest = pf.epfInterest ?? v.interestPercent;
  check(interest != null, "Enter an EPF projection rate");
  const rate = pct(interest),
    { employee, employer } = contributions(
      v.monthlyBasic,
      v.capped,
      v.employerMonthly,
    );
  const pension = v.epsMember
    ? D.min(pf.wageCeiling, v.monthlyBasic).mul(pct(pf.pension))
    : d(0);
  check(employer.gte(pension), "Employer contribution below pension share");
  const monthly = employee.plus(employer).minus(pension);
  let balance = amount(v.opening ?? 0);
  const schedule = Array.from({ length: count(v.years) }, (_, i) => {
    // Yearly credit. Twelve month-end deposits earn 11+10+...+0 months.
    const credit = balance.plus(monthly.mul(66).div(12)).mul(rate);
    balance = balance.plus(monthly.mul(12)).plus(credit);
    return { year: i + 1, credit, balance };
  });
  return {
    confidence: pf.confidence,
    employee,
    employer,
    pension,
    monthly,
    balance,
    schedule,
    gratuity: gratuity(v.lastMonthlyWage, v.serviceMonths),
  };
}
