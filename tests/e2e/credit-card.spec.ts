import { expect, test } from "@playwright/test";

for (const [path, symbol] of [["/credit-card-payoff", "$"], ["/in/credit-card-payoff", "₹"]] as const) {
  test(`compares credit card payoff scenarios at ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.getByLabel("First payment month").fill("2027-01");
    await expect(page.getByText("With extra payment")).toBeVisible();
    await expect(page.getByText(/Extra payments save/)).toContainText(symbol);
    await page.getByLabel(`Monthly payment (${symbol})`, { exact: true }).fill("0");
    await expect(page.getByText(/must exceed monthly interest/).first()).toBeVisible();
  });
}
