import { expect, test } from "@playwright/test";
test("quick salary carries its estimate to the full calculator", async ({
  page,
}) => {
  await page.goto("/in");
  const box = page.locator(".quick");
  await box.getByLabel("Annual CTC").fill("1800000");
  await box.getByRole("button", { name: "Old" }).click();
  await box.getByLabel("Professional tax state").selectOption("Gujarat");
  await expect(box.getByLabel("Annual CTC")).toHaveValue("18,00,000");
  const amount = box.locator(".quick-net strong");
  await expect(amount).toHaveText(/₹[\d,]+\.\d\d/);
  const net = await amount.innerText();
  await box.getByText("Full breakdown").click();
  await expect(page).toHaveURL(/\/in\/calculators\/in-hand-salary$/);
  await expect(page.getByLabel("Annual CTC")).toHaveValue("1800000");
  await expect(page.getByLabel("Tax regime")).toHaveValue("Old");
  await expect(page.getByLabel("Payroll state")).toHaveValue("Gujarat");
  await expect(page.locator(".resultline").first()).toContainText(net);
});
test("popular links and compact salary browser", async ({ page }) => {
  await page.goto("/in");
  await expect(page.locator("#calculators .site-card")).toHaveCount(13);
  await expect(page.locator("#guides .site-card")).toHaveCount(9);
  const examples = page.locator("#examples");
  for (const n of [5, 8, 10, 15, 20, 30, 50])
    await expect(
      examples
        .locator(".scroll-chips")
        .getByText("₹" + n + " lakh", { exact: true }),
    ).toHaveAttribute("href", "/in/in-hand-salary/" + n + "-lakh");
  for (const [type, levels] of Object.entries({
    Home: [30, 50],
    Car: [8, 12],
    Personal: [3, 5],
  }))
    for (const n of levels)
      await expect(
        examples.getByLabel(type + " loan ₹" + n + " lakh"),
      ).toHaveAttribute(
        "href",
        "/in/emi/" + type.toLowerCase() + "/" + n + "-lakh",
      );
  await examples.getByText("Browse all CTC levels").click();
  await expect(examples.locator("tbody tr")).toHaveCount(25);
  await examples.getByLabel("Filter CTC").fill("15");
  await expect(examples.locator("tbody tr")).toHaveCount(1);
});
test("directory filtering shares the lazy index and retains local provisional links", async ({
  page,
}) => {
  let loads = 0;
  page.on("request", (r) => {
    if (r.url().endsWith("/search-index.json")) loads++;
  });
  await page.goto("/take-home-pay");
  expect(loads).toBe(0);
  const directory = page.locator(".directory");
  await expect(directory.locator(".chips a")).toHaveCount(10);
  await expect(
    directory.getByText("California", { exact: true }),
  ).toHaveAttribute("href", "/take-home-pay/california");
  await expect(directory.locator("a")).toHaveCount(51);
  const field = directory.getByRole("searchbox");
  await field.fill("Ohio");
  await expect.poll(() => loads).toBe(1);
  await expect(directory.locator("a")).toHaveCount(1);
  await expect(directory.locator("a")).toHaveAttribute(
    "href",
    "/take-home-pay/ohio",
  );
  await field.fill("Oregon");
  await expect(directory.locator("a")).toHaveAttribute(
    "href",
    "/take-home-pay/oregon",
  );
  await field.clear();
  await expect(directory.locator("a")).toHaveCount(51);
  expect(loads).toBe(1);
});
