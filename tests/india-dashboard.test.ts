import { expect, test } from "vitest";
import { compute, forms } from "../lib/calc/in/ui";
import { salaryView, hike, raised } from "../lib/calc/in/salary-view";
const tool = "in-hand-salary";
const values = Object.fromEntries(forms[tool].map(([k, , v]) => [k, v]));
test("both regimes reconcile with the full payroll form", () => {
  const data = salaryView(values);
  for (const regime of ["Old", "New"] as const) {
    const output = compute(tool, { ...values, regime });
    expect(data.regimes[regime].monthly).toBe(output.items[0][1]);
    expect(data.regimes[regime].tax).toBe(
      output.rows!.find(([n]) => n === "Income tax")![1],
    );
  }
  expect(data.parts.reduce((a, b) => a + b.width, 0)).toBeCloseTo(100);
  expect(() => salaryView({ ...values, state: "Other", pt: "" })).toThrow();
});
test("same salary gives no change and reversing a hike reverses the difference", () => {
  // Twelve lakh plus one fifth is fourteen lakh forty thousand.
  expect(raised("1200000")).toBe("1440000");
  expect(hike(values, values.ctc).annual).toBe("₹0.00");
  const more = hike(values, "1600000");
  expect(hike({ ...values, ctc: "1600000" }, values.ctc).monthly).toBe(
    "-" + more.monthly,
  );
});
