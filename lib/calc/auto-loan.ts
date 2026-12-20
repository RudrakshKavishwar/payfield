import { amortize } from "./amortization";
import { positive, pct, check, type Value } from "./money";
export function auto(
  price: Value,
  trade: Value,
  down: Value,
  tax: Value,
  fees: Value,
  apr: Value,
  months: number,
  start: string,
  credit: boolean,
  extra: Value = 0,
) {
  const gross = positive(price),
    net = gross.minus(positive(trade));
  check(net.gte(0), "Trade exceeds vehicle price.");
  const sales = (credit ? net : gross).mul(pct(tax));
  const principal = net.plus(sales).plus(positive(fees)).minus(positive(down));
  check(principal.gte(0), "Down payment exceeds amount due.");
  return { ...amortize(principal, apr, months, extra, start), sales };
}
