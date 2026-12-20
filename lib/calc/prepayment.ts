import { d, type Value } from "./money";
import { amortize } from "./amortization";
export function prepayment(
  original: number,
  actual: number,
  interest: Value,
  paid: Value,
  format: (value: Value) => string,
) {
  return {
    original,
    actual,
    width: original ? (100 * actual) / original : 0,
    months: original - actual,
    saved: format(d(interest).minus(paid)),
    before: format(interest),
    after: format(paid),
  };
}
export function compareLoan(
  plan: ReturnType<typeof amortize>,
  apr: Value,
  months: number,
  start: string,
  format: (value: Value) => string,
) {
  const baseline = amortize(plan.principal, apr, months, 0, start);
  return prepayment(
    baseline.rows.length,
    plan.rows.length,
    baseline.interest,
    plan.interest,
    format,
  );
}
