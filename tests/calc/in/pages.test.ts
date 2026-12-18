import { inputsFor } from "../../../lib/seo/indexing";
import { expect, it } from "vitest";
import { audit } from "../../../lib/seo/quality";
import {
  indiaPages,
  levels,
  loans,
  estimate,
  toolKeys,
} from "../../../lib/india";
import sitemap from "../../../app/sitemap";
import {
  payExample,
  loanExample,
  type Example,
} from "../../../lib/calc/in/examples";
import { forms, compute } from "../../../lib/calc/in/ui";
function compare(rows: Example[]) {
  return audit(
    Object.fromEntries(
      rows.map((x, i) => [i, x.sections.map((s) => s[1]).join(" ")]),
    ),
  );
}
it("checks salary comparisons", () =>
  expect(compare(levels.map(payExample)).max).toBeLessThan(0.8));
it("checks loan comparisons", () =>
  expect(compare(loans.map(loanExample)).max).toBeLessThan(0.8));
it("keeps India guides eligible and checks computed pages separately", () => {
  const urls = sitemap().map((x) => new URL(x.url).pathname);
  for (const path of Object.keys(indiaPages)) {
    const manual =
      /\/(in-hand-salary|epf-gratuity|epf-explained|ppf|ppf-basics)(\/|$)/.test(
        path,
      );
    expect(!!estimate(path)).toBe(manual);
    expect(urls.includes(path)).toBe(
      path.startsWith("/in/guides/") ||
        (!manual &&
          inputsFor(path).length > 0 &&
          inputsFor(path).every((file) => file.verified)),
    );
  }
});
it.each(toolKeys)("computes form results for %s", (tool) => {
  const v = Object.fromEntries(forms[tool].map(([k, , value]) => [k, value]));
  if (tool === "epf-gratuity") {
    expect(() => compute(tool, v)).toThrow();
    v.rate = "7";
  }
  if (tool === "in-hand-salary")
    expect(() => compute(tool, { ...v, state: "Other" })).toThrow();
  expect(compute(tool, v).items.length).toBeGreaterThan(0);
});
