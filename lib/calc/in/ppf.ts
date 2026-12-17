import record from "../../../data/in/ppf.json";
import { amount, pct, check, count, type Value } from "./money";
export function ppf(
  annual: Value,
  years = record.data.fullYears,
  day = 1,
  opening: Value = 0,
) {
  const rules = record.data,
    payment = amount(annual),
    rate = pct(rules.rate);
  check(
    payment.gte(rules.min) &&
      payment.lte(rules.max) &&
      payment.mod(rules.multiple).isZero(),
    "Invalid annual PPF deposit",
  );
  count(day, 30);
  let balance = amount(opening);
  const schedule = Array.from(
    { length: count(years, rules.fullYears) },
    (_, i) => {
      const interest = balance
        .plus(day <= rules.cutoff ? payment : payment.mul(11).div(12))
        .mul(rate);
      balance = balance.plus(payment).plus(interest);
      return { year: i + 1, interest, balance };
    },
  );
  return { balance, schedule, rate };
}
