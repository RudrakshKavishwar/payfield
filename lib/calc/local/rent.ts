import {
  type City,
  type Report,
  cities,
  units,
  labels,
  metro,
  cityNeighbors,
  jurisdictions,
  series,
  hud,
  bea,
  num,
} from "./catalog";
import { d, percent, usd } from "../money";
import { rent } from "../rent-affordability";
export function thresholds(amount: number) {
  const monthly = d(amount);
  return {
    monthly,
    annual: monthly.mul(12),
    guideline: monthly.mul(12).div("0.30"),
    screen: rent(0, 0, 0, amount).required,
  };
}
export function rentReport(c: City): Report {
  const { name, area, annualMean: w, employment, series: id } = c;
  const sizes = units(c).map(thresholds);
  const [studio, one, two, three] = sizes;
  const ceiling = rent(w, 0, 0, 0).traditional;
  const ranked = [...cities].sort((a, b) => a.hudFmr["1br"] - b.hudFmr["1br"]);
  const median = d(ranked[24].hudFmr["1br"])
    .plus(ranked[25].hudFmr["1br"])
    .div(2);
  const rank = cities.filter((x) => x.hudFmr["1br"] < c.hudFmr["1br"]).length;
  const state = jurisdictions.find((s) => s.data.code === c.stateCode)!;
  const near = cityNeighbors(c);
  const affordable = sizes.filter((x) => x.monthly.lte(ceiling)).length;
  const changed = two.monthly.minus(one.monthly);
  const split = two.monthly.div(2);
  const largest = [1, 2, 3].sort((a, b) =>
    sizes[b].monthly
      .minus(sizes[b - 1].monthly)
      .cmp(sizes[a].monthly.minus(sizes[a - 1].monthly)),
  )[0];
  const gap = one.monthly.minus(ceiling);
  const cost = metro(c);
  return {
    intro:
      "A one-bedroom in the " +
      area +
      " has a monthly HUD benchmark of " +
      usd(one.monthly) +
      ". At 30% of gross income, that calls for " +
      usd(one.guideline) +
      " a year. " +
      num(rank) +
      " of the other 49 markets in this guide have a lower one-bedroom benchmark.",
    metrics: [
      ["One-bedroom rent", usd(one.monthly)],
      ["Annual income at 30%", usd(one.guideline)],
      ["Annual income at 3×", usd(one.screen)],
    ],
    caption: name + " rental benchmarks by size",
    headers: [
      "Unit",
      "HUD monthly",
      "Gross per month at 30%",
      "Annual at 30%",
      "Annual at 3×",
    ],
    rows: sizes.map((s, i) => [
      labels[i],
      usd(s.monthly),
      usd(s.guideline.div(12)),
      usd(s.guideline),
      usd(s.screen),
    ]),
    note:
      "FY 2026 HUD Fair Market Rents for " +
      area +
      ". The 30% budget and three-times-income screen are separate examples. Check the actual lease criteria.",
    sections: [
      [
        "Room in the local housing budget",
        sizes.map((size, i) => {
          const gap = ceiling.minus(size.monthly);
          return (
            "In " +
            name +
            ", the " +
            ["studio", "one-bedroom", "two-bedroom", "three-bedroom"][i] +
            " rent benchmark of " +
            usd(size.monthly) +
            " takes " +
            percent(size.annual.div(w)) +
            " of the " +
            usd(w) +
            " mean wage. " +
            (gap.gte(0)
              ? "After rent, " +
                usd(gap) +
                " remains in the monthly housing budget."
              : "Meeting the guideline requires " +
                usd(size.guideline.minus(w)) +
                " more annual income, or a rent cut of " +
                usd(gap.abs()) +
                " per month.")
          );
        }),
      ],
      [
        "What a " + name + " offer covers",
        [
          "The " +
            cost.name +
            " labor market ranks " +
            (cities.indexOf(c) + 1) +
            " by jobs in this selection. BLS estimated " +
            num(employment) +
            " jobs and a mean annual wage of " +
            usd(w) +
            " across occupations in May 2025. Dividing that wage into twelve equal months gives " +
            usd(d(w).div(12)) +
            " before deductions. Reserving 30% leaves a housing allowance of " +
            usd(ceiling) +
            " each month.",
          affordable === 0
            ? "Even the studio benchmark of " +
              usd(studio.monthly) +
              " exceeds that allowance. The smallest unit would require another " +
              usd(studio.guideline.minus(w)) +
              " in annual gross income under this budget. Look first at an actual studio listing or a shared lease before relying on the larger units."
            : affordable === 4
              ? "All four benchmarks fit under that allowance. A three-bedroom at " +
                usd(three.monthly) +
                " leaves " +
                usd(ceiling.minus(three.monthly)) +
                " between rent and the monthly ceiling. That narrowest margin is the place to test additional recurring charges."
              : "The largest size inside that allowance is the " +
                labels[affordable - 1].toLowerCase() +
                " option at " +
                usd(sizes[affordable - 1].monthly) +
                ". The next size costs " +
                usd(sizes[affordable].monthly) +
                " a month and needs another " +
                usd(sizes[affordable].guideline.minus(w)) +
                " of gross annual earnings. A lease near the cutoff deserves a careful utilities check.",
          "The one-bedroom alone would consume " +
            percent(one.annual.div(w)) +
            " of that local wage. " +
            (gap.gt(0)
              ? "Closing the gap means finding a unit " +
                usd(gap) +
                " below the benchmark each month, or increasing gross pay by " +
                usd(one.guideline.minus(w)) +
                " per year."
              : "There is " +
                usd(gap.abs()) +
                " of monthly room under the guideline. A recurring parking charge or utility bill of that size would use the entire margin.") +
            " Use the wage as a point of comparison. It blends jobs with very different schedules and skill requirements.",
        ],
      ],
      [
        "Passing a screen and paying the bills",
        [
          "A manager asking for three times monthly rent would look for " +
            usd(one.screen.div(12)) +
            " in monthly income on the one-bedroom example. The 30% budget calls for " +
            usd(one.guideline.div(12)) +
            ". That leaves a " +
            usd(one.guideline.minus(one.screen)) +
            " annual interval where someone could pass the income screen and still spend more than the budget target.",
          "For a studio, those two annual thresholds are " +
            usd(studio.screen) +
            " and " +
            usd(studio.guideline) +
            ". Choosing that smaller space instead of a one-bedroom changes the required gross salary by " +
            usd(one.guideline.minus(studio.guideline)) +
            ". Compare that difference with your actual raise after checking whether the smaller unit covers the same utilities.",
        ],
      ],
      [
        "The cost of another bedroom",
        [
          "Within " +
            area +
            ", the biggest monthly step is from " +
            labels[largest - 1].toLowerCase() +
            " to " +
            labels[largest].toLowerCase() +
            ". The benchmark rises from " +
            usd(sizes[largest - 1].monthly) +
            " to " +
            usd(sizes[largest].monthly) +
            ". Over a full lease year the difference reaches " +
            usd(sizes[largest].annual.minus(sizes[largest - 1].annual)) +
            ". That matters if a separate office or guest room is the only reason to move up.",
          "Sharing a two-bedroom gives a different comparison. The apartment costs " +
            usd(changed) +
            " more per month than the one-bedroom, but an equal split leaves each roommate paying " +
            usd(split) +
            ". Against renting the one-bedroom alone, each person would save " +
            usd(one.monthly.minus(split)) +
            " monthly or " +
            usd(one.annual.minus(two.annual.div(2))) +
            " over twelve months. Ask whether the property considers combined income and what happens if one person leaves.",
          "For three people sharing three bedrooms, an even split puts the monthly share at " +
            usd(three.monthly.div(3)) +
            ". Each person needs " +
            usd(three.guideline.div(3)) +
            " annually to meet the 30% target on that share. A household relying on one earner must instead compare the full " +
            usd(three.guideline) +
            " with that earner’s salary.",
        ],
      ],
      [
        "Compare nearby markets",
        [
          "Across the 50 featured markets, the midpoint of one-bedroom benchmarks is " +
            usd(median) +
            ". " +
            name +
            " sits " +
            usd(one.monthly.minus(median).abs()) +
            (one.monthly.gte(median) ? " above" : " below") +
            " that mark. For a broader measure, the BEA all-items index for " +
            cost.name +
            " is " +
            c.rppIndex +
            " with the national level set to 100. That index includes much more than rent.",
          ...near.slice(0, 3).map((x, i) => {
            const other = units(x)[i],
              delta = sizes[i].monthly.minus(other);
            return (
              "For " +
              labels[i].toLowerCase() +
              " space, " +
              x.name +
              " comes in at " +
              usd(other) +
              " per month. Choosing " +
              name +
              " instead " +
              (delta.isZero()
                ? "leaves the same rent target."
                : (delta.gt(0) ? "raises" : "lowers") +
                  " annual rent by " +
                  usd(delta.abs().mul(12)) +
                  " and shifts the 30% salary threshold by " +
                  usd(
                    sizes[i].guideline.minus(thresholds(other).guideline).abs(),
                  ) +
                  ".")
            );
          }),
        ],
      ],
      [
        "Match the right geography",
        [
          "The HUD rent applies to " +
            area +
            ", while the wage and price statistics cover " +
            cost.name +
            ". Verify the rental address against the HUD area before using this comparison. A listing can include different utilities, and gross rent already accounts for eligible tenant-paid utilities. Count each utility once when comparing the listing to the benchmark.",
        ],
      ],
    ],
    faq: [
      [
        "What salary covers a studio in " + name + "?",
        usd(studio.guideline) +
          " a year at 30% or " +
          usd(studio.screen) +
          " under the three-times screen.",
      ],
      [
        "How much more income buys a second bedroom?",
        usd(two.guideline.minus(one.guideline)) +
          " more per year at the same budget share.",
      ],
      [
        "What is the annual cost of a three-bedroom?",
        usd(three.annual) + " at the local HUD figure before other expenses.",
      ],
      [
        "How does the one-bedroom compare to local pay?",
        percent(one.annual.div(w)) +
          " of the BLS mean wage for " +
          cost.name +
          ".",
      ],
      [
        "Do all " + name + " apartments charge this much?",
        "No. The benchmark covers " +
          area +
          ". Ask for the rent, required fees and utilities on the specific unit.",
      ],
    ],
    sources: [
      [c.sources[0], "HUD rent schedule for " + name],
      [hud, "HUD revisions and documentation"],
      [series(id), "BLS annual mean wage"],
      [series(id.slice(0, -2) + "01"), "BLS metro employment"],
      [bea, "BEA price parities"],
    ],
    links: [
      ["/calculators/rent-affordability", "Personal rent budget"],
      ["/take-home-pay/" + state.data.slug, state.data.name + " paycheck"],
      ["/calculators/cost-of-living", "Compare metro prices"],
    ],
  };
}
