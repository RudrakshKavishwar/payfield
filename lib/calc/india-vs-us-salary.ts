import { initial, type Values } from "./fields";
import { usOffer } from "./us-offer";
import { salaryFromFields } from "./in/offer";
import { forms } from "./in/ui";
import { inr } from "./in/money";
import { usd, positive, percent, fixed, d, D, type Value } from "./money";
const defaults = Object.fromEntries(
  forms["in-hand-salary"].map(([key, , value]) => [key, value]),
);
const budget = (value: string) =>
  value ? positive(value, "Monthly budget", "1000000000000", false) : undefined;
export function spending(
  india: Value,
  us: Value,
  indiaBudget: string,
  usBudget: string,
  rate: string,
) {
  const rupees = d(india),
    dollars = d(us),
    i = budget(indiaBudget),
    u = budget(usBudget);
  const fx = rate
    ? positive(rate, "Exchange rate", "1000000000000", false)
    : undefined;
  const iPower = i && rupees.div(i),
    uPower = u && dollars.div(u);
  const max = D.max(iPower ?? 0, uPower ?? 0);
  function side(
    net: ReturnType<typeof d>,
    cost: typeof i,
    power: typeof i,
    fmt: typeof usd,
  ) {
    return {
      net: fmt(net),
      remaining: cost ? fmt(net.minus(cost)) : undefined,
      share: cost && net.gt(0) ? percent(net.minus(cost).div(net)) : undefined,
      coverage: power ? fixed(power) + "×" : undefined,
      width: power && max.gt(0) ? power.div(max).mul(100).toNumber() : 0,
    };
  }
  const delta =
    i && u && fx ? dollars.minus(u).mul(fx).minus(rupees.minus(i)) : undefined;
  return {
    india: side(rupees, i, iPower, inr),
    us: side(dollars, u, uPower, usd),
    summary:
      iPower && uPower
        ? iPower.eq(uPower)
          ? "Both salaries cover the same number of local budgets."
          : (iPower.gt(uPower) ? "India" : "The US") +
            " covers more of the local budget."
        : "Enter both monthly budgets to compare purchasing power.",
    equivalent: iPower && u ? usd(iPower.mul(u)) : undefined,
    converted:
      delta && fx ? inr(delta) + " (" + usd(delta.div(fx)) + ")" : undefined,
  };
}
export function compareCountries(v: Values) {
  const a = salaryFromFields({
    ...defaults,
    ctc: v.ctc,
    state: v.region,
    category: v.category,
    regime: v.regime,
    pt: v.region === "Other" ? v.pt : "",
    rent: v.regime === "Old" ? v.rent : "0",
    city: v.city,
    age: v.age,
    basic: v.basic,
    gratuity: v.gratuity,
  });
  const b = usOffer({ ...initial("paycheck"), ...v, frequency: "monthly" });
  const india = a.monthly,
    us = b.parts[0][1].div(12);
  return {
    metrics: {
      "India monthly take-home": inr(india),
      "US monthly take-home": usd(us),
    },
    comparison: spending(india, us, v.indiaBudget, v.usBudget, v.fx),
    note: "Estimate for two separate resident jobs. India uses capped PF and HRA at half of basic. US pay assumes no retirement contributions, payroll benefits or credits. Local taxes, unmodeled payroll charges, cross-border taxation and relocation costs are excluded.",
  };
}
