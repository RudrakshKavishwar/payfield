import tax from "../../../data/in/income-tax.json";
import {
  amount,
  ageBand,
  d,
  count,
  annualGrowth,
  pct,
  type Value,
} from "./money";
type Investment = {
  kind: "lumpsum" | "fd" | "rd";
  amount: Value;
  annualRate: Value;
  years: number;
  age: number;
  frequency?: 1 | 2 | 4 | 12;
  otherAnnualBankInterest?: Value;
};
export function deposits(v: Investment) {
  ageBand(v.age, tax.data);
  const thresholdFor = (age: number) =>
    age >= tax.data.senior ? tax.data.bankTds.senior : tax.data.bankTds.regular;
  const limit = thresholdFor(v.age);
  const other = amount(v.otherAnnualBankInterest ?? 0),
    payment = amount(v.amount),
    freq = v.frequency ?? 4;
  const factor =
    v.kind === "lumpsum"
      ? annualGrowth(v.annualRate)
      : pct(v.annualRate).div(freq).plus(1).pow(freq);
  const month = factor.pow(d(1).div(12));
  let balance = v.kind === "rd" ? d(0) : payment,
    invested = balance;
  const schedule = Array.from({ length: count(v.years) }, (_, i) => {
    const opening = balance;
    if (v.kind === "rd") {
      for (let m = 0; m < 12; m++) balance = balance.plus(payment).mul(month);
      invested = invested.plus(payment.mul(12));
    } else balance = balance.mul(factor);
    const interest = balance
      .minus(opening)
      .minus(v.kind === "rd" ? payment.mul(12) : 0);
    return {
      year: i + 1,
      balance,
      interest,
      threshold: v.kind === "lumpsum" ? null : thresholdFor(v.age + i),
      tds:
        v.kind !== "lumpsum" &&
        interest.plus(other).gt(thresholdFor(v.age + i)),
    };
  });
  return {
    invested,
    balance,
    interest: balance.minus(invested),
    schedule,
    threshold: v.kind === "lumpsum" ? null : limit,
    tds: schedule.some((r) => r.tds),
  };
}
