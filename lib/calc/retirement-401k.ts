import { D, d, positive, pct, count, check, type Value } from "./money";
import rules from "../../data/retirement.json";
export function retirement(
  start: Value,
  salary: Value,
  growth: Value,
  contribution: Value,
  match: Value,
  cap: Value,
  rate: Value,
  inflation: Value,
  years: number,
) {
  let balance = positive(start),
    pay = positive(salary),
    employee = d(0),
    employer = d(0),
    firstOver = 0;
  const balances = [balance];
  const limit = rules.data.employeeContributionLimit;
  check(limit !== null, "Annual contribution limit missing.");
  const raise = pct(growth).plus(1),
    share = pct(contribution),
    matched = pct(cap),
    multiplier = positive(match, "Match", "1000").div(100),
    gain = pct(rate).plus(1);
  for (let year = 1; year <= count(years); year++) {
    const target = pay.mul(share),
      saved = D.min(target, limit);
    if (target.gt(limit) && !firstOver) firstOver = year;
    const company = D.min(saved, pay.mul(matched)).mul(multiplier);
    employee = employee.plus(saved);
    employer = employer.plus(company);
    balance = balance.mul(gain).plus(saved).plus(company);
    balances.push(balance);
    pay = pay.mul(raise);
  }
  return {
    balances,
    balance,
    real: balance.div(pct(inflation).plus(1).pow(years)),
    employee,
    employer,
    firstOver,
    limit,
  };
}
