import { beforeState, paycheck, type Pay } from "../paycheck";
import { manual } from "../fields";
import { usd, percent, d, total } from "../money";
import {
  type State,
  type Report,
  statesForCity,
  bls,
  jobs,
  series,
  num,
  stateNeighbors,
  jurisdictions,
} from "./catalog";
import fica from "../../../data/fica.json";
export const salaries = [
  30000, 40000, 50000, 60000, 75000, 90000, 100000, 125000, 150000, 200000,
];
const input = (state: string, pay: number): Pay => ({
  state,
  pay,
  frequency: "biweekly",
  status: "single",
  health: 0,
  other: 0,
  retirement: 0,
  asPercent: true,
  hourly: false,
  hours: 40,
  dependents: 0,
  credit: 0,
});
export function snapshot(s: State, pay: number) {
  const v = input(s.data.code, pay),
    f = beforeState(v);
  const local = manual(v.state, v.status) ? null : paycheck(v);
  return {
    ...f,
    tax: local?.annual.stateTax ?? null,
    net: local?.annual.net ?? null,
    base: local?.base ?? null,
    payroll: total([f.socialSecurity, f.medicare, f.additional]),
  };
}
const ratio = (x: number, y: number) => percent(d(x).div(y).minus(1).abs());
export function stateReport(s: State): Report {
  const { name, code, incomeTax: t, localTaxes } = s.data;
  const { employment, annualMean: w, series: id } = jobs(s);
  const neighbors = stateNeighbors(s);
  const sample = snapshot(s, w),
    raised = snapshot(s, w + 5000);
  const mode = manual(code, "single");
  const model =
    t.type === "none"
      ? "No wage tax"
      : t.type === "flat"
        ? percent(t.flatRate!) + " flat"
        : t.type === "progressive"
          ? t.brackets.single.length + " bands"
          : "Worksheet";
  const known = sample.net !== null;
  const headline = known ? usd(sample.net!) : usd(sample.subtotal);
  const where = known ? "estimated take-home pay" : "pay before state tax";
  const ranks = [...jurisdictions].sort(
    (a, b) => jobs(b).annualMean - jobs(a).annualMean,
  );
  const incomes = t.worksheetDeduction?.amounts ?? t.standardDeduction;
  const deduction = t.indexedThreshold
    ? "The federal taxable amount is reduced by an estimated inflation-adjusted threshold before applying the Idaho rate. The estimate uses the prior calendar year average CPI-U divided by the statutory base year average."
    : t.base === "federal"
      ? "The model starts with federal taxable income, which already reflects the federal standard deduction. It does not deduct that allowance twice."
      : t.type === "none"
        ? "A state deduction does not change the modeled wage tax here. Federal taxable income still reflects the filing status selected above."
        : t.base === "wages"
          ? "The wage base in this example keeps traditional retirement deferrals taxable and subtracts qualifying health premiums."
          : incomes.single !== null
            ? "The starting state deduction in this model is " +
              usd(incomes.single) +
              " for single filers and " +
              usd(incomes.mfj!) +
              " on a joint return. " +
              (incomes.hoh !== null
                ? "For a head of household it is " + usd(incomes.hoh) + "."
                : "A head of household needs a separate worksheet.")
            : "A complete automatic deduction is unavailable. Use the state instructions to identify applicable deductions and exemptions.";
  const treatment =
    t.type === null
      ? "The available source does not establish the complete 2026 wage tax calculation for " +
        name +
        ". Supply annual state income tax directly. The subtotal below still includes every modeled federal charge."
      : t.type === "none"
        ? name +
          " imposes no modeled state income tax on regular wages. At this salary the entire difference between gross pay and the benchmark check comes from federal income tax and payroll taxes."
        : t.type === "flat"
          ? name +
            " applies a flat " +
            percent(t.flatRate!) +
            " rate to the state base. " +
            (sample.base
              ? "At the local mean that puts " +
                usd(sample.base) +
                " into the calculation."
              : "Enter state taxable income rather than your offer amount.")
          : "The single schedule in " +
            name +
            " uses " +
            t.brackets.single.length +
            " bands. " +
            (t.computation === "lowerInclusive" &&
            t.brackets.single.some((r) => r.excessOver !== undefined)
              ? "The state worksheet uses a base tax plus the rate on excess income outside the fixed-dollar transition. Consult the linked table for the exact amount in each band."
              : t.brackets.single
                  .map(
                    (r) =>
                      percent(r.rate) +
                      " " +
                      (r.to === null
                        ? "above " + usd(r.from)
                        : "from " + usd(r.from) + " to " + usd(r.to)),
                  )
                  .join(", ")) +
            ". " +
            (t.computation
              ? "The published amount for the applicable band is used before credits."
              : t.step
                ? "An additional " +
                  usd(t.step.amount) +
                  " applies above " +
                  usd(t.step.above) +
                  "."
                : "Only the portion within a band takes its rate.");
  const annualSaving = d(w).mul("0.05");
  const offer = input(code, w);
  const savings = { ...offer, retirement: 5 };
  const coverage = { ...offer, health: annualSaving.div(26) };
  const retirementNet = known
    ? paycheck(savings).annual.net
    : beforeState(savings).subtotal;
  const healthNet = known
    ? paycheck(coverage).annual.net
    : beforeState(coverage).subtotal;
  const costOfSaving = (sample.net ?? sample.subtotal).minus(retirementNet);
  const otherTax = known ? paycheck(savings).annual.stateTax : null;
  const core = known ? sample.net! : sample.subtotal;
  const gain = (raised.net ?? raised.subtotal).minus(core);
  const compare = neighbors
    .map((n) => ({ n, x: snapshot(n, w), j: jobs(n) }))
    .sort(
      (a, b) => Math.abs(b.j.annualMean - w) - Math.abs(a.j.annualMean - w),
    );
  const gap = sample.tax ? sample.tax.div(26) : null;
  const main = statesForCity(code);
  const scope =
    mode === "suppliedTax"
      ? "annual state tax"
      : mode === "stateTaxable"
        ? "state taxable income"
        : "gross salary";
  const local =
    localTaxes.exists === null
      ? "Local coverage is unresolved for " +
        name +
        ". Check your work address and residence with payroll. A missing local record does not establish that your city charges nothing."
      : localTaxes.notes;
  return {
    intro:
      "At the " +
      name +
      " mean annual wage of " +
      usd(w) +
      ", a single filer has " +
      headline +
      " in annual " +
      where +
      ". " +
      (known
        ? "That works out to " + usd(core.div(26)) + " every two weeks."
        : "Subtract the state amount from your own worksheet to finish the estimate."),
    metrics: [
      ["Annual wage example", usd(w)],
      ["State model", model],
      [known ? "Monthly net" : "Monthly before state", usd(core.div(12))],
    ],
    caption: "Ten salary levels in " + name,
    headers: [
      "Salary",
      "Federal income",
      "Payroll taxes",
      "State income",
      "Annual net",
      "Biweekly net",
      ...(known ? [] : ["Before state"]),
    ],
    rows: salaries.map((p) => {
      const x = snapshot(s, p);
      return [
        usd(p),
        usd(x.incomeTax),
        usd(x.payroll),
        x.tax ? usd(x.tax) : "—",
        x.net ? usd(x.net) : "—",
        x.net ? usd(x.net.div(26)) : "—",
        ...(known ? [] : [usd(x.subtotal)]),
      ];
    }),
    note:
      "Fixed examples for one single wage earner using the standard deduction, no credits and no voluntary deductions. " +
      (known
        ? "The table stays fixed when you edit the calculator. " +
          t.notes.join(" ")
        : "A dash means the state result requires " +
          scope +
          ". The final column is before state tax."),
    defaults: { state: code, pay: String(w) },
    sections: [
      ...workedExamples(s, w),
      [
        "Moving with the same salary",
        neighbors.slice(0, 3).map((n) => {
          const other = snapshot(n, w);
          if (!sample.net || !other.net)
            return (
              "Check the state worksheet for " +
              n.data.name +
              " before comparing pay."
            );
          const gap = other.net.minus(sample.net);
          return (
            "At " +
            usd(w) +
            " gross, a resident of " +
            n.data.name +
            " keeps " +
            usd(other.net) +
            " after modeled taxes. " +
            (gap.isZero()
              ? "This matches " + name + " before local deductions."
              : "Compared with " +
                name +
                ", that is " +
                usd(gap.abs().div(12)) +
                (gap.gt(0) ? " more" : " less") +
                " per month, or " +
                usd(gap.abs()) +
                " annually.")
          );
        }),
      ],
      [
        "How " + name + " taxes wages",
        [
          treatment,
          deduction +
            " " +
            (t.exemptions
              ? "Basic filer exemptions start at " +
                usd(t.exemptions.single) +
                " for a single person and " +
                usd(t.exemptions.mfj) +
                " for a joint return. "
              : "") +
            (t.phase
              ? "The state calculation adjusts allowances as earnings rise. "
              : "") +
            (t.surtax
              ? "An additional " +
                percent(t.surtax.rate) +
                " applies to taxable income over " +
                usd(t.surtax.above) +
                ". "
              : "") +
            t.notes.join(" "),
          local,
        ],
      ],
      [
        "A pay stub at the state mean",
        [
          "The May 2025 BLS survey counted " +
            num(employment) +
            " jobs in " +
            name +
            ". Its all-occupation annual mean ranks " +
            (ranks.indexOf(s) + 1) +
            " out of 51 in this comparison. This puts the example " +
            (w >= 75000 ? "above" : "below") +
            " the table’s " +
            usd(75000) +
            " row by " +
            usd(Math.abs(w - 75000)) +
            ". A mean reflects the mix of occupations and hours in the state. Use a written offer for your own decision.",
          "Start with " +
            usd(d(w).div(26)) +
            " in gross wages per biweekly check. At this income, " +
            usd(sample.taxable) +
            " of the year’s wages enter the federal schedule. Federal income tax accounts for " +
            usd(sample.incomeTax.div(26)) +
            " per check. Social Security takes " +
            usd(sample.socialSecurity.div(26)) +
            " and ordinary Medicare takes " +
            usd(sample.medicare.div(26)) +
            ". " +
            (gap
              ? gap.isZero()
                ? "Those three lines complete this example."
                : "The remaining state line is " +
                  usd(gap) +
                  " per check, or " +
                  usd(sample.tax!) +
                  " for the year."
              : "The remaining state line depends on your " + scope + "."),
          "Two ordinary checks provide " +
            usd(core.div(13)) +
            " in " +
            where +
            ". An average month shows " +
            usd(core.div(12)) +
            " because the sample year has 26 checks. If your rent is due on the first, sizing recurring expenses around the two-check amount leaves " +
            usd(core.div(12).minus(core.div(13))) +
            " less in the monthly plan.",
        ],
      ],
      [
        "What a raise changes",
        [
          "Consider moving from " +
            usd(w) +
            " to " +
            usd(w + 5000) +
            " while keeping the filing assumptions fixed. The extra federal income tax is " +
            usd(raised.incomeTax.minus(sample.incomeTax)) +
            ". Payroll taxes rise by " +
            usd(raised.payroll.minus(sample.payroll)) +
            ". " +
            (known
              ? "The state portion changes by " +
                usd(raised.tax!.minus(sample.tax!)) +
                "."
              : "Calculate the change in state tax separately for both salaries.") +
            " The increase in " +
            where +
            " is " +
            usd(gain) +
            " annually, or " +
            usd(gain.div(26)) +
            " per biweekly deposit.",
          "That leaves " +
            percent(gain.div(5000)) +
            " of the raise " +
            (known ? "after modeled taxes" : "before state tax") +
            ". Compare that amount with any increase in recurring costs. For example, the raise could absorb up to " +
            usd(gain.div(12)) +
            " per month of additional expenses before the modeled gain disappears.",
        ],
      ],
      [
        "Comparing benefits at the " + name + " wage",
        [
          "Suppose the employer lets you defer five percent of the example salary into a traditional retirement plan. That sends " +
            usd(annualSaving) +
            " to savings over the year, or " +
            usd(annualSaving.div(26)) +
            " every two weeks. The change in cash pay is smaller. The model reduces " +
            where +
            " by " +
            usd(costOfSaving.div(26)) +
            " per check, leaving " +
            usd(retirementNet.div(26)) +
            " available for other spending.",
          otherTax && sample.tax
            ? sample.tax.eq(otherTax)
              ? "The " +
                name +
                " wage tax line stays at " +
                usd(otherTax) +
                ". The retirement election changes federal taxable income, but the state calculation in this scenario produces no additional saving."
              : "The " +
                name +
                " state charge falls from " +
                usd(sample.tax) +
                " to " +
                usd(otherTax) +
                " when the deferral reduces income. That accounts for " +
                usd(sample.tax.minus(otherTax)) +
                " of the annual change in taxes."
            : "For " +
              name +
              ", compare the state worksheet twice, once at full wages and once after checking whether the plan is deductible. Apply the difference to the federal-only example before updating a household budget.",
          "Now replace that retirement election with a qualifying Section 125 health premium of the same size. The annual payroll wage base falls to " +
            usd(d(w).minus(annualSaving)) +
            ". That leaves " +
            usd(healthNet.div(26)) +
            " per check in " +
            where +
            ", a difference of " +
            usd(healthNet.minus(retirementNet).div(26).abs()) +
            " compared with the retirement election. These benefits serve different needs. This comparison isolates how the two deductions appear on a pay stub.",
        ],
      ],
      [
        "Regional job offers",
        compare.slice(0, 3).map(({ n, x, j }, i) => {
          const diff = j.annualMean - w,
            other = snapshot(n, j.annualMean);
          const comparison =
            known && x.net
              ? "Keeping the salary fixed at " +
                usd(w) +
                " would leave " +
                usd(x.net) +
                " in " +
                n.data.name +
                ", " +
                (x.net.eq(core)
                  ? "the same modeled net as " + name
                  : usd(x.net.minus(core).abs()) +
                    (x.net.gt(core) ? " more" : " less") +
                    " per year") +
                "."
              : "At the same salary federal charges stay at " +
                usd(sample.incomeTax.plus(sample.payroll)) +
                ". Complete the state worksheets before ranking the two offers.";
          return [
            n.data.name +
              " has " +
              num(j.employment) +
              " surveyed jobs and a mean wage of " +
              usd(j.annualMean) +
              ". " +
              comparison,
            "The wage comparison changes if the second employer pays the " +
              n.data.name +
              " mean of " +
              usd(j.annualMean) +
              ". That is " +
              ratio(j.annualMean, w) +
              (diff > 0 ? " higher" : " lower") +
              " than the " +
              name +
              " figure. At that offer the monthly " +
              (other.net ? "net" : "subtotal before state tax") +
              " is " +
              usd((other.net ?? other.subtotal).div(12)) +
              ".",
            "For " +
              n.data.name +
              ", separate the wage difference of " +
              usd(Math.abs(diff)) +
              " from the tax difference. " +
              comparison,
          ][i];
        }),
      ],
    ],
    faq: [
      [
        "How much of the average wage reaches each check?",
        usd(core.div(26)) +
          " is the estimated biweekly " +
          where +
          " in " +
          name +
          ".",
      ],
      [
        "What state figure should I enter?",
        "For the " +
          name +
          " single scenario use " +
          scope +
          ". " +
          t.notes.join(" "),
      ],
      [
        "What happens to a bonus?",
        "At " +
          usd(w) +
          " the next taxable federal dollar falls in the " +
          percent(sample.marginal) +
          " band. A bonus can move part of the payment into a higher band.",
      ],
      ["Does this include city deductions?", local],
      [
        "What if I work over the state line?",
        "A job in " +
          neighbors[0].data.name +
          " while living in " +
          name +
          " can involve two filing rules. Confirm residency, reciprocity and credits before using either state estimate.",
      ],
    ],
    sources: [
      [s.source, name + " revenue department"],
      [series(id), "BLS state employment"],
      [series(id.slice(0, -2) + "04"), "BLS annual mean wage"],
      [bls, "BLS occupational tables"],
      [fica.data.thresholdSource, "IRS Additional Medicare Tax"],
    ],
    links: [
      ["/calculators/paycheck", "Paycheck calculator"],
      ["/calculators/salary-after-tax-by-state", "Compare state taxes"],
      ...main.map((c) => [
        "/salary-needed-to-rent/" + c.slug,
        c.name + " rent",
      ]),
    ],
  };
}

// Ten largest states in Iowa Legislative Services Agency, Population by State (2024).
export function workedExamples(s: State, w: number): Report["sections"] {
  const { code, name } = s.data;
  if (
    !["CA", "TX", "FL", "NY", "PA", "IL", "OH", "GA", "NC", "MI"].includes(
      code,
    ) ||
    manual(code, "single")
  )
    return [];
  const v = input(code, w),
    base = paycheck(v),
    saving = paycheck({ ...v, retirement: 6 }),
    health = paycheck({ ...v, health: 125 }),
    offer = paycheck({ ...v, pay: w + 10000 });
  return [
    [
      "A 6% traditional 401(k) contribution",
      [
        "At the " +
          name +
          " mean wage of " +
          usd(w) +
          ", a single worker paid every two weeks puts " +
          usd(saving.period.retirement) +
          " into retirement each payday. Net pay falls from " +
          usd(base.period.net) +
          " to " +
          usd(saving.period.net) +
          ". The difference is smaller than the deposit because federal income tax drops by " +
          usd(base.period.incomeTax.minus(saving.period.incomeTax)) +
          " and state tax changes by " +
          usd(saving.period.stateTax.minus(base.period.stateTax)) +
          ". Social Security and Medicare wages stay the same.",
      ],
    ],
    [
      "Budgeting for a health premium",
      [
        "Start again at " +
          usd(w) +
          " without retirement contributions. A qualifying $125 Section 125 premium each payday leaves " +
          usd(health.period.net) +
          " to spend. Over 26 checks the premium costs " +
          usd(health.annual.health) +
          ", while take-home pay falls by " +
          usd(base.annual.net.minus(health.annual.net)) +
          ". The difference includes " +
          usd(base.annual.socialSecurity.minus(health.annual.socialSecurity)) +
          " in Social Security savings and " +
          usd(base.annual.medicare.minus(health.annual.medicare)) +
          " in Medicare savings.",
      ],
    ],
    [
      "Comparing an offer of " + usd(offer.annual.gross),
      [
        "With no optional deductions, a $10,000 raise adds " +
          usd(offer.annual.net.minus(base.annual.net)) +
          " to annual take-home pay in " +
          name +
          ". State income tax moves from " +
          usd(base.annual.stateTax) +
          " to " +
          usd(offer.annual.stateTax) +
          ". That leaves " +
          usd(offer.period.net.minus(base.period.net)) +
          " extra per paycheck to weigh against a longer commute or higher insurance costs.",
      ],
    ],
  ];
}
