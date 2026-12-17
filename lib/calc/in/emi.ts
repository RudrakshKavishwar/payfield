import { amount, d, pct, D, count, check, type Value } from "./money";
export function emi(v: {
  kind: "home" | "car" | "personal";
  principal: Value;
  annualRate: Value;
  months: number;
  fee?: Value;
  prepayments?: Record<number, Value>;
}) {
  const principal = amount(v.principal),
    rate = pct(v.annualRate).div(12),
    months = count(v.months, 1200),
    fee = amount(v.fee ?? 0);
  check(principal.gt(0), "Loan must be positive");
  for (const [month, value] of Object.entries(v.prepayments ?? {})) {
    count(Number(month), months);
    amount(value);
  }
  const payment = rate.isZero()
    ? principal.div(months)
    : principal.mul(rate).div(d(1).minus(rate.plus(1).pow(-months)));
  let balance = principal,
    totalInterest = d(0);
  const schedule = [];
  for (let month = 1; month <= months && balance.gt(0); month++) {
    const interest = balance.mul(rate),
      regular =
        month === months ? balance : D.min(balance, payment.minus(interest)),
      extra = D.min(
        balance.minus(regular),
        amount(v.prepayments?.[month] ?? 0),
      );
    balance = balance.minus(regular).minus(extra);
    totalInterest = totalInterest.plus(interest);
    schedule.push({
      month,
      interest,
      principal: regular,
      extra,
      paid: regular.plus(extra).plus(interest),
      balance,
    });
  }
  return {
    payment,
    schedule,
    totalInterest,
    fee,
    total: principal.plus(totalInterest).plus(fee),
  };
}
