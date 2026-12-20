import { inHandSalary } from "./in-hand-salary";
import { inr } from "./money";
import type { Values } from "./ui";
import type { Offer } from "../offers";
// Use the full salary form, including the old-regime claims, before formatting.
export function salaryFromFields(v: Values) {
  return inHandSalary({
    age: Number(v.age),
    section80C: v.savings,
    healthFamily: v.family,
    familySenior: v.senior === "Yes",
    healthParents: v.parents,
    parentSenior: v.parentSenior === "Yes",
    npsExtra: v.nps,
    homeInterest: v.home,
    homeCategory: v.qualifies === "Yes" ? "qualifying" : "other",
    ctc: v.ctc,
    basicPercent: v.basic,
    hraPercent: v.received,
    annualRent: v.rent,
    metro: v.city === "Metro",
    regime: v.regime === "Old" ? "old" : "new",
    state:
      ({ Maharashtra: "MH", Gujarat: "GJ", Telangana: "TG" } as Values)[
        v.state
      ] ?? "other",
    category: v.category === "Men" ? "men" : "women",
    annualProfessionalTax: v.pt || undefined,
    capped: v.cap === "Yes",
    employerPf: v.employer || undefined,
    gratuityCost: v.gratuity,
    variable: v.variable,
  });
}
export function indiaOffer(v: Values): Offer {
  const { annual: a } = salaryFromFields(v);
  return {
    grossLabel: "CTC",
    gross: a.ctc,
    location: v.state + " · " + v.regime,
    currency: "₹",
    format: inr,
    parts: [
      ["Take-home", a.net],
      ["Taxes incl. PT", a.tax.plus(a.professional)],
      ["Employee PF", a.employee],
      ["Employer costs", a.employer.plus(a.gratuity)],
    ],
  };
}
