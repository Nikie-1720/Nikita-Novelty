# Testing & Quality Verification Strategy

## 1. Automated Test Layers

- **Unit & Component Tests (`pnpm test` — Vitest + Testing Library + `axe-core`):**
  - Currency & paise math (`src/lib/money.test.ts`)
  - RBAC role-permission matrix (`src/modules/auth/permissions.test.ts`)
  - Catalogue, customer, cart, checkout, admin, media, and payment Zod validation schemas
  - Coupon eligibility & discount calculator (`src/modules/promotions/coupon-calculator.test.ts`)
  - Order state machine & Indian shipping calculator (`src/modules/orders/order-state-machine.test.ts`, `shipping-calculator.test.ts`)
  - Razorpay & WhatsApp HMAC-SHA256 signature verification (`razorpay-crypto.test.ts`, `whatsapp-crypto.test.ts`)
  - Email HTML escaping, Google Merchant XML generation, and OpenAPI contract
  - Storefront UI rendering & `axe-core` accessibility checks (`product-card.test.tsx`, `product-detail-client.test.tsx`)
- **End-to-End Tests (`pnpm test:e2e` — Playwright):**
  - `e2e/smoke.spec.ts` covers homepage, shop, categories, FAQ, contact, cart, auth redirects from `/account` and `/admin`, `/sitemap.xml`, `/robots.txt`, `/feeds/google-merchant.xml`, `/llms.txt`, and `/api/v1/health`.

## 2. Running Playwright E2E Locally

1. Ensure `.env.local` has `DATABASE_URL` and `BETTER_AUTH_SECRET`, and run `pnpm db:migrate && pnpm db:seed`.
2. Install Playwright browser binaries once: `pnpm exec playwright install chromium`.
3. Run: `pnpm test:e2e`.

## 3. Production Release Checklist

- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` all exit 0.
- [ ] Playwright E2E suite passes against staging database.
- [ ] All owner legal policies (`privacy`, `terms`, `shipping`, `cancellation`, `refunds`) reviewed and published in `/admin/content`.
- [ ] `StoreSettings` updated with real brand name, business address, GSTIN (if applicable), support email, and WhatsApp number.
- [ ] At least one `SUPER_ADMIN` account provisioned and default dev seed checked.
- [ ] Razorpay Test Mode purchase + refund + webhook verified end-to-end before owner-approved switch to Live credentials.
