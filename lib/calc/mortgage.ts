import { amortize } from "./amortization";
import { d, positive, pct, total, check, type Value, count } from "./money";
export function mortgage(
  price: Value,
  down: Value,
  apr: Value,
  years: number,
  tax: Value,
  insurance: Value,
  hoa: Value,
  pmi: Value,
  extra: Value,
  start: string,
) {
  const home = positive(price, "Price", "1000000000000", false),
    loan = home.minus(positive(down));
  check(loan.gte(0), "Down payment exceeds home price.");
  const plan = amortize(loan, apr, count(years) * 12, extra, start);
  const property = home.mul(pct(tax)).div(12),
    premium = loan.mul(pct(pmi)).div(12);
  const fixed = total([property, positive(insurance).div(12), positive(hoa)]);
  const rows = plan.rows.map((row) => {
    const mi = row.opening.gt(home.mul("0.8")) ? premium : d(0);
    return { ...row, pmi: mi, outlay: row.payment.plus(fixed).plus(mi) };
  });
  return {
    ...plan,
    rows,
    property,
    first: rows[0]?.outlay ?? fixed,
    pmi: rows[0]?.pmi ?? d(0),
  };
}
