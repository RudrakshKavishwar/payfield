import { payoff } from "./debt-payoff";
import { d, positive, type Value } from "./money";

export function creditCardPayoff(
  balance: Value,
  apr: Value,
  payment: Value,
  extra: Value,
  firstMonth: string,
) {
  const regular = positive(payment, "Monthly payment");
  const additional = positive(extra, "Extra monthly payment");
  positive(balance, "Balance");
  positive(apr, "APR", "1000");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(firstMonth))
    throw Error("Choose the first payment month.");
  function scenario(amount: Value) {
    try {
      const result = payoff(
        [{ name: "Card", balance, apr, minimum: amount }],
        0,
        "avalanche",
      );
      const [year, month] = firstMonth.split("-").map(Number);
      const date =
        result.months === 0
          ? null
          : new Date(Date.UTC(year, month - 1 + result.months - 1, 1));
      return {
        months: result.months,
        interest: result.interest,
        date: date ? date.toISOString().slice(0, 7) : null,
        error: "",
      };
    } catch (error) {
      return {
        months: null,
        interest: null,
        date: null,
        error: error instanceof Error ? error.message : "Review the payment.",
      };
    }
  }
  const baseline = scenario(regular),
    accelerated = scenario(regular.plus(additional));
  return {
    baseline,
    accelerated,
    interestSaved:
      baseline.interest !== null && accelerated.interest !== null
        ? d(baseline.interest).minus(accelerated.interest)
        : null,
    monthsSaved:
      baseline.months !== null && accelerated.months !== null
        ? baseline.months - accelerated.months
        : null,
  };
}
