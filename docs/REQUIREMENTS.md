# Project Requirements Document (PRD)

## 1. Executive Summary

Build a production-ready, custom-owned modular monolithic e-commerce platform for an Indian physical-product retail brand specializing in handcrafted organizers, ethnic packaging, gifting boxes, and novelty accessories.

**Initial Product Lines Identified by Owner:**
1. Saree Cover
2. Men's Shirt Cover
3. Blouse Cover
4. Pooja Bag
5. Batua (Traditional Potli / Drawstring Pouch)
6. Shoe Cover
7. Jewellery Box
8. Gift Box
9. Embroidery Pouch

**Design Reference:** Luxury editorial retail aesthetic inspired by `https://www.swarovski.com/en-IN` — crisp white/alabaster surfaces, deep obsidian typography, refined champagne-gold and crystal-neutral accents, spacious gallery framing, and editorial storytelling without visual clutter.

---

## 2. Business & Market Parameters

| Parameter | Configuration / Status |
|---|---|
| Target Market (Initial) | India (designed for future multi-currency/international expansion) |
| Currency | `INR` (stored internally as integer **paise**, 1 INR = 100 paise) |
| Business Display Timezone | `Asia/Kolkata` (timestamps stored in UTC in database) |
| Brand Name | **Pending owner confirmation** (configurable via `StoreSettings`) |
| Legal Entity & Business Address | **Pending owner confirmation** (configurable via `StoreSettings`) |
| WhatsApp Business Number | **Pending owner confirmation** (configurable via `StoreSettings` / env) |
| Payment Gateway | Razorpay (Test mode initially; live only after owner approval) |
| Cash on Delivery (COD) | Disabled by default; explicitly configurable in `StoreSettings` |
| Shipping Coverage | Configurable pincode/zone rules + Shiprocket adapter + manual fulfilment |
| Product Catalogue & Photography | To be supplied/managed by owner via Admin Dashboard |

> **Strict Data Integrity Rule:** No fake testimonials, fabricated ratings, invented prices, or hardcoded business legal details will be seeded into production. Development seeds will be strictly marked dev-only.

---

## 3. User Personas & Roles (RBAC)

| Role | Scope & Capabilities |
|---|---|
| `SUPER_ADMIN` | Full platform ownership: store settings, payment/tax config, admin/staff role management, audit logs, all catalogue/order/content operations |
| `ADMIN` | Catalogue, categories, inventory, orders, refunds, coupons, customers, content/CMS, analytics; restricted from modifying `SUPER_ADMIN` accounts or secret settings |
| `STAFF` | Day-to-day operations: order fulfilment, shipment tracking, inventory viewing/adjustments (per granular permissions), customer enquiries |
| `CUSTOMER` | Storefront browsing, cart, checkout, order history, shipment tracking, address book, wishlist, profile, product reviews (verified buyers) |

Granular permissions (`role_permissions`) govern sensitive actions (e.g., `orders:refund`, `settings:payments`, `users:manage_roles`, `inventory:adjust`).

---

## 4. Functional Requirements

### 4.1 Customer-Facing Storefront
1. **Homepage**: Manageable sections — announcement bar, responsive header (logo, mega-nav, search, account, wishlist, cart), editorial hero, featured categories, featured/best-seller/new-arrival grids, promotional banners, brand story, customer value propositions, real-data-only testimonials, FAQ preview, newsletter signup (when configured), footer with legal links, floating WhatsApp chat.
2. **Shop & Category Pages**: Database-driven product grid, category/price filtering, sorting, search, pagination, empty/loading states, breadcrumbs, SEO metadata.
3. **Product Detail Page (PDP)**: Multi-image gallery, title, SKU, description, INR price & MRP/discount calculation, live stock status, variant selector, quantity selector, add-to-cart, wishlist toggle, specifications table, shipping & return summary, verified product reviews, related products, product-specific WhatsApp enquiry button (prefilled with product name + URL).
4. **Shopping Cart**: Persistent DB-backed cart (supporting guest session cart merge on login), item quantity updates, removal, coupon code input, server-side price/stock revalidation.
5. **Checkout**: Customer contact & address form with pincode validation, shipping fee calculation, order summary, coupon validation, Razorpay Standard Checkout, optional COD (only when enabled in `StoreSettings`). **All prices, discounts, taxes, and totals computed strictly on the server.**
6. **Customer Account**: Profile management, multi-address book, order history & detail views, payment status, shipment tracking timeline, wishlist, session logout.
7. **Informational & Legal Pages**: About, Contact (persisted `ContactEnquiry`), FAQ, Privacy Policy, Terms & Conditions, Shipping Policy, Cancellation Policy, Return & Refund Policy — all owner-editable via CMS (`Page` & `FAQ`).

### 4.2 Admin Control Centre (`/admin`)
1. **Analytics Overview**: Live SQL/Prisma aggregations — total orders, revenue (total/today/monthly), order status breakdown, customer count, low-stock alerts, top-selling products, recent transactions, sales time-series.
2. **Product & Variant Management**: Full CRUD, slug/SKU management, category assignment, multi-image gallery with Cloudinary upload & ordering, variants (size/color/fabric/pack) with variant-level SKU & stock, weight/dimensions, status (`DRAFT`, `ACTIVE`, `ARCHIVED`), featured flag, SEO fields, specifications JSON.
3. **Category Management**: Hierarchical categories (parent/subcategory), image, description, slug, SEO metadata, active toggle, safe delete checks.
4. **Inventory Management**: Current, reserved, and available stock; low-stock thresholds; manual stock adjustments with reason codes; immutable `InventoryTransaction` ledger; TTL-based `StockReservation` to prevent overselling; automatic restoration on eligible cancellation/payment expiry.
5. **Order & Fulfilment Management**: Validated order state machine (`PENDING` → `CONFIRMED` → `PROCESSING` → `SHIPPED` → `OUT_FOR_DELIVERY` → `DELIVERED` / `CANCELLED` / `RETURNED`), internal notes, manual or Shiprocket shipment creation, tracking numbers, cancellation & refund workflows.
6. **Payment Management**: Read-only verified Razorpay ledger (internal order ID, Razorpay order/payment IDs, method, status, timestamps, refunds). **No manual "mark as paid" without verified gateway proof.**
7. **Customer Management**: Profiles, addresses, order history, LTV/total spending, account status.
8. **Coupon & Promotion Management**: Percentage/fixed discounts, expiry, global/per-user usage limits, minimum order value, product/category scoping, first-order restriction, active toggle.
9. **Content & SEO Management**: Homepage banners/sections, static pages, FAQs, blog posts/categories/authors, SEO overrides.
10. **Store Settings & RBAC**: Brand identity, business contact, WhatsApp config, shipping/tax rules, payment/COD toggles, notification toggles, social links, staff/admin role assignment, immutable `AuditLog`.

### 4.3 External Integrations (Isolated Modules)
- **Payments (Razorpay)**: Orders API, Standard Checkout, HMAC-SHA256 payment & webhook signature verification, idempotent webhook processing (`payment.captured`, `payment.failed`, `order.paid`, refund events), reconciliation job.
- **WhatsApp (Click-to-Chat + Meta Cloud API)**: Floating storefront button + product enquiry links; backend Cloud API service with template messages, opt-in tracking, webhook verification, delivery status logging, transactional order/shipment notifications via Inngest.
- **Media (Cloudinary)**: Signed/server-validated uploads, MIME/size checks, responsive transformations.
- **Email (Resend)**: Transactional verification, password reset, order confirmation, payment receipt, shipping updates via Inngest.
- **Shipping (Provider-Independent + Shiprocket Adapter)**: Serviceability/pincode checks, rate calculation, shipment creation, label generation, tracking webhooks, manual fallback.
- **Background Jobs (Inngest)**: Async notifications, stock reservation expiry cleanup, payment reconciliation, low-stock alerts.
- **Cache & Rate Limiting (Upstash Redis)**: API/auth/checkout rate limits, safe read caching.
- **Observability (Sentry)**: Error tracking, structured logging, integration health.

---

## 5. Non-Functional Requirements

- **Security**: Server-enforced RBAC, Zod validation, CSRF/XSS/SQLi protection, secure HttpOnly cookies, HMAC webhook verification, rate limiting, audit trails, zero client-exposed secrets.
- **Performance**: SSR/ISR where suitable, optimized Cloudinary `next/image`, indexed PostgreSQL queries, pagination, target strong Core Web Vitals.
- **Accessibility**: WCAG 2.1 AA alignment, semantic HTML, keyboard navigation, `prefers-reduced-motion` support, automated `axe-core` checks.
- **SEO / AEO / GEO**: Dynamic metadata, canonicals, XML sitemap, `robots.txt`, Schema.org JSON-LD (`Product`, `Offer`, `Organization`, `WebSite`, `BreadcrumbList`, `FAQPage`), optional `llms.txt`, Google Merchant Center XML feed.

---

## 6. Missing Business Information (Owner Input Needed Before Launch)

1. Final brand name, tagline, and logo assets
2. Registered business legal name, GSTIN (if applicable), and warehouse/return address
3. Business contact email and support phone number
4. WhatsApp Business phone number and Meta Cloud API credentials + approved templates
5. Razorpay merchant account keys (test & later live)
6. Product catalogue details (exact variants, dimensions, weights, HSN codes, prices, photography)
7. Shipping coverage zones, free-shipping threshold, flat/weight-based rates, Shiprocket account (if used)
8. Finalized legal policy texts (Privacy, Terms, Shipping, Cancellation, Return & Refund)
9. Custom domain name (e.g., `www.yourbrand.com`) and DNS access
