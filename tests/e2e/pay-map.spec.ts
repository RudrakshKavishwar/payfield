import { test, expect } from "@playwright/test";
test("map preview, selection and salary recalculate", async ({ page }) => {
  await page.goto("/");
  const map = page.locator("#state-map");
  await expect(map.getByRole("button")).toHaveCount(51);
  await map.getByRole("button", { name: /^Florida / }).click();
  await expect(map.locator("select").first()).toHaveValue("FL");
  await expect(map.locator(".map-preview")).toContainText("Florida");
  const salary = map.locator("input");
  const previous = await map
    .locator(".state-pair strong")
    .first()
    .textContent();
  await salary.fill("80,000");
  await expect(map.locator(".state-pair strong").first()).not.toHaveText(
    previous!,
  );
  await page
    .getByText(/Texas vs California/)
    .first()
    .click();
  await expect(salary).toHaveValue("100000");
  await expect(map.locator("select").first()).toHaveValue("TX");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("popular examples populate editable inputs", async ({ page }) => {
  test.setTimeout(60000);
  for (const [i, value] of [
    [0, "100000"],
    [1, "35"],
    [2, "350000"],
    [4, "6"],
  ] as const) {
    await page.goto("/");
    await page.locator(".popular-money a").nth(i).click();
    await expect(
      page.locator('.workspace .inputs input[value="' + value + '"]').first(),
    ).toBeVisible();
    await expect(page.locator(".results")).toBeVisible();
    if (i === 0) await expect(page.locator(".pay-strip i")).toHaveCount(4);
  }
});
