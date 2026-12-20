import { AppOptions } from "./AppOptions";
import Ask from "./Ask";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site-config";
import { slugs, tools } from "@/lib/tools";
import { allToolKeys, tools as indian } from "@/lib/india";
import { Drawer, Search } from "./Navigation";
function Country({ india }: { india: boolean }) {
  return (
    <span className="country">
      <Link href="/" aria-current={!india ? "location" : undefined}>
        US
      </Link>
      <span aria-hidden="true">|</span>
      <Link href="/in" aria-current={india ? "location" : undefined}>
        India
      </Link>
    </span>
  );
}
export function Header({ india }: { india: boolean }) {
  return (
    <header className="mast">
      <div className="wrap mast-row">
        <Drawer>
          <nav aria-label="Main">
            <Country india={india} />
            <Link href="/financial-calendar">Financial calendar</Link>
            <h2>Calculators</h2>
            <details open={!india}>
              <summary>US</summary>
              {Object.entries({
                "Salary & tax": [
                  "paycheck",
                  "salary-hourly",
                  "salary-after-tax-by-state",
                ],
                "Loans & debt": [
                  "mortgage",
                  "auto-loan",
                  "student-loan-payoff",
                  "debt-payoff",
                ],
                "Saving & investing": [
                  "retirement-401k",
                  "compound-interest",
                  "inflation",
                ],
                "Housing & moving": [
                  "rent-affordability",
                  "cost-of-living",
                  "india-vs-us-salary",
                ],
              }).map(([title, keys]) => (
                <details key={title} open={title === "Salary & tax"}>
                  <summary>{title}</summary>
                  {slugs
                    .filter((k) => keys.includes(k))
                    .map((k) => (
                      <Link prefetch={false} key={k} href={"/calculators/" + k}>
                        {tools[k][0]}
                      </Link>
                    ))}
                </details>
              ))}
            </details>
            <details open={india}>
              <summary>India</summary>
              {allToolKeys.map((k) => (
                <Link prefetch={false} key={k} href={"/in/calculators/" + k}>
                  {indian[k][0]}
                </Link>
              ))}
              <Link href="/calculators/india-vs-us-salary">
                India vs US salary comparison
              </Link>
              <Link href="/in#examples">Salary and loan examples</Link>
            </details>
            <h2>Places</h2>
            <Link href="/take-home-pay">Pay by state</Link>
            <Link href="/salary-needed-to-rent">Rent by city</Link>
            <Link href="/cost-of-living">Cost of living</Link>
            <Link href="/emergency-fund">Emergency fund calculator</Link>
            <Link href={india ? "/in/credit-card-payoff" : "/credit-card-payoff"}>Credit card payoff calculator</Link>
            <h2>Guides</h2>
            <Link href="/guides">US guides</Link>
            <Link href="/in#guides">India guides</Link>
            <h2>About the site</h2>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <h2>App settings</h2>
            <AppOptions />
          </nav>
        </Drawer>
        <Link className="brand" href="/" aria-label={SITE_NAME + " home"}>
          <i aria-hidden="true" />
          {SITE_NAME}
        </Link>
        <Search />
        <Ask india={india} />
        <Country india={india} />
      </div>
    </header>
  );
}
