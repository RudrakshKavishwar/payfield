import { positive, check, type Value } from "./money";
import prices from "../../data/col.json";
export const metros = prices.data.cities;
export function living(salary: Value, from: string, to: string) {
  const a = metros.find((x) => x.slug === from),
    b = metros.find((x) => x.slug === to);
  check(
    a && b && a.rppIndex && b.rppIndex,
    "Select two metros with published prices.",
  );
  const ratio = positive(b.rppIndex).div(a.rppIndex);
  return {
    salary: positive(salary).mul(ratio),
    ratio,
    categories: Object.entries(a.categories).flatMap(([key, x]) => {
      const y = b.categories[key as keyof typeof b.categories];
      return x && y ? [{ key, from: x, to: y, ratio: positive(y).div(x) }] : [];
    }),
  };
}
