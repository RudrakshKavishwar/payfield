import { expect, it } from "vitest";
import { directoryItem, searchIndex } from "../lib/directory";
import { search } from "../lib/search";
import sitemap from "../app/sitemap";
import { pages } from "../lib/seo/paths";
const entries = searchIndex();
it("indexes exactly the eligible static URLs with a complete description", () => {
  expect(entries.map((x) => x.url).sort()).toEqual(
    sitemap()
      .map((x) => new URL(x.url).pathname)
      .sort(),
  );
  for (const item of entries) {
    expect(item.description?.length, item.url).toBeGreaterThan(5);
    expect(item.title).toBe(pages[item.url]);
  }
  expect(entries.some((x) => x.url === "/in/calculators/ppf")).toBe(false);
  expect(entries.some((x) => x.url === "/take-home-pay/arizona")).toBe(false);
});
it.each([
  ["mortg", "/calculators/mortgage"],
  ["paychek", "/calculators/paycheck"],
  ["mortagge", "/calculators/mortgage"],
  ["gst india", "/in/calculators/gst"],
  ["New York", "/take-home-pay/new-york"],
  ["Austin", "/salary-needed-to-rent/austin-tx"],
])("finds %s", (term, url) => {
  expect(
    search(Object.keys(pages).map(directoryItem), term).map((r) => r.url),
  ).toContain(url);
});
it("does not invent results", () =>
  expect(search(entries, "zzzzxxqq")).toEqual([]));
