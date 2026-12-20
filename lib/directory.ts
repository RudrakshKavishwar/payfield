import { pages } from "./seo/paths";
import { isIndexable } from "./seo/indexing";
import { tools, type Slug } from "./tools";
import { guides } from "./guides";
import { tools as india, type IndiaTool } from "./india";
const summaries: Record<string, string> = {
  "/": "Explore US pay, housing, savings and career tools.",
  "/in": "Explore salary, tax, GST and savings tools in rupees.",
  "/guides": "Read practical guides to US pay and personal finance.",
  "/about": "Learn how we calculate estimates and review sources.",
  "/contact": "Report an issue or suggest a correction.",
  "/privacy": "See how site visits and optional analytics work.",
  "/terms": "Read terms for using these resources.",
  "/disclaimer": "Understand the limits of financial estimates.",
  "/data-status": "Check sources and verification dates.",
  "/financial-calendar": "See selected tax and savings deadlines for India and the US.",
  "/emergency-fund": "Plan your emergency savings goal and see how long it could take to reach it.",
  "/credit-card-payoff": "Compare credit card payoff time and interest with extra monthly payments.",
  "/in/credit-card-payoff": "Estimate credit card interest and compare extra monthly payments in rupees.",
  "/take-home-pay": "See what stays in your paycheck at ten salary levels.",
  "/salary-needed-to-rent":
    "Check required income for four home sizes in 50 markets.",
  "/cost-of-living": "Compare pay, rents and prices before a move.",
  "/in/guides/how-to-choose-tax-regime":
    "Find the switching point using confirmed claims and realistic costs.",
  "/in/guides/old-vs-new-regime":
    "Compare exemptions, deductions and final liability.",
  "/in/guides/in-hand-salary":
    "Separate recurring salary from bonuses and employer costs.",
  "/in/guides/hra-exemption":
    "Check rent records, eligible pay and location limits.",
  "/in/guides/epf-explained":
    "Trace contributions from a payslip to your provident fund.",
  "/in/guides/sip-vs-lumpsum":
    "Compare monthly investments with an upfront deposit.",
  "/in/guides/emi-prepayment":
    "See how extra principal changes a repayment plan.",
  "/in/guides/gst-basics": "Check invoices and separate tax from price.",
  "/in/guides/ppf-basics": "Plan deposits around interest dates and maturity.",
};
export function directoryItem(url: string) {
  const title = pages[url],
    id = url.split("/").at(-1)!;
  const isIndia = url.startsWith("/in/");
  let type = "Page",
    description = summaries[url];
  if (["/emergency-fund", "/credit-card-payoff", "/in/credit-card-payoff"].includes(url)) {
    type = "Calculator";
  } else if (url.includes("/calculators/")) {
    type = "Calculator";
    description = isIndia ? india[id as IndiaTool][1] : tools[id as Slug][1];
  } else if (url.includes("/guides/")) {
    type = "Guide";
    description = description ?? guides.find(([slug]) => slug === id)![2];
  } else if (url.startsWith("/take-home-pay/")) {
    type = "State";
    description = "Compare net pay across salaries and review state tax rules.";
  } else if (url.startsWith("/salary-needed-to-rent/")) {
    type = "City";
    description = "Compare local rent benchmarks and salary targets.";
  } else if (url.startsWith("/cost-of-living/")) {
    type = "Comparison";
    description = "Compare purchasing power, rents and equivalent salaries.";
  } else if (url.startsWith("/in/emi/")) {
    type = "Loan example";
    description = "See an EMI schedule with interest and prepayment scenarios.";
  } else if (url.startsWith("/in/in-hand-salary/")) {
    type = "Salary example";
    description = "Compare monthly take-home pay under both tax regimes.";
  }
  return { url, title, type, description };
}
export function searchIndex() {
  return Object.keys(pages).filter(isIndexable).map(directoryItem);
}
