import { positive, count, type Value } from "./money";
export function salaryHourly(
  pay: Value,
  hourly: boolean,
  hours: Value,
  weeks: number,
  days = 5,
) {
  const h = positive(hours, "Weekly hours", "168", false);
  const value = positive(pay);
  count(weeks, 52);
  count(days, 7);
  const annual = hourly ? value.mul(h).mul(weeks) : value;
  const weekly = annual.div(weeks);
  return {
    annual,
    monthly: annual.div(12),
    biweekly: weekly.mul(2),
    weekly,
    daily: weekly.div(days),
    hourly: weekly.div(h),
  };
}
