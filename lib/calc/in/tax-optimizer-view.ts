import { ageOptions, keys, optimize } from "./tax-optimizer";
import { inr, d, check } from "./money";
import { percent } from "../money";
import type { Output, Values } from "./ui";
export const defaults: Values = {
  salary: "1500000",
  age: String(ageOptions[0].value),
  other: "0",
  savings: "0",
  term: "0",
  professional: "0",
  basic: "0",
  received: "0",
  rent: "0",
  city: "Other",
  family: "No",
  parents: "No",
  home: "No",
  ...Object.fromEntries(
    keys.flatMap((k) => [
      ["claimed-" + k, "0"],
      ["room-" + k, "0"],
    ]),
  ),
};
export function grouped(raw: string) {
  if (!/^\d+(\.\d{0,2})?$/.test(raw)) return raw;
  const [whole, fraction] = raw.split(".");
  return (
    BigInt(whole).toLocaleString("en-IN") + (fraction ? "." + fraction : "")
  );
}
export function comparison(v: Values) {
  const read = (key: string) => {
    const val = v[key];
    check(
      /^\d+(?:\.\d{0,2})?$/.test(val),
      "Enter non-negative rupee amounts with up to two decimal places. Use zero for unused entries.",
    );
    return d(val);
  };
  const claims = (prefix: string) =>
    Object.fromEntries(keys.map((k) => [k, read(prefix + "-" + k)]));
  const r = optimize({
    salary: read("salary"),
    age: Number(v.age),
    otherIncome: read("other"),
    savingsInterest: read("savings"),
    timeInterest: read("term"),
    professionalTax: read("professional"),
    hra: {
      salary: read("basic"),
      received: read("received"),
      rent: read("rent"),
      metro: v.city === "Metro",
    },
    familySenior: v.family === "Yes",
    parentSenior: v.parents === "Yes",
    homeCategory: v.home === "Yes" ? "qualifying" : "other",
    claimed: claims("claimed"),
    room: claims("room"),
  });
  const winner = { equal: "Equal tax", old: "Old regime", new: "New regime" }[
    r.bestRegime
  ];
  const output: Output = {
    items: [
      ["Lower tax", winner],
      ["Old tax", inr(r.old.tax)],
      ["New tax", inr(r.modern.tax)],
      ["Tax difference", inr(r.difference)],
      ["Additional saving", inr(r.taxSaved)],
    ],
  };
  const rows = [
    ["Tax before extra claims", inr(r.current.tax), inr(r.modern.tax)],
    ["HRA exemption", inr(r.old.deductions.hra), inr(r.modern.deductions.hra)],
    ["Total reductions", inr(r.old.deduction), inr(r.modern.deduction)],
    ["Taxable income", inr(r.old.taxable), inr(r.modern.taxable)],
    ["Rebate", inr(r.old.rebate), inr(r.modern.rebate)],
    ["Surcharge", inr(r.old.surcharge), inr(r.modern.surcharge)],
    ["Surcharge relief", inr(r.old.relief), inr(r.modern.relief)],
    ["Cess", inr(r.old.cess), inr(r.modern.cess)],
    ["Final tax", inr(r.old.tax), inr(r.modern.tax)],
  ];
  const ranking = r.ranking
    .filter((x) => !x.excluded)
    .map((x) => [
      x.label,
      inr(x.claimed),
      inr(x.room),
      x.marginal ? percent(x.marginal) : "—",
      inr(x.saving),
    ]);
  const limits = Object.fromEntries(
    r.ranking.map((x) => [
      x.key,
      x.excluded
        ? "Unavailable · excluded"
        : inr(x.cap) +
          (read("claimed-" + x.key).gt(x.claimed) ||
          read("room-" + x.key).gt(x.room)
            ? " · limited to eligible amount"
            : ""),
    ]),
  );
  return {
    winner,
    output,
    rows,
    ranking,
    limits,
    minimum: inr(r.minimum),
    difference: inr(r.difference),
    saving: inr(r.taxSaved),
    oldSaving: inr(r.oldSaving),
    crossing: !r.breakEven
      ? "The old regime does not beat the new regime within the room entered."
      : r.breakEven.additional.isZero()
        ? "The old regime already costs less with existing claims."
        : "The old regime first costs less with " +
          inr(r.breakEven.additional) +
          " more in eligible deductions. Total reductions at that point, including fixed amounts, are " +
          inr(r.breakEven.total) +
          ".",
  };
}
