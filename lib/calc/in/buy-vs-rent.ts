import { amount, annualGrowth, count, d, check, type Value } from "./money";
import { emi } from "./emi";
export function housing(v: {
  price: Value;
  down: Value;
  rate: Value;
  term: number;
  rent: Value;
  rentGrowth: Value;
  appreciation: Value;
  expenses: Value;
  fees: Value;
  investment: Value;
  years: number;
}) {
  const home = amount(v.price),
    down = amount(v.down),
    principal = home.minus(down);
  check(
    home.gt(0) && principal.gte(0),
    "Enter a positive price and a down payment no higher than the price.",
  );
  const months = count(v.term, 100) * 12,
    holding = count(v.years) * 12,
    expenses = amount(v.expenses);
  const loan = principal.gt(0)
    ? emi({ principal, annualRate: v.rate, months, kind: "home" })
    : undefined;
  const appreciation = annualGrowth(v.appreciation),
    increase = annualGrowth(v.rentGrowth),
    growth = annualGrowth(v.investment);
  check(
    [growth, appreciation, increase].every((x) => x.gt(0)),
    "Growth rates must exceed −100%.",
  );
  const factor = growth.pow(d(1).div(12));
  let rent = amount(v.rent),
    renter = down.plus(amount(v.fees)),
    owner = d(0),
    balance = principal,
    price = home;
  const differences = [home.minus(balance).minus(renter)];
  for (let i = 0; i < holding; i++) {
    const row = loan?.schedule[i];
    balance = row?.balance ?? d(0);
    const gap = expenses.plus(row?.paid ?? 0).minus(rent);
    renter = renter.mul(factor);
    owner = owner.mul(factor);
    if (gap.gt(0)) renter = renter.plus(gap);
    else owner = owner.minus(gap);
    if ((i + 1) % 12 === 0) {
      price = price.mul(appreciation);
      rent = rent.mul(increase);
      differences.push(price.minus(balance).plus(owner).minus(renter));
    }
  }
  const equity = price.minus(balance),
    buyer = equity.plus(owner);
  return {
    buyer,
    renter,
    equity,
    gap: buyer.minus(renter),
    emi: loan?.payment ?? d(0),
    differences,
  };
}
