import { amount, annualGrowth, count, d, D, check, type Value } from "./money";
export function swp(
  opening: Value,
  withdrawal: Value,
  rate: Value,
  years: number,
) {
  const start = amount(opening),
    requested = amount(withdrawal),
    growth = annualGrowth(rate);
  check(growth.gt(0), "Return must exceed −100%.");
  const months = count(years) * 12,
    factor = growth.pow(d(1).div(12));
  let balance = start,
    paid = d(0),
    shortfall = 0;
  const balances = [start];
  for (let i = 1; i <= months; i++) {
    const available = balance.times(factor),
      payment = D.min(available, requested);
    if (!shortfall && payment.lt(requested)) shortfall = i;
    balance = available.minus(payment);
    paid = paid.plus(payment);
    if (i % 12 === 0) balances.push(balance);
  }
  return { paid, balance, shortfall, balances };
}
