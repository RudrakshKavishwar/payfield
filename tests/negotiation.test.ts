import { it, expect } from "vitest";
import { draft, empty, formats } from "../lib/negotiation";
import { annualPay } from "../lib/calc/negotiation";
// Synthetic offers. One lakh is 100,000 rupees and one crore is 10,000,000.
it.each([
  ["18.5 LPA", "₹18,50,000"],
  ["1.2 crore", "₹1,20,00,000"],
  ["₹1,23,456.50", "₹1,23,456.50"],
])("formats %s", (value, label) =>
  expect(annualPay(value, "India")?.label).toBe(label),
);
it.each(["-123", "0", "₹10", "18 lakh", "No", "$12.345"])(
  "rejects invalid US pay %s",
  (raw) => expect(() => annualPay(raw, "US")).toThrow(),
);
it.each(formats)("drafts %s locally", (format) => {
  const text = draft(
    {
      ...empty("US"),
      role: "Engineer",
      offer: "90k",
      target: "100000",
      years: "1",
      achievement: "I led a migration",
    },
    format,
  );
  expect(text).toContain("Engineer");
  if (format === "Decline offer" || format === "Accept offer")
    expect(text).not.toContain("$100,000");
  else {
    expect(text).toContain("$100,000");
    expect(text).toContain("1 year of");
    expect(text).toContain("migration.");
  }
});
it("avoids inventing amounts and flags a lower request", () => {
  expect(draft(empty("US"), formats[0])).not.toMatch(/\d|undefined/);
  expect(() =>
    draft({ ...empty("US"), offer: "80k", target: "75k" }, formats[0]),
  ).toThrow(/above/);
});
