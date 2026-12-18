import { expect, test, type BrowserContext } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();
const RUN_ID = `${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
const CUSTOMER_EMAIL = `audit_cust_${RUN_ID}@example.com`;
const CUSTOMER2_EMAIL = `audit_cust2_${RUN_ID}@example.com`;
const ADMIN_EMAIL = `audit_admin_${RUN_ID}@example.com`;
const TEST_PASS = "AuditPass#2026!";

const TEST_PRODUCT_SLUG = `audit-e2e-potli-${RUN_ID}`;
const TEST_BASE_SKU = `AUD-${RUN_ID.toUpperCase()}`;
const TEST_COUPON_CODE = `AUDIT10${RUN_ID.replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 6)}`;

let testProductId = "";
let testVariantAId = "";
let testVariantBId = "";
let testCouponId = "";
let potliCategoryId = "";
let customerStorageState: Awaited<ReturnType<BrowserContext["storageState"]>>;
let customer2StorageState: Awaited<ReturnType<BrowserContext["storageState"]>>;

test.describe.serial("Full E-Commerce QA, Security, Flow & Responsive Audit", () => {
  test.beforeAll(async () => {
    const potliCat = await prisma.category.findUnique({
      where: { slug: "potli-bag" },
    });
    if (!potliCat) {
      throw new Error("Expected potli-bag category in database");
    }
    potliCategoryId = potliCat.id;

    const prod = await prisma.product.create({
      data: {
        name: `Audit Test Floral Potli ${RUN_ID}`,
        slug: TEST_PRODUCT_SLUG,
        baseSku: TEST_BASE_SKU,
        shortDescription: "Isolated automated QA test potli item.",
        description: "Temporary automated audit fixture product.",
        status: "ACTIVE",
        isFeatured: false,
        categories: {
          create: { categoryId: potliCategoryId, isPrimary: true },
        },
        images: {
          create: [
            {
              url: "/catalogue/potli-d1-rani-pink.jpg",
              altText: "Audit Potli Rani Pink",
              isPrimary: true,
              sortOrder: 0,
            },
            {
              url: "/catalogue/potli-d1-sky-blue.jpg",
              altText: "Audit Potli Sky Blue",
              isPrimary: false,
              sortOrder: 1,
            },
          ],
        },
      },
    });
    testProductId = prod.id;

    const varA = await prisma.productVariant.create({
      data: {
        productId: prod.id,
        sku: `${TEST_BASE_SKU}-PNK`,
        title: "Free Size / Rani Pink",
        attributes: { size: "Free Size", color: "Rani Pink" },
        pricePaise: 20000,
        mrpPaise: 30000,
        isDefault: true,
        isActive: true,
        sortOrder: 0,
      },
    });
    const varB = await prisma.productVariant.create({
      data: {
        productId: prod.id,
        sku: `${TEST_BASE_SKU}-BLU`,
        title: "Free Size / Sky Blue",
        attributes: { size: "Free Size", color: "Sky Blue" },
        pricePaise: 35000,
        mrpPaise: 45000,
        isDefault: false,
        isActive: true,
        sortOrder: 1,
      },
    });
    testVariantAId = varA.id;
    testVariantBId = varB.id;

    const prodImgs = await prisma.productImage.findMany({
      where: { productId: prod.id },
      orderBy: { sortOrder: "asc" },
    });
    if (prodImgs[0]) {
      await prisma.productImage.update({
        where: { id: prodImgs[0].id },
        data: { variantId: varA.id },
      });
    }
    if (prodImgs[1]) {
      await prisma.productImage.update({
        where: { id: prodImgs[1].id },
        data: { variantId: varB.id },
      });
    }

    await prisma.inventory.createMany({
      data: [
        { variantId: varA.id, onHand: 5, reserved: 0, lowStockThreshold: 2 },
        { variantId: varB.id, onHand: 4, reserved: 0, lowStockThreshold: 2 },
      ],
    });

    const coupon = await prisma.coupon.create({
      data: {
        code: TEST_COUPON_CODE,
        description: "E2E audit 10% coupon",
        discountType: "PERCENTAGE",
        discountValue: 10,
        maxDiscountPaise: 50000,
        minOrderPaise: 10000,
        usageLimitGlobal: 100,
        usageLimitPerCustomer: 10,
        firstOrderOnly: false,
        isActive: true,
      },
    });
    testCouponId = coupon.id;
  });

  test.afterAll(async () => {
    const testUsers = await prisma.user.findMany({
      where: { email: { in: [CUSTOMER_EMAIL, CUSTOMER2_EMAIL, ADMIN_EMAIL] } },
      include: { customerProfile: true },
    });
    const userIds = testUsers.map((u) => u.id);
    const profileIds = testUsers
      .map((u) => u.customerProfile?.id)
      .filter((x): x is string => Boolean(x));

    const testOrders = await prisma.order.findMany({
      where: {
        OR: [
          ...(profileIds.length > 0 ? [{ customerId: { in: profileIds } }] : []),
          { guestEmail: { in: [CUSTOMER_EMAIL, CUSTOMER2_EMAIL] } },
          { items: { some: { productId: testProductId } } },
        ],
      },
      select: { id: true, orderNumber: true },
    });

    for (const o of testOrders) {
      const pdfFile = path.join(process.cwd(), "storage", "bills", `${o.orderNumber}.pdf`);
      const jsonFile = path.join(process.cwd(), "storage", "bills", `${o.orderNumber}.json`);
      if (fs.existsSync(pdfFile)) fs.unlinkSync(pdfFile);
      if (fs.existsSync(jsonFile)) fs.unlinkSync(jsonFile);
    }

    const orderIds = testOrders.map((o) => o.id);
    if (orderIds.length > 0) {
      await prisma.stockReservation.deleteMany({ where: { orderId: { in: orderIds } } });
      await prisma.notification.deleteMany({ where: { orderId: { in: orderIds } } });
      await prisma.couponRedemption.deleteMany({ where: { orderId: { in: orderIds } } });
      await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
    }

    if (userIds.length > 0) {
      await prisma.auditLog.deleteMany({ where: { actorUserId: { in: userIds } } });
    }
    if (testCouponId) {
      await prisma.coupon.deleteMany({ where: { id: testCouponId } });
    }
    if (testProductId) {
      await prisma.product.deleteMany({ where: { id: testProductId } });
    }
    if (userIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }

    await prisma.$disconnect();
  });

  test("1. Customer registration, login, open-redirect guard & session persistence", async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto("/register");
    await page.fill("#register-name", "Audit Shopper One");
    await page.fill("#register-email", CUSTOMER_EMAIL);
    await page.fill("#register-password", TEST_PASS);
    await page.fill("#register-confirm", TEST_PASS);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/account/, { timeout: 30000 });

    await page.reload();
    await expect(page).toHaveURL(/\/account/, { timeout: 15000 });
    customerStorageState = await context.storageState();

    // Register secondary customer for IDOR tests in another context
    const ctx2 = await browser.newContext();
    const page2 = await ctx2.newPage();
    await page2.goto("/register");
    await page2.fill("#register-name", "Audit Shopper Two");
    await page2.fill("#register-email", CUSTOMER2_EMAIL);
    await page2.fill("#register-password", TEST_PASS);
    await page2.fill("#register-confirm", TEST_PASS);
    await page2.click('button[type="submit"]');
    await expect(page2).toHaveURL(/\/account/, { timeout: 30000 });
    customer2StorageState = await ctx2.storageState();
    await ctx2.close();

    // Register admin user via UI then promote in isolated test DB teardown scope
    const adminCtx = await browser.newContext();
    const adminPage = await adminCtx.newPage();
    await adminPage.goto("/register");
    await adminPage.fill("#register-name", "Audit Admin");
    await adminPage.fill("#register-email", ADMIN_EMAIL);
    await adminPage.fill("#register-password", TEST_PASS);
    await adminPage.fill("#register-confirm", TEST_PASS);
    await adminPage.click('button[type="submit"]');
    await expect(adminPage).toHaveURL(/\/account/, { timeout: 30000 });
    await prisma.user.update({
      where: { email: ADMIN_EMAIL },
      data: { roleCode: "ADMIN" },
    });
    await adminCtx.close();

    // Open-redirect guard check via fresh context signing in with evil redirect param
    const secCtx = await browser.newContext();
    const secPage = await secCtx.newPage();
    await secPage.goto("/login?redirect=https://evil.example/phish");
    await secPage.fill("#login-email", CUSTOMER_EMAIL);
    await secPage.fill("#login-password", TEST_PASS);
    await secPage.click('button[type="submit"]');
    await expect(secPage).toHaveURL(/\/account/, { timeout: 30000 });
    expect(secPage.url()).not.toContain("evil.example");
    await secCtx.close();
    await context.close();
  });

  test("2. Search, filtering, sorting & product variant switching", async ({
    page,
  }) => {
    // Variant SKU search & category query
    await page.goto(`/shop?q=${encodeURIComponent(TEST_BASE_SKU + "-BLU")}`);
    await expect(page.getByText(`Audit Test Floral Potli ${RUN_ID}`)).toBeVisible();

    await page.goto("/shop?q=Pouches");
    await expect(
      page.locator("main").getByRole("link", { name: /Pouch/i }).first()
    ).toBeVisible();

    // Price range & sorting
    await page.goto("/shop?minPriceRupees=200&maxPriceRupees=300&sort=price_asc");
    await expect(page.getByRole("heading", { name: /Shop All Creations/i })).toBeVisible();

    // Special character / no-result resilience
    await page.goto("/shop?q=%40%23%24%25%21nonexistent");
    await expect(page.getByText(/No products match your current selection/i)).toBeVisible();

    // Product variant switching updates SKU, price & WhatsApp link
    await page.goto(`/products/${TEST_PRODUCT_SLUG}`);
    await expect(page.getByText(`SKU: ${TEST_BASE_SKU}-PNK`)).toBeVisible();
    await page.getByRole("button", { name: "Sky Blue", exact: true }).click();
    await expect(page.getByText(`SKU: ${TEST_BASE_SKU}-BLU`)).toBeVisible();
    await expect(page.getByText("₹350").first()).toBeVisible();
    const waHref = await page
      .getByRole("link", { name: /Enquire on WhatsApp/i })
      .getAttribute("href");
    expect(waHref).toContain("wa.me/918452831800");
  });

  test("3. Customer cart, coupon, checkout (COD), PDF bill, price snapshot & cancellation", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      storageState: customerStorageState,
    });
    const page = await context.newPage();

    // Wishlist toggle & check
    await page.goto(`/products/${TEST_PRODUCT_SLUG}`);
    const wishBtn = page.getByRole("button", { name: /Add to wishlist|Saved to wishlist/i });
    await wishBtn.click();
    await expect(wishBtn).toHaveAttribute("aria-pressed", "true", { timeout: 15000 });
    await page.goto("/account/wishlist");
    await expect(page.getByText(`Audit Test Floral Potli ${RUN_ID}`)).toBeVisible({ timeout: 15000 });
    // Remove from wishlist via product page
    await page.goto(`/products/${TEST_PRODUCT_SLUG}`);
    await page.getByRole("button", { name: /Saved to wishlist/i }).click();
    await expect(
      page.getByRole("button", { name: /Add to wishlist/i })
    ).toHaveAttribute("aria-pressed", "false", { timeout: 15000 });

    // Add variant A (₹200) to bag
    await page.getByRole("button", { name: /Add to Bag/i }).click();
    await expect(
      page.getByText(/Added 1 × Free Size \/ Rani Pink/i)
    ).toBeVisible({ timeout: 15000 });

    await page.goto("/cart");
    await expect(
      page.getByText(`Audit Test Floral Potli ${RUN_ID}`)
    ).toBeVisible({ timeout: 15000 });

    // Increase qty to 2 -> ₹400
    await page
      .getByRole("button", { name: /Increase quantity/i })
      .first()
      .click();
    await expect(page.getByText("₹400").first()).toBeVisible({ timeout: 15000 });

    // Attempt excessive quantity (99 > Zod max 20 -> 400) AND overselling (10 > stock 5 -> 422)
    const cartState = await page.evaluate(async () => {
      const r = await fetch("/api/v1/cart");
      return r.json();
    });
    const itemId = cartState.data.items[0].id;
    const zodMaxRes = await page.evaluate(async (id) => {
      const r = await fetch(`/api/v1/cart/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: 99 }),
      });
      return r.status;
    }, itemId);
    expect(zodMaxRes).toBe(400);

    const overRes = await page.evaluate(async (id) => {
      const r = await fetch(`/api/v1/cart/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: 10 }),
      });
      return r.status;
    }, itemId);
    expect(overRes).toBe(422);

    // Apply ephemeral coupon AUDIT10 -> ₹40 discount -> ₹360 total
    await page.fill('input[placeholder*="coupon" i]', TEST_COUPON_CODE);
    await page.getByRole("button", { name: /Apply/i }).click();
    await expect(page.getByText("-₹40").first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("₹360").first()).toBeVisible({ timeout: 15000 });

    // Checkout with COD
    await page.goto("/checkout");
    await page.fill("#co-phone", "9820112233");
    await page.fill("#co-line1", "12 Kalbadevi Road");
    await page.fill("#co-city", "Mumbai");
    await page.fill("#co-state", "Maharashtra");
    await page.fill("#co-pincode", "400002");
    await page.locator('input[name="paymentMethod"][value="COD"]').check();
    await page
      .getByRole("button", { name: /Confirm Cash on Delivery Order/i })
      .click();

    await expect(page).toHaveURL(/\/checkout\/success\?order=ORD-/, {
      timeout: 60000,
    });
    const orderNumber = new URL(page.url()).searchParams.get("order")!;
    expect(orderNumber).toMatch(/^ORD-/);

    // Download server PDF bill & check %PDF header
    const billRes = await page.request.get(
      `/api/v1/orders/${encodeURIComponent(orderNumber)}/bill`
    );
    expect(billRes.status()).toBe(200);
    expect(billRes.headers()["content-type"]).toContain("application/pdf");
    const billBytes = await billRes.body();
    expect(billBytes.subarray(0, 5).toString("utf8")).toBe("%PDF-");

    // Verify stock deducted from 5 -> 3
    const invAfterOrder = await prisma.inventory.findUnique({
      where: { variantId: testVariantAId },
    });
    expect(invAfterOrder?.onHand).toBe(3);

    // Update variant price to ₹999 -> historical order must preserve ₹200 unit price
    await prisma.productVariant.update({
      where: { id: testVariantAId },
      data: { pricePaise: 99900 },
    });
    await page.goto(`/account/orders/${encodeURIComponent(orderNumber)}`);
    await expect(page.getByText("₹360").first()).toBeVisible({ timeout: 15000 });

    // Verify IDOR protection: Customer 2 CANNOT read or cancel Customer 1's order
    const ctx2 = await browser.newContext({
      storageState: customer2StorageState,
    });
    const page2 = await ctx2.newPage();

    const idorOrder = await page2.request.get(
      `/api/v1/account/orders/${encodeURIComponent(orderNumber)}`
    );
    expect(idorOrder.status()).toBe(404);
    const idorBill = await page2.request.get(
      `/api/v1/orders/${encodeURIComponent(orderNumber)}/bill`
    );
    expect(idorBill.status()).toBe(404);
    const idorCancel = await page2.request.post(
      `/api/v1/account/orders/${encodeURIComponent(orderNumber)}/cancel`,
      { data: { reason: "IDOR attempt" } }
    );
    expect(idorCancel.status()).toBe(404);
    await ctx2.close();

    // Customer 1 cancels their own order -> stock must restore 3 -> 5
    await page.getByRole("button", { name: /Cancel Order/i }).click();
    await expect(page.getByText("CANCELLED").first()).toBeVisible({
      timeout: 45000,
    });
    const invRestored = await prisma.inventory.findUnique({
      where: { variantId: testVariantAId },
    });
    expect(invRestored?.onHand).toBe(5);

    await context.close();
  });

  test("4. Security guards: RBAC, payment integrity, direct card rejection & webhooks", async ({
    browser,
    request,
  }) => {
    // Unauthenticated admin API call
    const unauthAdmin = await request.get("/api/v1/admin/orders");
    expect(unauthAdmin.status()).toBe(401);

    // Invalid webhook signatures
    const badRzpHook = await request.post("/api/webhooks/razorpay", {
      headers: { "x-razorpay-signature": "invalid-sig" },
      data: { event: "payment.captured" },
    });
    expect([401, 503]).toContain(badRzpHook.status());

    const badWaVerify = await request.get(
      "/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=123"
    );
    expect(badWaVerify.status()).toBe(403);

    // Authenticated customer blocked from Admin + blocked from faking CARD payment
    const ctx = await browser.newContext({
      storageState: customerStorageState,
    });
    const page = await ctx.newPage();

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/account/);

    const custAdminRes = await page.request.get("/api/v1/admin/orders");
    expect(custAdminRes.status()).toBe(403);

    // Empty UTR rejected & fake card capture rejected (using variantBId)
    const addRes = await page.request.post("/api/v1/cart/items", {
      data: { variantId: testVariantBId, quantity: 1 },
    });
    expect(addRes.ok()).toBeTruthy();

    const coRes = await page.request.post("/api/v1/checkout", {
      data: {
        recipientName: "Audit Buyer",
        email: CUSTOMER_EMAIL,
        phone: "9820112233",
        line1: "45 Marine Lines",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400002",
        paymentMethod: "UPI_QR",
        whatsappOptIn: true,
      },
    });
    expect(coRes.status()).toBe(201);
    const coJson = await coRes.json();
    const pendingOrderNum = coJson.data.orderNumber;

    // Empty UTR rejected with 400
    const badUtr = await page.request.post("/api/v1/payments/direct/confirm", {
      data: { orderNumber: pendingOrderNum, mode: "UPI_QR", utrReference: "" },
    });
    expect(badUtr.status()).toBe(400);

    // Unverified CARD capture rejected with 503 RAZORPAY_NOT_CONFIGURED
    const fakeCard = await page.request.post("/api/v1/payments/direct/confirm", {
      data: {
        orderNumber: pendingOrderNum,
        mode: "CARD",
        cardLast4: "4242",
        cardBrand: "Visa",
        cardHolderName: "Fraud Test",
      },
    });
    expect(fakeCard.status()).toBe(503);

    // Valid UTR -> CONFIRMED + AUTHORIZED (not CAPTURED) until Admin verifies
    const okUtr = await page.request.post("/api/v1/payments/direct/confirm", {
      data: {
        orderNumber: pendingOrderNum,
        mode: "UPI_QR",
        utrReference: "UTR4329182736",
      },
    });
    expect(okUtr.status()).toBe(200);
    const upiOrderInDb = await prisma.order.findUnique({
      where: { orderNumber: pendingOrderNum },
    });
    expect(upiOrderInDb?.status).toBe("CONFIRMED");
    expect(upiOrderInDb?.paymentStatus).toBe("AUTHORIZED");

    await ctx.close();

    // Admin signs in -> verifies payment AUTHORIZED -> CAPTURED, updates product, ships order
    const adminCtx = await browser.newContext();
    const adminPage = await adminCtx.newPage();
    await adminPage.goto("/login");
    await adminPage.fill("#login-email", ADMIN_EMAIL);
    await adminPage.fill("#login-password", TEST_PASS);
    await adminPage.click('button[type="submit"]');
    await expect(adminPage).toHaveURL(/\/account/, { timeout: 30000 });

    await adminPage.goto("/admin");
    await expect(adminPage.getByRole("heading", { name: /Overview|Dashboard/i })).toBeVisible({ timeout: 15000 });

    const adminOrderId = upiOrderInDb!.id;
    const verifyPay = await adminPage.request.post(
      `/api/v1/admin/orders/${adminOrderId}/verify-payment`,
      { data: { note: "Verified bank UTR" } }
    );
    expect(verifyPay.status()).toBe(200);
    const verifyJson = await verifyPay.json();
    expect(verifyJson.data.paymentStatus).toBe("CAPTURED");

    // Admin creates shipment -> SHIPPED
    const shipRes = await adminPage.request.post(
      `/api/v1/admin/orders/${adminOrderId}/shipments`,
      {
        data: {
          courierName: "Delhivery",
          awbCode: `AWB-${RUN_ID}`,
          markOrderShipped: true,
        },
      }
    );
    expect(shipRes.status()).toBe(201);

    // Admin updates isolated product without wiping variantId images
    const existingProd = await adminPage.request.get(
      `/api/v1/admin/products/${testProductId}`
    );
    expect(existingProd.ok()).toBeTruthy();
    const ep = (await existingProd.json()).data;

    const patchProd = await adminPage.request.patch(
      `/api/v1/admin/products/${testProductId}`,
      {
        data: {
          name: `${ep.name} Edited`,
          slug: ep.slug,
          baseSku: ep.baseSku,
          shortDescription: "Updated by admin E2E",
          description: ep.description ?? "Updated description",
          status: "ACTIVE",
          isFeatured: false,
          categoryIds: [potliCategoryId],
          specifications: [],
          variants: ep.variants.map((v: {
            id: string;
            sku: string;
            title: string;
            attributes: Record<string, string>;
            pricePaise: number;
            mrpPaise: number | null;
            isDefault: boolean;
            isActive: boolean;
            inventory?: { onHand: number; lowStockThreshold: number } | null;
          }) => ({
            id: v.id,
            sku: v.sku,
            title: v.title,
            attributes: v.attributes,
            pricePaise: v.pricePaise,
            mrpPaise: v.mrpPaise ?? undefined,
            initialStock: v.inventory?.onHand ?? 5,
            lowStockThreshold: v.inventory?.lowStockThreshold ?? 2,
            isDefault: v.isDefault,
            isActive: v.isActive,
          })),
          images: ep.images.map((im: {
            url: string;
            altText: string;
            isPrimary: boolean;
            sortOrder: number;
          }) => ({
            url: im.url,
            altText: im.altText,
            isPrimary: im.isPrimary,
            sortOrder: im.sortOrder,
          })),
        },
      }
    );
    expect(patchProd.ok()).toBeTruthy();
    const postImages = await prisma.productImage.findMany({
      where: { productId: testProductId },
    });
    expect(postImages.some((i) => i.variantId === testVariantBId)).toBe(true);

    await adminCtx.close();
  });

  test("5. Responsive matrix (320px to 1920px), zero console errors & brand/gift-box checks", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const viewports = [
      { width: 320, height: 640 },
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of ["/", "/shop", "/categories/gift-box", "/categories/potli-bag"]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `Horizontal overflow at ${vp.width}x${vp.height} on ${route}`).toBe(
          false
        );
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const brandLink = page.locator("header").getByRole("link", { name: "Nikita Novelty" });
    await expect(brandLink).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Gift Boxes/i }).first()
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
