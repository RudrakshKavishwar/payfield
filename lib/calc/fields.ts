import type { Slug } from "../tools";
import { states } from "../data/states";
import { metros } from "./cost-of-living";
export type Values = Record<string, string>;
export type Field = {
  id: string;
  label: string;
  initial: string;
  options?: Record<string, string>;
  month?: boolean;
  optional?: boolean;
};
const f = (
  id: string,
  label: string,
  initial: string | number,
  options?: Record<string, string>,
): Field => ({ id, label, initial: String(initial), options });
export const manual = (code: string, status: string) => {
  const t = states.find((x) => x.data.code === code)?.data.incomeTax;
  if (!t) return null;
  if (t.type === null) return "suppliedTax";
  return t.base === "worksheet" ||
    (t.base === "adjusted" &&
      !t.worksheetDeduction &&
      t.standardDeduction[status as keyof typeof t.standardDeduction] === null)
    ? "stateTaxable"
    : null;
};
export const worksheets = (status: string) =>
  states.flatMap(({ data }) => {
    const field = manual(data.code, status);
    return field
      ? [
          f(
            data.code,
            data.name +
              (field === "suppliedTax"
                ? " annual tax ($)"
                : " taxable income ($)"),
            "",
          ),
        ]
      : [];
  });
const pay = f("pay", "Annual gross pay ($)", 75000),
  status = f("status", "Filing status", "single", {
    single: "Single",
    mfj: "Married filing jointly",
    hoh: "Head of household",
  });
const basis = f("basis", "Pay basis", "salary", {
    salary: "Annual salary",
    hourly: "Hourly wage",
  }),
  hours = f("hours", "Hours per week", 40);
const annual = f("annual", "Annual salary ($)", 75000),
  start = { ...f("start", "First payment month", "2027-01"), month: true },
  apr = f("apr", "Annual interest rate (%)", 6),
  years = f("years", "Years", 30),
  down = f("down", "Down payment ($)", 60000);
const rate = f("rate", "Annual return (%)", 6),
  cash = f("balance", "Starting balance ($)", 10000);
const cities = Object.fromEntries(metros.map((m) => [m.slug, m.name]));
export const fields: Record<Slug, Field[]> = {
  "india-vs-us-salary": [
    f("ctc", "Annual CTC (₹)", 1200000),
    f(
      "region",
      "Professional tax state",
      "Maharashtra",
      Object.fromEntries(
        ["Maharashtra", "Gujarat", "Telangana", "Other"].map((x) => [x, x]),
      ),
    ),
    f("category", "Maharashtra wage category", "Men", {
      Men: "Men",
      Women: "Women",
    }),
    f("pt", "Annual professional tax (₹)", ""),
    f("regime", "India tax regime", "New", { New: "New", Old: "Old" }),
    f("age", "Age this tax year", 35),
    f("basic", "Basic (% of CTC)", 40),
    f("gratuity", "Annual gratuity cost (₹)", 20000),
    f("rent", "Annual rent for HRA (₹)", 0),
    f("city", "HRA location", "Other", { Other: "Other", Metro: "Metro" }),
    f("pay", "Annual gross salary ($)", 100000),
    f(
      "state",
      "US state",
      "TX",
      Object.fromEntries(states.map((s) => [s.data.code, s.data.name])),
    ),
    status,
    f("suppliedTax", "Annual state tax from worksheet ($)", ""),
    f("stateTaxable", "Annual taxable income from state worksheet ($)", ""),
    ...[
      f("indiaBudget", "India monthly expenses (₹)", ""),
      f("usBudget", "US monthly expenses ($)", ""),
      f("fx", "Optional exchange rate (₹ per $1)", ""),
    ].map((x) => ({ ...x, optional: true })),
  ],
  inflation: [
    f("amount", "Amount today ($)", 10000),
    f("rate", "Assumed annual inflation (%)", 5),
    f("years", "Years", 10),
  ],
  "student-loan-payoff": [
    f("balance", "Current loan balance ($)", 30000),
    f("apr", "Annual interest rate (%)", 6),
    f("years", "Remaining term (years)", 10),
    f("extra", "Extra monthly principal ($)", 100),
    start,
  ],
  paycheck: [
    basis,
    pay,
    hours,
    status,
    f(
      "state",
      "State",
      "TX",
      Object.fromEntries(states.map((s) => [s.data.code, s.data.name])),
    ),
    f("suppliedTax", "Annual state income tax from worksheet ($)", ""),
    f("stateTaxable", "Annual state taxable income ($)", ""),
    f("frequency", "Pay frequency", "biweekly", {
      weekly: "Weekly",
      biweekly: "Every two weeks",
      semimonthly: "Twice per month",
      monthly: "Monthly",
    }),
    f("unit", "Traditional 401(k) input", "percent", {
      percent: "Percent of gross",
      amount: "Annual dollars",
    }),
    f("retirement", "401(k) contribution (%)", 0),
    f("health", "Section 125 health per check ($)", 0),
    f("other", "Other pre-tax per check ($)", 0),
    f("dependents", "Eligible dependents (state exemptions where modeled)", 0),
    f("credit", "Annual federal income tax credits ($)", 0),
  ],
  "salary-hourly": [
    basis,
    pay,
    hours,
    f("weeks", "Paid weeks per year", 52),
    f("days", "Workdays per week", 5),
  ],
  mortgage: [
    f("price", "Home price ($)", 400000),
    down,
    apr,
    years,
    f("tax", "Annual property tax (%)", 0),
    f("insurance", "Annual insurance ($)", 0),
    f("hoa", "Monthly HOA ($)", 0),
    f("pmi", "Annual PMI rate (%)", 0),
    f("extra", "Extra principal per month ($)", 0),
    start,
  ],
  "auto-loan": [
    f("price", "Vehicle price ($)", 30000),
    f("trade", "Trade-in value ($)", 5000),
    { ...down, initial: "3000" },
    f("tax", "Sales tax (%)", 0),
    f("creditTrade", "Sales tax base", "full", {
      full: "Full price",
      net: "Price less trade-in",
    }),
    f("fees", "Financed fees ($)", 0),
    apr,
    f("months", "Loan term (months)", 60),
    f("extra", "Extra principal per month ($)", 0),
    start,
  ],
  "rent-affordability": [
    annual,
    f("net", "Monthly take-home pay ($)", 4600),
    f("needs", "Other monthly needs ($)", 1100),
    f("asking", "Advertised monthly rent ($)", 1700),
  ],
  "retirement-401k": [
    annual,
    cash,
    years,
    f("growth", "Annual raise (%)", 3),
    f("share", "Employee contribution (%)", 8),
    f("match", "Employer match (%)", 50),
    f("cap", "Match up to (% of salary)", 6),
    rate,
    f("inflation", "Annual inflation (%)", 2),
  ],
  "compound-interest": [
    cash,
    f("monthly", "Monthly deposit ($)", 250),
    { ...rate, label: "Nominal annual interest (%)" },
    f("frequency", "Compounding", "12", {
      "1": "Annually",
      "2": "Twice a year",
      "4": "Quarterly",
      "12": "Monthly",
      "365": "Daily",
    }),
    { ...years, initial: "10" },
    f("timing", "Monthly deposit timing", "end", {
      end: "End of month",
      begin: "Start of month",
    }),
  ],
  "debt-payoff": [
    f("extra", "Extra payment per month ($)", 150),
    f("strategy", "Schedule to show", "avalanche", {
      avalanche: "Avalanche",
      snowball: "Snowball",
    }),
  ],
  "cost-of-living": [
    annual,
    f("from", "Current metro", "austin-round-rock-san-marcos-tx", cities),
    f("to", "Destination metro", "denver-aurora-centennial-co", cities),
  ],
  "salary-after-tax-by-state": [
    pay,
    status,
    f("sort", "Sort by", "net", {
      net: "Annual net pay",
      tax: "State tax",
      name: "State name",
    }),
    f("direction", "Order", "desc", { desc: "Descending", asc: "Ascending" }),
  ],
};
export const initial = (slug: Slug) =>
  Object.fromEntries(fields[slug].map((x) => [x.id, x.initial]));
export function visible(slug: Slug, v: Values) {
  return fields[slug]
    .filter((x) => {
      if (slug === "india-vs-us-salary") {
        if (x.id === "category") return v.region === "Maharashtra";
        if (x.id === "pt") return v.region === "Other";
        if (x.id === "rent" || x.id === "city") return v.regime === "Old";
      }
      if (x.id === "hours" && slug === "paycheck") return v.basis === "hourly";
      if (x.id === "stateTaxable" || x.id === "suppliedTax")
        return manual(v.state, v.status) === x.id;
      return true;
    })
    .map((x) =>
      x.id === "pay" && v.basis === "hourly"
        ? { ...x, label: "Hourly wage ($)" }
        : x.id === "retirement" && v.unit === "amount"
          ? { ...x, label: "Annual 401(k) ($)" }
          : x,
    );
}
export const debtFields = [
  f("balance", "Balance ($)", 0),
  f("apr", "APR (%)", 0),
  f("minimum", "Minimum ($)", 0),
];
export const debts = [
  { balance: "1200", apr: "12", minimum: "45" },
  { balance: "4200", apr: "19", minimum: "120" },
];
export function invalid(x: Field, v: string) {
  return x.options
    ? !Object.hasOwn(x.options, v)
    : x.month
      ? !/^\d{4}-(0[1-9]|1[0-2])$/.test(v)
      : !/^\d{1,13}(\.\d{1,8})?$/.test(v);
}
