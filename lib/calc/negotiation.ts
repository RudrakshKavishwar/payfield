import { d, check, usd } from "./money";
import { inr } from "./in/money";
export type Market = "US" | "India";
export function annualPay(raw: string, market: Market) {
  const input = raw.trim();
  if (!input) return;
  const match = input.match(
    /^([$₹]?)\s*((?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d{1,2})?)\s*(k|lakh[s]?|lpa|cr|crore[s]?)?$/i,
  );
  check(
    match,
    "Enter a positive annual amount, for example " +
      (market === "India" ? "18 lakh." : "95,000."),
  );
  const [, symbol, digits, suffix] = match;
  const india = market === "India",
    unit = suffix?.toLowerCase();
  check(
    !symbol || symbol === (india ? "₹" : "$"),
    "Check the selected currency.",
  );
  check(
    india || !unit || unit === "k",
    "Select India to use lakh or crore amounts.",
  );
  const value = d(digits.replaceAll(",", "")).mul(
    !unit ? 1 : unit === "k" ? 1000 : unit.startsWith("cr") ? 10000000 : 100000,
  );
  check(value.gt(0) && value.lte("1000000000000"), "Check the annual amount.");
  return { value, label: (india ? inr : usd)(value).replace(/\.00$/, "") };
}
