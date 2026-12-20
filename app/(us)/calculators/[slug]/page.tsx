import indianTax from "@/data/in/income-tax.json";
import employment from "@/data/in/employment.json";
import pt from "@/data/in/professional-tax.json";
import hra from "@/data/in/hra.json";
import { Directory } from "@/components/Directory";
import { Card } from "@/components/Card";
import { jurisdictions } from "@/lib/calc/local/catalog";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/Page";
import { CalculatorShell } from "@/components/CalculatorShell";
import { tools, slugs, type Slug } from "@/lib/tools";
import { copy } from "@/lib/copy";
import { meta } from "@/lib/seo/site";
import { graph } from "@/lib/seo/calculator";
import col from "@/data/col.json";
import retirement from "@/data/retirement.json";
import fica from "@/data/fica.json";
export const dynamicParams = false;
export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}
type Props = { params: Promise<{ slug: Slug }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return meta("/calculators/" + slug, tools[slug][0], tools[slug][1]);
}
export default async function Calculator({ params }: Props) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  const [title, description] = tools[slug],
    path = "/calculators/" + slug;
  const [formula, related, ...faq] = copy[slug];
  return (
    <Page path={path} title={title}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(graph(path, title, description, faq)),
        }}
      />
      <p>{description}</p>
      {slug === "paycheck" && (
        <p className="scope">
          One wage earner. Enter credits in dollars, since dependent count alone
          does not establish eligibility. Health deductions reduce payroll
          wages. Other pre-tax deductions reduce income tax wages only.
        </p>
      )}
      {slug === "salary-after-tax-by-state" && (
        <p className="scope">
          Preliminary base-rate comparison. Check the scope column before
          comparing offers. A dash means the estimate is unavailable.
        </p>
      )}
      {slug === "mortgage" && (
        <p className="scope">
          Enter local tax, insurance and HOA costs. Add your quoted PMI rate if
          putting down less than 20%. Zero excludes that cost.
        </p>
      )}
      {slug === "retirement-401k" && (
        <p className="scope">
          Assumes year-end deposits and a constant 2026 regular employee limit.
        </p>
      )}
      {slug === "cost-of-living" && (
        <p className="scope">
          BEA metro areas · {col.data.observationYear} price levels
        </p>
      )}
      {slug === "india-vs-us-salary" && (
        <p className="scope">
          For Indian taxpayers and US taxpayers. Compare two local jobs using
          India’s FY 2026–27 and US tax year 2026. Enter comparable living costs
          for each location. Currency conversion is optional.
        </p>
      )}
      <CalculatorShell slug={slug} />
      <section className="reading">
        <h2 id="method">How it’s calculated</h2>
        <p>{formula}</p>
        {slug === "india-vs-us-salary" && (
          <>
            <p>
              Cash left equals monthly take-home minus local expenses. The
              converted difference is US cash left multiplied by rupees per
              dollar, less India cash left. Negative values indicate a shortfall
              or lower US surplus.
            </p>
            <p>
              For more options, use the{" "}
              <Link href="/in/calculators/in-hand-salary">
                India in-hand calculator
              </Link>{" "}
              or the{" "}
              <Link href="/calculators/paycheck">US paycheck calculator</Link>.
            </p>
            <p>
              India sources include <a href={indianTax.source}>income tax</a>,{" "}
              <a href={employment.source}>PF</a>, <a href={hra.source}>HRA</a>{" "}
              and <a href={pt.source}>professional tax</a>.
            </p>
          </>
        )}
        {slug === "cost-of-living" && (
          <a href={col.source}>BEA metro price tables (ZIP) ↗</a>
        )}
        {["retirement-401k", "paycheck"].includes(slug) && (
          <p>
            <a href={retirement.source}>IRS employee deferral limit ↗</a>
          </p>
        )}
        {["paycheck", "salary-after-tax-by-state"].includes(slug) && (
          <p>
            <a href={fica.data.thresholdSource}>
              IRS Additional Medicare Tax FAQ ↗
            </a>
          </p>
        )}
        <h2>Frequently asked questions</h2>
        {faq.map(([q, a]) => (
          <details className="faq-item" key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <h2>Explore local figures</h2>
        <ul>
          <li>
            <Link href="/take-home-pay">All state pay guides</Link>
          </li>
          <li>
            <Link href="/salary-needed-to-rent">Rent by city</Link>
          </li>
          <li>
            <Link href="/cost-of-living">City comparisons</Link>
          </li>
        </ul>
        {[
          "paycheck",
          "salary-after-tax-by-state",
          "salary-hourly",
          "retirement-401k",
        ].includes(slug) ? (
          <details>
            <summary>Take-home pay in your state</summary>
            <Directory
              hub="take-home-pay"
              entries={jurisdictions.map(({ data }) => [data.slug, data.name])}
            />
          </details>
        ) : (
          <ul>
            {jurisdictions
              .filter((s) =>
                ["CA", "TX", "NY", "FL", "IL"].includes(s.data.code),
              )
              .map(({ data }) => (
                <li key={data.code}>
                  <Link href={"/take-home-pay/" + data.slug}>
                    {data.name} pay
                  </Link>
                </li>
              ))}
          </ul>
        )}
        <h2>Related calculators</h2>
        <div className="card-grid">
          {related.map((k) => (
            <Card key={k} href={"/calculators/" + k} />
          ))}
        </div>
      </section>
    </Page>
  );
}
