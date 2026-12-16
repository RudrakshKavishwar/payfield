import { D, d, total, positive, check, type Value } from "./money";
export type Debt = { name: string; balance: Value; apr: Value; minimum: Value };
export function payoff(
  inputs: Debt[],
  extra: Value,
  strategy: "snowball" | "avalanche",
) {
  check(inputs.length > 0, "Add at least one debt.");
  const debts = inputs.map(({ name, balance, apr, minimum }) => {
    const owed = positive(balance),
      rate = positive(apr, "APR", "1000").div(1200),
      min = positive(minimum);
    check(
      owed.eq(0) || min.gt(owed.mul(rate)),
      name + ": minimum must exceed monthly interest.",
    );
    return { name, owed, rate, min };
  });
  const budget = total(
    debts.filter((x) => x.owed.gt(0)).map((x) => x.min),
  ).plus(positive(extra));
  const rows = [];
  let interest = d(0);
  while (debts.some((x) => x.owed.gt(0))) {
    check(rows.length < 1200, "Payoff exceeds 100 years. Increase payments.");
    let remaining = budget,
      charge = d(0);
    const order = debts
      .map((item, i) => ({ item, i }))
      .sort(({ item: a }, { item: b }) =>
        strategy === "snowball"
          ? a.owed.cmp(b.owed) || b.rate.cmp(a.rate)
          : b.rate.cmp(a.rate) || a.owed.cmp(b.owed),
      );
    const payments = debts.map((x) => {
      const fee = x.owed.mul(x.rate);
      charge = charge.plus(fee);
      x.owed = x.owed.plus(fee);
      const paid = D.min(x.min, x.owed);
      x.owed = x.owed.minus(paid);
      remaining = remaining.minus(paid);
      return paid;
    });
    for (const { item, i } of order) {
      const paid = D.min(item.owed, D.max(0, remaining));
      item.owed = item.owed.minus(paid);
      remaining = remaining.minus(paid);
      payments[i] = payments[i].plus(paid);
    }
    interest = interest.plus(charge);
    rows.push({
      month: rows.length + 1,
      payments,
      interest: charge,
      balance: total(debts.map((x) => x.owed)),
    });
  }
  return { months: rows.length, interest, rows, budget };
}
