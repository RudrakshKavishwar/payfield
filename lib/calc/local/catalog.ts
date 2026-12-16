import cityData from "../../../data/cities.json";
import pairsData from "../../../data/pairs.json";
import rentData from "../../../data/rent.json";
import labor from "../../../data/labor.json";
import { states } from "../../data/states";
import { metros } from "../cost-of-living";
import { check } from "../money";
export const cities = cityData.data.cities;
export const pairs = pairsData.data.pairs;
export const jurisdictions = [...states].sort((a, b) =>
  a.data.name.localeCompare(b.data.name, "en"),
);
export type City = (typeof cities)[number];
export type State = (typeof states)[number];
export const metro = (city: City) =>
  metros.find((m) => m.slug === city.metroSlug)!;
export const jobs = (state: State) =>
  labor.data.states.find((x) => x.code === state.data.code)!;
export const city = (slug: string) => cities.find((x) => x.slug === slug)!;
export const pair = (slug: string) => slug.split("-vs-").map(city);
export const hubs = {
  "take-home-pay": "Take-home pay by state",
  "salary-needed-to-rent": "Salary needed to rent by city",
  "cost-of-living": "Cost of living comparisons",
};
export type Hub = keyof typeof hubs;
export const titles = (hub: Hub) =>
  hub === "take-home-pay"
    ? jurisdictions.map(({ data }) => [data.slug, data.name])
    : hub === "salary-needed-to-rent"
      ? cities.map((c) => [c.slug, c.name + ", " + c.stateCode])
      : pairs.map((p) => [
          p,
          pair(p)
            .map((c) => c.name + ", " + c.stateCode)
            .join(" vs. "),
        ]);
// Editorial travel alternatives, including regional links where fewer than four states border a jurisdiction.
const regions: Record<string, string> = {
  AL: "MS GA TN FL LA",
  AK: "WA OR ID MT HI",
  AZ: "NV UT NM CA CO",
  AR: "MO OK TX LA MS TN",
  CA: "OR NV AZ WA UT",
  CO: "WY UT NM KS NE OK",
  CT: "MA RI NY NJ VT",
  DE: "MD PA NJ DC VA",
  DC: "MD VA DE PA WV",
  FL: "GA AL SC MS NC",
  GA: "FL AL TN NC SC",
  HI: "CA WA OR AK NV",
  ID: "WA OR NV UT WY MT",
  IL: "WI IN IA MO KY",
  IN: "IL OH MI KY WI",
  IA: "MN WI IL MO NE SD",
  KS: "NE OK CO MO IA",
  KY: "IN IL OH WV VA TN",
  LA: "TX AR MS AL FL",
  ME: "NH VT MA CT RI",
  MD: "DC VA DE PA WV",
  MA: "CT RI NH VT NY",
  MI: "IN OH WI IL MN",
  MN: "WI IA SD ND MI",
  MS: "LA AL TN AR MO",
  MO: "KS IL IA AR OK NE",
  MT: "ID WY ND SD WA",
  NE: "SD IA MO KS CO WY",
  NV: "CA AZ OR ID UT",
  NH: "ME VT MA CT RI",
  NJ: "NY PA DE CT MD",
  NM: "AZ CO TX OK UT",
  NY: "NJ PA CT VT MA",
  NC: "SC VA TN GA WV",
  ND: "MN SD MT WY IA",
  OH: "MI PA IN WV KY",
  OK: "TX KS NM CO AR MO",
  OR: "WA ID NV CA MT",
  PA: "OH WV NY NJ MD DE",
  RI: "MA CT NY NH VT",
  SC: "GA NC FL TN VA",
  SD: "ND MN NE MT IA WY",
  TN: "KY NC MS AL GA AR",
  TX: "NM OK AR LA CO",
  UT: "NV AZ CO WY ID",
  VT: "NH NY MA ME CT",
  VA: "NC TN KY WV MD DC",
  WA: "OR ID MT CA AK",
  WV: "OH PA MD VA KY",
  WI: "MN MI IL IA IN",
  WY: "MT SD NE CO UT ID",
};
export const stateNeighbors = (s: State) =>
  regions[s.data.code]
    .split(" ")
    .map((code) => states.find((x) => x.data.code === code)!);
// References to employment ranks in the 2025 selection, checked against names when refreshing.
const nearby = [
  "7 47 42 10 22",
  "16 18 26 12 27",
  "38 31 48 15 36",
  "5 44 24 28 34",
  "24 28 4 33 46",
  "22 45 7 29 40",
  "1 22 6 47 29",
  "50 21 33 39 46",
  "20 19 39 8 21",
  "42 47 1 7 49",
  "26 18 2 16 37",
  "27 35 2 16 13",
  "25 12 35 27 37",
  "38 3 34 48 23",
  "48 36 30 31 3",
  "2 18 26 11 27",
  "37 44 34 26 11",
  "16 2 11 26 27",
  "20 39 9 8 21",
  "19 39 9 8 21",
  "41 8 45 40 33",
  "6 7 45 1 29",
  "34 31 46 43 3",
  "28 5 4 44 46",
  "13 35 12 27 37",
  "16 2 11 18 37",
  "12 35 2 16 25",
  "24 5 4 44 46",
  "36 30 49 6 22",
  "32 36 29 31 15",
  "32 43 3 30 23",
  "43 30 31 33 36",
  "43 50 46 8 32",
  "23 44 4 17 14",
  "12 27 25 2 16",
  "29 30 15 49 32",
  "17 26 11 13 35",
  "3 48 14 15 31",
  "20 19 8 9 21",
  "45 41 6 22 21",
  "21 45 40 6 8",
  "10 47 1 7 22",
  "32 31 33 30 23",
  "4 34 24 17 28",
  "40 6 22 41 21",
  "33 50 23 8 43",
  "42 10 1 7 49",
  "15 3 38 31 36",
  "36 29 15 1 30",
  "8 33 46 39 43",
];
export const cityNeighbors = (c: City) =>
  nearby[cities.indexOf(c)].split(" ").map((i) => cities[Number(i) - 1]);
export const pairNeighbors = (p: string) => {
  const [a, b] = pair(p);
  function score(q: string) {
    const [x, y] = pair(q);
    return (
      (a === x || b === y ? 10 : 0) +
      (cityNeighbors(a).includes(x) ? 3 : 0) +
      (cityNeighbors(b).includes(y) ? 3 : 0) +
      (x.stateCode === a.stateCode ? 1 : 0) +
      (y.stateCode === b.stateCode ? 1 : 0)
    );
  }
  return pairs
    .filter((x) => x !== p)
    .sort((x, y) => score(y) - score(x))
    .slice(0, 5);
};
export function verifyLocal() {
  check(
    cities.length === 50 &&
      rentData.data.cities.length === 50 &&
      pairs.length === 30,
    "Incomplete geographic coverage",
  );
  for (const [i, c] of cities.entries()) {
    const r = rentData.data.cities.find((x) => x.slug === c.slug);
    check(
      r &&
        r.area === c.area &&
        JSON.stringify(r.hudFmr) === JSON.stringify(c.hudFmr) &&
        metro(c)?.rppIndex === c.rppIndex &&
        Object.values(c.hudFmr).every((x) => x > 0),
      "Inconsistent data for " + c.slug,
    );
    check(
      (!i || cities[i - 1].employment >= c.employment) &&
        new Set([c, ...cityNeighbors(c)]).size === 6,
      "City order or links changed",
    );
  }
  for (const s of states)
    check(
      jobs(s) && stateNeighbors(s).every(Boolean),
      "Missing labor or state link",
    );
  for (const p of pairs) {
    const [a, b] = pair(p);
    check(a && b && a !== b, "Invalid pair " + p);
  }
}
export const bls = "https://www.bls.gov/oes/tables.htm";
export const bea =
  "https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area";
export const hud = "https://www.huduser.gov/portal/datasets/fmr.html";
export const series = (id: string) => "https://data.bls.gov/timeseries/" + id;
export const labels = [
  "Studio",
  "One bedroom",
  "Two bedrooms",
  "Three bedrooms",
];
export const units = (c: City) => [
  c.hudFmr.studio,
  c.hudFmr["1br"],
  c.hudFmr["2br"],
  c.hudFmr["3br"],
];
export type Report = {
  intro: string;
  metrics: string[][];
  caption: string;
  headers: string[];
  rows: string[][];
  sections: [string, string[]][];
  faq: string[][];
  sources: string[][];
  links: string[][];
  note: string;
  defaults?: Record<string, string>;
};
export const num = (n: number) => n.toLocaleString("en-US");

export const statesForCity = (code: string) =>
  cities.filter((x) => x.stateCode === code);
