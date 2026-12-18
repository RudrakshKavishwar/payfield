import { expect, test } from "@playwright/test";
test("optimizer compares constrained claims and links to its guide", async ({
  page,
}) => {
  const issues: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text());
  });
  page.on("pageerror", (e) => issues.push(e.message));
  await page.goto("/in/calculators/tax-saving-optimizer", {
    waitUntil: "networkidle",
  });
  const workspace = page.locator(".workspace");
  const salary = workspace.getByLabel("Gross annual salary");
  await expect(salary).toHaveValue("15,00,000");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(
    page.getByRole("region", { name: "Explain my result" }),
  ).toContainText("₹");
  await workspace.getByText("Rent and house rent allowance").click();
  await workspace.getByLabel("Eligible salary for HRA").fill("850000");
  await workspace.getByLabel("HRA included in gross").fill("425000");
  await workspace.getByLabel("Annual rent paid").fill("510000");
  await workspace.getByLabel("HRA location").selectOption("Metro");
  await workspace.getByLabel("Extra room").first().fill("1000000");
  await expect(workspace).toContainText("limited to eligible amount");
  await expect(workspace).toContainText("first costs less");
  await expect(workspace.locator(".resultline").first()).toContainText(
    "Old regime",
  );
  await salary.fill("0");
  await expect(salary).toHaveValue("0");
  await expect(workspace.getByRole("alert")).toContainText("included in gross");
  await workspace.getByRole("button", { name: "Reset" }).click();
  await expect(workspace.getByRole("alert")).toHaveCount(0);
  await expect(
    page
      .locator("section")
      .filter({
        has: page.getByRole("heading", { name: "Frequently asked questions" }),
      })
      .locator("details"),
  ).toHaveCount(5);
  await page
    .getByRole("link", { name: "How to choose between old and new tax regime" })
    .click();
  await expect(page.locator(".guidecopy")).toBeVisible();
  expect(issues).toEqual([]);
});
