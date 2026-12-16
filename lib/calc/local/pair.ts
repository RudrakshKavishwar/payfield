import { d, usd, percent } from "../money";
import { living } from "../cost-of-living";
import {
  pair,
  metro,
  units,
  labels,
  series,
  hud,
  bea,
  num,
  type Report,
} from "./catalog";
import { thresholds } from "./rent";
export function pairReport(slug: string): Report {
  const [a, b] = pair(slug),
    x = metro(a),
    y = metro(b);
  const r = living(a.annualMean, x.slug, y.slug);
  const back = living(b.annualMean, y.slug, x.slug);
  const delta = r.salary.minus(a.annualMean);
  const diff = d(b.annualMean).minus(r.salary);
  const changes = r.categories.toSorted((i, j) => j.ratio.cmp(i.ratio));
  const highest = changes[0],
    lowest = changes.at(-1)!;
  const rents = units(a).map((v, i) => ({
    a: thresholds(v),
    b: thresholds(units(b)[i]),
    gap: d(units(b)[i]).minus(v),
    label: labels[i],
  }));
  const widest = rents.toSorted((i, j) => j.gap.abs().cmp(i.gap.abs()))[0];
  const one = rents[1];
  const more = diff.gte(0);
  const monthly = delta.div(12);
  const cityA = a.name,
    cityB = b.name;
  const prices = (n: typeof highest) =>
    percent(n.ratio.minus(1).abs()) + (n.ratio.lt(1) ? " lower" : " higher");
  return {
    intro:
      "An offer of " +
      usd(a.annualMean) +
      " in " +
      cityA +
      " translates to about " +
      usd(r.salary) +
      " in " +
      cityB +
      " at 2025 metro prices. The destination’s all-occupation mean wage is " +
      usd(diff.abs()) +
      (more ? " above" : " below") +
      " that purchasing-power target.",
    metrics: [
      ["Starting pay", usd(a.annualMean)],
      ["Equivalent in " + cityB, usd(r.salary)],
      ["Price change", percent(r.ratio.minus(1))],
    ],
    caption: "Equivalent offers from " + cityA + " to " + cityB,
    headers: [
      cityA + " salary",
      cityB + " equivalent",
      "Annual difference",
      "Monthly difference",
    ],
    rows: [40000, 60000, 80000, 100000, 125000, 150000].map((v) => {
      const n = d(v).mul(r.ratio);
      return [usd(v), usd(n), usd(n.minus(v)), usd(n.minus(v).div(12))];
    }),
    note: "2025 BEA all-items price parities. Amounts are gross annual salaries unless marked monthly. Taxes, household benefits and one-time moving costs are outside the ratio.",
    sections: [
      [
        "What the salary ratio measures",
        [
          "The BEA price index for " +
            x.name +
            " is " +
            a.rppIndex +
            ". For " +
            y.name +
            " it is " +
            b.rppIndex +
            ". Divide the second index by the first and multiply by your current pay. A basket costing " +
            usd(1000) +
            " at the starting location would cost approximately " +
            usd(r.ratio.mul(1000)) +
            " at the destination. The national index of 100 gives both places the same reference point.",
          "At the local starting wage, matching that basket requires an annual raise of " +
            usd(delta) +
            ", equivalent to " +
            usd(monthly) +
            " each month before tax. If an employer spreads the difference across 26 paychecks, look for a gross increase of " +
            usd(delta.div(26)) +
            " per check. Compare like pay periods before judging an offer.",
        ],
      ],
      [
        "How the two labor markets compare",
        [
          "The May 2025 occupational survey reports " +
            num(a.employment) +
            " jobs in " +
            cityA +
            "’s metro and " +
            num(b.employment) +
            " in " +
            cityB +
            "’s. Annual mean wages move from " +
            usd(a.annualMean) +
            " to " +
            usd(b.annualMean) +
            ". The wage change is " +
            percent(d(b.annualMean).div(a.annualMean).minus(1)) +
            ", compared with a price increase of " +
            percent(r.ratio.minus(1)) +
            ". The two areas have different mixes of jobs, so a specific role can pay very differently.",
          more
            ? "At the destination mean, a worker clears the purchasing-power target by " +
              usd(diff.div(12)) +
              " a month. Treat this as a gross margin. A longer commute, different insurance contribution or larger payroll deductions could use it up before the extra pay reaches your account."
            : "A move between the two mean wages would fall short by " +
              usd(diff.abs().div(12)) +
              " a month. To close that recurring gap through base pay, the destination offer would need to rise by " +
              percent(diff.abs().div(b.annualMean)) +
              " above its metro mean. A one-time signing bonus only bridges a temporary gap.",
          "For a move in reverse, start instead with " +
            usd(b.annualMean) +
            " in " +
            cityB +
            ". The equivalent in " +
            cityA +
            " is " +
            usd(back.salary) +
            ". The reverse change is " +
            percent(back.ratio.minus(1).abs()) +
            " because it uses the higher destination index as the denominator.",
        ],
      ],
      [
        "Which costs drive the difference?",
        [
          highest.key +
            " shows the largest increase, with an index of " +
            highest.from +
            " in " +
            cityA +
            " and " +
            highest.to +
            " in " +
            cityB +
            ". The smallest change is in " +
            lowest.key.toLowerCase() +
            ", where prices are " +
            prices(lowest) +
            ". A household spending heavily on the first category can see a different result from the all-items average.",
          ...changes.map((c) => {
            const amount = d(500).mul(c.ratio);
            return (
              c.key +
              " prices are " +
              prices(c) +
              " in " +
              cityB +
              ". For a monthly " +
              usd(500) +
              " allocation in " +
              cityA +
              ", the matching amount is " +
              usd(amount) +
              ". Over a year this " +
              (amount.gte(500) ? "adds " : "saves ") +
              usd(amount.minus(500).abs().mul(12)) +
              "."
            );
          }),
          "Each example isolates one category. Substituting your own regular spending is useful if rent or utilities dominate your budget. Adding these differences on top of the salary adjustment would count those costs twice.",
        ],
      ],
      [
        "A separate test for renters",
        [
          "For a one-bedroom, the HUD benchmark is " +
            usd(one.a.monthly) +
            " in " +
            a.area +
            " and " +
            usd(one.b.monthly) +
            " in " +
            b.area +
            ". That makes the second lease " +
            usd(one.gap.abs()) +
            (one.gap.gte(0) ? " more" : " less") +
            " each month. The gross salaries implied by a 30% rent budget are " +
            usd(one.a.guideline) +
            " and " +
            usd(one.b.guideline) +
            " respectively.",
          "The widest rent difference occurs for the " +
            widest.label.toLowerCase() +
            " comparison. Annual rent moves from " +
            usd(widest.a.annual) +
            " to " +
            usd(widest.b.annual) +
            ", a gap of " +
            usd(widest.gap.abs().mul(12)) +
            ". The corresponding annual income requirement changes by " +
            usd(widest.b.guideline.minus(widest.a.guideline).abs()) +
            ". Check whether the size of the new home is changing along with the location.",
          "Under a three-times-rent screen, a two-bedroom in " +
            cityB +
            " calls for " +
            usd(rents[2].b.screen.div(12)) +
            " in monthly gross income. The equivalent screen in " +
            cityA +
            " is " +
            usd(rents[2].a.screen.div(12)) +
            ". These local FY 2026 rent figures serve a different purpose from the broader 2025 metro price comparison.",
        ],
      ],
    ],
    faq: [
      [
        "How much is an extra dollar of pay worth in " + cityB + "?",
        "Matching one dollar of " +
          cityA +
          " purchasing power takes about " +
          usd(r.ratio) +
          " at the destination.",
      ],
      [
        "Which category changed most?",
        highest.key +
          " has the largest increase at " +
          prices(highest) +
          " prices.",
      ],
      [
        "How do studios compare?",
        "The local monthly benchmarks are " +
          usd(rents[0].a.monthly) +
          " and " +
          usd(rents[0].b.monthly) +
          " respectively.",
      ],
      [
        "What is the three-bedroom target in " + cityB + "?",
        usd(rents[3].b.guideline) + " annually using 30% of gross pay.",
      ],
      [
        "Does this include state withholding?",
        "No. Compare the " +
          a.stateCode +
          " and " +
          b.stateCode +
          " payroll scenarios separately before committing to the move.",
      ],
    ],
    sources: [
      [bea, "BEA price parities"],
      [hud, "HUD rent data"],
      [series(a.series), x.name + " wages"],
      [series(b.series), y.name + " wages"],
    ],
    links: [
      ["/calculators/cost-of-living", "Try another salary"],
      ...pair(slug).map((c) => [
        "/salary-needed-to-rent/" + c.slug,
        c.name + " rent",
      ]),
      ["/calculators/salary-after-tax-by-state", "State tax comparison"],
    ],
  };
}
