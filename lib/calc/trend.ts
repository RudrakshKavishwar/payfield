import { d, D, type Value } from "./money";
export function trend(
  title: string,
  period: string,
  values: Value[],
  format: (x: Value) => string,
) {
  const data = values.map((x) => d(x));
  if (data.length < 2) return;
  const low = D.min(0, ...data),
    high = D.max(0, ...data),
    range = high.minus(low);
  const height = (v: Value) =>
    range.isZero() ? 100 : high.minus(v).mul(100).div(range).toNumber();
  return {
    title,
    zero: height(0),
    points: data.map((x, i) => ({
      label: i ? period + " " + i : "Start",
      amount: format(x),
      x: (100 * i) / (data.length - 1),
      y: height(x),
    })),
  };
}
export type Trend = ReturnType<typeof trend>;
