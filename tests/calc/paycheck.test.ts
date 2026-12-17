import { manual } from "../../lib/calc/fields";
import { it, expect } from "vitest";
import { fixed } from "../../lib/calc/money";
import fc from "fast-check";
import { paycheck, type Pay } from "../../lib/calc/paycheck";
import { states } from "../../lib/data/states";
const base: Pay = {
  pay: 0,
  state: "TX",
  frequency: "biweekly",
  hourly: false,
  hours: 40,
  retirement: 0,
  asPercent: true,
  other: 0,
  health: 0,
  credit: 0,
  dependents: 0,
  status: "single",
};
// IRS Rev Proc 2025-32 Tables 1–3. First boundary = standard deduction + first band.
// Independent Decimal fixtures: subtract IRS base tax + excess times marginal rate,
// .062 * min(pay,184500), .0145 * pay and .009 * excess above IRS FAQ threshold.
// TX has no state wage tax. Order is zero, boundary, just above, cap, cap+1, high pay.
// NC worksheet: tax on $10,000 after standard deduction. MN 2026 DOR: first band plus $1000 at 6.8%.
for (const [status, edge, first, net, over, high, nc, mn, local] of [
  [
    "single",
    28500,
    1240,
    "137371.75",
    "137372.4955",
    "798485.75",
    22750,
    49610,
    "1850.085",
  ],
  [
    "mfj",
    57000,
    2480,
    "147455.75",
    "147456.5155",
    "838685.50",
    35500,
    80300,
    "2673.45",
  ],
  [
    "hoh",
    41850,
    1770,
    "141114.75",
    "141115.4955",
    "803272.50",
    29125,
    65010,
    "2262.035",
  ],
] as const) {
  const run = (pay: number, state = "TX") =>
    paycheck({ ...base, pay, state, status }).annual;
  it(status + " zero", () => expect(run(0).net.eq(0)).toBe(true));
  it(status + " first edge", () =>
    expect(run(edge).incomeTax.eq(first)).toBe(true),
  );
  it(status + " first edge + 1", () =>
    expect(fixed(run(edge + 1).incomeTax)).toBe(first + ".12"),
  );
  it(status + " wage cap", () => expect(run(184500).net.eq(net)).toBe(true));
  it(status + " above cap", () => expect(run(184501).net.eq(over)).toBe(true));
  it(status + " seven figures", () =>
    expect(run(1250000).net.eq(high)).toBe(true),
  );
  it(status + " flat", () => expect(run(nc, "NC").stateTax.eq(399)).toBe(true));
  it(status + " progressive", () =>
    expect(run(mn, "MN").stateTax.eq(local)).toBe(true),
  );
}
// Same fixed pretax assumptions at two incomes, generated in cents. Only automatic state bases.
it("preserves net and tax bounds and monotonicity", () =>
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 250000000 }),
      fc.integer({ min: 1, max: 1000000 }),
      fc.constantFrom("single", "mfj", "hoh"),
      fc.constantFrom(
        ...states
          .filter((s) => s.data.incomeTax.base !== "worksheet")
          .map((s) => s.data.code),
      ),
      (c, step, status, state) => {
        fc.pre(!manual(state, status));
        // A legislated step in a deduction can cross a tax cliff. Test continuity within each step.
        const rules = states.find((x) => x.data.code === state)!.data.incomeTax;
        const phase = rules.phase;
        if (phase && phase.kind !== "linear") {
          const band = (n: number) =>
            Math.max(
              0,
              Math.ceil(
                (n -
                  phase.start[status] * 100 +
                  (phase.kind === "step" ? 1 : 0)) /
                  (phase.width * 100),
              ),
            );
          fc.pre(band(c) === band(c + step));
        }
        const sample = (n: number) =>
          paycheck({
            ...base,
            status,
            state,
            pay: String(n)
              .padStart(3, "0")
              .replace(/(\d\d)$/, ".$1"),
          });
        const first = sample(c),
          second = sample(c + step);
        const x = first.annual,
          y = second.annual;
        const bandIndex = (income: typeof first.base) =>
          rules.brackets[status].findIndex(
            (r) =>
              r.to === null ||
              (rules.computation === "lowerInclusive"
                ? income?.lt(r.to)
                : income?.lte(r.to)),
          );
        // Compare net within a continuous part of each statutory step function.
        const transition = (pay: typeof first.annual.gross) => {
          const threshold = rules.noTax?.[status];
          const off = rules.federalOffset;
          return JSON.stringify([
            threshold &&
              (threshold.inclusive
                ? pay.lte(threshold.limit)
                : pay.lt(threshold.limit)),
            rules.allowanceSteps &&
              pay
                .minus(rules.allowanceSteps.start)
                .div(rules.allowanceSteps.width)
                .ceil()
                .clamp(0, 5),
            rules.addbacks?.[status].map((v) =>
              pay
                .minus(v.start)
                .div(v.width)
                .ceil()
                .clamp(0, v.cap / v.by),
            ),
            off?.method === "share" &&
              off.bands.findIndex((b) => pay.lte(b.through)),
            off?.method === "limit" &&
              pay
                .minus(off.start[status])
                .div(off.width[status])
                .floor()
                .clamp(-1, 4),
          ]);
        };
        // NY IT-2105-I worksheet 11. Recapture plus ordinary marginal
        // taxes can exceed the raise. Compare net before incremental
        // recapture only when this interval intersects a recapture band.
        const incremental = (r: typeof first) => {
          const rec = rules.recapture;
          const row = rec?.schedules[status].steps.findLast((item) =>
            r.base?.gt(item.over),
          );
          if (!rec || !row) return r.annual.gross.mul(0);
          return r.annual.gross
            .minus(row.over)
            .div(rec.width)
            .clamp(0, 1)
            .mul(row.increment)
            .plus(row.base);
        };
        const crossesStep =
          transition(x.gross) !== transition(y.gross) ||
          ((rules.computation || rules.step) &&
            bandIndex(first.base) !== bandIndex(second.base)) ||
          (rules.exemptionTiers &&
            !first.base!.minus(second.base!).eq(x.gross.minus(y.gross)));
        return (
          x.net.lte(x.gross) &&
          (!!crossesStep ||
            y.net.gte(x.net) ||
            (!!rules.recapture &&
              y.net
                .plus(incremental(second))
                .gte(x.net.plus(incremental(first))))) &&
          [
            x.stateTax,
            x.incomeTax,
            x.medicare,
            x.socialSecurity,
            x.additional,
          ].every((t) => t.gte(0))
        );
      },
    ),
    { numRuns: 500 },
  ));
// NY 2026 IT-2105-I worksheet 11. A $1,000 increase within this band
// adds $96.50 regular tax plus 1/50 of the $30,172 incremental benefit.
it("reconciles a raise within New York's recapture band", () => {
  const sample = (pay: number) =>
    paycheck({ ...base, state: "NY", pay }).annual;
  const a = sample(1100000),
    b = sample(1101000);
  expect(b.stateTax.minus(a.stateTax).toFixed(2)).toBe("699.94");
  expect(b.net.lt(a.net)).toBe(true);
});
// 25*40*52 gross. Only 100*26 section 125 reduces payroll wages. 10% deferral reduces income tax base.
it("separates FICA wages and tax credits", () => {
  const x = paycheck({
    ...base,
    hourly: true,
    pay: 25,
    retirement: 10,
    health: 100,
    credit: 99999,
  });
  expect(x.wages.eq(49400)).toBe(true);
  expect(x.period.retirement.eq(200)).toBe(true);
  expect(x.annual.incomeTax.eq(0)).toBe(true);
});
it("rejects overdrawn deductions", () =>
  expect(() => paycheck({ ...base, health: 10 })).toThrow());

// Delaware 2026 PIT-EST lines 3, 6. HOH 63,250 less 3,250 -> 60,000.
// At that boundary 1,001 + 35,000 x .0555. Above it use the printed base of 2,943.
it("applies Delaware household deduction and the exact worksheet base", () => {
  expect(manual("DE", "hoh")).toBeNull();
  expect(
    paycheck({
      ...base,
      state: "DE",
      status: "hoh",
      pay: 63250,
    }).annual.stateTax.eq("2943.50"),
  ).toBe(true);
  expect(
    paycheck({
      ...base,
      state: "DE",
      status: "hoh",
      pay: 64250,
    }).annual.stateTax.eq(3009),
  ).toBe(true);
});
// AR1000ES pp. 2-3. Add one 2,470 deduction to the taxable amounts.
// First cents of each rate band use the previous top cent as the excess baseline.
it.each([
  [8069.99, "0"],
  [8070, "0.0002"],
  [13670, "111.0003"],
  [97170.99, "3134.9"],
  [97171, "3136"],
  [97270.99, "3136"],
  [97271, "3150"],
  [100070.99, "3519"],
  [100071, "3533.00037"],
  [102470, "3618.00037"],
])("uses Arkansas worksheet at %s", (pay, tax) =>
  expect(paycheck({ ...base, state: "AR", pay }).annual.stateTax.eq(tax)).toBe(
    true,
  ),
);
// Hawaii DOTAX FAQ and rate schedules I-III. Subtract the standard deduction
// and 1,144 per eligible person. Use the printed base plus 7.6% on another 1,000.
it.each([
  ["single", 58144, 0, 2615],
  ["mfj", 115288, 0, 5154],
  ["hoh", 87288, 1, 3885],
] as const)("uses Hawaii %s schedule", (status, pay, dependents, tax) => {
  expect(
    paycheck({
      ...base,
      state: "HI",
      status,
      pay,
      dependents,
    }).annual.stateTax.eq(tax),
  ).toBe(true);
});
// Ohio draft IT 1040 pp.20,22. Taxable wages after one exemption.
// Annual return example at 68,050 taxable = 332 + .0275 x 42,000.
it.each([
  [28450, 26050],
  [40000, 37600],
  ["40000.01", "37850.01"],
  [80000, 77850],
  ["80000.01", "78100.01"],
  ["499999.99", "498099.99"],
  [500000, 500000],
])("checks Ohio exemptions at %s", (pay, expected) =>
  expect(paycheck({ ...base, state: "OH", pay }).base?.eq(expected)).toBe(true),
);
it("checks the Ohio tax cliff, joint dependents and annual example", () => {
  const run = (pay: number) =>
    paycheck({ ...base, state: "OH", pay }).annual.stateTax;
  expect(run(28450).eq(0)).toBe(true);
  expect(run(28451).eq("332.0275")).toBe(true);
  expect(run(70200).eq(1487)).toBe(true);
  expect(
    paycheck({
      ...base,
      state: "OH",
      pay: 75000,
      status: "mfj",
      dependents: 1,
    }).base?.eq(68550),
  ).toBe(true);
});
// CT-1040 TCS Table A takes away $1,000 of exemption at $30,000.01. AL at $26,000 subtracts 2,975, 1,500 and 990 net federal tax.
it("retains statutory steps rather than smoothing the tax base", () => {
  expect(paycheck({ ...base, pay: 30000, state: "CT" }).base!.eq(15000)).toBe(
    true,
  );
  expect(
    paycheck({ ...base, pay: "30000.01", state: "CT" }).base!.eq("16000.01"),
  ).toBe(true);
  expect(paycheck({ ...base, pay: 26000, state: "AL" }).base!.eq(20535)).toBe(
    true,
  );
});
// WI single deduction at 30,120 = 13,960 minus 12% of 10,000, plus 700 personal exemption.
it("phases down Wisconsin standard deduction", () =>
  expect(paycheck({ ...base, pay: 30120, state: "WI" }).base!.eq(16660)).toBe(
    true,
  ));
// MD 2026 PVW pp.1-2. FAGI minus status deduction and the per-person
// exemption for each tier. At the threshold the larger exemption still applies.
it.each([
  ["single", 100000, 0, 93450],
  ["single", "100000.01", 0, "95050.01"],
  ["single", 125000, 0, 120050],
  ["single", 125001, 0, 120851],
  ["single", 150001, 0, 146651],
  ["mfj", 150000, 1, 133700],
  ["mfj", 150001, 1, 138501],
  ["hoh", 175000, 1, 165100],
  ["hoh", 175001, 1, 166701],
  ["mfj", 200000, 0, 191700],
  ["mfj", 200001, 0, 193301],
] as const)(
  "uses Maryland %s exemptions at %s",
  (status, pay, dependents, expected) => {
    expect(
      paycheck({ ...base, state: "MD", status, pay, dependents }).base?.eq(
        expected,
      ),
    ).toBe(true);
  },
);
// Kentucky 2026 740-ES lines 6-8. One joint deduction leaves 10,000 at 3.5%.
it("uses one Kentucky deduction for a joint return", () => {
  expect(
    paycheck({
      ...base,
      state: "KY",
      status: "mfj",
      pay: 13360,
    }).annual.stateTax.eq(350),
  ).toBe(true);
});
// CA 540 Schedule X: 74,675.27 + .123 x 231,787 at one million taxable.
// 540-ES section D adds .01 x excess only above that point.
it.each([
  [1005899, "103184.948"],
  [1005900, "103185.071"],
  [1005901, "103185.204"],
])("checks California surcharge boundary at %s", (pay, tax) => {
  expect(paycheck({ ...base, state: "CA", pay }).annual.stateTax.eq(tax)).toBe(
    true,
  );
});
// Nebraska DOR chronology table 1: joint 17,700 deduction plus 49,530 taxable.
// Next dollar falls in the 4.55% band. PA gross compensation guide keeps
// the 401(k) contribution in wages but excludes 26 x 100 in qualified health coverage.
it("uses the final Nebraska boundary and Pennsylvania payroll base", () => {
  const ne = (pay: number) =>
    paycheck({ ...base, state: "NE", status: "mfj", pay }).annual.stateTax;
  expect(ne(67231).minus(ne(67230)).eq("0.0455")).toBe(true);
  expect(
    paycheck({
      ...base,
      state: "PA",
      pay: 60000,
      retirement: 10,
      health: 100,
    }).base?.eq(57400),
  ).toBe(true);
});
// Wyoming Title 39 ch.12 and the legislative income tax study: no wage levy.
// ID Code 63-3024 with BLS annual CPI-U 321.943 / 163.0. Compute in reverse
// (multiply the taxable amount by the base index first to avoid early rounding).
it.each(["single", "mfj", "hoh"] as const)(
  "checks Wyoming and Idaho for %s",
  (status) => {
    for (const state of ["WY", "ID"]) expect(manual(state, status)).toBeNull();
    const wy = paycheck({ ...base, status, state: "WY", pay: 90000 });
    expect(wy.annual.stateTax.isZero()).toBe(true);
    const id = paycheck({ ...base, status, state: "ID", pay: 90000 });
    const expected = wy.taxable
      .mul(163)
      .minus(status === "single" ? "804857.5" : "1609715")
      .mul(".053")
      .div(163);
    expect(fixed(id.annual.stateTax)).toBe(fixed(expected));
    expect(
      paycheck({
        ...base,
        status,
        state: "ID",
        pay: 20000,
      }).annual.stateTax.isZero(),
    ).toBe(true);
  },
);
// Arizona 2026 140ES line 15 instructs using 2025 Form 140 amounts.
// Add 10,000 to each worksheet deduction, then tax the difference at 2.5%.
it.each([
  ["single", 25750],
  ["mfj", 41500],
  ["hoh", 33625],
] as const)(
  "uses the Arizona estimate for %s without filling the final deduction",
  (status, pay) => {
    expect(
      states.find((s) => s.data.code === "AZ")!.data.incomeTax
        .standardDeduction[status],
    ).toBeNull();
    expect(manual("AZ", status)).toBeNull();
    expect(
      paycheck({ ...base, status, pay, state: "AZ" }).annual.stateTax.eq(250),
    ).toBe(true);
  },
);
// NM Income Tax Act 7-2-5.8: subtract federal standard deduction and each
// filer's $2,500 less 15% of single AGI over $20,000 or 10% over $30,000
// for joint and household. Clamp each exemption and the final base at zero.
it.each([
  ["single", 0, 0, "0"],
  ["single", 20000, 0, "1400"],
  ["single", "20000.01", 0, "1400.0115"],
  ["single", 30000, 0, "12900"],
  ["single", 36666, 0, "20565.9"],
  ["single", 36667, 0, "20567"],
  ["mfj", 40000, 0, "4800"],
  ["mfj", 40000, 1, "3300"],
  ["hoh", 30000, 1, "850"],
  ["hoh", 55000, 1, "30850"],
  // Section 7-2-39 allows $4,000 per dependent after the first only for joint and HOH.
  ["mfj", 100000, 2, "63800"],
  ["hoh", 100000, 3, "67850"],
  ["single", 100000, 2, "83900"],
] as const)(
  "New Mexico %s AGI %s with %s eligible dependents",
  (status, pay, dependents, expected) => {
    expect(manual("NM", status)).toBeNull();
    expect(
      paycheck({ ...base, state: "NM", status, pay, dependents }).base?.eq(
        expected,
      ),
    ).toBe(true);
  },
);
// NM 7-2-7 A/B. Test the printed tax at each band endpoint, then
// $1,000 into the last band. Supplying taxable income isolates the schedule.
it.each([
  ["single", 5500, "82.50"],
  ["single", 16500, "434.50"],
  ["single", 33500, "1165.50"],
  ["single", 66500, "2716.50"],
  ["single", 210000, "9748"],
  ["single", 211000, "9807"],
  ["mfj", 8000, "120"],
  ["mfj", 25000, "664"],
  ["mfj", 50000, "1739"],
  ["mfj", 100000, "4089"],
  ["mfj", 315000, "14624"],
  ["mfj", 316000, "14683"],
  ["hoh", 25000, "664"],
  ["hoh", 316000, "14683"],
] as const)("New Mexico %s taxable income %s", (status, stateTaxable, tax) => {
  expect(
    paycheck({
      ...base,
      state: "NM",
      status,
      pay: 400000,
      stateTaxable,
    }).annual.stateTax.eq(tax),
  ).toBe(true);
});

// VT IN-114 p2, 32 VSA 5811. Two qualifying dependents plus filer(s).
it.each([
  ["single", 74800, "50750", "1700.13"],
  ["single", 74900, "50850", "1706.60"],
  ["mfj", 122100, "84800", "2843.60"],
  ["hoh", 96100, "68100", "2284.60"],
] as const)(
  "VT printed bases and exemptions %s %i",
  (status, pay, expected, tax) => {
    const r = paycheck({ ...base, state: "VT", status, pay, dependents: 2 });
    expect(r.base?.toString()).toBe(expected);
    expect(r.annual.stateTax.toFixed(2)).toBe(tax);
  },
);
// DC Law 26-189 and OTR 2026 notice. Each example leaves $10k taxable.
it.each([
  ["single", 25000],
  ["mfj", 40000],
  ["hoh", 32500],
] as const)("DC basic deduction %s", (status, pay) => {
  expect(
    paycheck({ ...base, state: "DC", status, pay }).annual.stateTax.toNumber(),
  ).toBe(400);
});
// ORS 316.695. Full cap less one fifth per tier, ending at zero.
it.each([8750, 7000, 5250, 3500, 1750, 0])("Oregon indexed cap %i", (cap) => {
  const idx = [8750, 7000, 5250, 3500, 1750, 0].indexOf(cap);
  for (const [status, deduction, multiple] of [
    ["single", 2900, 1],
    ["mfj", 5800, 2],
    ["hoh", 4650, 2],
  ] as const) {
    const pay = (120000 + idx * 5000) * multiple;
    expect(
      paycheck({ ...base, status, pay, state: "OR" }).base?.toNumber(),
    ).toBe(pay - deduction - cap);
  }
});
