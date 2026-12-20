import { test, expect } from "@playwright/test";
test("Payfield home identity and cross-country navigation", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Payfield: Salary, Tax & Loan Calculators");
  const description = await page
    .locator('meta[name="description"]')
    .getAttribute("content");
  expect(description).toMatch(
    /^Payfield offers free salary, tax and loan calculators for India and the US.*CTC to in-hand.*EMI.*SIP.*US take-home pay/,
  );
  expect(description!.length).toBeGreaterThanOrEqual(150);
  expect(description!.length).toBeLessThanOrEqual(160);
  await expect(page.locator(".hero")).toContainText("Payfield");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "index, follow",
  );
  const home = await page
    .locator('link[rel="canonical"]')
    .evaluate((link: HTMLLinkElement) => link.href);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(
    "<loc>" + home + "</loc>",
  );
  const graph = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).map((x) => JSON.parse(x));
  expect(graph).toContainEqual(
    expect.objectContaining({
      "@type": "WebSite",
      name: "Payfield",
      url: home,
      alternateName: ["Payfield.in"],
    }),
  );
  expect(graph).toContainEqual(
    expect.objectContaining({
      "@type": "Organization",
      name: "Payfield",
      url: home,
      logo: new URL("/icon.svg", home).href,
    }),
  );
  expect((await request.get("/icon.svg")).ok()).toBe(true);
  for (const path of ["/", "/in", "/about"]) {
    await page.goto(path);
    await expect(page.locator("header .brand")).toHaveAttribute("href", "/");
    await expect(
      page
        .locator("footer")
        .getByRole("link", { name: "Payfield home", exact: true }),
    ).toHaveAttribute("href", "/");
  }
  await expect(page).toHaveTitle(
    "About Payfield: how our calculators work | Payfield",
  );
  await expect(
    page.locator("article p").first().getByRole("link", { name: "Payfield" }),
  ).toHaveAttribute("href", "/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/about", home).href,
  );
});
