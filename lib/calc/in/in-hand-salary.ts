import pt from "../../../data/in/professional-tax.json";
import { amount, d, pct, check, type Value } from "./money";
import { residentTax, type Resident, type Regime } from "./income-tax";
import { contributions } from "./epf-gratuity";
type Location = {
  state: string;
  category?: "men" | "women";
  annualProfessionalTax?: Value;
};
export function professionalTax(wage: Value, v: Location) {
  if (v.annualProfessionalTax !== undefined)
    return amount(v.annualProfessionalTax);
  const schedule =
    v.state === "GJ"
      ? pt.data.GJ
      : v.state === "TG" || v.state === "TS"
        ? pt.data.TG
        : v.state === "MH" && v.category
          ? pt.data.MH[v.category]
          : undefined;
  check(
    schedule,
    "Enter annual professional tax or select a supported salary schedule",
  );
  const salary = amount(wage);
  const row = schedule.find(([end]) => end === null || salary.lte(end));
  check(row && row[1] != null && row[2] != null, "Missing salary tier");
  return d(row[1]).mul(11).plus(row[2]);
}
type Offer = Omit<
  Resident,
  | "salary"
  | "professionalTax"
  | "hra"
  | "otherIncome"
  | "timeInterest"
  | "savingsInterest"
> &
  Location & {
    ctc: Value;
    basicPercent: Value;
    hraPercent: Value;
    annualRent: Value;
    metro: boolean;
    regime: Regime;
    capped: boolean;
    employerPf?: Value;
    gratuityCost: Value;
    variable: Value;
  };
export function inHandSalary(v: Offer) {
  const ctc = amount(v.ctc),
    basic = ctc.mul(pct(v.basicPercent)),
    hra = basic.mul(pct(v.hraPercent));
  const { employee, employer } = contributions(
    basic,
    v.capped,
    v.employerPf,
    12,
  );
  const gratuity = amount(v.gratuityCost),
    variable = amount(v.variable),
    gross = ctc.minus(employer).minus(gratuity),
    other = gross.minus(basic).minus(hra).minus(variable);
  check(other.gte(0), "Salary components exceed CTC");
  const professional = professionalTax(gross.div(12), v);
  check(
    professional.plus(employee).lte(gross),
    "Payroll deductions exceed pay",
  );
  const assessment = residentTax(
    {
      ...v,
      salary: gross,
      professionalTax: professional,
      section80C: employee.plus(amount(v.section80C ?? 0)),
      hra: { salary: basic, received: hra, rent: v.annualRent, metro: v.metro },
    },
    v.regime,
  );
  const tax = assessment.tax,
    net = gross.minus(employee).minus(professional).minus(tax);
  const annual = {
    ctc,
    employer,
    gratuity,
    gross,
    basic,
    hra,
    variable,
    other,
    employee,
    professional,
    tax,
    net,
  };
  const rows = Object.entries(annual).map(([component, value]) => ({
    component,
    annual: value,
    monthly: value.div(12),
  }));
  return {
    confidence: pt.data.confidence,
    annual,
    monthly: net.div(12),
    rows,
    assessment,
  };
}
