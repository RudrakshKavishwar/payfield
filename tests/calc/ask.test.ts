import { it, expect } from "vitest";
import { answer, interpret } from "../../lib/calc/ask";
import { paycheck } from "../../lib/calc/paycheck";
// Integration fixtures use the same payroll inputs as the standard calculators.
it("recognizes CTC and keeps the location for follow-ups", () => {
  const s = interpret(
    "I earn ₹18 lakh CTC in Hyderabad. How much will I receive monthly?",
  );
  expect(s).toMatchObject({ state: "TG", amount: "1800000", mode: "india" });
  expect(answer(s).value).toContain("₹");
  expect(interpret("old regime", s)).toMatchObject({
    regime: "old",
    state: "TG",
  });
  expect(interpret("what about 20 LPA?", s).amount).toBe("2000000");
  expect(() => answer(interpret("₹18 lakh CTC in Delhi"))).toThrow(/payroll/);
});
it("matches annual net across states to the next whole dollar", () => {
  const q = interpret(
    "I'm moving from Texas to California. What salary should I negotiate?",
  );
  expect(() => answer(q)).toThrow(/gross salary/);
  const v = interpret("$100,000", q);
  expect(v).toMatchObject({ from: "TX", to: "CA", mode: "move" });
  const target = Number(answer(v).value.replace(/[$,]/g, ""));
  const net = (state: string, pay: number) =>
    paycheck({
      state,
      pay,
      hourly: false,
      hours: 40,
      status: "single",
      frequency: "monthly",
      asPercent: true,
      retirement: 0,
      health: 0,
      other: 0,
      credit: 0,
      dependents: 0,
    }).annual.net;
  expect(net("CA", target).gte(net("TX", 100000))).toBe(true);
  expect(net("CA", target - 1).lt(net("TX", 100000))).toBe(true);
});
it("handles a US salary", () =>
  expect(answer(interpret("Take home pay in Texas on $85k")).title).toBe(
    "Monthly take-home",
  ));
// At zero interest 120000 divided by twelve equals 10000.
it("keeps loan terms across messages", () => {
  const q = interpret("EMI on ₹1,20,000 loan");
  expect(answer(interpret("0% for 1 year", q)).value).toContain("10,000");
});
it.each([
  "$5000 monthly in Texas",
  "-₹12 lakh in Pune",
  "$100k or $120k in Texas",
  "₹15 lakh in Texas",
  "weather tomorrow",
])("rejects %s", (q) => expect(() => interpret(q)).toThrow());

// Standard payment P*r/(1-(1+r)^-60), P=200000, r=0.10/12.
it("uses the US loan model even from India", () => {
  const v = interpret(
    "what is the emi estimation on 200000 for 10% for 5years in us",
    undefined,
    "INR",
  );
  expect(answer(v)).toMatchObject({
    value: "$4,249.41",
    link: "/calculators/mortgage",
    details: [
      ["Total interest", "$54,964.54"],
      ["Total repayment", "$254,964.54"],
    ],
  });
  const india = interpret("in India", v);
  expect(answer(india).value).toBe("₹4,249.41");
  expect(answer(interpret("in USA", india)).value).toBe("$4,249.41");
});
it.each(["US", "U.S.", "United States", "USD", "dollars", "California"])(
  "recognizes %s auto loans",
  (country) => {
    expect(
      answer(interpret("car loan 12000 at 0% for 12 months in " + country)),
    ).toMatchObject({ value: "$1,000.00", link: "/calculators/auto-loan" });
  },
);
it("defaults to page currency and rejects conflicts", () => {
  const q = "EMI 200000 10% 5 years";
  expect(interpret(q).currency).toBe("USD");
  expect(interpret(q, undefined, "INR").currency).toBe("INR");
  expect(() => interpret(q + " in US INR")).toThrow(/one country/);
});
