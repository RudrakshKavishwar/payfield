import { count, positive, pct, d, percent, type Value } from "./money";
import { trend } from "./trend";

// A fixed cash balance buys 1 / (1 + r)^t of the original basket.
export function inflation(amount: Value, annualRate: Value, years: number) {
  const cash = positive(amount, "Starting amount");
  const factor = pct(annualRate).plus(1);
  const balances = Array.from({ length: count(years) + 1 }, (_, year) =>
    cash.div(factor.pow(year)),
  );
  const prices = factor.pow(years);
  return {
    balances,
    cost: cash.mul(prices),
    power: balances[years],
    loss: cash.minus(balances[years]),
    increase: prices.minus(1),
    erosion: d(1).minus(d(1).div(prices)),
  };
}
export function inflationResult(
  amount: Value,
  rate: Value,
  years: number,
  format: (v: Value) => string,
) {
  const r = inflation(amount, rate, years);
  return {
    metrics: {
      "Future cost of the same purchases": format(r.cost),
      "Buying power in today’s money": format(r.power),
      "Buying power lost": format(r.loss),
      "Cumulative price increase": percent(r.increase),
      "Purchasing power decline": percent(r.erosion),
    },
    chart: trend(
      "Purchasing power in today’s money",
      "Year",
      r.balances,
      format,
    ),
  };
}
