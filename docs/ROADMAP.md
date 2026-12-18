# Implementation Roadmap

## Phase Breakdown (Strict Incremental Delivery)

| Phase | Scope | Exit Criteria | Status |
|---|---|---|---|
| **Phase 1** | Discovery, Workspace Inspection, Architecture, ERD, Sitemap, API Plan, Security Architecture, Roadmap, Design System Prep | All Phase 1 docs approved & committed | **Completed** |
| **Phase 2** | Design System & Visual Language (tokens, typography, luxury editorial palette, core UI primitives, layout shells) | Design tokens + reusable components verified | **Completed** |
| **Phase 3** | Project Foundation (Next.js App Router, strict TS, Tailwind, shadcn/ui, Prisma + PostgreSQL, Better Auth, Vitest, Playwright, ESLint/Prettier) | App boots cleanly, lint/typecheck/test harness green | **Completed** |
| **Phase 4** | Storefront Shell & Public CMS Pages (Header, Mega-nav, Footer, Homepage sections, About, Contact, Legal templates, FAQ) | Responsive desktop/mobile storefront shell | **Completed** |
| **Phase 5** | Product Catalogue & Categories (Prisma catalogue models, `/shop`, `/categories/[slug]`, `/products/[slug]`, search, filters, pagination) | DB-driven catalogue browsing & filtering | **Completed** |
| **Phase 6** | Customer Accounts & Wishlist (Registration, login, password reset, profile, address book, wishlist, RBAC guards) | Auth flows + customer account E2E verified | **Completed** |
| **Phase 7** | Shopping Cart & Coupons (Persistent DB-backed cart, guest merge, server-side price/stock revalidation, coupon engine) | Cart + coupon unit/integration tests pass | **Completed** |
| **Phase 8** | Checkout & Transactional Inventory (StockReservation locking, overselling prevention, Order & OrderItem snapshots, optional COD toggle) | Concurrency/oversell tests pass | **Completed** |
| **Phase 9** | Admin Control Centre (Dashboard analytics, Product/Variant/Category CRUD, Cloudinary uploads, Inventory ledger, Coupons, CMS, Settings, RBAC, AuditLog) | Owner can manage entire store via `/admin` | **Completed** |
| **Phase 10** | Order & Fulfilment Management (Order state machine, cancellations, internal notes, admin order workflows) | State machine tests pass | **Completed** |
| **Phase 11** | Razorpay Payment Integration (Orders API, Standard Checkout, HMAC verification, webhooks, refunds, reconciliation Inngest job) | Razorpay test mode E2E & duplicate webhook tests pass | **Completed** |
| **Phase 12** | WhatsApp Integration & Automation (Floating click-to-chat + product enquiry, Meta Cloud API service, webhooks, opt-in, Inngest template jobs) | Click-to-chat & webhook/job tests pass | **Completed** |
| **Phase 13** | Transactional Email (Resend templates & Inngest delivery for auth, orders, receipts, shipping) | Email dispatch & retry tests pass | **Completed** |
| **Phase 14** | Shipping & Fulfilment Adapter (Provider-independent interface, pincode/rate service, Shiprocket adapter, manual fulfilment) | Pincode/rate & manual shipment tests pass | **Completed** |
| **Phase 15** | SEO, AEO, GEO & Merchant Center (Dynamic metadata, JSON-LD, sitemap.xml, robots.txt, llms.txt, Google Merchant XML feed) | Structured data & feed validation pass | **Completed** |
| **Phase 16** | Hardening, Accessibility & E2E Verification (axe-core, Playwright full purchase journey, rate limits, Sentry, `SECURITY.md`, release checklist) | All Vitest + Playwright + axe-core gates green | **Completed** |
| **Phase 17** | Production Deployment Readiness (Vercel/Neon/Cloudflare/DNS docs, `.env.example`, backup/rollback runbooks) | Staging verified; ready for owner prod cutover | **Completed (Ready for Owner Cutover)** |
