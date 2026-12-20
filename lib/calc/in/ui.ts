import { prepayment } from "../prepayment";
import { inflationResult } from "../inflation";
import { trend, type Trend } from "../trend";
import { housing } from "./buy-vs-rent";
import { swp } from "./swp";
import { sipGoal } from "./sip-goal";
import type { Tool } from "../../india";
import { incomeTax } from "./income-tax";
import { inHandSalary } from "./in-hand-salary";
import { emi } from "./emi";
import { sip } from "./sip";
import { deposits } from "./lumpsum-fd-rd";
import { gst, gstRates } from "./gst";
import { hraExemption } from "./hra-exemption";
import { epfGratuity } from "./epf-gratuity";
import { ppf } from "./ppf";
import { inr, check, type Value } from "./money";
import { percent } from "../money";
import p from "../../../data/in/ppf.json";
export type Values = Record<string, string>;
type Field = [string, string, string, string[]?];
const yes = ["No", "Yes"],
  age: Field = ["age", "Age this tax year", "35"],
  rent: Field[] = [
    ["rent", "Rent paid (₹)", "180000"],
    ["city", "HRA location", "Other", ["Metro", "Other"]],
  ],
  basic: Field = ["basic", "Qualifying salary (₹)", "480000"],
  received: Field = ["received", "HRA received (₹)", "240000"],
  cap: Field = ["cap", "Cap PF wages?", "Yes", yes],
  years: Field = ["years", "Years", "10"],
  opening: Field = ["opening", "Opening balance (₹)", "0"],
  rate: Field = ["rate", "Annual rate (%)", "7"],
  claims: Field[] = [
    ["savings", "Eligible 80C savings (₹)", "0"],
    ["family", "80D family premiums (₹)", "0"],
    ["senior", "Senior family coverage?", "No", yes],
    ["parents", "80D parent premiums (₹)", "0"],
    ["parentSenior", "Senior parent coverage?", "No", yes],
    ["nps", "Extra NPS, 80CCD(1B) (₹)", "0"],
    ["home", "Self-occupied interest (₹)", "0"],
    ["qualifies", "Higher home limit eligible?", "No", yes],
  ];
export const forms: Record<Tool, Field[]> = {
  inflation: [
    ["amount", "Amount today (₹)", "100000"],
    ["rate", "Assumed annual inflation (%)", "5"],
    years,
  ],
  "sip-goal": [
    ["target", "Target amount (₹)", "10000000"],
    opening,
    ["rate", "Assumed annual return (%)", "10"],
    years,
  ],
  swp: [
    ["opening", "Starting investment (₹)", "10000000"],
    ["withdrawal", "Monthly withdrawal (₹)", "50000"],
    ["rate", "Assumed annual return (%)", "6"],
    years,
  ],
  "buy-vs-rent": [
    ["price", "Purchase price (₹)", "6000000"],
    ["down", "Down payment (₹)", "1200000"],
    ["fees", "Upfront purchase costs (₹)", "0"],
    ["rate", "Loan rate (% per year)", "8"],
    ["term", "Loan term (years)", "20"],
    ["expenses", "Monthly ownership costs (₹)", "0"],
    ["rent", "Monthly rent (₹)", "20000"],
    ["rentGrowth", "Annual rent increase (%)", "5"],
    ["appreciation", "Annual home appreciation (%)", "5"],
    ["investment", "Annual investment return (%)", "7"],
    ["years", "Years before moving", "10"],
  ],
  "income-tax": [
    ["salary", "Gross annual salary (₹)", "1500000"],
    age,
    ["other", "Other ordinary income (₹)", "0"],
    ["bank", "Savings interest (₹)", "0"],
    ["time", "Time deposit interest (₹)", "0"],
    ["professional", "Employment tax paid (₹)", "0"],
    ["basic", "Eligible salary for HRA (₹)", "0"],
    ["received", "HRA included in gross (₹)", "0"],
    ...rent,
    ...claims,
  ],
  "in-hand-salary": [
    ["ctc", "Annual CTC (₹)", "1200000"],
    ["regime", "Tax regime", "New", ["Old", "New"]],
    age,
    [
      "state",
      "Payroll state",
      "Maharashtra",
      ["Maharashtra", "Gujarat", "Telangana", "Other"],
    ],
    ["category", "Maharashtra wage category", "Men", ["Men", "Women"]],
    ["pt", "Annual professional tax (₹)", ""],
    ["basic", "Basic (% of CTC)", "40"],
    ["received", "HRA (% of basic)", "50"],
    cap,
    ["employer", "Employer PF (₹, blank for auto)", ""],
    ["gratuity", "Gratuity cost (₹)", "20000"],
    ["variable", "Variable pay included (₹)", "0"],
    ...rent,
    ...claims,
  ],
  emi: [
    ["kind", "Loan type", "home", ["home", "car", "personal"]],
    ["principal", "Loan amount (₹)", "3000000"],
    ["rate", "Annual rate (%)", "8.5"],
    ["months", "Months", "240"],
    ["fee", "Processing fee (₹)", "0"],
    ["extra", "Extra principal (₹)", "0"],
    ["month", "Prepayment month", "12"],
  ],
  sip: [
    ["payment", "Monthly investment (₹)", "5000"],
    ["rate", "Assumed annual return (%)", "10"],
    years,
    ["step", "Annual step-up (%)", "5"],
    ["inflation", "Inflation (%)", "5"],
  ],
  "lumpsum-fd-rd": [
    ["kind", "Investment", "FD", ["FD", "RD", "Lump sum"]],
    ["payment", "Principal or RD per month (₹)", "100000"],
    rate,
    years,
    age,
    ["freq", "Compounds per year", "4", ["1", "2", "4", "12"]],
    ["other", "Other annual interest here (₹)", "0"],
  ],
  gst: [
    ["payment", "Price (₹)", "1000"],
    [
      "rate",
      "GST rate (%)",
      String(gstRates[0]),
      [...gstRates.map(String), "Custom"],
    ],
    ["custom", "Your GST rate (%)", "0"],
    ["included", "Tax included?", "No", yes],
    ["inter", "Interstate supply?", "No", yes],
  ],
  "hra-exemption": [basic, received, ...rent],
  "epf-gratuity": [
    ["basic", "Monthly PF basic (₹)", "30000"],
    cap,
    ["eps", "EPS member?", "Yes", yes],
    ["employer", "Monthly employer PF (₹, blank for auto)", ""],
    opening,
    years,
    ["rate", "Assumed EPF rate (%)", ""],
    ["last", "Last monthly wages (₹)", "30000"],
    ["service", "Service in months", "120"],
  ],
  ppf: [
    ["payment", "Annual deposit (₹)", "50000"],
    opening,
    ["day", "April deposit day", "5"],
    ["years", "Full years", String(p.data.fullYears)],
  ],
};
export function active(tool: Tool, v: Values) {
  return forms[tool].filter(([k]) => {
    if (k === "category") return v.state === "Maharashtra";
    if (k === "custom") return v.rate === "Custom";
    if (k === "month") return Number(v.extra) > 0;
    if (v.kind === "Lump sum" && ["freq", "other", "age"].includes(k))
      return false;
    if (
      tool === "in-hand-salary" &&
      v.regime === "New" &&
      [...claims, ...rent].some(([id]) => k === id)
    )
      return false;
    return true;
  });
}
export type Output = {
  prepayment?: ReturnType<typeof prepayment>;
  chart?: Trend;
  items: [string, string][];
  headers?: string[];
  rows?: string[][];
};
export function compute(tool: Tool, v: Values): Output {
  for (const [key, label] of active(tool, v)) {
    if (!v[key] && key !== "employer" && !(key === "pt" && v.state !== "Other"))
      throw Error("Enter " + label);
  }
  const deductions = {
    age: Number(v.age),
    section80C: v.savings,
    healthFamily: v.family,
    familySenior: v.senior === "Yes",
    healthParents: v.parents,
    parentSenior: v.parentSenior === "Yes",
    npsExtra: v.nps,
    homeInterest: v.home,
    homeCategory:
      v.qualifies === "Yes" ? ("qualifying" as const) : ("other" as const),
  };
  const hra = {
    salary: v.basic,
    received: v.received,
    rent: v.rent,
    metro: v.city === "Metro",
  };
  const money = (pairs: Record<string, Value>): [string, string][] =>
    Object.entries(pairs).map(([k, x]) => [k, inr(x)]);
  const n = Number(v.years);
  switch (tool) {
    case "inflation": {
      const { metrics, chart } = inflationResult(v.amount, v.rate, n, inr);
      return { items: Object.entries(metrics), chart };
    }
    case "sip-goal": {
      const r = sipGoal(v.target, v.opening, v.rate, n);
      return {
        items: money({
          "Monthly SIP": r.monthly,
          "Total invested": r.invested,
          "Projected value": r.value,
        }),
        chart: trend("Investment balance", "Year", r.balances, inr),
      };
    }
    case "swp": {
      const r = swp(v.opening, v.withdrawal, v.rate, n);
      return {
        items: [
          ...money({ "Total withdrawn": r.paid, "Closing balance": r.balance }),
          [
            "First short payment",
            r.shortfall ? "Month " + r.shortfall : "None during plan",
          ],
        ],
        chart: trend("Remaining investment", "Year", r.balances, inr),
      };
    }
    case "buy-vs-rent": {
      const r = housing({
        price: v.price,
        down: v.down,
        fees: v.fees,
        rate: v.rate,
        term: Number(v.term),
        expenses: v.expenses,
        rent: v.rent,
        rentGrowth: v.rentGrowth,
        appreciation: v.appreciation,
        investment: v.investment,
        years: n,
      });
      return {
        items: money({
          "Buyer wealth": r.buyer,
          "Renter wealth": r.renter,
          [r.gap.gte(0) ? "Buying ahead by" : "Renting ahead by"]: r.gap.abs(),
          "Home equity": r.equity,
          "Monthly EMI": r.emi,
        }),
        chart: trend(
          "Buyer wealth minus renter wealth",
          "Year",
          r.differences,
          inr,
        ),
      };
    }
    case "income-tax": {
      const r = incomeTax({
        ...deductions,
        professionalTax: v.professional,
        salary: v.salary,
        otherIncome: v.other,
        savingsInterest: v.bank,
        timeInterest: v.time,
        hra,
      });
      const a = [r.old, r.new];
      return {
        items: [
          [
            "Lower tax",
            r.cheaper === "equal"
              ? "Equal tax"
              : r.cheaper === "old"
                ? "Old regime"
                : "New regime",
          ],
          ...money({
            "Tax difference": r.saving,
            "Old tax": r.old.tax,
            "New tax": r.new.tax,
          }),
        ],
        headers: ["Annual", "Old", "New"],
        rows: [
          ...(
            [
              "deduction",
              "taxable",
              "basic",
              "rebate",
              "surcharge",
              "relief",
              "cess",
              "net",
            ] as const
          ).map((k) => [k, ...a.map((x) => inr(x[k]))]),
          ["Effective rate", ...a.map((x) => percent(x.effectiveRate))],
        ],
      };
    }
    case "in-hand-salary": {
      const r = inHandSalary({
        ...deductions,
        ctc: v.ctc,
        basicPercent: v.basic,
        hraPercent: v.received,
        annualRent: v.rent,
        metro: hra.metro,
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
      return {
        items: money({ "Monthly net": r.monthly, "Annual net": r.annual.net }),
        headers: ["Component", "Annual", "Monthly average"],
        rows: r.rows.map((x) => [
          (
            {
              employee: "Employee PF",
              employer: "Employer PF",
              professional: "Professional tax",
              tax: "Income tax",
            } as Values
          )[x.component] ?? x.component,
          inr(x.annual),
          inr(x.monthly),
        ]),
      };
    }
    case "emi": {
      const r = emi({
        kind: v.kind as "home" | "personal" | "car",
        principal: v.principal,
        annualRate: v.rate,
        months: Number(v.months),
        fee: v.fee,
        prepayments:
          Number(v.extra) === 0 ? {} : { [Number(v.month)]: v.extra },
      });
      const base =
        Number(v.extra) > 0
          ? emi({
              kind: v.kind as "home" | "car" | "personal",
              principal: v.principal,
              annualRate: v.rate,
              months: Number(v.months),
            })
          : r;
      return {
        prepayment: prepayment(
          base.schedule.length,
          r.schedule.length,
          base.totalInterest,
          r.totalInterest,
          inr,
        ),
        items: [
          ...money({
            "Monthly EMI": r.payment,
            "Total interest": r.totalInterest,
            "Total with fee": r.total,
          }),
          ["Months", String(r.schedule.length)],
        ],
        chart: trend(
          "Remaining loan",
          "Month",
          [v.principal, ...r.schedule.map((x) => x.balance)],
          inr,
        ),
        headers: ["Month", "Principal", "Interest", "Extra", "Paid", "Balance"],
        rows: r.schedule.map((x) => [
          String(x.month),
          ...[x.principal, x.interest, x.extra, x.paid, x.balance].map(inr),
        ]),
      };
    }
    case "sip": {
      const r = sip({
        monthly: v.payment,
        annualReturn: v.rate,
        years: n,
        stepUp: v.step,
        inflation: v.inflation,
      });
      return {
        chart: trend("Investment balance", "Year", r.balances, inr),
        items: money({
          "Future value": r.value,
          Invested: r.invested,
          Gain: r.gain,
          "Today's purchasing power": r.real,
        }),
      };
    }
    case "lumpsum-fd-rd": {
      const r = deposits({
        kind: v.kind === "RD" ? "rd" : v.kind === "FD" ? "fd" : "lumpsum",
        age: v.kind === "Lump sum" ? 0 : Number(v.age),
        amount: v.payment,
        years: n,
        annualRate: v.rate,
        frequency: Number(v.freq) as 1 | 2 | 4 | 12,
        otherAnnualBankInterest: v.kind === "Lump sum" ? 0 : v.other,
      });
      return {
        chart: trend(
          "Deposit balance",
          "Year",
          [
            v.kind === "RD" ? 0 : v.payment,
            ...r.schedule.map((x) => x.balance),
          ],
          inr,
        ),
        items: money({
          "Final balance": r.balance,
          Invested: r.invested,
          Gain: r.interest,
        }),
        headers: ["Year", "Growth", "Balance", "TDS threshold exceeded?"],
        rows: r.schedule.map((x) => [
          String(x.year),
          inr(x.interest),
          inr(x.balance),
          x.threshold === null ? "N/A" : x.tds ? "Yes" : "No",
        ]),
      };
    }
    case "gst": {
      const r = gst(
        v.payment,
        v.rate === "Custom" ? v.custom : v.rate,
        v.included === "Yes",
        v.inter === "Yes",
      );
      return {
        items: money({
          "Invoice total": r.total,
          "Before GST": r.base,
          GST: r.tax,
          CGST: r.cgst,
          SGST: r.sgst,
          IGST: r.igst,
        }),
      };
    }
    case "hra-exemption": {
      const r = hraExemption(hra);
      return {
        items: money({
          "Exempt HRA": r.exempt,
          Received: r.received,
          "Rent excess": r.rentExcess,
          "Location limit": r.locationLimit,
          Taxable: r.taxable,
        }),
      };
    }
    case "epf-gratuity": {
      const r = epfGratuity({
        monthlyBasic: v.basic,
        capped: v.cap === "Yes",
        epsMember: v.eps === "Yes",
        employerMonthly: v.employer || undefined,
        opening: v.opening,
        years: n,
        interestPercent: v.rate,
        lastMonthlyWage: v.last,
        serviceMonths: Number(v.service),
      });
      return {
        chart: trend(
          "EPF balance",
          "Year",
          [v.opening, ...r.schedule.map((x) => x.balance)],
          inr,
        ),
        items: money({
          "EPF balance": r.balance,
          "Monthly pension diversion": r.pension,
          "Monthly EPF": r.monthly,
          Gratuity: r.gratuity,
        }),
        headers: ["Year", "Interest", "Balance"],
        rows: r.schedule.map((x) => [
          String(x.year),
          inr(x.credit),
          inr(x.balance),
        ]),
      };
    }
    case "ppf": {
      check(
        n <= p.data.fullYears,
        "Select at most " + p.data.fullYears + " full years",
      );
      const r = ppf(v.payment, n, Number(v.day), v.opening);
      return {
        chart: trend(
          "PPF balance",
          "Year",
          [v.opening, ...r.schedule.map((x) => x.balance)],
          inr,
        ),
        items: money({ "Closing balance": r.balance }),
        headers: ["Year", "Interest", "Balance"],
        rows: r.schedule.map((x) => [
          String(x.year),
          inr(x.interest),
          inr(x.balance),
        ]),
      };
    }
  }
}
