import { test, expect } from "@playwright/test";
test("local budget comparison works without an exchange rate", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/in", { waitUntil: "networkidle" });
  await page
    .getByRole("link", { name: /Compare India and US salaries/ })
    .click();
  const panel = page.locator(".country-results");
  await expect(panel).toContainText("Enter both monthly budgets");
  await page.getByLabel("India monthly expenses").fill("45000");
  await page.getByLabel("US monthly expenses").fill("4000");
  await expect(panel).toContainText("needed to match");
  const before = await panel.locator(".coverage").allTextContents();
  await page.getByLabel("Optional exchange rate").fill("80");
  await expect(panel).toContainText("US minus India");
  expect(await panel.locator(".coverage").allTextContents()).toEqual(before);
  await page.getByLabel("Professional tax state").selectOption("Other");
  await expect(page.locator(".workspace").getByRole("alert")).toBeVisible();
  await page.getByLabel("Annual professional tax").fill("0");
  await expect(panel).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
