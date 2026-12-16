import { expect, it } from "vitest";
import { states } from "../lib/data/states";
import { isIndexable } from "../lib/seo/indexing";
import sitemap from "../app/sitemap";
import { validateSite } from "../lib/site-config";
import { stateReport } from "../lib/calc/local/state";
it("excludes all incomplete jurisdictions from the sitemap and indexing", () => {
  const urls = new Set(sitemap().map((x) => new URL(x.url).pathname));
  for (const { data } of states) {
    const path = "/take-home-pay/" + data.slug;
    if (["AZ", "ID", "AR", "MD", "OH", "VT"].includes(data.code))
      expect(data.confidence).not.toBe("complete");
    expect(isIndexable(path)).toBe(data.confidence === "complete");
    expect(urls.has(path)).toBe(data.confidence === "complete");
  }
});
it("rejects missing and placeholder publication values", () => {
  const valid = {
    SITE_NAME: "Local",
    SITE_URL: "https://localhost.test",
    CONTACT_EMAIL: "review@localhost.test",
    AUTHOR_NAME: "Test",
    AUTHOR_BIO: "Local QA",
  };
  validateSite(valid);
  for (const key of Object.keys(valid))
    for (const value of ["", "demo.Example"])
      expect(() => validateSite({ ...valid, [key]: value })).toThrow(key);
});
it("adds three worked examples to the ten selected states", () => {
  for (const s of states) {
    const extra = stateReport(s).sections.filter(([title]) =>
      /^(A 6%|Budgeting for a health|Comparing an offer)/.test(title),
    );
    expect(extra.length).toBe(
      "CA TX FL NY PA IL OH GA NC MI".split(" ").includes(s.data.code) ? 3 : 0,
    );
  }
});
