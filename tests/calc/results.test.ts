import { it, expect } from "vitest";
import { calculate } from "../../lib/calc/results";
import {
  manual,
  worksheets,
  initial,
  debts,
  visible,
} from "../../lib/calc/fields";
import { slugs } from "../../lib/tools";
import { states } from "../../lib/data/states";
// Each page starts with a valid editable scenario. An empty visible required field must suppress results.
it.each(slugs)("renders defaults and validates %s", (slug) => {
  const v = initial(slug);
  expect(Object.keys(calculate(slug, v, debts).metrics).length).toBeGreaterThan(
    1,
  );
  for (const field of visible(slug, v).filter((x) => !x.optional))
    expect(() => calculate(slug, { ...v, [field.id]: "" }, debts)).toThrow();
});
// Synthetic annual taxable income or tax amounts exercise the manual path. No rate is imputed.
it.each(["single", "mfj", "hoh"])(
  "matches the state table to the %s paycheck",
  (status) => {
    const slug = "salary-after-tax-by-state";
    const v = {
      ...initial(slug),
      status,
      ...Object.fromEntries(worksheets(status).map((f) => [f.id, "1000"])),
    };
    const table = calculate(slug, v, []).table!;
    for (const { data } of states) {
      const field = manual(data.code, status);
      const one = calculate(
        "paycheck",
        {
          ...initial("paycheck"),
          status,
          state: data.code,
          ...(field ? { [field]: "1000" } : {}),
        },
        [],
      );
      expect(table.rows.find((r) => r[0] === data.name)![2]).toBe(
        one.metrics["Annual net"],
      );
    }
  },
);

// On a uniform 80,000 wage the Wyoming row is zero and the ID estimate is positive.
it("renders 51 comparable amounts without a manual override", () => {
  const slug = "salary-after-tax-by-state";
  const v = { ...initial(slug), pay: "80000" };
  expect(worksheets(initial(slug).status)).toEqual([]);
  const rows = calculate(slug, v, []).table!.rows;
  expect(rows).toHaveLength(51);
  expect(rows.every((r) => r[1].startsWith("$") && r[2].startsWith("$"))).toBe(
    true,
  );
  expect(rows.find((r) => r[0] === "Wyoming")![1]).toBe("$0.00");
  expect(rows.find((r) => r[0] === "Idaho")![1]).not.toBe("$0.00");
});
