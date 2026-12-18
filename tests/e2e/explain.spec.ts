import { test, expect } from "@playwright/test";
test("local explanations update without an AI request", async ({ page }) => {
  const issues: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text());
  });
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("request", (r) => {
    if (/api\/explain|anthropic\.com/.test(r.url())) issues.push(r.url());
  });
  for (const path of [
    "/calculators/paycheck",
    "/take-home-pay/texas",
    "/in/calculators/income-tax",
    "/in/calculators/emi",
    "/in/calculators/sip",
    "/in/calculators/in-hand-salary",
    "/in",
  ]) {
    await page.goto(path, { waitUntil: "networkidle" });
    const section = page.getByRole("region", { name: "Explain my result" });
    await expect(section).toBeVisible();
    await expect(section).toContainText(path.startsWith("/in") ? "₹" : "$");
    await expect(section).toContainText("Estimate");
    await expect(section.locator("li").first()).toBeVisible();
    await expect(section.locator("button")).toHaveCount(0);
    if (path.endsWith("/emi")) {
      const before = await section.innerText();
      await page.getByLabel(/Loan amount/).fill("200000");
      await expect(section).not.toHaveText(before);
    }
  }
  expect(issues).toEqual([]);
});
