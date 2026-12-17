import { d, fixed, positive, check, type Value } from "../money";
export {
  D,
  d,
  positive,
  count,
  check,
  pct,
  total,
  floorZero,
  type Value,
} from "../money";
export const amount = (x: Value) => positive(x, "Rupees");
export const inr = (x: Value) => {
  const [whole, fraction] = fixed(d(x).abs()).split(".");
  const prefix = whole.slice(0, -3);
  return (
    (d(fixed(x)).lt(0) ? "-" : "") +
    "₹" +
    (prefix ? prefix.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," : "") +
    whole.slice(-3) +
    "." +
    fraction
  );
};
export function ageBand(
  age: number,
  limits: { senior: number; superSenior: number },
) {
  check(Number.isInteger(age) && age >= 0 && age <= 125, "Invalid age");
  return age >= limits.superSenior ? 2 : age >= limits.senior ? 1 : 0;
}
export const annualGrowth = (rate: Value) => {
  const factor = d(rate).div(100).plus(1);
  check(
    factor.isFinite() && factor.gt(0) && factor.lte(11),
    "Invalid growth assumption",
  );
  return factor;
};
