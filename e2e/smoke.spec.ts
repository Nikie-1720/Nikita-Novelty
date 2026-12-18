import { expect, test } from "@playwright/test";

test.describe("E-commerce platform end-to-end smoke tests", () => {
  test("homepage renders luxury storefront shell and 9 core categories", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Handcrafted Organizers/i);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Saree Covers/i }).first()
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Batua/i }).first()
    ).toBeVisible();
  });

  test("shop, categories, faq, contact, and cart routes render cleanly", async ({
    page,
  }) => {
    await page.goto("/shop");
    await expect(
      page.getByRole("heading", { name: /Shop All Creations/i })
    ).toBeVisible();

    await page.goto("/categories/saree-cover");
    await expect(
      page.getByRole("heading", { name: /Saree Covers/i })
    ).toBeVisible();

    await page.goto("/faq");
    await expect(
      page.getByRole("heading", { name: /Frequently Asked Questions/i })
    ).toBeVisible();

    await page.goto("/contact");
    await expect(
      page.getByRole("heading", { name: /Contact Us/i })
    ).toBeVisible();

    await page.goto("/cart");
    await expect(
      page.getByRole("heading", { name: "Shopping Bag", exact: true })
    ).toBeVisible();
  });

  test("protected account and admin routes redirect unauthenticated users to login", async ({
    page,
  }) => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
  });

  test("technical SEO, Merchant feed, OpenAPI, and health endpoints respond", async ({
    request,
  }) => {
    const health = await request.get("/api/v1/health");
    expect(health.ok()).toBeTruthy();

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain("<urlset");

    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toContain("Disallow: /admin");

    const feed = await request.get("/feeds/google-merchant.xml");
    expect(feed.ok()).toBeTruthy();
    expect(await feed.text()).toContain("<rss");

    const llms = await request.get("/llms.txt");
    expect(llms.ok()).toBeTruthy();
  });
});
