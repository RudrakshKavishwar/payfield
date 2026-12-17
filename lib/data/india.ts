import { z } from "zod";
const money = z.int().positive(),
  rate = z.number().positive().max(100);
const source = z
  .url({ protocol: /^https$/ })
  .refine((v) =>
    [
      "egazette.gov.in",
      "incometax.gov.in",
      "epfindia.gov.in",
      "mahagst.gov.in",
      "tgct.gov.in",
      "commercialtax.gujarat.gov.in",
      "indiapost.gov.in",
      "nsiindia.gov.in",
      "cbic.gov.in",
      "gstcouncil.gov.in",
    ].some(
      (domain) =>
        new URL(v).hostname === domain ||
        new URL(v).hostname.endsWith("." + domain),
    ),
  );
const table = z
  .array(z.tuple([money, rate]))
  .nonempty()
  .refine((a) =>
    a.every(([start, r], i) => !i || (a[i - 1][0] < start && a[i - 1][1] < r)),
  );
const plan = {
  standard: money,
  rebateLimit: money,
  rebateMax: money,
  slabs: table,
  surcharge: table,
};
const pt = z
  .array(
    z.tuple([money.nullable(), z.int().nonnegative(), z.int().nonnegative()]),
  )
  .nonempty()
  .refine((rows) =>
    rows.every(([v], i) =>
      i === rows.length - 1
        ? v === null
        : v !== null && v > (rows[i - 1]?.[0] ?? 0),
    ),
  );
const schema = (
  fields: z.ZodRawShape,
  confidence: "manual" | "complete" = "complete",
) =>
  z.strictObject({
    taxYear: z.literal(2026),
    source,
    retrievedAt: z.iso.date(),
    verified: z.boolean(),
    data: z.strictObject({
      confidence: z.literal(confidence),
      references: z.array(source).nonempty(),
      ...fields,
    }),
  });
export const india: Record<string, ReturnType<typeof schema>> = {
  "income-tax": schema({
    year: z.literal("2026-27"),
    assessmentYear: z.null(),
    commencement: z.iso.date(),
    senior: money,
    superSenior: money,
    cess: rate,
    old: z.strictObject({
      ...plan,
      initialRate: rate,
      first: z.tuple([money, money, money]),
    }),
    new: z.strictObject(plan),
    caps: z.strictObject({
      savings: money,
      health: money,
      seniorHealth: money,
      npsExtra: money,
      home: money,
      homeOther: money,
      savingsInterest: money,
      seniorInterest: money,
    }),
    bankTds: z.strictObject({ regular: money, senior: money }),
  }),
  hra: schema({
    metro: rate,
    other: rate,
    rentFloor: rate,
    cities: z.array(z.string().min(1)).nonempty(),
  }),
  employment: schema(
    {
      employee: rate,
      employer: rate,
      pension: rate,
      wageCeiling: money,
      epfInterest: rate.nullable(),
      historical: z.strictObject({ year: z.string(), rate }),
      gratuity: z.strictObject({
        days: money,
        divisor: money,
        afterMonths: money,
        minYears: money,
        ceiling: money,
      }),
    },
    "manual",
  ),
  "professional-tax": schema(
    {
      MH: z.strictObject({ men: pt, women: pt }),
      TG: pt,
      GJ: pt,
      otherAnnual: z.null(),
    },
    "manual",
  ),
  gst: schema({ rates: z.array(rate).nonempty(), centralShare: rate }),
  ppf: schema({
    rate,
    min: money,
    max: money,
    multiple: money,
    cutoff: money.max(31),
    fullYears: money,
  }),
};
export function validateIndia(file: string, value: unknown) {
  const key = file.slice(3, -5);
  if (!Object.hasOwn(india, key)) throw Error("Unknown India dataset " + file);
  return india[key].parse(value);
}
