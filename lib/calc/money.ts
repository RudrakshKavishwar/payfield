import Decimal from "decimal.js";
export const D = Decimal.clone({
  precision: 60,
  rounding: Decimal.ROUND_HALF_UP,
});
export type Value = Decimal.Value;
export const d = (v: Value) => new D(v);
export function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
export function positive(
  v: Value,
  field = "Amount",
  max = "1000000000000",
  allowZero = true,
) {
  const x = d(v);
  check(
    x.isFinite() && x.gte(0) && x.lte(max) && (allowZero || x.gt(0)),
    field +
      " must be " +
      (allowZero ? "nonnegative" : "positive") +
      " and at most " +
      max +
      ".",
  );
  return x;
}
export function count(n: number, max = 100) {
  check(
    Number.isInteger(n) && n >= 1 && n <= max,
    "Use a whole number from 1 to " + max + ".",
  );
  return n;
}
export const pct = (v: Value) => positive(v, "Percentage", "100").div(100);
export const floorZero = (v: Value) => D.max(0, v);
export const fixed = (x: Value) =>
  d(x)
    .toFixed(2, D.ROUND_HALF_UP)
    .replace(/^-0\.00$/, "0.00");
export const usd = (x: Value) =>
  "$" + fixed(x).replace(/\B(?=(\d{3})+\.)/g, ",");
export const percent = (x: Value) => fixed(d(x).times(100)) + "%";
export const total = (a: Value[]) =>
  a.reduce<Decimal>((s, x) => s.plus(x), d(0));
