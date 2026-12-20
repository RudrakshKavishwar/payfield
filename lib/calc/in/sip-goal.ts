import {
  amount,
  annualGrowth,
  count,
  d,
  floorZero,
  check,
  type Value,
} from "./money";
export function sipGoal(
  goal: Value,
  opening: Value,
  rate: Value,
  years: number,
) {
  const target = amount(goal),
    start = amount(opening),
    growth = annualGrowth(rate);
  check(growth.gt(0), "Return must exceed −100%.");
  const months = count(years) * 12,
    factor = growth.pow(d(1).div(12));
  let units = d(0);
  for (let i = 0; i < months; i++) units = units.plus(1).times(factor);
  const monthly = floorZero(target.minus(start.mul(growth.pow(years)))).div(
    units,
  );
  let value = start;
  const balances = [start];
  for (let i = 1; i <= months; i++) {
    value = value.plus(monthly).mul(factor);
    if (i % 12 === 0) balances.push(value);
  }
  return {
    monthly,
    invested: start.plus(monthly.mul(months)),
    value,
    balances,
  };
}
