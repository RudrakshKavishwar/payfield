import Decimal from "decimal.js";
import { expect, it } from "vitest";
import { paycheck, type Pay } from "../../lib/calc/paycheck";
import { compare } from "../../lib/calc/salary-after-tax-by-state";

// Independent return worksheets. Reference for each two-letter key is the corresponding
// data/states/xx.json source plus the supplemental publications in DATA_TODO.md.
// No production data or math helpers are read by this reference calculation.
// $80,000 wages, no pretax elections, no dependents, credits or local tax.
// IRS Rev Proc 2025-32 tables 1-3: federal taxable amounts 63900/47800/55850,
// income taxes 1240+4560+2970, 2480+2760, 1770+4578. SSA + Pub 15 = 6120.
// Rows use published base plus excess, or a top rate less the difference
// accumulated at all lower rates. The three values are single, joint, household.
const Q = Decimal.clone({ precision: 48 });
const n = (v: Decimal.Value) => new Q(v);
const scenario: Omit<Pay, "state"> = {
  pay: 80000,
  hourly: false,
  hours: 40,
  retirement: 0,
  health: 0,
  other: 0,
  credit: 0,
  dependents: 0,
  frequency: "biweekly",
  asPercent: false,
  status: "single",
};
for (const [i, status] of (["single", "mfj", "hoh"] as const).entries()) {
  const pick = (s: number, j: number, h: number) => [s, j, h][i];
  const fed = pick(8770, 5240, 6348),
    ft = n(pick(63900, 47800, 55850));
  const base = (s: number, j = s, h = s) => n(80000).minus(pick(s, j, h));
  const tax = (
    income: Decimal.Value,
    rate: string,
    offset: Decimal.Value = 0,
  ) => n(income).mul(rate).plus(offset);
  const wi = base(14660, 27240, 14660).plus(
    tax(pick(59880, 50960, 59880), i === 1 ? ".19778" : ".12"),
  );
  const sc = n(80000).minus(
    n(pick(15000, 30000, 22500))
      .mul(pick(15000, 110000, 62500))
      .div(pick(55000, 110000, 82500)),
  );
  const none = n(0);
  // Each formula is hand-computed for this scenario only. No bracket iteration.
  const answers: Record<string, Decimal> = {
    AK: none,
    FL: none,
    NH: none,
    NV: none,
    SD: none,
    TN: none,
    TX: none,
    WA: none,
    WY: none,
    // AL DOR federal deduction, minimum sliding deduction and exemption.
    AL: tax(base(4000, 8000, 5500).minus(fed), ".05", pick(-40, -80, -40)),
    AR: tax(base(2470, 4940).minus("69999.99"), ".037", 2221),
    AZ: tax(base(15750, 31500, 23625), ".025"),
    CA: [
      tax(14602, ".08", "2054.96"),
      tax(13886, ".04", "857.16"),
      tax(13884, ".04", "857.05"),
    ][i],
    CO: ft.mul(".044"),
    CT: n(pick(3775, 3100, 3240)), // 3650+125, 3100+0, 3200+40 from TCS Tables B-D.
    DC: n(pick(3925, 2850, 3337.5)),
    DE: tax(base(3250, 6500).minus(60000), ".066", 2943),
    GA: tax(base(15000, 30000), ".0499"),
    HI: [
      tax(22856, ".076", 2539),
      tax(13712, ".068", 1718),
      tax(12856, ".072", 2513),
    ][i],
    IA: ft.mul(".038"),
    ID: ft
      .mul(163)
      .minus(i === 0 ? "804857.5" : "1609715")
      .mul(".053")
      .div(163),
    IL: tax(base(2925, 5850), ".0495"),
    IN: tax(base(1000, 2000), ".0295"),
    KS: tax(base(12765, 26560, 15340), ".0558", pick(-87.4, -174.8, -87.4)),
    KY: tax(76640, ".035"),
    LA: tax(base(12838, 25676, 25676), ".03"),
    MA: tax(base(4400, 8800, 6800), ".05"),
    MD: tax(base(6550, 13100, 9900).minus(3000), ".0475", 90),
    ME: [
      tax(31600, ".0675", 1589),
      tax(38000, ".058"),
      tax(10050, ".0675", 2384),
    ][i],
    MI: tax(base(5900, 11800), ".0425"),
    MN: tax(base(15300, 30600, 23000), ".068").minus(
      tax(pick(33310, 48700, 41010), ".0145"),
    ),
    MO: tax(ft.minus(tax(fed, ".15")).minus(9436), ".047", 263),
    MS: tax(base(8300, 16600, 11400).minus(10000), ".04"),
    MT: ft.mul(".047").plus(i === 0 ? tax(16400, ".0095") : 0),
    NC: tax(base(12750, 25500, 19125), ".0399"),
    ND: i === 0 ? tax(14325, ".0195") : none,
    NE: tax(base(8850, 17700, 12950), ".0455")
      .minus(tax(pick(4130, 8250, 7700), ".0105"))
      .minus(tax(pick(24760, 49530, 39620), ".0104")),
    NJ:
      i === 0
        ? tax(4000, ".0637", "2651.25")
        : tax(pick(0, 8000, 9000), ".035", 1295),
    NM:
      i === 0
        ? tax(30400, ".047", "1165.50")
        : i === 1
          ? tax(22800, ".043", 664)
          : tax(5850, ".047", 1739),
    NY: tax(base(8000, 16050, 11200), ".054")
      .minus(tax(pick(8500, 17150, 12800), ".005"))
      .minus(tax(pick(11700, 23600, 17650), ".0075"))
      .minus(tax(pick(13900, 27900, 20900), ".0025")),
    OH: tax(base(2150, 4300).minus(26050), ".0275", 332),
    OK: tax(
      base(7350, 14700, 10350).minus(pick(7200, 14400, 14400)),
      ".045",
      pick(109.25, 218.5, 218.5),
    ),
    OR: tax(
      base(2900, 5800, 4650)
        .minus(pick(8750, 5240, 6348))
        .minus(pick(11400, 22800, 22800)),
      ".0875",
      pick(678, 1357, 1357),
    ),
    PA: tax(80000, ".0307"),
    RI: tax(base(16450, 32900, 22050), ".0375"),
    SC: tax(sc.minus(30000), ".0521", 597),
    UT: tax(80000, ".0445"),
    VA: tax(base(9680, 19360).minus(17000), ".0575", 720),
    VT:
      i === 0
        ? tax(16000, ".066", "1700")
        : tax(base(13250, 26500, 17200), ".0335"),
    WI:
      i === 1
        ? tax(wi.minus(20150), ".044", "705.25")
        : wi
            .mul(".053")
            .minus(tax(pick(15110, 20150, 15110), ".009"))
            .minus(tax(pick(51950, 69260, 51950), ".009")),
    WV: tax(base(2000, 4000).minus(60000), ".0458", "1950.50"),
  };
  const input = { ...scenario, status };
  it.each(Object.keys(answers))(
    status + " independently reconciles %s",
    (state) => {
      const result = paycheck({ ...input, state });
      const expected = n(80000).minus(fed).minus(6120).minus(answers[state]);
      expect(result.annual.stateTax.toFixed(2)).toBe(answers[state].toFixed(2));
      expect(result.period.net.toFixed(2)).toBe(expected.div(26).toFixed(2));
    },
  );
  it(
    status + " ranks all 51 unrounded results and reconciles annual net",
    () => {
      const rows = compare(input, "net", false);
      expect(new Set(rows.map((r) => r.code)).size).toBe(51);
      for (const [idx, row] of rows.entries()) {
        expect(row.net?.toFixed(2), row.code).toBe(
          n(73880).minus(fed).minus(answers[row.code]).toFixed(2),
        );
        if (idx) expect(rows[idx - 1].net!.gte(row.net!)).toBe(true);
      }
    },
  );
}
