import rules from "../../../data/in/gst.json";
import { amount, d, pct, type Value } from "./money";
export const gstRates = rules.data.rates;
export function gst(
  value: Value,
  rate: Value,
  inclusive: boolean,
  interstate: boolean,
) {
  const factor = pct(rate),
    input = amount(value);
  const base = inclusive ? input.div(factor.plus(1)) : input,
    total = inclusive ? input : base.mul(factor.plus(1)),
    tax = total.minus(base);
  const cgst = interstate ? d(0) : tax.mul(pct(rules.data.centralShare));
  return {
    base,
    tax,
    total,
    cgst,
    sgst: interstate ? d(0) : tax.minus(cgst),
    igst: interstate ? tax : d(0),
  };
}
