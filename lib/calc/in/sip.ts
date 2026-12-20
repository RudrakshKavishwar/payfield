import { amount, d, count, annualGrowth, type Value } from "./money";
export function sip(v: {
  monthly: Value;
  annualReturn: Value;
  years: number;
  stepUp?: Value;
  inflation?: Value;
}) {
  const growth = annualGrowth(v.annualReturn).pow(d(1).div(12)),
    step = annualGrowth(v.stepUp ?? 0);
  let invested = d(0),
    value = d(0),
    payment = amount(v.monthly);
  const years = count(v.years),
    balances = [value];
  for (let y = 0; y < years; y++) {
    for (let m = 0; m < 12; m++) {
      invested = invested.plus(payment);
      value = value.plus(payment).mul(growth);
    }
    balances.push(value);
    payment = payment.mul(step);
  }
  return {
    balances,
    invested,
    value,
    gain: value.minus(invested),
    real: value.div(annualGrowth(v.inflation ?? 0).pow(years)),
    notice: "Returns and inflation are assumptions, not guarantees.",
  };
}
