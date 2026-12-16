import { D, d, count, positive, check, type Value } from "./money";
export function amortize(
  amount: Value,
  apr: Value,
  months: number,
  extra: Value,
  start: string,
) {
  const principal = positive(amount),
    r = positive(apr, "APR", "100").div(1200);
  count(months, 1200);
  check(
    /^\d{4}-(0[1-9]|1[0-2])$/.test(start),
    "Choose a valid first payment month.",
  );
  check(!start.startsWith("0000"), "Choose a valid first payment year.");
  const payment = r.eq(0)
    ? principal.div(months)
    : principal.mul(r).div(d(1).minus(r.plus(1).pow(-months)));
  const due = payment.plus(positive(extra));
  let balance = principal,
    interest = d(0);
  const rows = [];
  for (let i = 0; i < months && balance.gt(0); i++) {
    const charge = balance.mul(r);
    const paid = i === months - 1 ? balance : D.min(balance, due.minus(charge));
    check(
      paid.gt(0),
      "Payment cannot reduce the principal at this term and rate.",
    );
    interest = interest.plus(charge);
    const opening = balance;
    balance = balance.minus(paid);
    const date = new Date(start + "-01T00:00:00Z");
    date.setUTCMonth(date.getUTCMonth() + i);
    check(
      date.getUTCFullYear() <= 9999,
      "Payoff would exceed the four-digit year range.",
    );
    rows.push({
      month: date.toISOString().slice(0, 7),
      opening,
      principal: paid,
      interest: charge,
      payment: paid.plus(charge),
      balance,
    });
  }
  return {
    principal,
    payment,
    interest,
    rows,
    payoff: rows.at(-1)?.month ?? "No loan",
  };
}
