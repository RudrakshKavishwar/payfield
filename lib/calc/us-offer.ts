import { manual, type Values } from "./fields";
import { paycheck, type Pay } from "./paycheck";
import { usd, total } from "./money";
import type { Offer } from "./offers";
// Called only for a validated paycheck form. Reuse unrounded annual amounts.
export function usOffer(v: Values): Offer {
  const worksheet = manual(v.state, v.status);
  const { annual: a } = paycheck({
    pay: v.pay,
    hourly: v.basis === "hourly",
    hours: v.hours,
    frequency: v.frequency as Pay["frequency"],
    status: v.status as Pay["status"],
    state: v.state,
    retirement: v.retirement,
    asPercent: v.unit === "percent",
    health: v.health,
    other: v.other,
    credit: v.credit,
    dependents: Number(v.dependents),
    suppliedTax: worksheet === "suppliedTax" ? v.suppliedTax : undefined,
    stateTaxable: worksheet === "stateTaxable" ? v.stateTaxable : undefined,
  });
  return {
    grossLabel: "Gross pay",
    gross: a.gross,
    location: v.state + " · " + v.status.toUpperCase(),
    currency: "$",
    format: usd,
    parts: [
      ["Take-home", a.net],
      ["Income taxes", a.incomeTax.plus(a.stateTax)],
      ["Payroll taxes", total([a.socialSecurity, a.medicare, a.additional])],
      ["Deductions", total([a.retirement, a.health, a.other])],
    ],
  };
}
