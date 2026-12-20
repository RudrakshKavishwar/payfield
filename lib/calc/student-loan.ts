import { amortize } from "./amortization";
import { positive, count, type Value } from "./money";
export function studentLoan(
  balance: Value,
  apr: Value,
  years: number,
  extra: Value,
  start: string,
) {
  const debt = positive(balance, "Balance", "1000000000000", false),
    months = count(years) * 12;
  const regular = amortize(debt, apr, months, 0, start);
  const plan = amortize(debt, apr, months, extra, start);
  return {
    ...plan,
    saved: regular.interest.minus(plan.interest),
    sooner: regular.rows.length - plan.rows.length,
  };
}
