import { d, positive, pct, count, check, type Value } from "./money";
export function compound(
  principal: Value,
  monthly: Value,
  rate: Value,
  frequency: number,
  years: number,
  begin: boolean,
) {
  check(
    [1, 2, 4, 12, 365].includes(frequency),
    "Invalid compounding frequency.",
  );
  const periods = count(years) * 12,
    base = pct(rate).div(frequency).plus(1);
  const growth = base.pow(frequency * years);
  const factor = base.pow(d(frequency).div(12));
  const principalValue = positive(principal),
    cash = positive(monthly);
  const annuity = factor.eq(1)
    ? d(periods)
    : growth.minus(1).div(factor.minus(1));
  const balance = principalValue
    .mul(growth)
    .plus(cash.mul(annuity).mul(begin ? factor : 1));
  const invested = principalValue.plus(cash.mul(periods));
  return { balance, invested, interest: balance.minus(invested) };
}
