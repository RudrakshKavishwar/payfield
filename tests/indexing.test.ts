import { expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { inputsFor, isIndexable, indexingWarning } from "../lib/seo/indexing";
import { meta } from "../lib/seo/site";
import { pages } from "../lib/seo/paths";
import { searchIndex } from "../lib/directory";
import sitemap from "../app/sitemap";
import professional from "../data/in/professional-tax.json";
import employment from "../data/in/employment.json";
import tax from "../data/in/income-tax.json";
import hra from "../data/in/hra.json";
import retirement from "../data/retirement.json";
import gst from "../data/in/gst.json";

function check(path: string, allowed: boolean) {
  expect(isIndexable(path), path).toBe(allowed);
  expect(Boolean(indexingWarning(path))).toBe(!allowed);
  expect(meta(path, "title", "description").robots).toEqual({
    index: allowed,
    follow: true,
  });
  expect(searchIndex().some((x) => x.url === path)).toBe(allowed);
  expect(sitemap().some((x) => new URL(x.url).pathname === path)).toBe(allowed);
}
it("covers every static route and all data records", () => {
  const files = readdirSync("data", {
    recursive: true,
    encoding: "utf8",
  }).filter((x) => x.endsWith(".json"));
  const records = new Set(Object.keys(pages).flatMap(inputsFor));
  expect(records.size).toBe(files.length);
  for (const path of Object.keys(pages)) {
    const inputs = inputsFor(path);
    for (const input of inputs) expect(records.has(input)).toBe(true);
    if (inputs.some((x) => !x.verified))
      expect(isIndexable(path), path).toBe(false);
  }
  expect(() => inputsFor("/unregistered")).toThrow("Missing indexing policy");
});
it("requires Indian income tax approval for every tax-backed page", () => {
  for (const path of [
    "/in",
    "/in/calculators/income-tax",
    "/in/calculators/tax-saving-optimizer",
    "/in/calculators/lumpsum-fd-rd",
    "/in/calculators/in-hand-salary",
    "/in/calculators/hra-exemption",
    ...Object.keys(pages).filter((x) => x.startsWith("/in/in-hand-salary/")),
  ])
    expect(inputsFor(path), path).toContain(tax);
});
it("responds in both directions to isolated in-memory flag changes", () => {
  const flags = [tax, hra, gst, retirement].map((record) => ({
    record,
    verified: record.verified,
  }));
  try {
    const income = "/in/calculators/income-tax",
      fd = "/in/calculators/lumpsum-fd-rd";
    hra.verified = false;
    for (const reviewed of [false, true, false]) {
      tax.verified = reviewed;
      gst.verified = reviewed;
      retirement.verified = reviewed;
      check(fd, reviewed);
      check(income, false);
      check("/in/calculators/tax-saving-optimizer", false);
      check("/in/calculators/gst", reviewed);
      check("/in/guides/gst-basics", true);
      check("/calculators/retirement-401k", reviewed);
      check("/guides/401k-match", true);
      check("/calculators/mortgage", false);
    }
    tax.verified = true;
    hra.verified = true;
    check(income, true);
    check("/in/calculators/tax-saving-optimizer", true);
    check("/in/guides/how-to-choose-tax-regime", true);
    check("/in/guides/old-vs-new-regime", true);
    tax.verified = false;
    check(income, false);
    check("/in/calculators/tax-saving-optimizer", false);
    check("/in/guides/old-vs-new-regime", true);
  } finally {
    for (const { record, verified } of flags) record.verified = verified;
  }
});

it("indexes only informational pages when every file is pending", () => {
  const records = new Set(Object.keys(pages).flatMap(inputsFor));
  const flags = Array.from(records, (record) => ({
    record,
    verified: record.verified,
  }));
  try {
    for (const { record } of flags) Object.assign(record, { verified: false });
    const allowed = [
      "/",
      "/salary-negotiation",
      "/about",
      "/contact",
      "/terms",
      "/privacy",
      "/disclaimer",
      "/guides",
      "/data-status",
      "/take-home-pay",
      "/salary-needed-to-rent",
      "/cost-of-living",
      ...Object.keys(pages).filter((path) => path.includes("/guides/")),
    ].sort();
    for (const path of Object.keys(pages)) {
      expect(isIndexable(path), path).toBe(allowed.includes(path));
      expect(meta(path, "title", "description").robots).toEqual({
        index: allowed.includes(path),
        follow: true,
      });
    }
    expect(
      sitemap()
        .map((x) => new URL(x.url).pathname)
        .sort(),
    ).toEqual(allowed);
    expect(
      searchIndex()
        .map((x) => x.url)
        .sort(),
    ).toEqual(allowed);
  } finally {
    for (const { record, verified } of flags)
      Object.assign(record, { verified });
  }
});
it("requires each quick salary input file independently on the India hub", () => {
  const files = [tax, hra, employment, professional];
  expect(new Set(inputsFor("/in"))).toEqual(new Set(files));
  const flags = files.map((file) => file.verified);
  try {
    for (const file of files) file.verified = true;
    check("/in", true);
    for (const file of files) {
      file.verified = false;
      check("/in", false);
      check("/in/guides/in-hand-salary", true);
      file.verified = true;
    }
  } finally {
    files.forEach((file, i) => {
      file.verified = flags[i];
    });
  }
});
