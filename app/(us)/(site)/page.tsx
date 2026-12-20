import { PayMap } from "@/components/PayMap";
import { Card } from "@/components/Card";
import { guides } from "@/lib/guides";
import { slugs } from "@/lib/tools";

import { meta, origin, publisher } from "@/lib/seo/site";
import { Page } from "@/components/Page";
const title = "Understand your paycheck.";
export const metadata = meta(
  "/",
  "Payfield: Salary, Tax & Loan Calculators",
  "Payfield offers free salary, tax and loan calculators for India and the US. Estimate CTC to in-hand salary, EMI, SIP returns and US take-home pay by state.",
);
const brand = { name: "Payfield", url: origin.href };
const entities = [
  { "@type": "WebSite", ...brand, alternateName: ["Payfield.in"], publisher },
  {
    "@type": "Organization",
    ...publisher,
    ...brand,
    logo: new URL("/icon.svg", origin).href,
  },
];
export default function Home() {
  return (
    <Page path="/" title={title}>
      {entities.map((entity) => (
        <script
          key={entity["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              ...entity,
            }).replaceAll("<", "\\u003c"),
          }}
        />
      ))}
      <section className="hero">
        <div>
          <h1>
            Understand
            <br />
            your <em>paycheck.</em>
          </h1>
          <p>
            Payfield offers free calculators for India and the US. See how taxes
            and benefits affect your take-home pay.
          </p>
          <a className="button" href="#calculators">
            Explore calculators <span>↓</span>
          </a>
        </div>
        <svg aria-hidden="true" viewBox="0 0 480 380" fill="none">
          <defs>
            <pattern
              id="dots"
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.4" fill="#73958a" />
            </pattern>
          </defs>
          <circle cx="240" cy="190" r="176" fill="#d6eade" />
          <path fill="url(#dots)" d="M22 116h430v166H22z" />
          <g stroke="#103f37" strokeWidth="3" strokeLinejoin="round">
            <rect
              x="113"
              y="61"
              width="251"
              height="273"
              rx="15"
              fill="#103f37"
              transform="rotate(10 239 197)"
            />
            <g transform="rotate(-8 230 183)">
              <rect
                x="99"
                y="44"
                width="252"
                height="285"
                rx="13"
                fill="#fffef8"
              />
              <path d="M123 110h205M123 256h205" strokeDasharray="6 6" />
              <path
                d="M125 78h89M125 144h63M125 173h87M125 203h50M125 286h92"
                strokeWidth="11"
              />
              <path
                d="M263 144h61M274 173h50M285 203h39"
                stroke="#37a781"
                strokeWidth="11"
              />
              <path d="M277 84V70m18 14V61m18 23V54" strokeWidth="9" />
            </g>
            <circle cx="346" cy="275" r="70" fill="#103f37" />
            <circle cx="352" cy="268" r="70" fill="#ffbd48" />
            <circle cx="352" cy="268" r="55" strokeWidth="2" />
            <path
              d="M373 246c-9-16-42-13-42 3 0 24 43 9 43 34 0 18-34 22-45 4m23-60v81"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <g transform="translate(255 306)">
              <circle cx="-5" cy="5" r="52" fill="#103f37" />
              <circle r="52" fill="#ffbd48" />
              <circle r="41" strokeWidth="2" />
              <path
                d="M-17-25h34M-17-12h34M-9-25c25 0 25 27 0 27h-8l27 26"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </g>
            <path
              d="M396 53q1 32 32 32-31 1-32 32-1-31-32-32 31 0 32-32ZM65 241q1 22 22 22-21 1-22 22-1-21-22-22 21 0 22-22Z"
              fill="#ffbd48"
            />
          </g>
        </svg>
      </section>
      <p className="mb-4 text-sm font-semibold">For US taxpayers</p>
      <section id="calculators">
        <h2>Financial calculators</h2>
        <div className="card-grid">
          {slugs.map((k) => (
            <Card key={k} href={"/calculators/" + k} />
          ))}
          <Card href="/emergency-fund" />
          <Card href="/credit-card-payoff" />
        </div>
      </section>
      <section id="locations">
        <h2>Compare places</h2>
        <PayMap />
        <nav className="places" aria-label="Place directories">
          {[
            ["take-home-pay", "Pay by state", "50 states + DC"],
            ["salary-needed-to-rent", "Rent by city", "50 cities"],
            ["cost-of-living", "Cost of living", "30 comparisons"],
          ].map(([slug, title, count]) => (
            <a key={slug} href={"/" + slug}>
              <strong>{title}</strong>
              <span>{count}</span>
              <b aria-hidden="true">→</b>
            </a>
          ))}
        </nav>
      </section>
      <section>
        <h2>Featured guides</h2>
        <div className="card-grid">
          {guides.slice(0, 3).map(([slug]) => (
            <Card key={slug} href={"/guides/" + slug} />
          ))}
        </div>
      </section>
      <section className="popular-money">
        <h2>Popular financial questions</h2>
        <nav aria-label="Popular financial questions">
          {[
            [
              "How much is $100K after taxes?",
              "/calculators/paycheck?example=salary",
              "Texas · Single filer",
            ],
            [
              "What is $35 an hour annually?",
              "/calculators/salary-hourly?example=hourly",
              "40 hours · 52 weeks",
            ],
            [
              "How much house can I afford?",
              "/calculators/mortgage?example=house",
              "Test a $350,000 home payment",
            ],
            [
              "Texas vs California — where do I take home more?",
              "/?example=states#state-map",
              "Compare $100,000",
            ],
            [
              "How much should I contribute to my 401(k)?",
              "/calculators/retirement-401k?example=match",
              "Try a 6% contribution",
            ],
          ].map(([q, url, hint]) => (
            <a key={url} href={url}>
              <strong>{q}</strong>
              <span>{hint} →</span>
            </a>
          ))}
        </nav>
      </section>
      <section id="topics">
        <h2>Where does your pay go?</h2>
        <div className="max-w-3xl">
          {[
            [
              "Federal income tax",
              "Your highest bracket applies only to the part of taxable income in that bracket. A deduction reduces the income subject to tax.",
              "IRS tax tables",
            ],
            [
              "Payroll taxes",
              "Social Security has an annual wage ceiling. Medicare continues above that ceiling, so the two lines can change differently over the year.",
              "SSA wage base",
            ],
            [
              "Employee benefits",
              "Two deductions can affect taxable wages differently. Check your pay stub for separate federal, Social Security and Medicare wage totals.",
              "IRS employer guide",
            ],
          ].map(([heading, copy, label], i) => (
            <details key={label}>
              <summary>{heading}</summary>
              <p>{copy}</p>
              <a
                href={
                  [federal.source, fica.source, fica.data.medicareSource][i]
                }
              >
                {label} ↗
              </a>
            </details>
          ))}
        </div>
      </section>
    </Page>
  );
}
import federal from "@/data/federal.json";
import fica from "@/data/fica.json";
