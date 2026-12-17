import tax from "../../data/in/income-tax.json";
import hra from "../../data/in/hra.json";
import employment from "../../data/in/employment.json";
import professional from "../../data/in/professional-tax.json";
import gst from "../../data/in/gst.json";
import ppf from "../../data/in/ppf.json";
import federal from "../../data/federal.json";
import fica from "../../data/fica.json";
import retirement from "../../data/retirement.json";
import cities from "../../data/cities.json";
import col from "../../data/col.json";
import labor from "../../data/labor.json";
import rent from "../../data/rent.json";
import pairs from "../../data/pairs.json";
import { states } from "../data/states";

import {
  estimate,
  guides,
  guideKeys,
  toolKeys,
  levels,
  payPath,
  loans,
  loanPath,
  type Tool,
} from "../india";
import { slugs, type Slug } from "../tools";
import { guides as usGuides } from "../guides";

type FileRecord = { readonly verified: boolean };
type Inputs = readonly FileRecord[];
// Include data driving displayed figures and interactive results. Shared links
// and bibliographic references alone do not consume financial figures.
const india: Record<Tool, Inputs> = {
  "income-tax": [tax, hra],
  "in-hand-salary": [tax, hra, employment, professional],
  "lumpsum-fd-rd": [tax],
  "hra-exemption": [hra, tax],
  "epf-gratuity": [employment],
  gst: [gst],
  ppf: [ppf],
  emi: [],
  sip: [],
};
const payroll = [federal, fica, ...states];
const us: Record<Slug, Inputs> = {
  paycheck: [...payroll, retirement],
  "salary-after-tax-by-state": payroll,
  "retirement-401k": [retirement],
  "cost-of-living": [col],
  "salary-hourly": [],
  mortgage: [],
  "auto-loan": [],
  "rent-affordability": [],
  "compound-interest": [],
  "debt-payoff": [],
};
const housing = [cities, rent, col];
const articles: Record<(typeof usGuides)[number][0], Inputs> = {
  "federal-income-tax-brackets": [federal],
  "gross-vs-net-pay": [federal, fica],
  "take-home-pay-job-offer": us.paycheck,
  "401k-match": [retirement],
  "relocation-salary": housing,
  "rent-budget": [rent],
  "how-much-house-can-i-afford": [],
  "snowball-vs-avalanche": [],
  "inflation-and-raises": [],
  "salary-to-hourly": [],
};
const dependencies = new Map<string, Inputs>([
  ["/", [federal, fica]],
  ["/in", india["in-hand-salary"]],
  [
    "/data-status",
    [
      ...payroll,
      retirement,
      ...housing,
      pairs,
      labor,
      tax,
      hra,
      employment,
      professional,
      gst,
      ppf,
    ],
  ],
  ["/take-home-pay", states],
  ["/salary-needed-to-rent", [cities]],
  ["/cost-of-living", [pairs, cities]],
  ...[
    "/404",
    "/about",
    "/privacy",
    "/terms",
    "/contact",
    "/disclaimer",
    "/guides",
  ].map((path) => [path, []] as const),
]);
for (const slug of toolKeys)
  dependencies.set("/in/calculators/" + slug, india[slug]);
for (const slug of guideKeys)
  dependencies.set("/in/guides/" + slug, india[guides[slug][1]]);
for (const n of levels) dependencies.set(payPath(n), india["in-hand-salary"]);
for (const loan of loans) dependencies.set(loanPath(loan), india.emi);
for (const slug of slugs) dependencies.set("/calculators/" + slug, us[slug]);
for (const [slug] of usGuides)
  dependencies.set("/guides/" + slug, articles[slug]);
for (const state of states) {
  // Each report compares neighbouring pay and embeds a paycheck calculator.
  dependencies.set("/take-home-pay/" + state.data.slug, [
    ...us.paycheck,
    labor,
  ]);
}
for (const city of cities.data.cities)
  dependencies.set("/salary-needed-to-rent/" + city.slug, housing);
for (const pair of pairs.data.pairs)
  dependencies.set("/cost-of-living/" + pair, [...housing, pairs]);
export function inputsFor(path: string): Inputs {
  const inputs = dependencies.get(path);
  if (!inputs) throw Error("Missing indexing policy for " + path);
  return inputs;
}
export function indexingWarning(path: string) {
  const pending = inputsFor(path).some((file) => file.verified !== true);
  const manual = path.startsWith("/in/") ? estimate(path) : "";
  const provisional = path.startsWith("/take-home-pay/")
    ? states.find(
        (s) =>
          path === "/take-home-pay/" + s.data.slug &&
          s.data.confidence !== "complete",
      )
    : undefined;
  return [
    pending ? "Some source data is awaiting verification." : "",
    manual,
    provisional
      ? "Final " + provisional.taxYear + " figures not yet published/verified."
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}
export function isIndexable(path: string) {
  return path !== "/404" && !indexingWarning(path);
}
