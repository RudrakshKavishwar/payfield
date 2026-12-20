import type { Slug } from "./tools";
export const copy: Record<Slug, [string, Slug[], ...string[][]]> = {
  "india-vs-us-salary": [
    "We calculate local take-home pay for each offer and divide it by your local monthly expenses. A result of 2× means one month of pay could cover two months of that budget. The US take-home needed for equal coverage is India’s coverage multiplied by your US budget.",
    ["paycheck", "cost-of-living", "salary-after-tax-by-state"],
    [
      "Which salary should I enter?",
      "Use annual CTC for India and annual gross cash salary for the US. Exclude US employer costs from gross pay.",
    ],
    [
      "How do I compare the same lifestyle?",
      "Price similar housing, utilities, healthcare, food and transport in each location. Exclude deductions already taken from pay.",
    ],
    [
      "Is this an official purchasing power parity index?",
      "No. This compares your own budgets. Results depend on how closely the two budgets match.",
    ],
    [
      "Is the exchange rate required?",
      "Only for the cash difference. Enter how many rupees one US dollar buys. No live rate is fetched.",
    ],
    [
      "What does a negative amount mean?",
      "Negative cash left means spending exceeds take-home pay. A negative US minus India difference means the India budget leaves more cash after conversion.",
    ],
  ],
  inflation: [
    "Multiply today’s cost by (1 + annual rate / 100) raised to the number of years. Divide the same starting amount by that growth factor to measure the future buying power of cash in today’s dollars.",
    ["compound-interest", "retirement-401k"],
    [
      "Is the starting rate a forecast?",
      "It is an editable example. Try several rates to see how sensitive the results are.",
    ],
    [
      "What does the chart show?",
      "Each point shows how much a fixed cash balance could buy in that year, expressed in today’s dollars.",
    ],
    [
      "Why are the percentages different?",
      "Price growth uses the starting price as its base. Purchasing power depends on the reciprocal of the price growth factor.",
    ],
    [
      "What happens at zero inflation?",
      "The cost of the basket and the buying power of cash stay unchanged.",
    ],
    [
      "Can I model an investment?",
      "This calculator assumes cash earns no interest. Use the compound interest calculator to model investment growth separately.",
    ],
  ],
  "student-loan-payoff": [
    "We calculate a fixed monthly payment on the current balance using the annual interest rate divided by twelve. Each month interest comes first, then principal and your extra payment. Compare total interest and the last payment month with the original schedule.",
    ["debt-payoff", "compound-interest"],
    [
      "Which balance should I enter?",
      "Use the outstanding amount when repayment starts. Include interest already added to principal.",
    ],
    [
      "Does this model forgiveness?",
      "No. The schedule assumes full repayment and excludes forgiveness and income-driven plans.",
    ],
    [
      "What if interest accrues daily?",
      "This is a monthly approximation. Your servicer’s daily accrual and payment dates can change the total.",
    ],
    [
      "Can the last payment be smaller?",
      "Yes. The schedule stops when the remaining principal and interest are paid.",
    ],
    [
      "How are extra payments applied?",
      "This model assumes the extra amount reduces principal each month without changing future due dates.",
    ],
  ],
  paycheck: [
    "Annual gross = salary or hourly wage × weekly hours × 52. Federal taxable income = max(0, gross − traditional 401(k) − annual health and other pre-tax deductions − standard deduction). Apply each marginal rate to its band, then subtract nonrefundable credits down to zero. Payroll wages exclude Section 125 health only. Subtract contributions, premiums, other deductions and all taxes from gross and divide by 52, 26, 24 or 12 checks.",
    ["salary-after-tax-by-state", "salary-hourly", "retirement-401k"],
    [
      "Why does my pay stub differ?",
      "This divides annual liability evenly. Payroll withholding uses your W-4 and pay-period rules. A real check can change when you reach the Social Security ceiling.",
    ],
    [
      "How do I include children?",
      "Enter the total annual credit you expect to qualify for. Eligible dependents affect exemptions in states that model dependent allowances. Enter federal credits separately because eligibility varies.",
    ],
    [
      "What belongs in other pre-tax?",
      "Use deductions that reduce income tax wages while leaving payroll wages intact. Roth contributions do not fit this assumption.",
    ],
    [
      "Which marginal rate is shown?",
      "It is the federal rate on the next dollar of taxable income before credits. The effective rate divides all modeled taxes by gross earnings.",
    ],
    [
      "How are state taxes estimated?",
      "The model applies resident wage rates and available basic deductions. Idaho uses an estimated indexed threshold. Credits, phaseouts, special adjustments, reciprocity and separate wage definitions may change your result.",
    ],
  ],
  "salary-hourly": [
    "Annual pay = hourly rate × hours per week × paid weeks. Divide annual pay by paid weeks for a working week, then by workdays for a day or by hours for an hour. Monthly pay averages earnings over 12 months.",
    ["paycheck", "rent-affordability"],
    [
      "Should I include paid vacation?",
      "Include weeks you receive ordinary pay. Exclude unpaid leave.",
    ],
    [
      "Does this include overtime?",
      "No. Use straight-time earnings or enter an annual total that already includes overtime for a blended rate.",
    ],
    [
      "Why is a month longer than four weeks?",
      "Four weeks times twelve covers only 48 weeks. Monthly figures spread annual earnings evenly.",
    ],
    [
      "Can I compare a four-day offer?",
      "Set workdays to four and enter the actual weekly hours. The daily figure changes with the schedule.",
    ],
    [
      "Is this take-home pay?",
      "These figures are gross. Use the paycheck calculator for estimated deductions.",
    ],
  ],
  mortgage: [
    "Monthly principal and interest M = P × r ÷ (1 − (1 + r)⁻ⁿ), where P is price less down payment, r is the annual interest percentage divided by 1200 and n is years × 12. At zero interest M = P ÷ n. Each month, interest is opening balance × r. Any extra principal shortens the term.",
    ["auto-loan", "rent-affordability", "debt-payoff"],
    [
      "What goes into the first outlay?",
      "It includes principal, interest, extra principal, monthly property tax, homeowners insurance, HOA dues and applicable PMI. Replace zero cost inputs with quotes.",
    ],
    [
      "When does PMI end here?",
      "The model charges the entered annual rate on the original loan until opening principal reaches 80% of purchase price. Actual cancellation depends on your loan terms.",
    ],
    [
      "Which rate should I enter?",
      "Use the fixed annual note rate. A disclosed APR that includes closing fees can overstate the scheduled payment.",
    ],
    [
      "Can the final payment be smaller?",
      "Yes. Principal is limited to the unpaid balance and the last payment clears it.",
    ],
    [
      "Why might lender totals differ?",
      "The schedule retains fractional cents internally. Servicers can round each payment and change escrow charges.",
    ],
  ],
  "auto-loan": [
    "Amount financed = price − trade-in − cash down + sales tax + financed fees. Monthly payment = P × r ÷ (1 − (1 + r)⁻ⁿ), with r = annual rate ÷ 1200 and n in months. At zero interest, divide P by n. Extra principal reduces the remaining balance each month. We compare interest and payoff time against the same loan without extra payments.",
    ["mortgage", "debt-payoff", "paycheck"],
    [
      "Does a trade-in reduce sales tax?",
      "Choose the tax base that matches the dealer worksheet. Some transactions tax the full selling price.",
    ],
    [
      "Which fees belong here?",
      "Include charges rolled into the loan. Leave out costs paid separately at signing.",
    ],
    [
      "Can I include a payoff on my old car?",
      "The model assumes an unencumbered trade. Obtain a payoff quote and confirm how the dealer handles outstanding debt.",
    ],
    [
      "Why does a longer term cost more?",
      "At a positive rate, a slower principal reduction usually leaves interest accruing for more months.",
    ],
    [
      "Are ownership costs included?",
      "No. Allow separately for fuel, repairs, insurance and recurring registration costs.",
    ],
  ],
  "rent-affordability": [
    "Gross guideline = annual salary ÷ 12 × 30%. The 50/30/20 budget reserves half of take-home pay for needs, so rent room = max(0, monthly net × 50% − other needs). A three-times screening rule asks for annual gross income of 36 × monthly rent.",
    ["paycheck", "cost-of-living", "mortgage"],
    [
      "Are these limits mandatory?",
      "No. These are budgeting and screening examples. Ask the property manager which criteria apply.",
    ],
    [
      "What counts as other needs?",
      "Include groceries, transport, insurance, minimum debt payments and utilities outside your rent. Avoid counting payroll deductions twice.",
    ],
    [
      "What if the budget shows zero?",
      "The needs allocation is already used up. Review other expenses before committing to a lease.",
    ],
    [
      "Should roommates combine salaries?",
      "Use combined figures only if the landlord accepts joint qualification and your budget reflects shared expenses.",
    ],
    [
      "What about deposits?",
      "Security deposits and moving costs are upfront expenses. Save for them separately.",
    ],
  ],
  "retirement-401k": [
    "For each year, grow the opening balance by the annual return. Add year-end employee deposits capped at the published regular limit, then add match rate × min(employee deposits, salary × matching ceiling). Increase pay for the next year. Real balance = ending balance ÷ (1 + inflation rate)ʸᵉᵃʳˢ.",
    ["compound-interest", "paycheck"],
    [
      "How do I model a partial match?",
      "For a company paying fifty cents per dollar on your first six percent of salary, enter 50 for match and 6 for the ceiling.",
    ],
    [
      "Will future limits change?",
      "The projection holds the regular 2026 cap fixed because future annual limits are unknown.",
    ],
    [
      "Does the cap include employer deposits?",
      "The regular employee limit here caps only your deferrals. Combined plan limits, catch-ups and compensation ceilings are outside this model.",
    ],
    [
      "When are deposits invested?",
      "The model posts both contributions at year-end. Payroll contributions invested earlier may have more time to grow.",
    ],
    [
      "Is the balance spendable cash?",
      "It is a pre-withdrawal projection. Taxes, vesting, fees and variable investment performance can affect what you keep.",
    ],
  ],
  "compound-interest": [
    "Let m be compounding periods per year and j the nominal annual rate as a fraction. Equivalent monthly growth g = (1 + j/m)^(m/12). After n months the balance is P × gⁿ + deposit × (gⁿ − 1)/(g − 1). Beginning deposits multiply the second term by g. At zero rate, simply add all deposits.",
    ["retirement-401k", "debt-payoff"],
    [
      "Does daily compounding require daily deposits?",
      "No. Deposits stay monthly. The model converts the annual growth factor to an equivalent monthly factor.",
    ],
    [
      "Why does deposit timing matter?",
      "Beginning deposits earn one extra month of growth compared with deposits made at month-end.",
    ],
    [
      "Do I enter APY?",
      "Enter a nominal annual rate. For a quoted effective annual yield, select annual compounding to use that yield directly.",
    ],
    [
      "What counts as invested?",
      "Starting principal plus every monthly deposit. The remaining balance is interest earned.",
    ],
    [
      "Are taxes and inflation included?",
      "The balance is nominal and before tax. Use a lower assumed return to explore the impact of expenses.",
    ],
  ],
  "debt-payoff": [
    "Each month add balance × APR ÷ 1200 as interest, pay each minimum and direct remaining funds to the target debt. Maintain the original payment budget as accounts close. The last payment cannot exceed what is owed.",
    ["auto-loan", "compound-interest"],
    [
      "Which debt comes first?",
      "Snowball starts with the smallest balance. Avalanche starts with the highest APR, using smaller balances to break ties.",
    ],
    [
      "Why was my minimum rejected?",
      "A payment that only covers interest leaves principal unchanged. Enter a sustainable minimum above monthly interest for each balance.",
    ],
    [
      "Can extra cash move between debts?",
      "Yes. Money left after closing an account goes immediately to the next target that month.",
    ],
    [
      "What if a rate changes?",
      "Rates and minimums are fixed for the projection. Recalculate with remaining balances when promotional rates expire.",
    ],
    [
      "Does this match card statements exactly?",
      "Cards may charge daily interest and fees. This model uses equal monthly periods, no new purchases and a 100-year safety limit.",
    ],
  ],
  "cost-of-living": [
    "Equivalent salary = current salary × destination all-items index ÷ current all-items index. The 2025 BEA Regional Price Parities series uses 100 for the US average. Category changes use the same ratio within each category.",
    ["salary-hourly", "rent-affordability", "salary-after-tax-by-state"],
    [
      "Why are several cities grouped?",
      "BEA publishes these figures for metropolitan areas. Select the region covering the city where you expect to live.",
    ],
    [
      "Does housing mean home prices?",
      "The housing index measures relative rental prices. It cannot predict a specific mortgage or property value.",
    ],
    [
      "Is the result after taxes?",
      "It compares gross salary purchasing power. Check income tax separately before accepting an offer.",
    ],
    [
      "Can I add the category percentages?",
      "No. The all-items index already reflects expenditure weights. Your own spending pattern can differ.",
    ],
    [
      "Why use an earlier year?",
      "The data use the 2025 observation in the BEA metro release. They do not forecast future changes in rent or wages.",
    ],
  ],
  "salary-after-tax-by-state": [
    "Run the paycheck calculation for each jurisdiction with one wage earner, the same filing status and no voluntary deductions or credits. Annual net = gross − federal income tax − employee payroll taxes − modeled state income tax. Sort the unrounded values.",
    ["paycheck", "cost-of-living", "salary-hourly"],
    [
      "How are provisional amounts handled?",
      "The scope column describes each estimate. Idaho uses an indexed estimate and Ohio uses provisional exemptions. Check the linked source before relying on close rankings.",
    ],
    [
      "Why do states tie?",
      "States with no wage tax have the same modeled result when federal inputs are identical. Other payroll charges can still differ.",
    ],
    [
      "Does the ranking include living costs?",
      "No. Compare housing and other prices separately with the cost of living calculator.",
    ],
    [
      "Can I use this for remote work?",
      "The comparison assumes residence and work in the same state. Interstate withholding and reciprocity need separate review.",
    ],
    [
      "How do I check a result?",
      "Follow the state link for the underlying source. Review the scope column for excluded deductions, credits, phaseouts or surtaxes.",
    ],
  ],
};
