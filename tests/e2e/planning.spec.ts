import { test, expect } from "@playwright/test";
test("planning charts and private image preview", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const route of [
    "in/calculators/inflation",
    "calculators/inflation",
    "in/calculators/sip-goal",
    "in/calculators/buy-vs-rent",
    "in/calculators/swp",
    "calculators/student-loan-payoff",
  ]) {
    await page.goto("/" + route);
    const slider = page.getByRole("slider").last();
    await expect(slider).toBeVisible();
    await slider.press("Home");
    await expect(slider).toHaveAttribute("aria-valuetext", /Start/);
    await page.getByText("Share result as image").click();
    await expect(page.locator(".result-share canvas")).toHaveAttribute(
      "width",
      "1080",
    );
    const download = page.waitForEvent("download");
    await page.getByText("Download PNG").click();
    expect((await download).suggestedFilename()).toBe("payfield-result.png");
  }
  expect(errors).toEqual([]);
});
test("compare current CTC with new offer", async ({ page }) => {
  await page.goto("/in/calculators/in-hand-salary");
  await page.getByRole("button", { name: /Compare job offers/ }).click();
  await page.getByLabel("Offer B CTC").fill("1600000");
  await expect(page.locator(".offer-delta strong")).toHaveText(
    /₹[1-9].*monthly.*₹[1-9].*annually/,
  );
  await page.getByText("Swap offers").click();
  await expect(page.locator(".offer-delta strong")).toContainText("-₹");
});
