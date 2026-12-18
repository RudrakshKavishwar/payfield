import { test, expect } from "@playwright/test";
test("drafts stay in the tab and retain edits by format", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (r) => {
    if (r.method() === "POST" || r.url().includes("ExampleRole"))
      errors.push(r.url());
  });
  await page.goto("/in", { waitUntil: "networkidle" });
  await page
    .locator("main")
    .getByRole("link", { name: /Salary negotiation assistant/ })
    .click();
  await expect(
    page.getByRole("button", { name: /India · INR/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Job title").fill("ExampleRole");
  await page.getByLabel("Offered pay").fill("18 lakh");
  await page.getByLabel("Target pay").fill("22 LPA");
  const editor = page.getByLabel("Editable draft");
  await expect(editor).toHaveValue(/₹22,00,000/);
  await expect(editor).toHaveValue(/ExampleRole/);
  await editor.fill("Personal edit");
  await page.getByRole("button", { name: "HR call" }).click();
  await expect(editor).toHaveValue(/Ask, then pause/);
  await page.getByRole("button", { name: "Negotiation email" }).click();
  await expect(editor).toHaveValue("Personal edit");
  await page.getByLabel("Target pay").fill("24 LPA");
  await expect(page.getByText(/Details changed/)).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Regenerate" }).click();
  await expect(editor).toHaveValue(/₹24,00,000/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/salary-negotiation", { waitUntil: "networkidle" });
  await expect(page.getByLabel("Job title")).toHaveValue("");
  await page.getByLabel("Target pay").fill("120k");
  await expect(editor).toHaveValue(/\$120,000/);
  expect(errors).toEqual([]);
});
