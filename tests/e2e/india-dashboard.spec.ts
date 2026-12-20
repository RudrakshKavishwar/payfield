import { test, expect } from "@playwright/test";
test("India quick dashboard, hike, categories and prefilled mobile navigation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/in", { waitUntil: "networkidle" });
  const panel = page.locator(".in-dashboard");
  await expect(panel.locator(".ctc-row")).toHaveCount(6);
  const amount = panel.locator(".ctc-row b").first();
  const prior = await amount.innerText();
  await panel.getByRole("button", { name: "Annual", exact: true }).click();
  await expect(amount).not.toHaveText(prior);
  await panel.getByText("Apply a 20% hike").click();
  await expect(panel.getByLabel("New offer")).toHaveValue("14,40,000");
  await panel.getByLabel("Current CTC").fill("1500000");
  await expect(panel.getByLabel("New offer")).toHaveValue("18,00,000");
  await page.locator("summary").filter({ hasText: "Investments" }).click();
  await expect(
    page.locator('#calculators a[href="/in/calculators/sip"]'),
  ).toBeVisible();
  await page.locator(".in-questions a").nth(2).click();
  await expect(page.getByLabel("Loan amount")).toHaveValue("5000000");
  await page.getByText("Advanced settings").click();
  await expect(page.getByLabel("Processing fee")).toBeVisible();
  if (page.viewportSize()!.width < 800) {
    await page.locator(".india-jump a").last().click();
    await expect(page.locator("#india-results h2")).toBeInViewport();
  }
  expect(errors).toEqual([]);
});
