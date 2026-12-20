import { test, expect } from "@playwright/test";
test("theme, installation metadata, methods and repayment chart", async ({
  page,
  request,
}) => {
  await page.goto("/calculators/mortgage", { waitUntil: "networkidle" });
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons)
    expect((await request.get(icon.src)).ok()).toBeTruthy();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByText("Install Payfield", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Appearance").selectOption("dark");
  await page.keyboard.press("Escape");
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.getByLabel("Extra principal per month").fill("500");
  await expect(page.locator(".loan-gain strong").last()).not.toHaveText(
    "0 months",
  );
  await page.getByText("How we calculate", { exact: true }).click();
  await expect(page.locator("#method")).toBeInViewport();
});
test("offline calculator bundle works while payroll stays online only", async ({
  page,
  context,
}) => {
  test.setTimeout(70000);
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  try {
    await page.goto("/");
    await expect(
      page.getByText("Payfield offline", { exact: true }),
    ).toBeVisible();
    await page.getByText("India · Loan EMI").click();
    await expect(page.locator(".offline-note")).toBeVisible();
    await page.getByText("Advanced settings").click();
    await page.getByLabel("Extra principal (₹)").fill("100000");
    await expect(page.locator(".loan-gain strong").last()).not.toHaveText(
      "0 months",
    );
    for (const path of [
      "/calculators/salary-hourly",
      "/calculators/inflation",
      "/in/calculators/inflation",
    ]) {
      await page.goto(path);
      await expect(page.locator(".offline-note")).toBeVisible();
      const input = page.locator(".workspace input").first();
      await input.fill("125000");
      await expect(page.locator(".workspace")).toContainText(/[$₹]/);
    }
    await page.goto("/calculators/paycheck");
    await expect(page.locator("h1")).toHaveText("Payfield offline");
  } finally {
    await context.setOffline(false);
  }
});
