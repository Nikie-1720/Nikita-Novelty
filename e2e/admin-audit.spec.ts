import { expect, test, type BrowserContext } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const RUN_ID = `${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
const TEMP_ADMIN_EMAIL = `admin_audit_${RUN_ID}@example.com`;
const TEMP_PASS = "AdminAudit#2026!";

test.describe.serial("Admin Dashboard & Control Centre Full Audit", () => {
  let adminStorageState: Awaited<ReturnType<BrowserContext["storageState"]>>;

  test.beforeAll(async ({ browser, request }) => {
    const signup = await request.post("/api/auth/sign-up/email", {
      data: {
        name: "Temp Admin Audit",
        email: TEMP_ADMIN_EMAIL,
        password: TEMP_PASS,
      },
    });
    expect(signup.ok()).toBeTruthy();

    const superAdminRole = await prisma.role.findUnique({
      where: { code: "SUPER_ADMIN" },
    });
    if (!superAdminRole) {
      throw new Error("Expected SUPER_ADMIN role in database");
    }

    await prisma.user.update({
      where: { email: TEMP_ADMIN_EMAIL },
      data: {
        roleId: superAdminRole.id,
        roleCode: "SUPER_ADMIN",
        isActive: true,
      },
    });

    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto("/login");
    await page.fill("#login-email", TEMP_ADMIN_EMAIL);
    await page.fill("#login-password", TEMP_PASS);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/account|\/admin/, { timeout: 30000 });
    adminStorageState = await ctx.storageState();
    await ctx.close();
  });

  test.afterAll(async () => {
    const tempUser = await prisma.user.findUnique({
      where: { email: TEMP_ADMIN_EMAIL },
      include: { customerProfile: true },
    });

    if (tempUser) {
      if (tempUser.customerProfile) {
        await prisma.customerProfile.delete({
          where: { id: tempUser.customerProfile.id },
        });
      }
      await prisma.session.deleteMany({ where: { userId: tempUser.id } });
      await prisma.account.deleteMany({ where: { userId: tempUser.id } });
      await prisma.user.delete({ where: { id: tempUser.id } });
    }

    await prisma.$disconnect();
  });

  test("all admin UI pages render with PostgreSQL data and zero runtime or overflow errors", async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const ctx = await browser.newContext({
      viewport: { width: 1366, height: 900 },
      storageState: adminStorageState,
    });
    const page = await ctx.newPage();

    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const badResponses: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("response", (res) => {
      if (res.status() >= 500) {
        badResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    const adminRoutes = [
      "/admin",
      "/admin/orders",
      "/admin/products",
      "/admin/products/new",
      "/admin/categories",
      "/admin/inventory",
      "/admin/payments",
      "/admin/customers",
      "/admin/coupons",
      "/admin/content",
      "/admin/enquiries",
      "/admin/whatsapp",
      "/admin/settings",
      "/admin/users",
      "/admin/audit-logs",
    ];

    const [firstProduct, firstOrder, firstCustomer] = await Promise.all([
      prisma.product.findFirst({ select: { id: true } }),
      prisma.order.findFirst({ select: { id: true } }),
      prisma.customerProfile.findFirst({ select: { id: true } }),
    ]);
    if (firstProduct) adminRoutes.push(`/admin/products/${firstProduct.id}`);
    if (firstOrder) adminRoutes.push(`/admin/orders/${firstOrder.id}`);
    if (firstCustomer) adminRoutes.push(`/admin/customers/${firstCustomer.id}`);

    for (const route of adminRoutes) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `Route ${route} HTTP status`).toBeLessThan(400);
      await expect(page, `Route ${route} should stay in /admin`).toHaveURL(
        new RegExp(route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      );
      await expect(
        page.locator("h1").first(),
        `Route ${route} missing visible h1`
      ).toBeVisible({ timeout: 15000 });

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(overflow, `Desktop horizontal overflow on ${route}`).toBe(false);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    for (const mobileRoute of ["/admin", "/admin/orders", "/admin/whatsapp"]) {
      await page.goto(mobileRoute, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1").first()).toBeVisible({ timeout: 15000 });
      const mobileOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(
        mobileOverflow,
        `Mobile horizontal overflow on ${mobileRoute}`
      ).toBe(false);
    }

    expect(pageErrors, `Page errors: ${pageErrors.join(" | ")}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(badResponses, `5xx responses: ${badResponses.join(" | ")}`).toEqual([]);

    await ctx.close();
  });

  test("all admin GET API routes respond 200 with valid JSON envelopes", async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const ctx = await browser.newContext({ storageState: adminStorageState });
    const page = await ctx.newPage();

    const adminApiRoutes = [
      "/api/v1/admin/analytics/overview",
      "/api/v1/admin/orders",
      "/api/v1/admin/products",
      "/api/v1/admin/categories",
      "/api/v1/admin/inventory",
      "/api/v1/admin/payments",
      "/api/v1/admin/customers",
      "/api/v1/admin/coupons",
      "/api/v1/admin/content",
      "/api/v1/admin/enquiries",
      "/api/v1/admin/whatsapp",
      "/api/v1/admin/settings",
      "/api/v1/admin/users",
      "/api/v1/admin/audit-logs",
    ];

    for (const apiRoute of adminApiRoutes) {
      const apiRes = await page.request.get(apiRoute);
      expect(apiRes.status(), `API ${apiRoute} should return 200`).toBe(200);
      const body = await apiRes.json();
      expect(body.success, `API ${apiRoute} should succeed`).toBe(true);
    }

    await ctx.close();
  });
});
