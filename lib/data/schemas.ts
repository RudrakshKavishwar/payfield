import { z } from "zod";
const url = z.url({ protocol: /^https$/ });
const official = url.refine(
  (s) =>
    new URL(s).hostname.endsWith(".gov") ||
    ["www.floridarevenue.com", "www.revenue.state.mn.us"].includes(
      new URL(s).hostname,
    ),
);
const agency = (domain: string) =>
  official.refine(
    (s) =>
      new URL(s).hostname === domain ||
      new URL(s).hostname.endsWith("." + domain),
  );
const irs = agency("irs.gov");
const amount = z.int().nonnegative(),
  rate = z.number().min(0).max(1),
  slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const status = <T extends z.ZodType>(v: T) =>
  z.strictObject({ single: v, mfj: v, hoh: v });
const envelope = <T extends z.ZodType>(data: T, source: z.ZodType = official) =>
  z.strictObject({
    taxYear: z.literal(2026),
    source,
    retrievedAt: z.iso.date(),
    verified: z.boolean(),
    data,
  });
const schedule = z
  .array(
    z.strictObject({
      from: amount,
      to: amount.nullable(),
      rate,
      baseTax: z.number().nonnegative().optional(),
      excessOver: z.number().nonnegative().optional(),
    }),
  )
  .refine(
    (rows) =>
      rows.every(
        ({ from, to }, i) =>
          from === (i ? rows[i - 1].to : 0) &&
          (i === rows.length - 1 ? to === null : to !== null && to > from),
      ),
    "Brackets must start at zero, meet exactly and end open",
  );
const annotation = z.strictObject({
  exists: z.boolean().nullable(),
  notes: z.string(),
});
const code = z.string().regex(/^[A-Z]{2}$/),
  name = z.string().trim().min(1);
const rents = z.strictObject({
  studio: amount.nullable(),
  "1br": amount.nullable(),
  "2br": amount.nullable(),
  "3br": amount.nullable(),
});
const index = z.number().positive().nullable();
const localJob = {
  annualMean: amount.positive(),
  employment: amount.positive(),
  series: z.string().regex(/^OEU[MS]\d{21}$/),
};
const city = z.strictObject({
  ...localJob,
  area: name,
  metroSlug: slug,
  slug,
  name,
  stateCode: code,
  population: amount.nullable(),
  hudFmr: rents,
  rppIndex: index,
  sources: z.array(official).min(1),
});
const unique = <T extends z.ZodType<{ slug: string }>>(item: T) =>
  z
    .array(item)
    .min(1)
    .refine((items) => new Set(items.map((x) => x.slug)).size === items.length);
export const schemas = {
  federal: envelope(
    z.strictObject({
      newsroom: irs,
      standardDeduction: status(amount),
      brackets: status(
        schedule.refine(
          (a) =>
            a.length > 0 && a.every((b, i) => !i || b.rate > a[i - 1].rate),
        ),
      ),
    }),
    irs,
  ),
  fica: envelope(
    z.strictObject({
      socialSecurityRate: rate,
      wageBase: amount.positive(),
      medicareSource: irs,
      thresholdSource: irs,
      medicareRate: rate,
      additionalMedicareRate: rate,
      employerWithholdingThreshold: amount,
      additionalMedicareThreshold: status(amount.nullable()),
    }),
    agency("ssa.gov"),
  ),
  states: envelope(
    z.strictObject({
      confidence: z.enum(["complete", "estimate", "manual"]),
      code,
      name,
      slug,
      incomeTax: z
        .strictObject({
          type: z.enum(["none", "flat", "progressive"]).nullable(),
          base: z.enum(["adjusted", "federal", "worksheet", "wages"]),
          exemptions: status(amount).optional(),

          indexedThreshold: z
            .strictObject({
              original: status(amount.positive()),
              baseYear: z.int(),
              baseIndex: z.number().positive(),
              priorYear: z.int(),
              priorIndex: z.number().positive(),
              published: status(amount).nullable(),
            })
            .refine((x) => x.baseYear < x.priorYear)
            .optional(),
          deductionTaper: status(
            z.strictObject({ start: amount, width: amount.positive() }),
          ).optional(),
          allowanceSteps: z
            .strictObject({
              start: amount,
              width: amount.positive(),
              drop: rate,
            })
            .optional(),
          noTax: status(
            z.strictObject({ limit: amount, inclusive: z.boolean() }),
          ).optional(),
          addbacks: status(
            z
              .array(
                z.strictObject({
                  start: amount,
                  width: amount.positive(),
                  by: amount,
                  cap: amount,
                }),
              )
              .min(1),
          ).optional(),

          federalOffset: z
            .discriminatedUnion("method", [
              z.strictObject({ method: z.literal("net") }),
              z.strictObject({
                method: z.literal("share"),
                cap: status(amount),
                bands: z
                  .array(z.strictObject({ through: amount, rate }))
                  .min(1)
                  .refine((a) =>
                    a.every((b, i) => !i || b.through > a[i - 1].through),
                  ),
              }),
              z.strictObject({
                method: z.literal("limit"),
                cap: amount,
                start: status(amount),
                width: status(amount.positive()),
                drop: rate,
              }),
            ])
            .optional(),
          dependent: amount.optional(),
          dependentLimit: z
            .strictObject({
              start: status(amount),
              width: amount.positive(),
              drop: rate,
            })
            .optional(),
          deductionLimit: z
            .strictObject({
              start: amount,
              switchAt: amount,
              first: rate,
              second: rate,
              max: rate,
            })
            .refine((v) => v.switchAt > v.start)
            .optional(),
          exemptionTaper: status(
            z.strictObject({ start: amount, width: amount.positive() }),
          ).optional(),
          surchargeByStatus: z
            .strictObject({ above: status(amount), rate })
            .optional(),
          recapture: z
            .strictObject({
              start: amount,
              width: amount.positive(),
              full: amount,
              topRate: rate,
              schedules: status(
                z.strictObject({
                  initialRate: rate,
                  steps: z
                    .array(
                      z.strictObject({
                        over: amount,
                        base: amount,
                        increment: amount,
                      }),
                    )
                    .min(1)
                    .refine((a) =>
                      a.every((v, i) => !i || v.over > a[i - 1].over),
                    ),
                }),
              ),
            })
            .optional(),
          perPerson: z.literal(true).optional(),
          exemptionReduction: status(
            z
              .strictObject({ start: amount, end: amount, rate })
              .refine((x) => x.end > x.start),
          ).optional(),
          additionalDependents: z
            .strictObject({ skip: amount, amounts: status(amount) })
            .optional(),
          computation: z.enum(["upperInclusive", "lowerInclusive"]).optional(),
          worksheetDeduction: z
            .strictObject({ year: z.int(), amounts: status(amount) })
            .optional(),
          surtax: z.strictObject({ above: amount, rate }).optional(),
          exemptionTiers: status(
            z
              .array(
                z.union([
                  z.strictObject({ through: amount, amount }),
                  z.strictObject({ before: amount, amount }),
                  z.strictObject({ amount }),
                ]),
              )
              .refine(
                (a) =>
                  a.length > 0 &&
                  a.every((x, i) =>
                    i === a.length - 1
                      ? Object.keys(x).length === 1
                      : ("through" in x || "before" in x) &&
                        x.amount >= a[i + 1].amount,
                  ),
              ),
          ).optional(),
          phase: z
            .union([
              z.strictObject({
                kind: z.enum(["step", "exemption"]),
                start: status(amount),
                width: amount.positive(),
                drop: status(amount),
                floor: status(amount),
              }),
              z.strictObject({
                kind: z.literal("linear"),
                start: status(amount),
                rate: status(rate),
                switchAt: amount,
              }),
            ])
            .optional(),
          step: z.strictObject({ above: amount, amount }).optional(),
          flatRate: rate.nullable(),
          brackets: status(schedule),
          standardDeduction: status(amount.nullable()),
          personalExemption: amount.nullable(),
          notes: z.array(name),
        })
        .refine(
          (t) =>
            (!t.indexedThreshold ||
              (t.type === "flat" && t.base === "federal")) &&
            (!(t.deductionTaper || t.allowanceSteps) ||
              Object.values(t.standardDeduction).every((v) => v !== null)) &&
            (!t.exemptionReduction ||
              (t.base === "federal" &&
                t.personalExemption !== null &&
                !t.perPerson &&
                !t.exemptionTiers)) &&
            (!t.additionalDependents || t.base === "federal") &&
            (!t.worksheetDeduction ||
              (t.base === "adjusted" &&
                Object.values(t.standardDeduction).every((v) => v === null))) &&
            (!t.perPerson || t.personalExemption !== null) &&
            (!t.computation || t.type === "progressive") &&
            Object.values(t.brackets).every((rows) =>
              rows.every(
                (r) =>
                  (r.baseTax !== undefined) === !!t.computation &&
                  (r.excessOver === undefined ||
                    (t.computation === "lowerInclusive" &&
                      r.excessOver < r.from)),
              ),
            ) &&
            (t.type === "flat" || t.flatRate === null) &&
            (t.type !== "progressive" ||
              Object.values(t.brackets).every((a) => a.length)),
        ),
      localTaxes: annotation,
      salesTaxStateRate: rate.nullable(),
      propertyTaxAvgEffectiveRate: rate.nullable(),
      unemploymentOrDisabilityPayroll: annotation,
    }),
  ),
  labor: envelope(
    z.strictObject({
      observationYear: z.int(),
      states: z
        .array(z.strictObject({ code, ...localJob }))
        .length(51)
        .refine((rows) => new Set(rows.map((x) => x.code)).size === 51),
    }),
    agency("bls.gov"),
  ),
  cities: envelope(
    z.strictObject({
      observationYear: z.int(),
      cities: unique(city).length(50),
    }),
    agency("bls.gov"),
  ),
  rent: envelope(
    z.strictObject({
      cities: unique(z.strictObject({ slug, area: name, hudFmr: rents })),
    }),
    agency("huduser.gov"),
  ),
  col: envelope(
    z.strictObject({
      observationYear: z.int(),
      cities: unique(
        z.strictObject({
          slug,
          name,
          rppIndex: index,
          categories: z.record(name, index).optional(),
        }),
      ),
    }),
    agency("bea.gov").or(agency("bls.gov")),
  ),
  pairs: envelope(
    z.strictObject({
      pairs: z
        .array(slug.regex(/^.+-vs-.+$/))
        .length(30)
        .refine((a) => new Set(a).size === a.length),
    }),
  ),
  retirement: envelope(
    z.strictObject({ employeeContributionLimit: amount.nullable() }),
    irs,
  ),
};
export function validate(file: string, value: unknown) {
  const key = /^states\/[a-z]{2}\.json$/.test(file)
    ? "states"
    : file.replace(/\.json$/, "");
  if (!Object.hasOwn(schemas, key) || file === "states.json")
    throw Error("Unknown dataset " + file);
  const result = schemas[key as keyof typeof schemas].parse(value);
  if (
    "code" in result.data &&
    file !== "states/" + result.data.code.toLowerCase() + ".json"
  )
    throw Error("State code mismatch");
  return result;
}
