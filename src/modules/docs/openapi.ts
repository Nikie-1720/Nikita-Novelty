/**
 * OpenAPI 3.1 contract summary for core platform endpoints.
 */
export function buildOpenApiDocument(baseUrl: string) {
  return {
    openapi: "3.1.0",
    info: {
      title: "Boutique E-Commerce Platform API",
      version: "1.0.0",
      description:
        "Modular monolithic commerce REST API (INR paise currency, Asia/Kolkata display timezone, Zod-validated payloads).",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/v1/health": {
        get: { summary: "Health and database readiness probe", responses: { "200": { description: "OK" } } },
      },
      "/api/v1/products": {
        get: {
          summary: "List active storefront products with filters and pagination",
          parameters: [
            { name: "category", in: "query", schema: { type: "string" } },
            { name: "q", in: "query", schema: { type: "string" } },
            { name: "minPriceRupees", in: "query", schema: { type: "number" } },
            { name: "maxPriceRupees", in: "query", schema: { type: "number" } },
            { name: "inStock", in: "query", schema: { type: "boolean" } },
            { name: "sort", in: "query", schema: { type: "string", enum: ["featured", "newest", "price_asc", "price_desc"] } },
            { name: "page", in: "query", schema: { type: "integer" } },
            { name: "limit", in: "query", schema: { type: "integer" } },
          ],
          responses: { "200": { description: "Paginated products" } },
        },
      },
      "/api/v1/products/{slug}": {
        get: { summary: "Get active product details by slug", responses: { "200": { description: "Product DTO" }, "404": { description: "Not found" } } },
      },
      "/api/v1/categories": {
        get: { summary: "List active categories with counts", responses: { "200": { description: "Categories" } } },
      },
      "/api/v1/cart": {
        get: { summary: "Get server-recalculated shopping bag", responses: { "200": { description: "Hydrated cart" } } },
      },
      "/api/v1/cart/items": {
        post: { summary: "Add variant to shopping bag", responses: { "201": { description: "Updated cart" } } },
      },
      "/api/v1/cart/coupon": {
        post: { summary: "Apply coupon code", responses: { "200": { description: "Updated cart" } } },
        delete: { summary: "Remove coupon code", responses: { "200": { description: "Updated cart" } } },
      },
      "/api/v1/shipping/check-pincode": {
        get: { summary: "Check Indian pincode serviceability and shipping rate", responses: { "200": { description: "Serviceability result" } } },
      },
      "/api/v1/checkout": {
        post: { summary: "Reserve stock transactionally and create order (+ Razorpay order if online)", responses: { "201": { description: "Created order" } } },
      },
      "/api/v1/payments/razorpay/verify": {
        post: { summary: "Verify Razorpay HMAC signature and capture payment", responses: { "200": { description: "Verified & captured" } } },
      },
      "/api/webhooks/razorpay": {
        post: { summary: "Signed Razorpay webhook receiver", responses: { "200": { description: "Processed" } } },
      },
      "/api/webhooks/whatsapp": {
        get: { summary: "Meta WhatsApp webhook challenge", responses: { "200": { description: "Challenge echoed" } } },
        post: { summary: "Signed Meta WhatsApp webhook receiver", responses: { "200": { description: "Processed" } } },
      },
      "/api/webhooks/shiprocket": {
        post: { summary: "Shiprocket tracking webhook receiver", responses: { "200": { description: "Processed" } } },
      },
      "/api/v1/admin/analytics/overview": {
        get: { summary: "Admin live revenue, order, and stock overview (RBAC)", responses: { "200": { description: "Overview metrics" } } },
      },
      "/api/v1/admin/products": {
        get: { summary: "Admin product list (RBAC)", responses: { "200": { description: "Products" } } },
        post: { summary: "Create product + variants + inventory (RBAC)", responses: { "201": { description: "Created" } } },
      },
      "/api/v1/admin/orders/{id}/refund": {
        post: { summary: "Initiate Razorpay refund (RBAC orders:refund)", responses: { "201": { description: "Refund created" } } },
      },
    },
  };
}
