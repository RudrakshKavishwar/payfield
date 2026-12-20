import pf from "../data/in/employment.json";
import professional from "../data/in/professional-tax.json";
import ppf from "../data/in/ppf.json";
export const tools = {
  inflation: [
    "Inflation calculator for India",
    "Project the future cost of your expenses and track the purchasing power of a fixed rupee amount.",
  ],
  "buy-vs-rent": [
    "Buy vs rent calculator",
    "Compare home equity with renting and investing the difference over your chosen holding period.",
  ],
  "sip-goal": [
    "SIP goal calculator",
    "Find the monthly SIP needed to reach a savings goal, including your existing investments.",
  ],
  swp: [
    "SWP calculator",
    "Estimate how long monthly withdrawals can last and how much may remain invested.",
  ],
  "income-tax": [
    "Income tax calculator for India",
    "Compare resident salary tax under the old and new regimes, including rebates, marginal relief and cess.",
  ],
  "in-hand-salary": [
    "CTC to in-hand salary calculator",
    "Separate cash pay, employer costs and payroll deductions. Compare monthly take-home pay with annual CTC.",
  ],
  emi: [
    "Loan EMI calculator",
    "Check a home, car or personal loan payment, add a prepayment and inspect every month of the reducing balance.",
  ],
  sip: [
    "Step-up SIP calculator",
    "Compare contributions with projected investment value and purchasing power after inflation.",
  ],
  "lumpsum-fd-rd": [
    "Lump sum, FD and RD calculator",
    "Compare a single investment with recurring deposits and check annual interest against bank TDS thresholds.",
  ],
  gst: [
    "GST calculator for India",
    "Add GST to a price or extract it from an invoice and split the tax by supply type.",
  ],
  "hra-exemption": [
    "HRA exemption calculator",
    "Find the lowest of the three rent allowance limits for the same occupancy period.",
  ],
  "epf-gratuity": [
    "EPF and gratuity calculator",
    "Project provident fund contributions and estimate gratuity from eligible wages and completed service.",
  ],
  ppf: [
    "PPF balance calculator",
    "Explore the effect of the April deposit date on yearly interest and the projected Public Provident Fund balance.",
  ],
  "tax-saving-optimizer": [
    "India tax-saving optimizer",
    "Compare regimes, see which eligible deductions reduce tax and find the point where the old regime costs less.",
  ],
} as const;
export type IndiaTool = keyof typeof tools;
export type Tool = Exclude<IndiaTool, "tax-saving-optimizer">;
export const allToolKeys = Object.keys(tools) as IndiaTool[];
export const toolKeys = allToolKeys.filter((k) => k !== "tax-saving-optimizer");
export const guides = {
  "how-to-choose-tax-regime": [
    "How to choose between old and new tax regime",
    "tax-saving-optimizer",
  ],
  "old-vs-new-regime": [
    "Old or new tax regime for a salaried resident?",
    "income-tax",
  ],
  "in-hand-salary": [
    "Reading an Indian offer letter from CTC to bank credit",
    "in-hand-salary",
  ],
  "hra-exemption": [
    "How to document rent and calculate an HRA exemption",
    "hra-exemption",
  ],
  "epf-explained": [
    "Understanding your EPF passbook and pension share",
    "epf-gratuity",
  ],
  "sip-vs-lumpsum": ["SIP or lump sum for a dated savings goal?", "sip"],
  "emi-prepayment": ["How a prepayment changes your EMI schedule", "emi"],
  "gst-basics": ["Reading GST on Indian invoices", "gst"],
  "ppf-basics": ["PPF deposits, interest dates and maturity", "ppf"],
} as const;
export type Guide = keyof typeof guides;
export const guideKeys = Object.keys(guides) as Guide[];
export const levels = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 25, 30, 35, 40,
  50, 60, 75, 100,
];
export const loans = [
  ["home", 30, 240, "8.5"],
  ["home", 50, 180, "9"],
  ["car", 8, 60, "9.5"],
  ["car", 12, 48, "10"],
  ["personal", 3, 24, "13"],
  ["personal", 5, 36, "12"],
] as const;
export type Loan = (typeof loans)[number];
export const payPath = (n: number) => "/in/in-hand-salary/" + n + "-lakh";
export const loanPath = (v: Loan) => "/in/emi/" + v[0] + "/" + v[1] + "-lakh";
export const titleAmount = (n: number) =>
  n === 100 ? "₹1 crore" : "₹" + n + " lakh";
export const indiaPages: Record<string, string> = {
  "/in": "India tax, salary and savings calculators",
};
for (const id of allToolKeys)
  indiaPages["/in/calculators/" + id] = tools[id][0];
for (const id of guideKeys) indiaPages["/in/guides/" + id] = guides[id][0];
for (const n of levels)
  indiaPages[payPath(n)] = titleAmount(n) + " CTC to monthly in-hand salary";
for (const loan of loans)
  indiaPages[loanPath(loan)] =
    titleAmount(loan[1]) + " " + loan[0] + " loan EMI and interest";
export function estimate(path: string) {
  const last = path.split("/").at(-1)!;
  const tool = path.includes("/guides/")
    ? guides[last as Guide]?.[1]
    : path.startsWith("/in/in-hand-salary/")
      ? "in-hand-salary"
      : last;
  if (tool === "in-hand-salary" && professional.data.confidence !== "complete")
    return "Professional tax depends on payroll location. Outside Maharashtra, Gujarat and Telangana, enter the annual amount from payroll.";
  if (tool === "epf-gratuity" && pf.data.epfInterest === null)
    return "The current EPF interest rate is unconfirmed. Enter a projection rate to calculate a balance.";
  if (tool === "ppf")
    return (
      "The projection holds the published " +
      ppf.data.rate +
      "% PPF rate constant. Future quarterly rates may change."
    );
  return "";
}
