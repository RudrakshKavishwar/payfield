import { Card } from "@/components/Card";
import { isIndexable } from "@/lib/seo/indexing";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "./Page";
import { CalculatorShell } from "./CalculatorShell";
import {
  hubs,
  titles,
  city,
  cityNeighbors,
  jurisdictions,
  pairNeighbors,
  stateNeighbors,
  verifyLocal,
  type Hub,
  type Report,
  hud,
  bls,
  bea,
} from "@/lib/calc/local/catalog";
import { stateReport } from "@/lib/calc/local/state";
import { rentReport } from "@/lib/calc/local/rent";
import { pairReport } from "@/lib/calc/local/pair";
import { meta, origin } from "@/lib/seo/site";
const summaries: Record<Hub, string> = {
  "take-home-pay":
    "Explore 2026 wage taxes and ten salary examples for all 50 states and Washington, DC. Review provisional figures before comparing offers.",
  "salary-needed-to-rent":
    "Compare FY 2026 HUD rents in the lead cities of the 50 largest US metro labor markets by May 2025 BLS employment. Listed in employment order.",
  "cost-of-living":
    "Explore 30 metro comparisons. Alongside Austin and Denver, we selected the largest proportional price gaps among the 50 labor markets, allowing each city up to two appearances.",
};
export const hubMeta = (hub: Hub) => meta("/" + hub, hubs[hub], summaries[hub]);
export function HubPage({ hub }: { hub: Hub }) {
  return (
    <Page path={"/" + hub} title={hubs[hub]}>
      <p>{summaries[hub]}</p>
      <div className="card-grid">
        {titles(hub).map(([slug, label]) => (
          <Card key={slug} label={label} href={"/" + hub + "/" + slug} />
        ))}
      </div>
      <nav aria-label="Data references">
        <a href={bls}>BLS employment</a>
        <a href={hud}>HUD rent schedules</a>
        <a href={bea}>BEA prices</a>
      </nav>
    </Page>
  );
}
export function paramsFor(hub: Hub, key: string) {
  verifyLocal();
  return titles(hub).map(([slug]) => ({ [key]: slug }));
}
function heading(hub: Hub, slug: string) {
  const label = titles(hub).find(([id]) => id === slug)?.[1];
  if (!label) notFound();
  return hub === "take-home-pay"
    ? "Take-home pay in " + label + " for 2026"
    : hub === "salary-needed-to-rent"
      ? "Salary needed to rent in " + label
      : label + " cost of living";
}
export function metadataFor(hub: Hub, slug: string) {
  const title = heading(hub, slug);
  const metadata = meta(
    "/" + hub + "/" + slug,
    title,
    title +
      ". " +
      (hub === "take-home-pay"
        ? "Estimate net pay and compare ten salary levels, payroll deductions and state tax rules."
        : hub === "salary-needed-to-rent"
          ? "See income targets for studio through three-bedroom rentals under two budget rules."
          : "Compare equivalent salaries, wage benchmarks, housing, goods and utilities."),
  );
  return isIndexable("/" + hub + "/" + slug)
    ? metadata
    : { ...metadata, robots: { index: false, follow: true } };
}
function details(hub: Hub, slug: string): [Report, string[]] {
  if (hub === "take-home-pay") {
    const s = jurisdictions.find((x) => x.data.slug === slug)!;
    return [stateReport(s), stateNeighbors(s).map((n) => n.data.slug)];
  }
  if (hub === "salary-needed-to-rent") {
    const c = city(slug);
    return [rentReport(c), cityNeighbors(c).map((n) => n.slug)];
  }
  return [pairReport(slug), pairNeighbors(slug)];
}
function Links({ title, links }: { title: string; links: string[][] }) {
  return (
    <section className="linkset">
      <h2>{title}</h2>
      <ul>
        {links.map(([href, label]) => (
          <li key={href}>
            {href.startsWith("/") ? (
              <Link prefetch={false} href={href}>
                {label} →
              </Link>
            ) : (
              <a href={href}>{label} ↗</a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
export function Local({ hub, slug }: { hub: Hub; slug: string }) {
  const title = heading(hub, slug),
    path = "/" + hub + "/" + slug;
  const [r, neighbors] = details(hub, slug);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          ["Home", "/"],
          [hubs[hub], "/" + hub],
          [title, path],
        ].map(([name, url], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: new URL(url, origin).href,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: r.faq.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
  return (
    <Page path={path} title={title}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(graph).replaceAll("<", "\\u003c"),
        }}
      />
      <Link prefetch={false} className="hubback" href={"/" + hub}>
        ← {hubs[hub]}
      </Link>
      {!isIndexable(path) && (
        <p className="note">
          Estimate. Final{" "}
          {jurisdictions.find((x) => x.data.slug === slug)?.taxYear} figures not
          yet published/verified
        </p>
      )}
      <p className="intro">{r.intro}</p>
      <dl className="highlights">
        {r.metrics.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <nav aria-label="On this page" className="jump">
        <a href="#figures">Compare figures</a>
        {r.defaults && <a href="#try">Edit paycheck</a>}
        <a href="#analysis">Read analysis</a>
        <a href="#faq">FAQs</a>
      </nav>
      <section id="figures">
        <h2>{r.caption}</h2>
        <p className="scope">{r.note}</p>
        <div
          className="scroller"
          tabIndex={0}
          role="region"
          aria-label={r.caption}
        >
          <table>
            <thead>
              <tr>
                {r.headers.map((h) => (
                  <th scope="col" key={h}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {r.rows.map(([label, ...cells]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {cells.map((value, i) => (
                    <td key={r.headers[i + 1]}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {r.defaults && (
        <section id="try">
          <h2>Try your own paycheck</h2>
          <CalculatorShell slug="paycheck" defaults={r.defaults} />
        </section>
      )}
      <div className="reading" id="analysis">
        <div data-editorial="body">
          {r.sections.map(([h, paragraphs]) => (
            <section key={h}>
              <h2>{h}</h2>
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </section>
          ))}
        </div>
        <h2 id="faq">Frequently asked questions</h2>
        {r.faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <Links
        title={
          hub === "cost-of-living"
            ? "Related comparisons"
            : hub === "take-home-pay"
              ? "Regional pay guides"
              : "Nearby rental markets"
        }
        links={neighbors.map((n) => [
          "/" + hub + "/" + n,
          titles(hub).find(([key]) => key === n)![1],
        ])}
      />
      <Links title="Plan your next step" links={r.links} />
      <Links title="Data for this comparison" links={r.sources} />
    </Page>
  );
}
