import { expect, it } from "vitest";
import { initial } from "../../lib/calc/fields";
import { calculate } from "../../lib/calc/results";
import { compute, forms } from "../../lib/calc/in/ui";
import { spending } from "../../lib/calc/india-vs-us-salary";
const slug = "india-vs-us-salary";
it("separates purchasing power from exchange value", () => {
  // 90000/45000 = 2 budgets. 6000/4000 = 1.5. Equal coverage needs 8000.
  // At a synthetic 80 per dollar, the difference is 2000*80 - 45000 = 115000.
  const a = spending(90000, 6000, "45000", "4000", "80");
  expect(a.india.coverage).toBe("2.00×");
  expect(a.us.coverage).toBe("1.50×");
  expect(a.equivalent).toBe("$8,000.00");
  expect(a.converted).toBe("₹1,15,000.00 ($1,437.50)");
  expect(spending(90000, 6000, "45000", "4000", "50").summary).toEqual(
    a.summary,
  );
});
it("handles deficits, ties, zero income and missing costs", () => {
  // 50/100 and 5/10 both cover half a budget.
  const a = spending(50, 5, "100", "10", "");
  expect(a.summary).toContain("same");
  expect(a.india.remaining).toBe("-₹50.00");
  expect(a.us.share).toBe("-100.00%");
  expect(a.converted).toBeUndefined();
  expect(spending(0, 0, "100", "10", "").us.width).toBe(0);
  expect(spending(50, 5, "", "10", "").india.remaining).toBeUndefined();
  for (const key of ["indiaBudget", "usBudget", "fx"])
    expect(() =>
      calculate(slug, { ...initial(slug), [key]: "0" }, []),
    ).toThrow();
});
it("reconciles local take-home with both standalone calculators", () => {
  // Match annual salaries, filing status, regime and US monthly frequency.
  const v = initial(slug);
  const result = calculate(slug, v, []).comparison!;
  const india = compute(
    "in-hand-salary",
    Object.fromEntries(forms["in-hand-salary"].map(([k, , x]) => [k, x])),
  );
  expect(result.india.net).toBe(india.items[0][1]);
  const us = calculate(
    "paycheck",
    { ...initial("paycheck"), pay: v.pay, frequency: "monthly" },
    [],
  );
  expect(Object.values(us.metrics)).toContain(result.us.net);
  expect(() => calculate(slug, { ...v, region: "Other" }, [])).toThrow();
});
