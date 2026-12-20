import { D, positive, count } from "./money";

export function emergencyFund(
  expenses: string,
  months: number,
  saved: string,
  monthly: string,
) {
  const target = positive(expenses, "Monthly expenses").times(
    count(months, 120),
  );
  const remaining = D.max(0, target.minus(positive(saved, "Current savings")));
  const contribution = positive(monthly, "Monthly savings");
  return {
    target,
    remaining,
    monthsToGoal: remaining.isZero()
      ? 0
      : contribution.isZero()
        ? null
        : remaining.div(contribution).ceil().toNumber(),
  };
}
