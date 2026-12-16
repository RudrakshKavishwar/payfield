import { it, expect } from "vitest";
import {
  verifyLocal,
  city,
  jurisdictions,
  pairs,
  cityNeighbors,
  stateNeighbors,
  pairNeighbors,
  cities,
} from "../../lib/calc/local/catalog";
import { thresholds, rentReport } from "../../lib/calc/local/rent";
import { pairReport } from "../../lib/calc/local/pair";
import { stateReport, snapshot } from "../../lib/calc/local/state";
import { audit, phrases, similarity } from "../../lib/seo/quality";
import { fixed } from "../../lib/calc/money";
it("links every child to four through six distinct siblings", () => {
  verifyLocal();
  for (const links of [
    ...cities.map(cityNeighbors),
    ...jurisdictions.map(stateNeighbors),
    ...pairs.map(pairNeighbors),
  ]) {
    expect(links.length).toBeGreaterThanOrEqual(4);
    expect(links.length).toBeLessThanOrEqual(6);
    expect(new Set<unknown>(links).size).toBe(links.length);
  }
});
// HUD revised May 2026 Los Angeles one-bedroom. Annual gross = 2328 x 40 or 2328 x 36.
it("uses revised Los Angeles and keeps both screening methods separate", () => {
  const r = thresholds(city("los-angeles-ca").hudFmr["1br"]);
  expect(fixed(r.guideline)).toBe("93120.00");
  expect(fixed(r.screen)).toBe("83808.00");
});
// 80,000 x 105.158 / 97.344. Compare against an independent integer fraction rounded half up.
it("applies the destination index in the correct direction", () => {
  const cents = (8000000n * 105158n + 48672n) / 97344n;
  const r = pairReport("austin-tx-vs-denver-co");
  expect(r.rows[2][1].replace(/[^0-9]/g, "")).toBe(cents.toString());
});
// Compare the scheduled annual row with the same state calculation and reconcile every annual subtotal.
it("provides every jurisdiction with ten scenarios and a matching preset", () => {
  for (const s of jurisdictions) {
    const r = stateReport(s);
    expect(r.defaults?.state).toBe(s.data.code);
    expect(r.rows.length).toBe(10);
    expect(r.faq).toHaveLength(5);
    expect(r.rows[0][0]).toBe("$30,000.00");
    expect(r.rows[9][0]).toBe("$200,000.00");
  }
  for (const state of jurisdictions) {
    const sample = snapshot(state, 75000);
    expect(sample.net?.plus(sample.tax!).eq(sample.subtotal)).toBe(true);
  }
});
it("enforces sibling originality and length on every report", () => {
  for (const group of [
    cities.map(rentReport),
    pairs.map(pairReport),
    jurisdictions.map(stateReport),
  ]) {
    const result = audit(
      Object.fromEntries(
        group.map((r, i) => [
          String(i),
          r.sections.flatMap((s) => s[1]).join(" "),
        ]),
      ),
    );
    expect(result.pages).toBe(group.length);
    expect(result.max).toBeLessThanOrEqual(0.8);
  }
});
it("rejects a copied report and excludes numeric padding from word counts", () => {
  const a = "A household checks the lease against annual income. ".repeat(60);
  expect(similarity(phrases(a), phrases(a))).toBe(1);
  expect(() => audit({ a, b: a.replace("household", "tenant") })).toThrow(
    /similarity/,
  );
  expect(() => audit({ a: "123 ".repeat(600) })).toThrow(/words/);
});
