import { isIndexable } from "./eligibility";
import { expect, test } from "@playwright/test";
import { readdirSync } from "node:fs";
const root = ".next/server/app/in";
const paths = [
  "/in",
  ...readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((x) => x.endsWith(".html"))
    .map((x) => "/in/" + x.replaceAll("\\", "/").slice(0, -5)),
];
const toolKeys = paths
  .filter((p) => p.startsWith("/in/calculators/"))
  .map((p) => p.split("/").at(-1)!);

test("India pages have the right language, warnings, sitemap policy and layouts", async ({
  page,
  request,
}) => {
  test.setTimeout(150000);
  const xml = await (await request.get("/sitemap.xml")).text();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await page.getByRole("link", { name: "India", exact: true }).click();
  await expect(page).toHaveURL(/\/in$/);
  expect(paths).toHaveLength(55);
  expect(toolKeys).toHaveLength(14);
  for (const path of paths) {
    const res = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(res?.status(), path).toBe(200);
    if (path.includes("/guides/")) {
      expect(isIndexable(path), path).toBe(true);
      expect(res?.headers(), path).not.toHaveProperty("x-robots-tag");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "index, follow",
      );
    }
    await expect(page.locator("html")).toHaveAttribute("lang", "en-IN");
    await expect(
      page.getByText("For Indian taxpayers", { exact: true }),
    ).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("#sources a").first()).toBeVisible();
    await expect(
      page.locator("[data-estimate], .verification-warning"),
    ).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText(
      "Some source data is awaiting verification",
    );
    const result =
      path === "/in"
        ? ".quick-net h3"
        : /^\/in\/(calculators|emi|in-hand-salary)\//.test(path)
          ? ".workspace h2"
          : null;
    if (result) {
      const label = page.locator(result + " .estimate-label");
      await expect(label).toHaveText("Estimate");
      await expect(label).toBeVisible();
      if (/^\/in\/(emi|in-hand-salary)\//.test(path))
        await expect(
          page
            .locator("h2")
            .filter({ hasText: "Worked comparison" })
            .locator(".estimate-label"),
        ).toBeVisible();
    } else await expect(page.locator(".estimate-label")).toHaveCount(0);
    expect(xml.includes(path + "</loc>"), path).toBe(isIndexable(path));
    if (!isIndexable(path)) {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    } else
      expect(
        await page.locator('meta[name="robots"][content*="noindex"]').count(),
      ).toBe(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path,
    ).toBe(true);
  }
  await page.getByRole("link", { name: "US", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  expect(errors).toEqual([]);
});
test("each India form updates results and preserves manual choices", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const key of toolKeys) {
    await page.goto("/in/calculators/" + key, { waitUntil: "networkidle" });
    if (key === "epf-gratuity") {
      await expect(page.locator(".workspace").getByRole("alert")).toBeVisible();
      await page.getByLabel("Assumed EPF rate").fill("7");
    }
    if (key === "in-hand-salary") {
      await page.getByLabel("Payroll state").selectOption("Other");
      await expect(page.locator(".workspace").getByRole("alert")).toBeVisible();
      await page.getByLabel("Annual professional tax").fill("0");
    }
    const result = page.locator(".resultline").filter({ hasText: "₹" }).first();
    await expect(result).toBeVisible();
    const input = page.locator(".inputs input").first();
    const previous = await result.locator("strong").innerText();
    await input.fill(
      key === "hra-exemption"
        ? "100000"
        : key === "epf-gratuity"
          ? "10000"
          : key === "in-hand-salary"
            ? "1800000"
            : key === "ppf"
              ? "75000"
              : "2400000",
    );
    await expect(result.locator("strong")).not.toHaveText(previous);
    await expect(result).toBeVisible();
    if (key === "emi") {
      await page.getByText("Full amortization schedule").click();
      await expect(page.locator("tbody tr")).toHaveCount(240);
    }
  }
});
