import { d, inr as m } from "./money";
import { percent } from "../money";
import { emi } from "./emi";
import { inHandSalary } from "./in-hand-salary";
import { levels, type Loan } from "../../india";
export type Example = {
  values: Record<string, string>;
  sections: [string, string][];
  headers: string[];
  rows: string[][];
};
export function payExample(n: number): Example {
  const ctc = d(n).mul(100000);
  const offer = {
    ctc,
    age: 35,
    basicPercent: 40,
    hraPercent: 50,
    annualRent: ctc.mul(".15"),
    metro: false,
    capped: true,
    gratuityCost: ctc.mul(".02"),
    variable: ctc.mul(".1"),
    category: "men" as const,
    state: "MH",
    regime: "new" as const,
  };
  const modern = inHandSalary(offer),
    old = inHandSalary({ ...offer, regime: "old" }),
    a = modern.annual,
    b = old.annual;
  const index = levels.indexOf(n),
    peer = levels[index === 0 ? 1 : index - 1];
  const otherSalary = d(peer).mul(100000);
  const other = inHandSalary({
    ...offer,
    ctc: otherSalary,
    annualRent: otherSalary.mul(".15"),
    variable: otherSalary.mul(".1"),
    gratuityCost: otherSalary.mul(".02"),
  });
  const gap = modern.monthly.minus(other.monthly).abs();
  const full = inHandSalary({ ...offer, capped: false });
  const city = inHandSalary({ ...offer, regime: "old", metro: true });
  const extra = inHandSalary({
    ...offer,
    regime: "old",
    section80C: ctc.mul(".08"),
  });
  const states = [
    ["MH", "Maharashtra"],
    ["TG", "Telangana"],
    ["GJ", "Gujarat"],
  ].map(([state, name]) => ({ name, ...inHandSalary({ ...offer, state }) }));
  const cash = a.gross.minus(a.variable),
    rent = offer.annualRent.div(12),
    regular = modern.monthly.minus(a.variable.div(12));
  const after = regular.minus(rent);
  const focus: Record<number, string> = {
    3:
      "For a first job, plan the first rent transfer before receiving a full payslip. Two months of deposit and one month upfront would require " +
      m(rent.mul(3)) +
      ". That leaves " +
      m(regular.minus(rent.mul(3))) +
      " from an ordinary month for travel, food and moving expenses. Check the employer's first payment date before signing.",
    4:
      "A shared flat can change this budget materially. Splitting the illustrative rent equally with a flatmate frees " +
      m(rent.div(2)) +
      " each month. Document the amount you actually pay and adjust the rent field before relying on an exemption for the entire apartment.",
    5:
      "Suppose the first performance award comes after probation. Saving one sixth of the expected award every month would require " +
      m(a.variable.div(6)) +
      ". Compare that target with " +
      m(after) +
      " available after ordinary rent before deciding how much you can set aside for a course.",
    6:
      "A bus pass and an occasional cab might cost a tenth of your after-rent cash. In that scenario reserve " +
      m(after.div(10)) +
      " for commuting and keep " +
      m(after.mul(".9")) +
      " for other expenses. Compare the result with actual fares and the required number of office days.",
    7:
      "A lease renewal that increases rent by ten percent takes another " +
      m(rent.div(10)) +
      " each month. That puts annual housing payments at " +
      m(offer.annualRent.mul("1.1")) +
      ". Recalculate old-regime relief separately before assuming the entire increase becomes an exemption.",
    8:
      "If one salary payment arrives late, covering rent and half of your usual remaining budget requires " +
      m(rent.plus(after.div(2))) +
      " in available cash. Check whether your joining incentive is payable before the first payroll cutoff or only with a later pay cycle.",
    9:
      "Consider a course paid in three instalments equal to one third of your incentive. Each would cost " +
      m(a.variable.div(3)) +
      ". Paying from recurring income instead leaves " +
      m(after.minus(a.variable.div(3))) +
      " in each instalment month after the modeled rent.",
    10:
      "A regular transfer of one fifth of the monthly bank credit would set aside " +
      m(regular.div(5)) +
      ". Across twelve months the fund would reach " +
      m(regular.mul("2.4")) +
      " before growth. This plan leaves the performance award available for less predictable costs.",
    11:
      "Comparing the fixed portion with an employer offering no incentive? Ask for annual cash of " +
      m(cash) +
      " to match this recurring gross component. Matching the entire target requires another " +
      m(a.variable) +
      ", even before adjusting the employer retirement contribution.",
    12:
      "Dividing this package into twelve equal pieces suggests " +
      m(ctc.div(12)) +
      " per month. That overstates ordinary spending money by " +
      m(ctc.div(12).minus(regular)) +
      ". Trace that gap to the employer costs, deductions and the deferred incentive before agreeing to any monthly loan commitment.",
    13:
      "Check the income figure used for the resident rebate. Gross salary exceeds taxable pay by " +
      m(a.gross.minus(modern.assessment.taxable)) +
      " under the new method. Interest from other accounts can move the combined income into a different result, so test that amount on the separate income tax page.",
    14:
      "The new method starts with " +
      m(modern.assessment.basic) +
      " in slab tax before allowing " +
      m(modern.assessment.rebate) +
      " of rebate or rebate relief. Check both entries if an award changes shortly before payroll closes. The benefit depends on final taxable income.",
    15:
      "If the annual award arrives in two equal tranches, each gross payment adds " +
      m(a.variable.div(2)) +
      " before withholding. A month with one tranche can look unusually generous alongside ordinary gross pay of " +
      m(cash.div(12)) +
      ". Keep the two kinds of credit separate in your bank reconciliation.",
    16:
      "For a move with a refundable deposit of four months, the landlord would hold " +
      m(rent.mul(4)) +
      ". Building that amount over eight paydays requires " +
      m(rent.div(2)) +
      " per month in addition to rent. Allow for any overlap between the old and new lease.",
    18:
      "A planned career break lasting two months would interrupt about " +
      m(regular.mul(2)) +
      " of ordinary cash inflows. The rent alone would still require " +
      m(rent.mul(2)) +
      ". Check whether incentive eligibility requires employment on a particular date before choosing a departure month.",
    20:
      "Replacing the entire annual performance award with a fixed allowance at the same target would add " +
      m(a.variable.div(12)) +
      " to recurring gross pay each month. If the employer simultaneously changes basic salary, rerun the provident fund comparison before treating this as the bank-credit increase.",
    22:
      "An employer-funded benefit costing one percent of this package would absorb " +
      m(ctc.div(100)) +
      " of the annual budget if carved out of cash allowances. Ask for the revised gross figure and check whether any portion must also appear as a taxable benefit.",
    25:
      "To earmark three months of regular outgoings at half your ordinary take-home rate, the target reserve is " +
      m(regular.mul("1.5")) +
      ". Compare that with the target award of " +
      m(a.variable) +
      " before assuming one payout can fund the entire reserve.",
    30:
      "An annual school payment equal to two months of ordinary income would require " +
      m(regular.mul(2)) +
      ". Dividing that payment across twelve advance transfers needs " +
      m(regular.div(6)) +
      " each month. The timing matters when the school deadline precedes the performance review.",
    35:
      "Compare the projected old tax with a payroll estimate that already includes rent relief. Adding the same exemption again would reduce the stated base twice. The single supported reduction here is " +
      m(old.assessment.deductions.hra) +
      ", leaving " +
      m(old.assessment.taxable) +
      " after the remaining deductions.",
    40:
      "An overseas team schedule might require occasional travel that the employer reimburses later. A trip costing half of ordinary net pay ties up " +
      m(regular.div(2)) +
      " until settlement. Track that advance separately from the recurring pay shown here.",
    50:
      "Check whether the headline package or the taxable figure is being used to test surcharge. Here the difference between CTC and new taxable income is " +
      m(ctc.minus(modern.assessment.taxable)) +
      ". Add other ordinary income separately before evaluating any threshold near this salary.",
    60:
      "Review the new-regime surcharge of " +
      m(modern.assessment.surcharge) +
      " separately from relief of " +
      m(modern.assessment.relief) +
      ". The subsequent cess contributes " +
      m(modern.assessment.cess) +
      " to the annual bill. A slab-only estimate omits these entries and can overstate expected bank credits.",
    75:
      "Quarterly incentive payments would each add " +
      m(a.variable.div(4)) +
      " before deductions. Ask payroll how the tax estimate is updated when a quarter falls short of target. The baseline assumes all four payments arrive, with combined variable earnings of " +
      m(a.variable) +
      ".",
    100:
      "A crore of total compensation can include equity with a vesting timetable. This example instead assumes cash gross earnings of " +
      m(a.gross) +
      ". If shares replace the incentive, remove " +
      m(a.variable) +
      " from the expected cash schedule and obtain a separate valuation and tax assessment for the award.",
  };
  const spread = a.net.minus(b.net).abs();
  return {
    values: {
      ctc: ctc.toString(),
      gratuity: a.gratuity.toString(),
      variable: a.variable.toString(),
      rent: offer.annualRent.toString(),
    },
    headers: ["Annual component", "Old regime", "New regime"],
    rows: [
      ...old.rows.map((r, i) => [
        r.component,
        m(r.annual),
        m(modern.rows[i].annual),
      ]),
      ["Monthly net", m(old.monthly), m(modern.monthly)],
    ],
    sections: [
      ["A budget decision at this salary", focus[n]],
      [
        "What reaches your account",
        `A resident aged 35 with annual cost to company of ${m(ctc)} would average ${m(modern.monthly)} per month under the new regime. The old regime gives ${m(old.monthly)} with the same offer. ${spread.eq(0) ? "Both choices leave the same annual cash, so compare the paperwork needed to substantiate claims." : (a.net.gt(b.net) ? "Choosing the new regime" : "Choosing the old regime") + " leaves " + m(spread) + " more each year, equivalent to " + m(spread.div(12)) + " a month."} These figures assume a full year on Maharashtra payroll in the men's wage category. They include the entire performance award. A bank statement for an ordinary month may show considerably less.`,
      ],
      [
        "Reconstruct the offer letter",
        `Start with the employer's budget of ${m(ctc)}. Basic salary accounts for ${m(a.basic)} at forty percent of that figure. Housing allowance adds ${m(a.hra)}, half of basic. The employer allocates ${m(a.employer)} to provident fund and reserves ${m(a.gratuity)} for gratuity in this example. Neither enters the salary account as spendable pay. After allocating ${m(a.variable)} to variable earnings, the remaining cash allowance is ${m(a.other)}. Adding basic, housing, variable earnings and that residual gives ${m(a.gross)} gross salary. Compare this subtotal with payroll before looking at tax.`,
      ],
      [
        "Trace the two tax bases",
        `Under the old regime the rent calculation uses ${m(offer.annualRent)} paid annually and ${m(a.basic)} of qualifying salary in a non-metro location. The resulting exemption is ${m(old.assessment.deductions.hra)}. Switching to a listed metro while keeping rent unchanged gives ${m(city.assessment.deductions.hra)} because the rent excess and the actual allowance still constrain the result. Old taxable pay comes to ${m(old.assessment.taxable)}. After a rebate of ${m(old.assessment.rebate)} and cess of ${m(old.assessment.cess)}, liability is ${m(b.tax)}. New taxable pay reaches ${m(modern.assessment.taxable)}, giving ${m(a.tax)} tax. ${a.tax.isZero() ? "A zero liability here does not remove employee contributions or employment tax." : "The new calculation takes " + percent(a.tax.div(a.gross)) + " of gross pay including cess. Its surcharge before marginal relief is " + m(modern.assessment.surcharge) + "."}`,
      ],
      [
        "What changes if you save more?",
        `The baseline deducts ${m(a.employee)} in employee PF for the year. Applying the contribution percentage to full basic instead produces ${m(full.annual.employee)} in employee contributions and ${m(full.annual.employer)} from the employer. Within the same total budget this leaves ${m(full.monthly)} monthly under the new regime. Separately, adding ${m(ctc.mul(".08"))} of eligible personal savings to the original old-regime case brings the combined savings deduction to ${m(extra.assessment.deductions.section80C)}. Income tax falls by ${m(b.tax.minus(extra.annual.tax))}. The investment still comes out of your own bank account. Measure the cash committed alongside the tax saved.`,
      ],
      [
        "Check location and payout timing",
        states
          .map(
            (x) =>
              x.name +
              " payroll deducts " +
              m(x.annual.professional) +
              " a year and leaves " +
              m(x.monthly) +
              " per month under the new regime.",
          )
          .join(" ") +
          ` For another state, enter the actual annual amount from payroll. For a bonus paid once a year, fixed gross earnings total ${m(cash)}. Reserving all the modeled deductions evenly leaves roughly ${m(regular)} in a regular month, with ${m(regular.minus(rent))} remaining after ${m(rent)} rent. Actual withholding may move when the award is paid.`,
      ],
      [
        "Price a second offer",
        `Compare a package worth ${m(otherSalary)} with the same proportions for basic, rent, gratuity and variable pay. Its new-regime gross salary is ${m(other.annual.gross)} and annual income tax is ${m(other.annual.tax)}. Monthly net becomes ${m(other.monthly)}. The larger offer therefore adds ${m(gap)} per month before any change in expenses. A commute costing ${m(gap.div(4))} more every month would absorb a quarter of that gain. Use actual travel and rent quotes before treating the full difference as extra savings.`,
      ],
    ],
  };
}
export function loanExample(loan: Loan): Example {
  const [kind, lakh, months, rate] = loan,
    principal = d(lakh).mul(100000),
    fee = principal.mul(".01"),
    extra = principal.mul(".1");
  const v = { kind, principal, months, annualRate: rate, fee };
  const r = emi(v),
    first = r.schedule[0],
    year = r.schedule[11],
    last = r.schedule.at(-1)!;
  const pre = emi({ ...v, prepayments: { 12: extra } }),
    short = emi({ ...v, months: months - 12 }),
    higher = emi({ ...v, annualRate: d(rate).plus(1) });
  const midpoint = r.schedule[months / 2 - 1];
  const decision: Record<number, string> = {
    30:
      "If construction ends late, rent can overlap your loan. A six-month overlap costs " +
      m(r.payment.mul(6)) +
      " in instalments alone. Ask which amount the lender actually disburses before possession, since staged releases change the initial interest calculation.",
    50:
      "Planning to move halfway through the contract? At month " +
      midpoint.month +
      " the outstanding home loan is " +
      m(midpoint.balance) +
      ". Deduct that balance from a prospective sale price before estimating funds available for the next purchase. Obtain a dated settlement quote before signing.",
    8:
      "A two-year replacement cycle changes the comparison. At the end of month twenty-four the amount outstanding is " +
      m(r.schedule[23].balance) +
      ". Compare that with a realistic trade-in offer to see whether a sale would leave enough for another down payment.",
    12:
      "A household sharing the vehicle equally might reserve " +
      m(r.payment.div(2)) +
      " each month per driver. Decide who covers the shortfall if one driver moves away. Insurance renewal and servicing will still fall due on top of that contribution.",
    3:
      "If the loan bridges a delayed reimbursement, timing matters. Six scheduled payments total " +
      m(r.payment.mul(6)) +
      " and still leave " +
      m(r.schedule[5].balance) +
      " to clear. Ask whether a settlement is permitted that early and obtain the charge in writing.",
    5:
      "For a debt consolidation quote, compare the new payment of " +
      m(r.payment) +
      " with the sum of the instalments being replaced. Include settlement fees on those older accounts. Extending the repayment term can reduce immediate pressure while increasing lifetime cost.",
  };
  const purpose = {
    home: "For a home purchase, budget separately for registration, repairs and the first society bill. A home loan can continue long after the initial rate period. Ask when the benchmark next resets and which part of the spread stays fixed.",
    car: "For a vehicle purchase, compare the on-road invoice with the principal. A dealer can finance an insurance premium or accessory bundle along with the car. A lower instalment can conceal a larger down payment or a balloon payment at the end.",
    personal:
      "With an unsecured personal loan, first check the cash actually credited. A fee deducted before disbursement reduces the amount available for the expense. Compare that shortfall with another lender’s quote for the same amount in hand.",
  }[kind];
  return {
    values: {
      kind,
      principal: principal.toString(),
      months: String(months),
      rate,
      fee: fee.toString(),
    },
    headers: ["Plan", "EMI", "Interest", "Months"],
    rows: [r, pre, short, higher].map((x, i) => [
      [
        "Baseline",
        "Prepay in month 12",
        "One year shorter",
        "Rate up one point",
      ][i],
      m(x.payment),
      m(x.totalInterest),
      String(x.schedule.length),
    ]),
    sections: [
      [
        "What the monthly quote buys",
        `Borrowing ${m(principal)} at an illustrative annual rate of ${rate}% for ${months} months leads to an instalment of ${m(r.payment)}. This is a reducing-balance illustration with regular monthly due dates. The rate stays unchanged throughout the schedule. ${purpose} ${decision[lakh]} A reserve covering three scheduled payments would require ${m(r.payment.mul(3))}. Add the upfront cost separately when deciding how much cash to hold on the day the lender transfers funds. The figures below assume a processing fee of ${m(fee)} paid separately before the first instalment. Replace that assumption with the amount in your offer.`,
      ],
      [
        "From the first due date to the last",
        `In the first month the lender charges ${m(first.interest)} in interest. The remainder of the payment, ${m(first.principal)}, reduces the amount owed to ${m(first.balance)}. After twelve payments you have sent ${m(r.payment.mul(12))} to the lender. Only ${m(principal.minus(year.balance))} has reduced principal. The rest represents the cost of borrowing during that first year. The outstanding amount of ${m(year.balance)} determines the following month's interest. By the last payment interest falls to ${m(last.interest)} and principal accounts for ${m(last.principal)}. A statement that rounds each entry can differ slightly from this full precision calculation.`,
      ],
      [
        "A payment from annual savings",
        `Suppose you can release ${m(extra)} immediately after the twelfth instalment. Applying it to principal leaves ${m(pre.schedule[11].balance)} outstanding. Keeping the original payment closes the account in month ${pre.schedule.length}, saving ${months - pre.schedule.length} monthly payment dates. Lifetime interest drops from ${m(r.totalInterest)} to ${m(pre.totalInterest)}. The difference of ${m(r.totalInterest.minus(pre.totalInterest))} is a nominal saving spread over future months. Check how the lender applies partial payments and whether a charge applies before committing your cash. Keeping a reserve for unexpected bills may matter more than retiring the loan early.`,
      ],
      [
        "Choose a shorter commitment",
        `Starting with a term of ${months - 12} months instead would require ${m(short.payment)} each month. That is an extra ${m(short.payment.minus(r.payment))} from the very first due date. Interest would total ${m(short.totalInterest)}, a reduction of ${m(r.totalInterest.minus(short.totalInterest))} compared with the baseline. The shorter loan makes that extra amount compulsory every month. The prepayment plan depends on having a single sum available after one year. Test each against months when income is low or another large expense is due.`,
      ],
      [
        "Allow for a different rate",
        `At ${d(rate).plus(1)}% for the original term, the same loan requires ${m(higher.payment)} per month. Setting aside the difference of ${m(higher.payment.minus(r.payment))} during a trial month is one way to test affordability. Interest increases by ${m(higher.totalInterest.minus(r.totalInterest))} over the full term. This comparison starts both loans on day one. For an actual reset, enter the balance on the reset date and the number of payments still due. Include the original fee only when comparing total costs from inception. Baseline payments including the assumed fee total ${m(r.total)}.`,
      ],
    ],
  };
}
