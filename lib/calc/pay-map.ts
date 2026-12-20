import { compare } from "./salary-after-tax-by-state";
import { positive, usd } from "./money";
import { states } from "../data/states";
export const tiles = [
  "AK .. .. .. .. .. .. .. .. .. .. ME",
  ".. .. .. .. .. .. .. .. .. VT NH ..",
  "WA ID MT ND MN WI .. MI .. NY MA RI",
  "OR NV WY SD IA IL IN OH PA NJ CT ..",
  "CA UT CO NE MO KY WV VA MD DE .. ..",
  ".. AZ NM KS AR TN NC SC DC .. .. ..",
  "HI .. .. OK LA MS AL GA .. .. .. ..",
  ".. .. .. TX .. .. .. .. FL .. .. ..",
].flatMap((row, y) =>
  row
    .split(" ")
    .flatMap((code, x) =>
      code === ".." ? [] : [{ code, row: y + 1, col: x + 1 }],
    ),
);
export function payMap(pay: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(pay)) return;
  try {
    const rows = compare(
      {
        pay: positive(pay, "Salary", "1000000000000", false).toString(),
        status: "single",
        frequency: "monthly",
        hours: 40,
        hourly: false,
        asPercent: true,
        retirement: 0,
        health: 0,
        other: 0,
        credit: 0,
        dependents: 0,
      },
      "name",
      true,
    );
    const values = rows
      .flatMap((r) => (r.net ? [r.net] : []))
      .sort((a, b) => a.cmp(b));
    const min = values[0],
      range = values.at(-1)?.minus(min);
    return Object.fromEntries(
      rows.map((r) => [
        r.code,
        {
          ...r,
          slug: states.find((s) => s.data.code === r.code)!.data.slug,
          annual: r.net ? usd(r.net) : "Worksheet needed",
          monthly: r.net ? usd(r.net.div(12)) : "—",
          shade: !r.net
            ? -1
            : !range?.gt(0)
              ? 2
              : r.net.minus(min).mul(4).div(range).round().toNumber(),
        },
      ]),
    );
  } catch {
    return;
  }
}
export function gap(
  map: NonNullable<ReturnType<typeof payMap>>,
  a: string,
  b: string,
) {
  const left = map[a].net,
    right = map[b].net;
  if (!left || !right)
    return "Complete the state worksheet to compare these estimates.";
  const diff = left.minus(right);
  return diff.isZero()
    ? "Same estimated take-home pay."
    : map[diff.gt(0) ? a : b].name +
        " leaves " +
        usd(diff.abs().div(12)) +
        " more per month (" +
        usd(diff.abs()) +
        " annually).";
}
