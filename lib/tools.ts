export const tools = {
  paycheck: [
    "Paycheck calculator",
    "Estimate take-home pay per check and per year after federal, payroll and state taxes.",
  ],
  "salary-hourly": [
    "Salary to hourly calculator",
    "Translate a job offer into hourly, daily, weekly and monthly earnings.",
  ],
  "student-loan-payoff": [
    "Student loan payoff calculator",
    "Estimate monthly payments, payoff date and interest saved with extra payments on a fixed-rate student loan.",
  ],
  "auto-loan": [
    "Auto loan calculator",
    "Compare monthly payments and total interest after a trade-in, sales tax and fees.",
  ],
  inflation: [
    "US inflation calculator",
    "See what today’s purchases could cost later and how much buying power your dollars could lose.",
  ],
  "compound-interest": [
    "Compound interest calculator",
    "Separate deposits from earnings and compare when monthly contributions start growing.",
  ],
  "india-vs-us-salary": [
    "India vs US salary comparison",
    "Compare Indian CTC and US gross pay after taxes, then see how much of a comparable local budget each salary covers.",
  ],
  mortgage: [
    "Mortgage calculator",
    "See how your down payment, interest rate and extra principal change your housing costs.",
  ],
  "salary-after-tax-by-state": [
    "Salary after tax by state",
    "Compare estimated net pay across all 50 states and DC on the same annual salary.",
  ],
  "rent-affordability": [
    "Rent affordability calculator",
    "Compare two monthly rent budgets and check the income a landlord may ask for.",
  ],
  "retirement-401k": [
    "401(k) calculator",
    "Project retirement savings with raises, a company match and inflation.",
  ],
  "debt-payoff": [
    "Debt payoff calculator",
    "Find out how long your balances could last under snowball and avalanche repayment.",
  ],
  "cost-of-living": [
    "Cost of living calculator",
    "Compare the salary needed for similar purchasing power in two US metro areas.",
  ],
} as const;
export type Slug = keyof typeof tools;
export const slugs = Object.keys(tools) as Slug[];
