import type { Slug } from "../tools";
import type { IndiaTool } from "../india";
import type { Result } from "../calc/results";
import type { Output } from "../calc/in/ui";

export type Kind = Slug | IndiaTool;
// Only named output fields cross the boundary. Notes, form values, schedules
// and user-supplied labels are never included.
function template(fields: string[], copy: string, ...tips: string[]) {
  return { fields, copy, tips };
}
export const templates = {
  "india-vs-us-salary": template(
    ["India monthly take-home", "US monthly take-home"],
    "Your estimated monthly take-home is {0} in India and {1} in the US. Compare the same lifestyle in both places using local prices. The exchange rate only affects the cash comparison.",
    "Include housing, transport, healthcare and everyday spending in both budgets.",
  ),
  inflation: template(
    [
      "Future cost of the same purchases",
      "Buying power in today’s money",
      "Buying power lost",
    ],
    "The same purchases would cost {0} at the end of the period. Keeping the starting amount in cash would leave you with {1} in today’s money. That represents a loss of {2} in purchasing power.",
    "Try a shorter time horizon or a different inflation assumption.",
  ),
  "student-loan-payoff": template(
    ["Scheduled payment", "Total interest", "Interest saved"],
    "Your scheduled payment is {0} before extra principal. The projected interest is {1}. Compared with the original term you save {2} in interest.",
    "Try a smaller monthly extra payment.",
  ),
  "buy-vs-rent": template(
    ["Buyer wealth", "Renter wealth"],
    "Buying leaves estimated wealth of {0}. Renting leaves {1}. Both scenarios invest the difference in monthly costs.",
    "Try a shorter holding period.",
  ),
  "sip-goal": template(
    ["Monthly SIP", "Projected value"],
    "Your estimated monthly SIP is {0}. The projected final value is {1}. Your existing balance also earns the assumed return.",
    "Test a lower return.",
  ),
  swp: template(
    ["Total withdrawn", "Closing balance"],
    "The plan pays out {0} in total. The projected balance ends at {1}. Withdrawals stop when funds run out.",
    "Try reducing the monthly withdrawal.",
  ),
  "tax-saving-optimizer": template(
    ["Old tax", "New tax", "Tax difference", "Additional saving"],
    "With your available claims, annual tax is {0} under the old regime and {1} under the new regime. {comparison} The gap is {2}. Compared with the lower tax using only existing claims, the extra room reduces your best available tax by {3}.",
    "Remove any unconfirmed claims and compare the result again.",
    "Check the cost of each eligible expense against the tax it saves.",
  ),
  paycheck: template(
    [
      "Take-home per check",
      "Annual net",
      "Effective tax rate",
      "Marginal federal rate",
    ],
    "You keep {0} per paycheck, or {1} over the year. The taxes shown account for {2} of your gross pay. The marginal federal rate of {3} applies at the top of your taxable income, so it can differ from your overall rate.",
    "Change pay frequency to see how the same annual pay is split across checks.",
    "Compare the deductions with a recent pay stub.",
  ),
  "salary-after-tax-by-state": template(
    ["Highest modeled net", "Jurisdictions with estimates"],
    "The highest annual take-home estimate is {0}. The comparison covers {1} jurisdictions with enough information to estimate pay. The ranking reflects taxes and deductions, without adjusting for local living costs.",
    "Compare housing expenses in the places you are considering.",
  ),
  "salary-hourly": template(
    ["Hourly", "Weekly", "Annual"],
    "Your schedule works out to {0} per hour. That gives you {1} for a typical paid week. Across the paid weeks you entered, gross earnings total {2}.",
    "Reduce paid weeks to model unpaid time off.",
  ),
  mortgage: template(
    [
      "Loan amount",
      "Scheduled principal & interest",
      "First monthly outlay",
      "Total interest",
    ],
    "You would borrow {0}, with a scheduled principal and interest payment of {1}. Your first monthly outlay is {2} after the other housing costs and extra payments entered. Interest over the schedule totals {3}.",
    "Compare the payoff schedule with and without extra principal.",
  ),
  "auto-loan": template(
    ["Amount financed", "Monthly payment", "Total interest"],
    "You finance {0} after the purchase adjustments. The scheduled monthly payment is {1}. Interest adds {2} over the term.",
    "Try a shorter term and compare the payment with total interest.",
  ),
  "rent-affordability": template(
    [
      "Monthly rent at 30%",
      "Monthly rent under 50/30/20",
      "Annual income at 3× rent",
    ],
    "The gross income guideline gives a rent budget of {0} a month. The take-home budget leaves {1} for rent after other essential expenses. The landlord income test uses the asking rent and gives an annual income target of {2}.",
    "Include utilities and commuting in your other essential expenses.",
  ),
  "retirement-401k": template(
    [
      "Your deposits",
      "Employer deposits",
      "Projected balance",
      "In today’s dollars",
    ],
    "Your contributions total {0} and employer deposits total {1}. With the assumed growth, the projected balance is {2}. That amount has the purchasing power of {3} today under your inflation assumption.",
    "Try a lower return to see how sensitive the projection is.",
  ),
  "compound-interest": template(
    ["Total invested", "Interest earned", "Ending balance"],
    "Your starting amount and deposits total {0}. The interest component is {1}. Together they give a projected ending balance of {2}.",
    "Change the timing of deposits to see how long each earns interest.",
  ),
  "cost-of-living": template(
    ["Equivalent salary", "Price difference"],
    "The equivalent salary in the destination is {0}. The difference in overall price levels is {1} relative to your starting location. Your own spending mix may differ from the regional average.",
    "Check the housing row against actual rents in your destination.",
  ),
  "debt-payoff": template(
    [
      "Monthly budget",
      "Months to payoff",
      "Avalanche interest",
      "Snowball interest",
    ],
    "With a monthly budget of {0}, the selected plan takes {1} months to clear the balances. Paying higher rates first costs {2} in interest. Starting with smaller balances costs {3} in interest.",
    "Adjust the extra payment and compare both payoff times.",
  ),
  "income-tax": template(
    ["Old tax", "New tax", "Tax difference"],
    "Annual income tax comes to {0} under the old regime and {1} under the new regime. {comparison} The annual difference is {2}.",
    "Compare the taxable income and rebate rows to see where the results diverge.",
    "Check that your deduction amounts match your records.",
  ),
  "in-hand-salary": template(
    [
      "Monthly net",
      "Annual net",
      "Income tax",
      "Employee PF",
      "Professional tax",
    ],
    "Your average monthly in-hand pay is {0}, or {1} for the year. Annual deductions include {2} in income tax, {3} in employee PF and {4} in professional tax. Your actual monthly credit can vary with the timing of variable pay.",
    "Check the PF setting against your payslip.",
    "Switch regimes to compare the monthly amount.",
  ),
  emi: template(
    ["Monthly EMI", "Months", "Total interest", "Total with fee"],
    "Your scheduled EMI is {0} and the repayment schedule runs for {1} months. Interest over that period totals {2}. Including the processing fee, the total cost of repaying the loan is {3}.",
    "Try a prepayment and compare total interest and the final repayment month.",
  ),
  sip: template(
    ["Invested", "Future value", "Gain", "Today's purchasing power"],
    "Your contributions add up to {0}. At the assumed return, the projected value is {1}, with a net change of {2} on your contributions. After adjusting for inflation, that is worth {3} in today’s money. Returns are not guaranteed.",
    "Try a lower return and compare purchasing power.",
    "Adjust the annual step-up to see how your contributions change.",
  ),
  "lumpsum-fd-rd": template(
    ["Invested", "Gain", "Final balance"],
    "Your deposits total {0}. The projected interest is {1}. The resulting balance is {2} before any tax withheld.",
    "Check the yearly interest amounts against the threshold flags.",
  ),
  gst: template(
    ["Before GST", "GST", "Invoice total"],
    "The amount before GST is {0}. GST adds {1} to that base. The invoice total including tax is {2}.",
    "Check the supply type against the tax split on your invoice.",
  ),
  "hra-exemption": template(
    ["Received", "Exempt HRA", "Taxable"],
    "You receive {0} in house rent allowance. The lowest of the applicable amounts gives an exemption of {1}. The remaining taxable allowance is {2}.",
    "Check that salary, allowance and rent cover the same period.",
  ),
  "epf-gratuity": template(
    ["Monthly EPF", "EPF balance", "Gratuity"],
    "The monthly amount credited to EPF is {0}. The projected EPF balance is {1} under the selected assumptions. The separate gratuity estimate is {2}.",
    "Compare the pension diversion with your payroll statement.",
  ),
  ppf: template(
    ["Closing balance"],
    "The projected closing balance is {0}. The yearly table separates interest from the running balance. The projection assumes the current rate continues throughout the period.",
    "Compare how the deposit date affects the first interest credit.",
  ),
} satisfies Record<Kind, ReturnType<typeof template>>;
export type Facts = { kind: Kind; figures: Record<string, string> };
export function explain(kind: Kind, result: Result | Output) {
  const india = "items" in result;
  const output = india ? Object.fromEntries(result.items) : result.metrics;
  if (india && kind === "in-hand-salary")
    for (const [label, value] of result.rows ?? []) output[label] = value;
  const { fields, copy, tips } = templates[kind];
  const figures = Object.fromEntries(
    fields.map((label) => [label, output[label]]),
  );
  const comparison =
    india && (kind === "income-tax" || kind === "tax-saving-optimizer")
      ? ({
          "Old regime": "The old regime costs less for these inputs.",
          "New regime": "The new regime costs less for these inputs.",
          "Equal tax": "Both regimes give the same tax.",
        }[output["Lower tax"]] ?? "Compare the taxable amounts below.")
      : "";
  const text = copy
    .replace("{comparison}", comparison)
    .replace(/\{(\d+)\}/g, (_, n) => figures[fields[Number(n)]]);
  return {
    text,
    tips,
    facts: { kind, figures },
    lang: india ? "en-IN" : "en-US",
  };
}
