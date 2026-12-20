import { check, d, percent, positive, type Value } from "./money";
export type Offer = {
  location: string;
  grossLabel: string;
  gross: ReturnType<typeof d>;
  parts: [string, ReturnType<typeof d>][];
  format: (v: Value) => string;
  currency: string;
};
export function distribution(offer: Offer) {
  if (offer.gross.lte(0) || offer.parts.some(([, x]) => x.lt(0))) return [];
  let offset = d(0);
  return offer.parts.map(([name, value]) => {
    const share = value.div(offer.gross);
    const segment = {
      name,
      amount: offer.format(value),
      percentage: percent(share),
      size: share.mul(100).toNumber(),
      offset: offset.neg().toNumber(),
    };
    offset = offset.plus(share.mul(100));
    return segment;
  });
}
export type Extras = { cost: string; benefits: string };
function budget(offer: Offer, extras: Extras) {
  const read = (s: string) => {
    check(
      /^\d{1,12}(\.\d{1,2})?$/.test(s),
      "Enter nonnegative amounts with up to two decimal places.",
    );
    return positive(s);
  };
  const net = offer.parts[0][1];
  const cost = read(extras.cost);
  const cash = net.minus(cost.mul(12));
  const benefits = read(extras.benefits);
  return {
    cash,
    rows: [
      offer.gross,
      ...offer.parts.slice(1).map((p) => p[1]),
      net,
      cost.mul(12),
      cash,
      benefits,
    ],
  };
}
export function compareOffers(a: Offer, b: Offer, left: Extras, right: Extras) {
  check(a.currency === b.currency, "Compare offers in the same currency.");
  const first = budget(a, left),
    second = budget(b, right);
  const labels = [
    a.grossLabel,
    ...a.parts.slice(1).map((p) => p[0]),
    "Take-home",
    "Living costs",
    "Cash left",
    "Extra benefits",
  ];
  const difference = second.cash.minus(first.cash);
  const change = b.parts[0][1].minus(a.parts[0][1]);
  const monthly = difference.abs().div(12);
  return {
    monthlyChange: a.format(change.div(12)),
    annualChange: a.format(change),
    rows: labels.map((label, i) => [
      label,
      a.format(first.rows[i]),
      b.format(second.rows[i]),
      second.rows[i].eq(first.rows[i])
        ? "—"
        : (second.rows[i].gt(first.rows[i]) ? "+" : "−") +
          a.format(second.rows[i].minus(first.rows[i]).abs()),
    ]),
    summary: difference.eq(0)
      ? "Both offers leave the same cash after costs."
      : "Offer " +
        (difference.gt(0) ? "B" : "A") +
        " leaves " +
        a.format(monthly) +
        " more per month after costs.",
  };
}
