import { compareLoan, prepayment } from "./prepayment";
import { compareCountries } from "./india-vs-us-salary";
import { inflationResult } from "./inflation";
import { trend, type Trend } from "./trend";
import { studentLoan } from "./student-loan";
import { total, usd, percent, check, type Value } from "./money";
import type { Slug } from "../tools";
import {
  worksheets,
  visible,
  invalid,
  debtFields,
  type Values,
} from "./fields";
import { paycheck, type Pay } from "./paycheck";
import { salaryHourly } from "./salary-hourly";
import { mortgage } from "./mortgage";
import { auto } from "./auto-loan";
import { rent } from "./rent-affordability";
import { compound } from "./compound-interest";
import { retirement } from "./retirement-401k";
import { payoff } from "./debt-payoff";
import { living } from "./cost-of-living";
import { compare } from "./salary-after-tax-by-state";
import { states } from "../data/states";
import rules from "../../data/retirement.json";
type Table = {
  caption: string;
  headers: string[];
  rows: string[][];
  collapse?: boolean;
  deferredRows?: () => string[][];
  links?: string[];
};
export type Result = {
  prepayment?: ReturnType<typeof prepayment>;
  comparison?: ReturnType<typeof compareCountries>["comparison"];
  chart?: Trend;
  metrics: Record<string, string>;
  note?: string;
  table?: Table;
  source?: string;
};
const dollars = (record: Record<string, Value>) =>
  Object.fromEntries(Object.entries(record).map(([k, x]) => [k, usd(x)]));
function loanTable(
  rows: ReturnType<typeof auto>["rows"] | ReturnType<typeof mortgage>["rows"],
  house = false,
): Table {
  return {
    caption: "Monthly amortization",
    collapse: true,
    headers: [
      "Month",
      "Principal",
      "Interest",
      "Loan payment",
      ...(house ? ["PMI", "All-in"] : []),
      "Balance",
    ],
    rows: [],
    deferredRows: () =>
      rows.map((x) => [
        x.month,
        usd(x.principal),
        usd(x.interest),
        usd(x.payment),
        ...("outlay" in x ? [usd(x.pmi), usd(x.outlay)] : []),
        usd(x.balance),
      ]),
  };
}
export function calculate(slug: Slug, v: Values, list: Values[]): Result {
  const items = visible(slug, v);
  if (
    slug === "paycheck" &&
    items.some((x) => x.id === "suppliedTax") &&
    !v.suppliedTax
  )
    throw Error(
      "No automatic state schedule. Enter annual state income tax from your worksheet.",
    );
  for (const x of items)
    check(
      (x.optional && !v[x.id]) || !invalid(x, v[x.id]),
      "Check " + x.label + ".",
    );
  const hourly = v.basis === "hourly",
    years = Number(v.years),
    status = v.status as Pay["status"];
  switch (slug) {
    case "india-vs-us-salary":
      return {
        ...compareCountries(v),
        source: states.find((s) => s.data.code === v.state)?.source,
      };
    case "inflation":
      return {
        ...inflationResult(v.amount, v.rate, years, usd),
        note: "The starting inflation rate is an example. The chart assumes a fixed cash balance with no interest. Move the slider to inspect each year.",
      };
    case "student-loan-payoff": {
      const a = studentLoan(v.balance, v.apr, years, v.extra, v.start);
      return {
        prepayment: prepayment(
          a.rows.length + a.sooner,
          a.rows.length,
          a.interest.plus(a.saved),
          a.interest,
          usd,
        ),
        chart: trend(
          "Remaining loan",
          "Month",
          [a.principal, ...a.rows.map((x) => x.balance)],
          usd,
        ),
        metrics: {
          ...dollars({
            "Scheduled payment": a.payment,
            "First payment with extra": a.rows[0].payment,
            "Total interest": a.interest,
            "Interest saved": a.saved,
          }),
          "Months saved": String(a.sooner),
          "Payoff month": a.payoff,
        },
        table: loanTable(a.rows),
        note: "Fixed-rate monthly estimate. Excludes forgiveness, deferment, income-driven plans and daily interest adjustments.",
      };
    }
    case "paycheck": {
      const info = states.find((x) => x.data.code === v.state)!;
      const a = paycheck({
        pay: v.pay,
        hourly,
        hours: v.hours,
        frequency: v.frequency as Pay["frequency"],
        status,
        state: v.state,
        retirement: v.retirement,
        asPercent: v.unit === "percent",
        health: v.health,
        other: v.other,
        credit: v.credit,
        dependents: Number(v.dependents),
        suppliedTax: items.some((x) => x.id === "suppliedTax")
          ? v.suppliedTax
          : undefined,
        stateTaxable: items.some((x) => x.id === "stateTaxable")
          ? v.stateTaxable
          : undefined,
      });
      const labels = {
        gross: "Gross pay",
        retirement: "401(k)",
        health: "Health",
        other: "Other pre-tax",
        incomeTax: "Federal income",
        socialSecurity: "Social Security",
        medicare: "Medicare",
        additional: "Additional Medicare",
        stateTax: info.data.name + " income",
        net: "Net pay",
      };
      return {
        metrics: {
          "Take-home per check": usd(a.period.net),
          "Annual net": usd(a.annual.net),
          "Effective tax rate": percent(a.effective),
          "Marginal federal rate": percent(a.marginal),
        },
        source: a.source,
        note: [
          ...a.notes,
          ...(a.annual.retirement.gt(rules.data.employeeContributionLimit)
            ? [
                "Above the regular 401(k) limit. This estimate uses your full input.",
              ]
            : []),
          ...(a.annual.net.lt(0)
            ? ["Deductions leave insufficient cash for payroll taxes."]
            : []),
        ].join(" "),
        table: {
          caption: "Pay breakdown",
          headers: ["Item", "Per check", "Annual"],
          rows: (Object.keys(labels) as (keyof typeof labels)[]).map((k) => [
            labels[k],
            usd(a.period[k]),
            usd(a.annual[k]),
          ]),
        },
      };
    }
    case "salary-after-tax-by-state": {
      const entries = Object.fromEntries(
        worksheets(v.status).map((x) => {
          const value = v[x.id] || "";
          check(!value || !invalid(x, value), "Check " + x.label);
          return [x.id, value];
        }),
      );
      const rows = compare(
        {
          pay: v.pay,
          status,
          frequency: "monthly",
          hours: 40,
          hourly: false,
          asPercent: true,
          retirement: 0,
          health: 0,
          other: 0,
          credit: 0,
          dependents: 0,
        },
        v.sort as "net" | "tax" | "name",
        v.direction === "asc",
        entries,
      );
      const best = rows
        .filter((r) => r.net)
        .sort((a, b) => b.net!.cmp(a.net!))[0];
      return {
        metrics: {
          "Highest modeled net": usd(best.net!),
          "Jurisdictions with estimates": String(
            rows.filter((r) => r.net).length,
          ),
        },
        table: {
          caption: "Annual pay by jurisdiction",
          headers: ["State · source", "State tax", "Net pay", "Scope"],
          links: rows.map((x) => x.source),
          rows: rows.map((x) => [
            x.name,
            x.tax ? usd(x.tax) : "—",
            x.net ? usd(x.net) : "—",
            x.issue ||
              states
                .find((s) => s.data.code === x.code)!
                .data.incomeTax.notes.join(" "),
          ]),
        },
      };
    }
    case "salary-hourly": {
      const a = salaryHourly(v.pay, hourly, v.hours, +v.weeks, +v.days);
      return {
        metrics: dollars({
          Hourly: a.hourly,
          Daily: a.daily,
          Weekly: a.weekly,
          Biweekly: a.biweekly,
          Monthly: a.monthly,
          Annual: a.annual,
        }),
      };
    }
    case "mortgage": {
      const a = mortgage(
        v.price,
        v.down,
        v.apr,
        years,
        v.tax,
        v.insurance,
        v.hoa,
        v.pmi,
        v.extra,
        v.start,
      );
      return {
        prepayment: compareLoan(a, v.apr, years * 12, v.start, usd),
        metrics: {
          ...dollars({
            "First monthly outlay": a.first,
            "Loan amount": a.principal,
            "Scheduled principal & interest": a.payment,
            "Property tax per month": a.property,
            "Initial monthly PMI": a.pmi,
            "Total interest": a.interest,
          }),
          "Payoff month": a.payoff,
        },
        chart: trend(
          "Remaining loan",
          "Month",
          [a.principal, ...a.rows.map((x) => x.balance)],
          usd,
        ),
        table: loanTable(a.rows, true),
      };
    }
    case "auto-loan": {
      const a = auto(
        v.price,
        v.trade,
        v.down,
        v.tax,
        v.fees,
        v.apr,
        +v.months,
        v.start,
        v.creditTrade === "net",
        v.extra,
      );
      return {
        metrics: {
          ...dollars({
            "Monthly payment": a.payment,
            "First payment with extra": a.rows[0]?.payment ?? 0,
            "Amount financed": a.principal,
            "Sales tax": a.sales,
            "Total interest": a.interest,
          }),
          "Payoff month": a.payoff,
        },
        chart: trend(
          "Remaining loan",
          "Month",
          [a.principal, ...a.rows.map((x) => x.balance)],
          usd,
        ),
        prepayment: compareLoan(a, v.apr, +v.months, v.start, usd),
        table: loanTable(a.rows),
      };
    }
    case "rent-affordability": {
      const a = rent(v.annual, v.net, v.needs, v.asking);
      return {
        metrics: dollars({
          "Monthly rent at 30%": a.traditional,
          "Monthly rent under 50/30/20": a.budget,
          "Annual income at 3× rent": a.required,
        }),
      };
    }
    case "retirement-401k": {
      const a = retirement(
        v.balance,
        v.annual,
        v.growth,
        v.share,
        v.match,
        v.cap,
        v.rate,
        v.inflation,
        years,
      );
      return {
        metrics: dollars({
          "Projected balance": a.balance,
          "In today’s dollars": a.real,
          "Your deposits": a.employee,
          "Employer deposits": a.employer,
          "Annual employee limit": a.limit,
        }),
        chart: trend("Retirement balance", "Year", a.balances, usd),
        note: a.firstOver
          ? "Contribution exceeds the regular limit in year " +
            a.firstOver +
            ". Deposits capped at " +
            usd(a.limit) +
            " per year."
          : "",
      };
    }
    case "compound-interest": {
      const a = compound(
        v.balance,
        v.monthly,
        v.rate,
        +v.frequency,
        years,
        v.timing === "begin",
      );
      return {
        metrics: dollars({
          "Ending balance": a.balance,
          "Total invested": a.invested,
          "Interest earned": a.interest,
        }),
        chart: trend(
          "Investment balance",
          "Year",
          [
            v.balance,
            ...Array.from(
              { length: years },
              (_, i) =>
                compound(
                  v.balance,
                  v.monthly,
                  v.rate,
                  +v.frequency,
                  i + 1,
                  v.timing === "begin",
                ).balance,
            ),
          ],
          usd,
        ),
      };
    }
    case "cost-of-living": {
      const a = living(v.annual, v.from, v.to);
      return {
        metrics: {
          "Equivalent salary": usd(a.salary),
          "Price difference": percent(a.ratio.minus(1)),
        },
        table: {
          caption: "BEA 2025 price indexes",
          headers: ["Category", "Current", "Destination", "Change"],
          rows: a.categories.map((x) => [
            x.key,
            String(x.from),
            String(x.to),
            percent(x.ratio.minus(1)),
          ]),
        },
      };
    }
    case "debt-payoff": {
      const inputs = list.map((item, i) => {
        check(
          debtFields.every((x) => !invalid(x, item[x.id])),
          "Check debt " + (i + 1) + ".",
        );
        return {
          name: "Debt " + (i + 1),
          balance: item.balance,
          apr: item.apr,
          minimum: item.minimum,
        };
      });
      const a = payoff(inputs, v.extra, "avalanche"),
        s = payoff(inputs, v.extra, "snowball"),
        plan = v.strategy === "avalanche" ? a : s;
      return {
        metrics: {
          "Months to payoff": String(plan.months),
          "Monthly budget": usd(plan.budget),
          "Avalanche interest": usd(a.interest),
          "Avalanche months": String(a.months),
          "Snowball interest": usd(s.interest),
          "Snowball months": String(s.months),
        },
        chart: trend(
          "Remaining debt",
          "Month",
          [
            total(inputs.map((x) => x.balance)),
            ...plan.rows.map((x) => x.balance),
          ],
          usd,
        ),
        table: {
          collapse: true,
          caption: "Monthly payments · " + v.strategy,
          headers: [
            "Month",
            ...inputs.map((x) => x.name),
            "Interest",
            "Balance",
          ],
          rows: [],
          deferredRows: () =>
            plan.rows.map((x) => [
              String(x.month),
              ...x.payments.map(usd),
              usd(x.interest),
              usd(x.balance),
            ]),
        },
      };
    }
  }
}
