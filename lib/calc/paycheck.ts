import {
  d,
  check,
  floorZero,
  pct,
  positive,
  total,
  type Value,
  D,
} from "./money";
import { salaryHourly } from "./salary-hourly";
import federal from "../../data/federal.json";
import fica from "../../data/fica.json";
import { states } from "../data/states";
export type Status = keyof typeof federal.data.brackets;
export const frequencies = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
};
export type Pay = {
  pay: Value;
  hourly: boolean;
  hours: Value;
  frequency: keyof typeof frequencies;
  status: Status;
  state: string;
  retirement: Value;
  asPercent: boolean;
  health: Value;
  other: Value;
  credit: Value;
  dependents: number;
  stateTaxable?: Value;
  suppliedTax?: Value;
};
type Row = { from: number; to: number | null; rate: number };
export function progressive(base: Value, rows: Row[]) {
  const income = positive(base, "Income", "1000000000000000000");
  check(rows.length, "Missing schedule.");
  const tax = total(
    rows.map((row) =>
      floorZero(D.min(income, row.to ?? income).minus(row.from)).mul(row.rate),
    ),
  );
  const marginal = rows.find((row) => row.to === null || income.lt(row.to));
  check(marginal, "Incomplete schedule.");
  return { tax, marginal: d(marginal.rate) };
}
export function beforeState(input: Pay) {
  const { frequency, status } = input;
  const periods = frequencies[frequency];
  const gross = input.hourly
    ? salaryHourly(input.pay, true, input.hours, 52).annual
    : positive(input.pay);
  const health = positive(input.health).mul(periods),
    other = positive(input.other).mul(periods);
  const retirement = input.asPercent
    ? gross.mul(pct(input.retirement))
    : positive(input.retirement);
  const wages = gross.minus(health),
    adjusted = wages.minus(other).minus(retirement);
  check(adjusted.gte(0), "Deductions exceed pay.");
  check(
    Number.isInteger(input.dependents) && input.dependents >= 0,
    "Enter a whole dependent count.",
  );
  const taxable = floorZero(
    adjusted.minus(federal.data.standardDeduction[status]),
  );
  const { tax, marginal } = progressive(taxable, federal.data.brackets[status]);
  const incomeTax = floorZero(tax.minus(positive(input.credit)));
  const rates = fica.data,
    threshold = rates.additionalMedicareThreshold[status];
  check(threshold !== null, "Missing Medicare threshold.");
  const socialSecurity = D.min(wages, rates.wageBase).mul(
    rates.socialSecurityRate,
  );
  const medicare = wages.mul(rates.medicareRate),
    additional = floorZero(wages.minus(threshold)).mul(
      rates.additionalMedicareRate,
    );
  const subtotal = adjusted.minus(
    total([incomeTax, socialSecurity, medicare, additional]),
  );
  return {
    gross,
    retirement,
    health,
    other,
    incomeTax,
    socialSecurity,
    medicare,
    additional,
    adjusted,
    wages,
    taxable,
    marginal,
    subtotal,
    periods,
  };
}
export function paycheck(input: Pay) {
  const { state, status } = input;
  const {
    gross,
    retirement,
    health,
    other,
    incomeTax,
    socialSecurity,
    medicare,
    additional,
    adjusted,
    wages,
    taxable,
    marginal,
    periods,
  } = beforeState(input);
  const jurisdiction = states.find((s) => s.data.code === state);
  check(jurisdiction, "Select a state.");
  const t = jurisdiction.data.incomeTax;
  const allowance =
    t.standardDeduction[status] ?? t.worksheetDeduction?.amounts[status];
  let deduction = allowance === undefined ? null : d(allowance);
  let exemption = d(t.exemptions?.[status] ?? t.personalExemption ?? 0);

  const people = d(input.dependents).plus(status === "mfj" ? 2 : 1);
  if (t.perPerson) exemption = people.mul(t.personalExemption!);
  if (t.exemptionTiers) {
    const tier = t.exemptionTiers[status].find((x) =>
      "through" in x
        ? adjusted.lte(x.through)
        : "before" in x
          ? adjusted.lt(x.before)
          : true,
    );
    check(tier, "Missing exemption tier.");
    exemption = people.mul(tier.amount);
  }

  const taper = t.deductionTaper?.[status];
  if (taper && deduction)
    deduction = floorZero(
      deduction
        .mul(d(taper.width).minus(floorZero(adjusted.minus(taper.start))))
        .div(taper.width),
    );
  if (t.allowanceSteps && deduction) {
    const { start, width, drop } = t.allowanceSteps;
    const remaining = floorZero(
      d(1).minus(floorZero(adjusted.minus(start)).div(width).ceil().mul(drop)),
    );
    deduction = deduction.mul(remaining);
    exemption = exemption.mul(remaining);
  }

  if (t.deductionLimit && deduction) {
    const { start, switchAt, first, second, max } = t.deductionLimit;
    const loss = floorZero(D.min(adjusted, switchAt).minus(start))
      .mul(first)
      .plus(floorZero(adjusted.minus(switchAt)).mul(second));
    deduction = deduction.minus(D.min(deduction.mul(max), loss));
  }
  const e = t.exemptionTaper?.[status];
  if (e)
    exemption = floorZero(
      exemption
        .mul(d(e.width).minus(floorZero(adjusted.minus(e.start))))
        .div(e.width),
    );
  if (t.dependent) {
    const limit = t.dependentLimit;
    const factor = limit
      ? floorZero(
          d(1).minus(
            floorZero(adjusted.minus(limit.start[status]))
              .div(limit.width)
              .ceil()
              .mul(limit.drop),
          ),
        )
      : d(1);
    exemption = exemption.plus(factor.mul(t.dependent).mul(input.dependents));
  }
  const phase = t.phase;
  if (phase && deduction !== null) {
    if (phase.kind === "linear") {
      const band =
        status === "hoh" && adjusted.gt(phase.switchAt) ? "single" : status;
      deduction = floorZero(
        d(t.standardDeduction[band]!).minus(
          floorZero(adjusted.minus(phase.start[band])).mul(phase.rate[band]),
        ),
      );
    } else {
      const excess = adjusted.minus(phase.start[status]);
      const steps =
        phase.kind === "exemption"
          ? floorZero(excess.div(phase.width).ceil())
          : floorZero(excess.div(phase.width).floor().plus(1));
      const reduction = steps.mul(phase.drop[status]);
      if (phase.kind === "exemption")
        exemption = floorZero(exemption.minus(reduction));
      else deduction = D.max(phase.floor[status], deduction.minus(reduction));
    }
  }
  // State adjustments to the federal taxable base use AGI before the federal deduction.
  let federalBase = taxable;
  const reduction = t.exemptionReduction?.[status];
  if (reduction && adjusted.lte(reduction.end)) {
    const perPerson = floorZero(
      exemption.minus(
        floorZero(adjusted.minus(reduction.start)).mul(reduction.rate),
      ),
    );
    federalBase = floorZero(federalBase.minus(perPerson.mul(people)));
  }
  if (t.additionalDependents) {
    const { skip, amounts } = t.additionalDependents;
    federalBase = floorZero(
      federalBase.minus(
        floorZero(d(input.dependents).minus(skip)).mul(amounts[status]),
      ),
    );
  }

  if (t.indexedThreshold) {
    const index = t.indexedThreshold;
    const cutoff =
      index.published?.[status] ??
      d(index.original[status]).mul(index.priorIndex).div(index.baseIndex);
    federalBase = floorZero(federalBase.minus(cutoff));
  }
  let base =
    input.stateTaxable !== undefined
      ? positive(input.stateTaxable)
      : t.base === "federal"
        ? federalBase
        : t.base === "adjusted" && deduction !== null
          ? floorZero(adjusted.minus(deduction).minus(exemption ?? 0))
          : t.base === "wages"
            ? wages
            : null;
  const offset = t.federalOffset;
  if (base && offset && input.stateTaxable === undefined) {
    let allowed = incomeTax;
    if (offset.method === "share") {
      const band = offset.bands.find((b) => adjusted.lte(b.through));
      allowed = D.min(offset.cap[status], incomeTax.mul(band?.rate ?? 0));
    } else if (offset.method === "limit") {
      const reductions = floorZero(
        adjusted
          .minus(offset.start[status])
          .div(offset.width[status])
          .floor()
          .plus(1),
      );
      allowed = D.min(
        allowed,
        floorZero(d(1).minus(reductions.mul(offset.drop))).mul(offset.cap),
      );
    }
    base = floorZero(base.minus(allowed));
  }
  let stateTax = d(0);
  if (t.type === null && input.suppliedTax !== undefined)
    stateTax = positive(input.suppliedTax);
  else if (t.type !== "none") {
    check(t.type !== null, "State schedule unavailable.");
    check(
      base !== null,
      "Enter annual state taxable income from your state worksheet.",
    );
    if (t.type === "flat") {
      check(t.flatRate !== null, "State rate unavailable.");
      stateTax = base.mul(t.flatRate);
    } else {
      if (t.computation) {
        const row = t.brackets[status].find(
          (r) =>
            r.to === null ||
            (t.computation === "upperInclusive"
              ? base.lte(r.to)
              : base.lt(r.to)),
        );
        check(row?.baseTax !== undefined, "Missing state computation row.");
        stateTax = d(row.baseTax).plus(
          base.minus(row.excessOver ?? row.from).mul(row.rate),
        );
      } else stateTax = progressive(base, t.brackets[status]).tax;
      if (t.step && base.gt(t.step.above))
        stateTax = stateTax.plus(t.step.amount);
    }
  }

  if (t.surchargeByStatus && base)
    stateTax = stateTax.plus(
      floorZero(base.minus(t.surchargeByStatus.above[status])).mul(
        t.surchargeByStatus.rate,
      ),
    );
  const rec = t.recapture;
  if (rec && base && adjusted.gt(rec.start)) {
    const schedule = rec.schedules[status];
    const step = schedule.steps.findLast((row) => base.gt(row.over));
    const fraction = D.min(
      1,
      adjusted.minus(step?.over ?? rec.start).div(rec.width),
    );
    if (adjusted.gt(rec.full)) stateTax = base.mul(rec.topRate);
    else if (step)
      stateTax = stateTax.plus(step.base).plus(fraction.mul(step.increment));
    else
      stateTax = stateTax.plus(
        base.mul(schedule.initialRate).minus(stateTax).mul(fraction),
      );
  }
  if (t.surtax && base)
    stateTax = stateTax.plus(
      floorZero(base.minus(t.surtax.above)).mul(t.surtax.rate),
    );

  for (const { start, width, by, cap } of t.addbacks?.[status] ?? []) {
    const steps = floorZero(adjusted.minus(start)).div(width).ceil();
    stateTax = stateTax.plus(D.min(cap, steps.mul(by)));
  }
  const threshold = t.noTax?.[status];
  if (
    threshold &&
    (threshold.inclusive
      ? adjusted.lte(threshold.limit)
      : adjusted.lt(threshold.limit))
  )
    stateTax = d(0);
  check(stateTax.lte(gross), "Worksheet tax exceeds gross pay.");
  const taxes = total([
    incomeTax,
    socialSecurity,
    medicare,
    additional,
    stateTax,
  ]);
  const annual = {
    gross,
    retirement,
    health,
    other,
    incomeTax,
    socialSecurity,
    medicare,
    additional,
    stateTax,
    net: adjusted.minus(taxes),
  };
  const period = Object.fromEntries(
    Object.entries(annual).map(([k, v]) => [k, v.div(periods)]),
  ) as typeof annual;
  return {
    annual,
    period,
    effective: gross.eq(0) ? d(0) : taxes.div(gross),
    marginal,
    taxable,
    wages,
    base,
    notes:
      t.type === null ? ["Using the annual state tax you supplied."] : t.notes,
    source: jurisdiction.source,
  };
}
