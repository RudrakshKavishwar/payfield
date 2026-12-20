import { salaryFromFields } from "./offer";
import { inr, d } from "./money";
import { percent } from "../money";
import type { Values } from "./ui";
type Salary = ReturnType<typeof salaryFromFields>["annual"];
function snapshot(a: Salary) {
  return {
    tax: inr(a.tax),
    monthly: inr(a.net.div(12)),
    effective: a.gross.gt(0) ? percent(a.tax.div(a.gross)) : "—",
  };
}
export function salaryView(v: Values) {
  const old = salaryFromFields({ ...v, regime: "Old" }).annual;
  const fresh = salaryFromFields({ ...v, regime: "New" }).annual;
  const a = v.regime === "Old" ? old : fresh;
  const diff = old.tax.minus(fresh.tax);
  const labels = {
    net: "Take-home",
    tax: "Income tax",
    employee: "Employee PF",
    employer: "Employer PF",
    gratuity: "Gratuity",
    professional: "Professional tax",
  };
  return {
    winner: diff.isZero() ? "" : diff.gt(0) ? "New" : "Old",
    saving: inr(diff.abs()),
    regimes: { New: snapshot(fresh), Old: snapshot(old) },
    parts: (Object.keys(labels) as (keyof typeof labels)[]).map((key) => {
      const amount = a[key],
        share = a.ctc.gt(0) ? amount.div(a.ctc) : d(0);
      return {
        name: labels[key],
        annual: inr(amount),
        monthly: inr(amount.div(12)),
        share: percent(share),
        width: share.mul(100).toNumber(),
      };
    }),
  };
}
export function raised(ctc: string) {
  return d(ctc).mul("1.2").toDecimalPlaces(0).toString();
}
export function hike(v: Values, ctc: string) {
  const current = salaryFromFields(v).annual,
    next = salaryFromFields({ ...v, ctc }).annual;
  const change = next.net.minus(current.net);
  return {
    current: snapshot(current),
    next: snapshot(next),
    monthly: inr(change.div(12)),
    annual: inr(change),
    tax: inr(next.tax.minus(current.tax)),
  };
}
