import { test, expect } from "@playwright/test";
test("Indian salary hero links to the quick estimate", async ({ page }) => {
  await page.goto("/in");
  await page.getByRole("link", { name: "Check my salary" }).click();
  await expect(page).toHaveURL(/#quick-salary$/);
  await expect(page.locator("#quick-salary h2")).toBeInViewport();
});
for (const [url, label, newValue] of [
  ["/calculators/paycheck", "Annual gross pay ($)", "92000"],
  ["/in/calculators/in-hand-salary", "Annual CTC (₹)", "1800000"],
]) {
  test("save, edit and swap offers on " + url, async ({ page }) => {
    await page.goto(url, { waitUntil: "networkidle" });
    const pay = page.getByLabel(label),
      initial = await pay.inputValue();
    const panel = page.locator(".pay-insights");
    const keys = panel.locator(".pay-key button");
    await expect(keys).toHaveCount(4);
    await keys.nth(1).click();
    await expect(keys.nth(1)).toHaveAttribute("aria-pressed", "true");
    await panel.getByText("Compare job offers").click();
    await expect(panel.getByRole("status")).toContainText("same cash");
    await panel
      .getByLabel(/Monthly living costs/)
      .first()
      .fill("100");
    await expect(panel.getByRole("status")).toContainText("B leaves");
    await pay.fill(newValue);
    await panel.getByText("Swap offers").click();
    await expect(pay).toHaveValue(initial);
    await expect(panel.getByRole("status")).toContainText("A leaves");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await panel.getByText("Clear comparison").click();
    await expect(panel.locator("table")).toHaveCount(0);
  });
}
