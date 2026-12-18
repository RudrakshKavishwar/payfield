import { test, expect } from "@playwright/test";
test("Ask Payfield handles salary, moves and EMI locally", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/in", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", {
    name: "Ask Payfield",
    exact: true,
  });
  await trigger.click();
  const box = page.getByRole("dialog", { name: "Ask Payfield" });
  await box.getByText(/I earn/).click();
  await expect(box.locator(".ask-answer strong")).toContainText("₹");
  await box.getByText("Start over").click();
  await box.getByText(/moving from/).click();
  await expect(box).toContainText("gross salary");
  const input = box.getByLabel("Your question");
  await input.fill("$100k");
  await input.press("Enter");
  await expect(box).toContainText("salary target in CA");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await box.getByText(/What's the EMI/).click();
  await expect(box).toContainText("Monthly EMI");
  await input.fill(
    "what is the emi estimation on 200000 for 10% for 5years in us",
  );
  await input.press("Enter");
  await expect(box.locator(".ask-answer strong")).toHaveText("$4,249.41");
  await expect(box.getByLabel("Principal ($)")).toHaveValue("200000");
  await expect(box.getByRole("link")).toHaveAttribute(
    "href",
    "/calculators/mortgage",
  );
  await expect(input).toHaveCSS("outline-style", "none");
  await input.fill("in India");
  await input.press("Enter");
  await expect(box.locator(".ask-answer strong")).toHaveText("₹4,249.41");
  expect(await box.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});
