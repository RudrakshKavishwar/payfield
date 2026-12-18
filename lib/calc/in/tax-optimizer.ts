import record from "../../../data/in/income-tax.json";
import { residentTax, type Resident } from "./income-tax";
import { D, d, amount, check, total, floorZero, type Value } from "./money";

const rules = record.data;
export const categories = {
  section80C: "Eligible savings (80C equivalent)",
  healthFamily: "Health cover · self and family",
  healthParents: "Health cover · parents",
  npsExtra: "Additional NPS contribution",
  homeInterest: "Home-loan interest",
  interest: "Eligible deposit interest",
} as const;
export type Category = keyof typeof categories;
export const keys = Object.keys(categories) as Category[];
type Amounts = Partial<Record<Category, Value>>;
export type Scenario = Pick<
  Resident,
  | "salary"
  | "age"
  | "otherIncome"
  | "savingsInterest"
  | "timeInterest"
  | "familySenior"
  | "parentSenior"
  | "homeCategory"
  | "hra"
  | "professionalTax"
> & {
  claimed?: Amounts;
  room?: Amounts;
};
export const ageOptions = [
  { value: 0, label: "Under " + rules.senior },
  {
    value: rules.senior,
    label: rules.senior + " to " + (rules.superSenior - 1),
  },
  { value: rules.superSenior, label: rules.superSenior + " and above" },
];
type Caps = { [K in keyof typeof rules.caps]: number | null };
function money(value: Value) {
  const x = amount(value);
  check(x.decimalPlaces() <= 2, "Use at most two decimal places for rupees.");
  return x;
}
export function available(v: Scenario, caps: Caps = rules.caps) {
  const senior = v.age >= rules.senior;
  const interest = money(v.savingsInterest ?? 0).plus(
    senior ? money(v.timeInterest ?? 0) : 0,
  );
  const limits: Record<Category, number | null> = {
    section80C: caps.savings,
    healthFamily: senior || v.familySenior ? caps.seniorHealth : caps.health,
    healthParents: v.parentSenior ? caps.seniorHealth : caps.health,
    npsExtra: caps.npsExtra,
    homeInterest: v.homeCategory === "qualifying" ? caps.home : caps.homeOther,
    interest: senior ? caps.seniorInterest : caps.savingsInterest,
  };
  return keys.map((key) => {
    const limit = limits[key];
    const cap =
      key === "interest" ? D.min(interest, limit ?? 0) : d(limit ?? 0);
    const claimed = D.min(money(v.claimed?.[key] ?? 0), cap);
    const room = D.min(
      money(v.room?.[key] ?? 0),
      floorZero(cap.minus(claimed)),
    );
    return {
      key,
      label: categories[key],
      excluded: limit == null,
      cap,
      claimed,
      room,
    };
  });
}

// Each feasible claim reduces the same old-regime base. For a fixed total,
// one allocation is sufficient. Walk category endpoints, then bisect the
// reachable interval in paise. No slab, rebate or surcharge logic lives here.
export function optimize(v: Scenario) {
  const salary = money(v.salary),
    other = money(v.otherIncome ?? 0),
    savings = money(v.savingsInterest ?? 0),
    term = money(v.timeInterest ?? 0);
  const fixed = {
    salary,
    age: v.age,
    familySenior: v.familySenior,
    parentSenior: v.parentSenior,
    homeCategory: v.homeCategory,
    hra: v.hra,
    professionalTax: v.professionalTax,
  };
  const modern = residentTax(
    {
      salary,
      age: v.age,
      otherIncome: other,
      savingsInterest: savings,
      timeInterest: term,
    },
    "new",
  );
  const options = available(v);
  let evaluations = 0;
  function evaluate(extra: ReturnType<typeof d>, only?: Category) {
    check(
      ++evaluations <= 80,
      "Deduction search exceeded its evaluation budget.",
    );
    let remaining = extra;
    const claims = {} as Record<Category, ReturnType<typeof d>>;
    for (const row of options) {
      const add = only && only !== row.key ? d(0) : D.min(remaining, row.room);
      claims[row.key] = row.claimed.plus(add);
      remaining = remaining.minus(add);
    }
    // Only the claimed interest belongs in the engine's eligible bucket.
    // Keep every unclaimed rupee in gross ordinary income in every scenario.
    const { interest, ...deductions } = claims;
    const old = residentTax(
      {
        ...fixed,
        ...deductions,
        savingsInterest: interest,
        otherIncome: other.plus(savings).plus(term).minus(interest),
      },
      "old",
    );
    return { old, claims };
  }
  const current = evaluate(d(0));
  let best = current,
    capacity = d(0);
  const ranking = options
    .map((row) => {
      const next = D.min(row.room, 1);
      const marginal = next.gt(0)
        ? current.old.tax.minus(evaluate(next, row.key).old.tax).div(next)
        : null;
      const saving = row.room.gt(0)
        ? current.old.tax.minus(evaluate(row.room, row.key).old.tax)
        : d(0);
      if (row.room.gt(0)) {
        capacity = capacity.plus(row.room);
        const candidate = evaluate(capacity);
        if (candidate.old.tax.lt(best.old.tax)) best = candidate;
      }
      return {
        ...row,
        marginal,
        saving,
        perRupee: row.room.gt(0) ? saving.div(row.room) : null,
      };
    })
    .sort(
      (a, b) =>
        (b.marginal ?? d(-1)).cmp(a.marginal ?? -1) ||
        (b.perRupee ?? d(-1)).cmp(a.perRupee ?? -1),
    );
  // Fewer than 50 halvings for six rooms each bounded by 10^12 rupees.
  // At most 1 baseline + 18 probes + 50 halvings + 1 final old calculation.
  let breakEven = null;
  if (best.old.tax.lt(modern.tax)) {
    let lo = d(0),
      hi = current.old.tax.lt(modern.tax) ? d(0) : capacity.mul(100);
    while (hi.minus(lo).gt(1)) {
      const mid = lo.plus(hi).div(2).floor();
      if (evaluate(mid.div(100)).old.tax.lt(modern.tax)) hi = mid;
      else lo = mid;
    }
    const additional = hi.div(100);
    const crossing = evaluate(additional);
    breakEven = {
      additional,
      total: crossing.old.deduction,
      claims: crossing.claims,
    };
  }
  const old = best.old;
  const minimum = D.min(modern.tax, old.tax);
  const bestRegime = old.tax.eq(modern.tax)
    ? "equal"
    : old.tax.lt(modern.tax)
      ? "old"
      : "new";
  return {
    old,
    modern,
    current: current.old,
    claims: best.claims,
    capacity,
    claimed: total(options.map((r) => r.claimed)),
    ranking,
    breakEven,
    bestRegime,
    minimum,
    taxSaved: D.min(current.old.tax, modern.tax).minus(minimum),
    oldSaving: current.old.tax.minus(old.tax),
    difference: old.tax.minus(modern.tax).abs(),
    evaluations,
  } as const;
}
