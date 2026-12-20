import "./india-dashboard.css";
import { IndiaHero } from "./IndiaHero";
import { EstimateLabel } from "./EstimateLabel";
import { QuickSalary } from "./QuickSalary";
import { SalaryLevels } from "./Directory";
import { Card } from "@/components/Card";
import Link from "next/link";
import { readFileSync } from "node:fs";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { notFound } from "next/navigation";
import { ReviewNote } from "@/components/ReviewNote";
import {
  estimate,
  indiaPages,
  tools,
  allToolKeys,
  levels,
  payPath,
  loans,
  loanPath,
  titleAmount,
  guideKeys,
  guides,
  type IndiaTool,
  type Guide,
} from "@/lib/india";
import { payExample, loanExample, type Example } from "@/lib/calc/in/examples";
import { CalculatorShell } from "./CalculatorShell";
import { AdSlot } from "./AdSlot";
import { meta, origin, publisher } from "@/lib/seo/site";
import tax from "@/data/in/income-tax.json";
import hra from "@/data/in/hra.json";
import professional from "@/data/in/professional-tax.json";
import employment from "@/data/in/employment.json";
import gst from "@/data/in/gst.json";
import ppf from "@/data/in/ppf.json";
const faq = [
  [
    "Why does extra room start at zero?",
    "A legal ceiling cannot tell you what you can document. Enter the additional amount you can support after accounting for existing claims.",
  ],
  [
    "What does the break-even point measure?",
    "It is the smallest additional claim within your available room that makes the old regime cheaper. Equal tax does not count as a win.",
  ],
  [
    "Why can different categories show the same percentage?",
    "Each eligible rupee can reduce the same taxable income. The tie is broken by the average saving across the category’s available room.",
  ],
  [
    "Why might a large old-regime saving leave my best tax unchanged?",
    "Your existing new-regime estimate may already be lower than the reduced old-regime amount. Compare the final liabilities as well as the change.",
  ],
  [
    "How do I enter deposit interest?",
    "Report the full interest earned separately from other income, then enter the eligible portion claimed or available. The age band determines which interest the calculator can count.",
  ],
];
const sources: Record<IndiaTool, string[]> = {
  inflation: ["https://rbi.org.in/commonperson/images/FAME202426022024.pdf"],
  "buy-vs-rent": ["https://www.rbi.org.in/scripts/FAQView.aspx?Id=77"],
  "sip-goal": ["https://rbi.org.in/commonperson/images/FAME202426022024.pdf"],
  swp: ["https://rbi.org.in/commonperson/images/FAME202426022024.pdf"],
  "tax-saving-optimizer": [tax.source, ...tax.data.references, hra.source],
  "income-tax": [tax.source, ...tax.data.references, hra.source],
  "in-hand-salary": [
    tax.source,
    ...tax.data.references,
    hra.source,
    employment.source,
    professional.source,
    ...professional.data.references,
  ],
  emi: ["https://www.rbi.org.in/scripts/FAQView.aspx?Id=77"],
  sip: ["https://rbi.org.in/commonperson/images/FAME202426022024.pdf"],
  "lumpsum-fd-rd": [
    tax.source,
    "https://www.rbi.org.in/commonperson/images/FAME%20Booklet%20second%20edition/FAME%20Booklet%20English/FAME30072020.pdf",
  ],
  gst: [gst.source, ...gst.data.references],
  "hra-exemption": [hra.source, tax.source],
  "epf-gratuity": [employment.source, ...employment.data.references],
  ppf: [ppf.source, ...ppf.data.references],
};
const sourceLabels: Record<string, string> = {
  [tax.source]: "Income-tax Act, 2025",
  [tax.data.references[0]]: "Finance Act, 2026",
  [tax.data.references[1]]: "Income Tax Department guide to the tax year",
  [hra.source]: "Income-tax Rules, 2026 · HRA on page 244",
  [employment.source]: "EPFO annual report · contribution structure",
  [employment.data.references[0]]: "EPFO wage ceiling and pension contribution",
  [employment.data.references[1]]: "Code on Social Security, 2020",
  [employment.data.references[2]]: "Social security commencement notification",
  [employment.data.references[3]]: "Gratuity ceiling notification",
  [professional.source]: "Maharashtra professional tax schedule",
  [professional.data.references[0]]: "Telangana professional tax schedule",
  [professional.data.references[1]]: "Gujarat professional tax schedule",
  [ppf.source]: "India Post savings rates",
  [ppf.data.references[0]]: "Public Provident Fund Scheme",
  [gst.source]: "CBIC integrated tax schedules",
  [gst.data.references[0]]: "GST Council rate changes",
  [gst.data.references[1]]: "GST Council questions and answers",
  [sources.sip[0]]: "RBI financial awareness handbook",
  [sources.emi[0]]: "RBI housing loan questions and answers",
  [sources["lumpsum-fd-rd"][1]]: "RBI savings and banking handbook",
};
const instructions: Record<IndiaTool, string> = {
  inflation:
    "The initial rate is an editable example. Future cost equals today’s amount multiplied by (1 + annual inflation / 100) raised to the number of years. Divide by the same factor to find what a fixed rupee balance could buy in today’s money. Move the chart slider to inspect each year. Cash earns no interest in this example.",
  "buy-vs-rent":
    "Compare equal monthly budgets. The renter invests the down payment and purchase costs upfront. Whoever spends less each month invests the difference at month-end. Buying wealth includes home value less the remaining loan. Enter your own assumptions for appreciation, rent increases and investment returns. Include maintenance and property charges in ownership costs. No tax benefits or sale costs are assumed.",
  "sip-goal":
    "Enter a future target and existing savings. ₹1 crore is ₹1,00,00,000. Each SIP instalment goes in at the beginning of the month. The annual return is an assumption, not a guarantee. Taxes, inflation and fees are excluded.",
  swp: "Model a systematic withdrawal plan with fixed month-end withdrawals. A constant effective annual return is converted to a monthly rate. Actual market returns vary and losses early in the plan can shorten its life. No taxes or fees are deducted.",
  "tax-saving-optimizer":
    "Use annual rupee figures. Start with confirmed deductions, then enter optional amounts to see whether the cheaper regime changes.",
  "income-tax":
    "Enter annual income for an Indian resident. Use ordinary income only and exclude special-rate gains. Include HRA in gross salary. Enter qualifying basic pay and rent separately for the HRA test. The old regime uses eligible deductions. The new regime excludes those claims. Rates are applied progressively before rebate, surcharge relief and cess. Effective rate divides tax by gross income.",
  "in-hand-salary":
    "Use annual amounts. HRA uses annual basic as qualifying pay. Variable pay is included in CTC and assumed fully earned. The model spreads it over twelve months and deducts employer PF and gratuity cost before employee deductions. Extra savings exclude employee PF, which counts automatically. Leave professional tax blank for a supported schedule or enter an override. ESI and taxable benefits are excluded.",
  emi: "Use an illustrative nominal annual rate and equal monthly periods. Interest equals opening principal times the monthly rate. Prepayments reduce principal after the specified instalment, keeping future instalments unchanged until payoff. The fee is separate. No prepayment fee is assumed.",
  sip: "Monthly deposits arrive at the beginning of each month. The annual return converts to an equivalent monthly rate. Deposits increase after twelve months. Inflation discounts the final value to current rupees. Returns are assumptions, not guarantees.",
  "lumpsum-fd-rd":
    "FD and RD use nominal annual interest, compounded quarterly by default. RD contributions start each month. Lump sum uses effective yearly growth. The TDS flag assumes an April start and aggregates the same bank’s interest for each tax year. No tax is subtracted.",
  gst: "Choose a listed rate or enter a custom percentage. Tax-inclusive prices divide by one plus the rate. Intrastate supplies split the tax between central and state components. Confirm the applicable classification and any separate cess.",
  "hra-exemption":
    "Use the same period for eligible salary, actual rent and allowance. The old-regime exemption takes the least of actual HRA, eligible rent excess and the location limit. The listed metro cities are " +
    hra.data.cities.join(", ") +
    ".",
  "epf-gratuity":
    "Use ordinary monthly-rated employment. The pension diversion comes out of the employer contribution. EPF interest accrues on opening funds and completed months of contributions. Gratuity uses eligible last pay and service, excluding special termination cases.",
  ppf:
    "Model one April deposit of " +
    ppf.data.min.toLocaleString("en-IN") +
    " to " +
    ppf.data.max.toLocaleString("en-IN") +
    " rupees in multiples of " +
    ppf.data.multiple +
    ". Deposits credited by day " +
    ppf.data.cutoff +
    " earn April interest. Enter the opening financial year’s closing balance to project the remaining full years.",
};
function detail(path: string) {
  const title = indiaPages[path];
  if (!title) notFound();
  const last = path.split("/").at(-1)!;
  const guide = path.includes("/guides/") ? (last as Guide) : undefined;
  const loan = loans.find((l) => loanPath(l) === path),
    salary = levels.find((n) => payPath(n) === path);
  const tool: IndiaTool | undefined = guide
    ? guides[guide][1]
    : loan
      ? "emi"
      : salary
        ? "in-hand-salary"
        : path === "/in"
          ? undefined
          : (last as IndiaTool);
  const description = guide
    ? title +
      " A practical guide for residents with worked examples and official references."
    : !tool
      ? "Compare Indian salary offers, calculate income tax and loan payments, and explore rupee savings scenarios for tax year 2026–27."
      : loan || salary
        ? title + ". " + tools[tool][1]
        : tools[tool][1];
  return { title, description, guide, loan, salary, tool };
}
export function indiaMeta(path: string) {
  const { title, description } = detail(path);
  return meta(path, title, description);
}
function Examples() {
  return (
    <section id="examples">
      <h2>Salary by CTC</h2>
      <SalaryLevels />
      <h2>Loan examples</h2>
      {["Home", "Car", "Personal"].map((name) => (
        <div key={name} className="loan-line">
          <strong>{name}</strong>
          <div className="chips">
            {loans
              .filter((l) => l[0] === name.toLowerCase())
              .map((l) => (
                <a
                  key={loanPath(l)}
                  href={loanPath(l)}
                  aria-label={name + " loan " + titleAmount(l[1])}
                >
                  {titleAmount(l[1])}
                </a>
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}
const captions: Record<IndiaTool, string> = {
  inflation: "Track how far your rupees could go over time.",
  "buy-vs-rent": "Compare ownership with renting and investing.",
  "sip-goal": "Work backwards from your target amount.",
  swp: "See how withdrawals affect your balance.",
  "tax-saving-optimizer": "Find your deduction break-even point.",
  "income-tax": "Compare old and new regime tax.",
  "in-hand-salary": "See what lands in your bank.",
  emi: "Plan instalments and prepayments.",
  sip: "Project a growing monthly SIP.",
  "lumpsum-fd-rd": "Compare deposit maturity values.",
  gst: "Add GST or extract it from a bill.",
  "hra-exemption": "Check how much rent qualifies.",
  "epf-gratuity": "Estimate retirement benefits.",
  ppf: "Track your PPF balance by year.",
};
function CalculatorGroups() {
  return (
    <section id="calculators" className="mb-8">
      <h2>Calculators</h2>
      {Object.entries({
        "Salary & tax": [
          "income-tax",
          "in-hand-salary",
          "hra-exemption",
          "tax-saving-optimizer",
        ],
        Investments: [
          "sip",
          "sip-goal",
          "swp",
          "lumpsum-fd-rd",
          "ppf",
          "inflation",
        ],
        "Loans & housing": ["emi", "buy-vs-rent", "credit-card-payoff"],
        "Benefits & business": ["epf-gratuity", "gst"],
      }).map(([name, keys], index) => (
        <details className="in-category" key={name} open={index === 0}>
          <summary>
            {name} · {keys.length}
          </summary>
          <div className="card-grid">
            {allToolKeys
              .filter((k) => keys.includes(k))
              .map((k) => (
                <Card
                  caption={captions[k]}
                  key={k}
                  href={"/in/calculators/" + k}
                />
              ))}
            {name === "Loans & housing" && <Card href="/in/credit-card-payoff" />}
          </div>
        </details>
      ))}
    </section>
  );
}
function Hub() {
  return (
    <>
      <section className="in-questions">
        <h2>Popular financial questions</h2>
        {[
          ["How much is ₹12 LPA in-hand?", "in-hand-salary?example=salary"],
          ["How much SIP will get me to ₹1 crore?", "sip-goal?example=crore"],
          ["What is the EMI on a ₹50 lakh home loan?", "emi?example=home"],
          [
            "Which tax regime costs less on ₹15 lakh of salary?",
            "income-tax?example=tax",
          ],
          ["How much extra will a 20% salary hike give me?", "raise"],
          [
            "How long could ₹1 crore last at ₹50,000 a month?",
            "swp?example=withdraw",
          ],
        ].map(([q, target]) => (
          <a
            key={target}
            href={
              target === "raise"
                ? "/in?example=raise#salary-hike"
                : "/in/calculators/" + target
            }
          >
            {q}
            <span aria-hidden="true">→</span>
          </a>
        ))}
      </section>
      <div className="in-questions">
        <Link href="/calculators/india-vs-us-salary">
          Compare India and US salaries <span aria-hidden="true">→</span>
        </Link>
      </div>
      <Examples />
      <section id="guides">
        <h2>India guides</h2>
        <div className="card-grid">
          {guideKeys.map((k) => (
            <Card key={k} href={"/in/guides/" + k} />
          ))}
        </div>
      </section>
    </>
  );
}
function Summary({ example }: { example: Example }) {
  return (
    <>
      <h2>
        Worked comparison <EstimateLabel />
      </h2>
      <div
        className="scroller"
        role="region"
        aria-label="Worked comparison"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              {example.headers.map((k) => (
                <th key={k} scope="col">
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {example.rows.map(([k, ...values]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                {values.map((x, i) => (
                  <td key={i}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="analysis" data-editorial="body">
        {example.sections.map(([title, text]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
      <h2>Try your own numbers</h2>
      <p>
        Editing the calculator below leaves the worked comparison unchanged.
      </p>
    </>
  );
}
async function Article({ guide }: { guide: Guide }) {
  const { default: Body } = await evaluate(
    readFileSync("content/in/" + guide + ".mdx", "utf8"),
    { ...runtime },
  );
  return (
    <>
      <ReviewNote />
      <div className="guidecopy">
        <Body />
      </div>
    </>
  );
}
export function IndiaPage({ path }: { path: string }) {
  const { title, description, tool, guide, salary, loan } = detail(path);
  const optimizer = tool === "tax-saving-optimizer";
  const date = optimizer ? "2026-12-18" : "2026-12-17";
  const example = loan
    ? loanExample(loan)
    : salary
      ? payExample(salary)
      : undefined;

  const refs = tool
    ? sources[tool]
    : [...sources["in-hand-salary"], ppf.source];
  const graph = {
    "@context": "https://schema.org",
    "@type": guide
      ? "Article"
      : tool
        ? "SoftwareApplication"
        : "CollectionPage",
    name: title,
    description,
    url: new URL(path, origin).href,
    inLanguage: "en-IN",
    dateModified: date,
    publisher,
    ...(guide
      ? {
          headline: title,
          author: publisher,
        }
      : tool
        ? {
            applicationCategory: "FinanceApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          }
        : {}),
  };
  return (
    <article className="india calculator" lang="en-IN">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(graph).replaceAll("<", "\\u003c"),
        }}
      />
      {tool && <Link href="/in">← India calculators</Link>}
      <p className="font-semibold">For Indian taxpayers</p>
      {tool ? (
        <>
          <h1>{title}</h1>
          <p className="lead">{description}</p>
        </>
      ) : (
        <>
          <IndiaHero />
          <QuickSalary>
            <CalculatorGroups />
          </QuickSalary>
        </>
      )}
      <p>
        FY 2026–27 is Tax Year 2026–27 under the Income-tax Act, 2025, effective
        1 April 2026. No separate assessment year applies. ₹1 lakh = ₹1,00,000.
        ₹1 crore = ₹1,00,00,000.
      </p>
      {!tool ? (
        <Hub />
      ) : (
        <>
          {guide ? (
            <Article guide={guide} />
          ) : (
            <>
              {example && <Summary example={example} />}
              <p id="method">
                {instructions[tool]} {estimate(path)}
              </p>
              <CalculatorShell
                key={path}
                india={tool}
                values={example?.values}
              />
            </>
          )}
          {optimizer && !guide && (
            <section>
              <h2>Frequently asked questions</h2>
              {faq.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    mainEntity: faq.map(([name, text]) => ({
                      "@type": "Question",
                      name,
                      acceptedAnswer: { "@type": "Answer", text },
                    })),
                  }),
                }}
              />
            </section>
          )}
          <div className="inlinks">
            {optimizer && (
              <>
                <Link href="/in/calculators/income-tax">
                  Income tax calculator
                </Link>
                <Link href="/in/calculators/hra-exemption">HRA exemption</Link>
              </>
            )}
            {tool === "income-tax" && (
              <Link href="/in/calculators/tax-saving-optimizer">
                Tax-saving optimizer
              </Link>
            )}
            {(guide || example) && (
              <Link href={"/in/calculators/" + tool}>{tools[tool][0]}</Link>
            )}
            {guideKeys
              .filter(
                (k) =>
                  k !== guide &&
                  (guides[k][1] === tool ||
                    (["lumpsum-fd-rd", "sip-goal", "swp"].includes(tool) &&
                      k === "sip-vs-lumpsum")),
              )
              .map((k) => (
                <Link key={k} href={"/in/guides/" + k}>
                  {guides[k][0]}
                </Link>
              ))}
            <Link href="/in#examples">Salary and loan examples</Link>
          </div>
        </>
      )}
      <AdSlot id="before-sources" />
      <section id="sources">
        <h2>Official sources</h2>
        {Array.from(new Set([...refs, tax.data.references[1]])).map((url) => (
          <p key={url}>
            <a href={url}>{sourceLabels[url] ?? new URL(url).hostname}</a>
          </p>
        ))}
      </section>
      <p className="stamp">
        Last updated{" "}
        <time dateTime={date}>
          {optimizer ? "18 December 2026" : "17 December 2026"}
        </time>{" "}
        · <Link href="/data-status">Data review status</Link>
      </p>
    </article>
  );
}
