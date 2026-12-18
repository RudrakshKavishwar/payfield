import { isIndexable } from "./eligibility";
import { test, expect } from "@playwright/test";
test("drawer traps focus and restores focus, locks scroll and follows navigation", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const menu = page.getByRole("button", { name: "Open navigation" });
  const panel = page.locator("#navigation");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Shift+Tab");
  await expect(panel.getByRole("link", { name: "Contact" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    panel.getByRole("button", { name: "Close navigation" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page.mouse.click(page.viewportSize()!.width - 16, 150);
  await expect(panel).not.toBeVisible();
  await menu.click();
  await panel.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(panel).not.toBeVisible();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});
test("search loads once and supports shortcuts, fallback and keyboard selection", async ({
  page,
}) => {
  let queries = 0;
  page.on("request", (r) => {
    if (r.url().endsWith("/search-index.json")) queries++;
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(queries).toBe(0);
  await page.keyboard.press("/");
  const field = page.getByRole("combobox", { name: /Search calculators/ });
  await expect(field).toBeFocused();
  await field.fill("qwertyuiopxxx");
  await expect(page.getByText("No results.", { exact: false })).toBeVisible();
  await expect(
    page.getByRole("option", { name: "Pay by state" }),
  ).toBeVisible();
  for (const href of ["/calculators/paycheck", "/in/calculators/income-tax"])
    await expect(page.locator('#results a[href="' + href + '"]')).toHaveCount(
      isIndexable(href) ? 1 : 0,
    );
  await page.keyboard.press("Escape");
  await expect(field).not.toBeVisible();
  await page.keyboard.press("Control+k");
  await field.fill("brakets");
  await expect(
    page.getByRole("option", { name: /Federal Income Tax Brackets/ }).first(),
  ).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/guides\/federal-income-tax-brackets$/);
  expect(queries).toBe(1);
  await expect(field).not.toBeVisible();
});
test("editorial notes have organization attribution and no personal byline", async ({
  page,
}) => {
  for (const path of [
    "/",
    "/about",
    "/guides",
    "/in",
    "/in/guides/gst-basics",
    "/calculators/paycheck",
  ]) {
    await page.goto(path);
    await expect(page.locator("small,.eyebrow,[data-eyebrow]")).toHaveCount(0);
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/Written by|Local Reviewer|US PAY GUIDE/i);
    for (const key of ["AUTHOR_NAME", "AUTHOR_BIO"]) {
      const name = process.env[key];
      if (name) expect(text).not.toContain(name);
    }
    const graph = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(graph.join("")).not.toContain('"Person"');
    if (path === "/about") {
      await expect(
        page.getByRole("heading", { name: "How estimates work" }),
      ).toBeVisible();
      await expect(page.locator("article img")).toHaveCount(0);
    }
    if (path.includes("/guides/")) {
      await expect(page.locator(".byline")).toContainText(
        "Reviewed against official sources",
      );
      await expect(page.locator(".byline a")).toHaveCount(2);
    }
  }
});

test("header search expands in place without an overlay", async ({ page }) => {
  await page.goto("/in", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: "Search site" });
  const width = await trigger.evaluate((e) => e.getBoundingClientRect().width);
  await trigger.click();
  const search = page.locator("#site-search");
  await expect(search.getByRole("combobox")).toBeFocused();
  await expect(trigger).toBeHidden();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect
    .poll(() => search.evaluate((e) => e.getBoundingClientRect().width))
    .toBeGreaterThan(width);
  await expect(search.getByRole("listbox")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.mouse.click(5, 300);
  await expect(trigger).toBeVisible();
});
