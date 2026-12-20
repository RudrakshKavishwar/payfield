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
  guideKeys,
  allToolKeys,
  levels,
  payPath,
  loans,
  loanPath,
  type IndiaTool,
} from "../india";
import { slugs, type Slug } from "../tools";
import { guides as usGuides } from "../guides";

type FileRecord = { readonly verified: boolean };
type Inputs = readonly FileRecord[];
const india: Record<IndiaTool, Inputs> = {
  "buy-vs-rent": [],
  inflation: [],
  "sip-goal": [],
  swp: [],
  "income-tax": [tax, hra],
  "tax-saving-optimizer": [tax, hra],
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
  "india-vs-us-salary": [...payroll, ...india["in-hand-salary"]],
  inflation: [],
  "student-loan-payoff": [],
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
// Editorial pages and directories never inherit verification gates from links.
const informational = new Set([
  "/",
  "/about",
  "/privacy",
  "/terms",
  "/contact",
  "/disclaimer",
  "/guides",
  "/financial-calendar",
  "/data-status",
  "/take-home-pay",
  "/salary-needed-to-rent",
  "/cost-of-living",
  ...guideKeys.map((slug) => "/in/guides/" + slug),
  ...usGuides.map(([slug]) => "/guides/" + slug),
]);
const dependencies = new Map<string, Inputs>([
  ["/emergency-fund", []],
  ["/credit-card-payoff", []],
  ["/in/credit-card-payoff", []],
  ["/in", india["in-hand-salary"]],
]);
for (const slug of allToolKeys)
  dependencies.set("/in/calculators/" + slug, india[slug]);
for (const n of levels) dependencies.set(payPath(n), india["in-hand-salary"]);
for (const loan of loans) dependencies.set(loanPath(loan), india.emi);
for (const slug of slugs) dependencies.set("/calculators/" + slug, us[slug]);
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
  if (informational.has(path) || path === "/404") return [];
  const inputs = dependencies.get(path);
  if (!inputs) throw Error("Missing indexing policy for " + path);
  return inputs;
}
export function indexingWarning(path: string) {
  if (informational.has(path) || path === "/404") return "";
  const files = inputsFor(path);
  // An empty dependency list cannot confer approval on a computed result.
  if (!files.length) return "This result uses the assumptions you enter.";
  const pending = files.some((file) => file.verified !== true);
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
