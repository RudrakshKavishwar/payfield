import { isIndexable } from "./eligibility";
import { readFileSync, readdirSync } from "node:fs";
const states = readdirSync("data/states")
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync("data/states/" + f, "utf8")));
import { guides } from "../../lib/guides";
import { slugs } from "../../lib/tools";
import { test, expect } from "@playwright/test";
test("homepage permits indexing for visitors and crawlers", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const rules = await robots.text();
  expect(rules).toMatch(/^Allow:\s*\/$/im);
  expect(rules).not.toMatch(/^Disallow:\s*\/$/im);
  for (const method of ["GET", "HEAD"]) {
    for (const agent of ["", "Googlebot"]) {
      const response = await request.fetch("/", {
        method,
        headers: agent ? { "User-Agent": agent } : undefined,
        maxRedirects: 0,
      });
      expect(response.status()).toBe(200);
      expect(response.headers()).not.toHaveProperty("x-robots-tag");
      if (method === "GET") {
        const html = await response.text();
        expect(html).toContain('<meta name="robots" content="index, follow"');
        for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
          if (/name="(?:robots|googlebot)"/i.test(tag))
            expect(tag).not.toMatch(/\b(?:noindex|none)\b/i);
        }
      }
    }
  }
});
test("all pages expose distinct metadata and usable layouts", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  const seen = new Set<string>();
  for (const path of [
    "/",
    "/about",
    "/data-status",
    "/guides",
    ...guides.map(([slug]) => "/guides/" + slug),
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/take-home-pay",
    "/salary-needed-to-rent",
    "/cost-of-living",
    "/take-home-pay/texas",
    "/take-home-pay/california",
    "/take-home-pay/new-mexico",
    ...[
      "arizona",
      "arkansas",
      "delaware",
      "hawaii",
      "ohio",
      "maryland",
      "kentucky",
    ].map((state) => "/take-home-pay/" + state),
    "/take-home-pay/idaho",
    "/take-home-pay/wyoming",
    "/salary-needed-to-rent/los-angeles-ca",
    "/cost-of-living/austin-tx-vs-denver-co",
    ...slugs.map((slug) => "/calculators/" + slug),
  ]) {
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.ok()).toBeTruthy();
    if (isIndexable(path)) {
      expect(response?.headers(), path).not.toHaveProperty("x-robots-tag");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "index, follow",
      );
    }
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]'),
    ).toHaveCount(isIndexable(path) ? 0 : 1);
    const usResult =
      /^\/(calculators|take-home-pay|salary-needed-to-rent|cost-of-living)\//.test(
        path,
      );
    const banner = page.locator("[data-estimate]");
    await expect(banner).toHaveCount(usResult && !isIndexable(path) ? 1 : 0);
    if (
      ["/calculators/paycheck", "/take-home-pay/texas"].includes(path) &&
      !isIndexable(path)
    ) {
      await expect(banner).toBeVisible();
      await expect(banner).toContainText(
        "Estimate. Some source data is awaiting verification",
      );
    }
    if (path === "/") {
      await expect(page.locator(".hero + p")).toHaveText("For US taxpayers");
    } else if (
      path.startsWith("/take-home-pay/") ||
      path === "/calculators/paycheck" ||
      path === "/calculators/salary-after-tax-by-state"
    ) {
      await expect(
        page.locator(".inputs").getByText("For US taxpayers", { exact: true }),
      ).toBeVisible();
    }
    for (const entry of [
      await page.title(),
      await page.locator("h1").innerText(),
      await page.locator("meta[name=description]").getAttribute("content"),
    ]) {
      expect(entry).toBeTruthy();
      expect(seen.has(entry!)).toBe(false);
      seen.add(entry!);
    }
    const canonical = await page
      .locator("link[rel=canonical]")
      .getAttribute("href");
    expect(new URL(canonical!).href).toBe(
      new URL(path, process.env.SITE_URL || "https://payfield.example").href,
    );
    expect(
      JSON.parse(
        await page
          .locator('script[type="application/ld+json"]')
          .first()
          .innerText(),
      ).dateModified,
    ).toBeTruthy();
    await expect(page.locator("time")).toBeVisible();
    await expect(page.locator("#sources a").first()).toBeVisible();
    await expect(
      page.getByText(
        "For informational purposes only. Not financial or tax advice.",
      ),
    ).toBeVisible();
    await expect(page.locator("#before-sources")).toHaveCount(0);
    if (path.startsWith("/take-home-pay/")) {
      await expect(page.locator("#figures tbody tr")).toHaveCount(10);
      await expect(page.locator("#figures")).not.toContainText("Before state");
      await expect(page.locator(".results dd").first()).toBeVisible();
    }
    if (path === "/take-home-pay/california") {
      const state = page
        .locator("select")
        .filter({ has: page.locator("option[value=CA]") });
      await expect(state).toHaveValue("CA");
      await state.selectOption("ID");
      await expect(page.locator(".inputs")).toContainText("Final 2026 figures");
      await state.selectOption("FL");
      await expect(page.locator(".inputs")).not.toContainText(
        "Final 2026 figures",
      );
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(state).toHaveValue("CA");
      await expect(page.locator("#figures tbody tr")).toHaveCount(10);
    }

    if (path === "/salary-needed-to-rent/los-angeles-ca")
      await expect(page.locator("#figures")).toContainText("$2,328.00");
    if (path === "/cost-of-living/austin-tx-vs-denver-co")
      await expect(page.locator("#figures tbody tr")).toHaveCount(6);
    if (path.startsWith("/calculators/")) {
      await expect(page.locator(".results")).toBeVisible();
      await expect(page.locator(".reading details.faq-item")).toHaveCount(5);
      const graph = JSON.parse(
        await page
          .locator('script[type="application/ld+json"]')
          .last()
          .innerText(),
      )["@graph"];
      expect(graph.map((x: { "@type": string }) => x["@type"])).toEqual([
        "SoftwareApplication",
        "FAQPage",
        "BreadcrumbList",
      ]);
      if (path.endsWith("/paycheck")) {
        await page.getByLabel("Annual gross pay ($)").fill("0");
        await expect(page.locator("dd").first()).toHaveText("$0.00");
        await page.getByLabel("Annual gross pay ($)").fill("-1");
        await expect(
          page.locator(".workspace").getByRole("alert"),
        ).toBeVisible();
        await page.getByRole("button", { name: "Reset" }).click();
      }
      if (path.endsWith("/salary-after-tax-by-state")) {
        await page.getByLabel("Sort by").selectOption("name");
        await page.getByLabel("Order").selectOption("asc");
        await expect(page.locator("tbody tr")).toHaveCount(51);
        await expect(page.locator("tbody th").first()).toContainText("Alabama");
        await expect(
          page.getByText("Complete missing states from worksheets"),
        ).toHaveCount(0);
        await expect(
          page.locator("tbody tr").filter({ hasText: "Wyoming" }),
        ).toContainText("$0.00");
        await expect(
          page.locator("tbody tr").filter({ hasText: "Idaho" }),
        ).toContainText("CPI-U");
      }
      if (path.endsWith("/mortgage")) {
        await page.getByText("Monthly amortization").click();
        await expect(page.locator("tbody tr")).toHaveCount(360);
      }
    }
    if (path === "/data-status") {
      const files = readdirSync("data", { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".json"))
        .map((file) => file.replaceAll("\\", "/"))
        .sort();
      expect((await page.locator("tbody th").allTextContents()).sort()).toEqual(
        files,
      );
    }
    if (path.startsWith("/guides/"))
      await expect(page.locator('.byline a[href="/about"]')).toBeVisible();
    if (path === "/contact")
      await expect(page.locator('a[href^="mailto:"]')).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("local US and India pages skip Vercel Analytics", async ({ page }) => {
  const issues: string[] = [];
  page.on("pageerror", (error) => issues.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") issues.push(message.text());
  });
  page.on("request", (request) => {
    if (
      /\/_vercel\/insights\/|vercel-scripts\.com\/v1\/script/.test(
        request.url(),
      )
    )
      issues.push(request.url());
  });
  for (const path of ["/", "/in", "/privacy"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => typeof window.va)).toBe("undefined");
  }
  await expect(page.getByText(/aggregated and cookieless/)).toBeVisible();
  expect(issues).toEqual([]);
});

test("provisional states stay out of search", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const { data, taxYear } of states) {
    if (data.confidence === "complete") continue;
    const path = "/take-home-pay/" + data.slug;
    expect(xml).not.toContain(path + "<");
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page.locator(".inputs")).toContainText(
      "Estimate. Final " + taxYear + " figures not yet published/verified",
    );
  }
});
test("missing pages and privacy defaults", async ({ page }) => {
  const response = await page.goto("/no-such-route");
  expect(response?.status()).toBe(404);
  expect(response?.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  await expect(
    page.locator('main a[href="/calculators/paycheck"]'),
  ).toBeVisible();
  await expect(page.locator('script[src*="plausible.io"]')).toHaveCount(0);
  if (process.env.PLAUSIBLE_SCRIPT_ID) {
    await page.route("https://plausible.io/**", (r) =>
      r.fulfill({ contentType: "application/javascript", body: "" }),
    );
    await page.getByRole("button", { name: "Allow analytics" }).click();
    await expect(page.locator('script[src*="plausible.io"]')).toHaveCount(1);
  }
});
