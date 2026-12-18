# System Architecture

## 1. Architectural Pattern: Modular Monolith

The platform is structured as a **single deployable Next.js (App Router) modular monolith** with strict internal module boundaries. Microservices are explicitly avoided to keep transactional integrity (PostgreSQL ACID across orders, payments, and inventory), type safety, and operational simplicity high.

### Five-Layer Separation

1. **Presentation Layer (`src/app`, `src/components`)**
   - Next.js App Router pages (Storefront, Account, Admin, Legal/Editorial).
   - Server Components for data-fetching and SEO metadata; Client Components strictly for interactive islands (cart drawer, variant picker, checkout trigger, admin forms).
   - Zero direct Prisma or secret-bearing SDK calls inside client components.
2. **API / Transport Layer (`src/app/api/**`, Server Actions)**
   - Thin HTTP handlers responsible solely for authentication/RBAC checks, rate limiting, Zod schema parsing, calling application services, and mapping typed results/errors to HTTP responses.
3. **Application / Business Logic Layer (`src/modules/<domain>/*.service.ts`)**
   - Independent domain modules:
     - `auth` (Better Auth configuration, session helpers, RBAC permission guards)
     - `catalogue` (products, variants, categories, images, specifications)
     - `inventory` (stock levels, reservations, transactional deduction/restoration, ledger)
     - `cart` (cart lifecycle, guest-to-user merge, server-side price/stock revalidation)
     - `promotions` (coupon validation, eligibility rules, redemption tracking)
     - `orders` (order creation, state machine transitions, snapshots, cancellation)
     - `payments` (checkout orchestration, signature verification, webhook reconciliation, refunds)
     - `shipping` (provider-independent interface, rate/pincode calculation, Shiprocket adapter, manual fulfilment)
     - `customers` (profiles, addresses, wishlist, enquiries, reviews)
     - `notifications` (WhatsApp Cloud API, click-to-chat builder, Resend email, opt-in & notification logs)
     - `content` (banners, homepage sections, pages, FAQs, blog posts, store settings)
     - `analytics` (live DB aggregations for admin dashboard)
     - `audit` (immutable audit trail writer)
     - `media` (Cloudinary upload signatures, asset validation)
4. **Data Access Layer (`src/lib/db.ts`, `prisma/schema.prisma`, repositories)**
   - Prisma ORM connected to managed PostgreSQL (Neon or Supabase).
   - Explicit `$transaction` boundaries for stock reservation, order creation, payment capture, and refunds.
5. **Integration & Background Processing Layer (`src/integrations/*`, `src/inngest/*`)**
   - Server-only adapters (`import 'server-only'`) isolating Razorpay, Meta WhatsApp Cloud API, Cloudinary, Resend, Shiprocket, and Upstash Redis.
   - Inngest event-driven workflows for retries, delayed reconciliation, reservation expiration, and async messaging.

---

## 2. Technology Stack

| Layer | Choice | Purpose |
|---|---|---|
| Framework | Next.js (App Router), React, TypeScript (strict) | Full-stack SSR/ISR storefront, admin, and APIs |
| Styling & UI | Tailwind CSS, shadcn/ui, Lucide React, Motion | Luxury editorial design system & accessible UI primitives |
| Validation | Zod | Input, env, webhook, and API contract validation |
| Database & ORM | PostgreSQL (Neon/Supabase) + Prisma ORM | Normalized relational persistence & ACID transactions |
| Authentication | Better Auth | Sessions, password hashing, email verification, reset, RBAC |
| Payments | Razorpay (Orders API, Standard Checkout, Webhooks) | INR payment processing, verification, refunds |
| Messaging | Meta WhatsApp Cloud API + Click-to-Chat + Resend | Transactional WhatsApp & email notifications |
| Media | Cloudinary | Signed uploads, MIME/size validation, responsive transforms |
| Background Jobs | Inngest | Reliable retries, webhooks fan-out, scheduled cleanup |
| Cache & Rate Limit | Upstash Redis | Sliding-window rate limiting, safe read caching |
| Testing | Vitest, Testing Library, Playwright, axe-core | Unit, integration, E2E, and accessibility testing |
| Monitoring & CI | Sentry, GitHub Actions, Vercel, Cloudflare | Error monitoring, CI gates, edge security, hosting |

---

## 3. Target Directory Structure

```text
src/
├── app/
│   ├── (storefront)/          # Public customer storefront routes
│   ├── (auth)/                # Login, register, forgot/reset password, verify
│   ├── account/               # Authenticated customer account routes
│   ├── admin/                 # Protected admin control centre
│   ├── api/
│   │   ├── auth/[...all]/     # Better Auth handler
│   │   ├── webhooks/          # Razorpay, WhatsApp, Shiprocket signed webhooks
│   │   ├── inngest/           # Inngest serve endpoint
│   │   └── v1/                # Versioned REST endpoints + OpenAPI spec
│   ├── sitemap.ts             # Dynamic XML sitemap
│   ├── robots.ts              # Robots directives
│   └── llms.ts                # Optional AI-readable catalogue summary
├── components/
│   ├── ui/                    # shadcn/ui primitives
│   ├── storefront/            # Header, footer, product cards, gallery, cart drawer
│   ├── admin/                 # Admin shell, tables, forms, charts
│   └── shared/                # Currency formatter, accessible modals, motion wrappers
├── modules/                   # Domain services & Zod schemas (no UI imports)
│   ├── auth/
│   ├── catalogue/
│   ├── inventory/
│   ├── cart/
│   ├── promotions/
│   ├── orders/
│   ├── payments/
│   ├── shipping/
│   ├── customers/
│   ├── notifications/
│   ├── content/
│   ├── analytics/
│   ├── audit/
│   └── media/
├── integrations/              # Server-only external SDK wrappers
│   ├── razorpay/
│   ├── whatsapp/
│   ├── resend/
│   ├── cloudinary/
│   ├── shiprocket/
│   └── redis/
├── inngest/                   # Background functions & event schemas
├── lib/                       # db.ts, env.ts, money.ts, logger.ts, errors.ts
└── test/                      # Unit & integration helpers
```

---

## 4. Critical Data Flows

### 4.1 Checkout & Payment Flow (Zero Trust on Client Totals)
1. Client submits shipping address, optional coupon code, and payment method (`RAZORPAY` or `COD` if enabled).
2. Server validates payload with Zod, authenticates user (or guest checkout session), and runs inside a PostgreSQL transaction:
   - Fetches authoritative `CartItem` rows + live `ProductVariant` prices.
   - Re-validates coupon rules (`Coupon` + `CouponRedemption`).
   - Computes shipping fee via `shipping.service` & StoreSettings.
   - Acquires `StockReservation` (with expiry TTL, e.g., 15 minutes) ensuring `available = onHand - reserved >= requestedQty` using row-level locking (`SELECT ... FOR UPDATE` or atomic conditional update).
   - Creates `Order` (`PENDING` / `AWAITING_PAYMENT`) with immutable `OrderItem` & `OrderAddress` snapshots.
3. For Razorpay: Server calls Razorpay Orders API (`amount` in paise, `currency: "INR"`, `receipt: order.orderNumber`), saves `Payment` (`CREATED`), and returns public Checkout options (`keyId`, `razorpayOrderId`, `amount`, `orderNumber`).
4. Customer completes Razorpay Standard Checkout.
5. Client posts `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` to `/api/v1/payments/razorpay/verify`.
6. Server verifies HMAC-SHA256 signature (`razorpay_order_id + "|" + razorpay_payment_id`), queries/confirms payment state, finalizes `StockReservation` → deducts `onHand` exactly once (idempotent via unique `providerEventId` / payment state check), transitions `Order` to `CONFIRMED`, and emits Inngest `order/confirmed` event.
7. Razorpay Webhooks (`/api/webhooks/razorpay`) act as authoritative backup & async handler for `payment.captured`, `payment.failed`, `order.paid`, and `refund.*`, deduplicated via `PaymentEvent.externalEventId`.

### 4.2 Inventory Reservation & Overselling Prevention
- `availableStock = onHand - reserved`
- Checkout creates `StockReservation` (`ACTIVE`, `expiresAt = now + 15m`) and increments `Inventory.reserved` atomically only when `onHand - reserved >= qty`.
- On payment capture: `StockReservation` becomes `COMMITTED`, `Inventory.reserved` decrements, `Inventory.onHand` decrements, and an `InventoryTransaction` (`SALE`) is logged.
- On payment failure, order cancellation before shipment, or scheduled Inngest expiry sweep: `StockReservation` becomes `RELEASED`, `Inventory.reserved` decrements, restoring sellable stock.

---

## 5. Design System Direction (Swarovski Reference Adaptation)

While keeping zero copied assets or brand marks from Swarovski, the storefront adopts its **editorial luxury retail grammar**:
- **Palette**: Pure Porcelain White (`#FFFFFF`), Soft Alabaster (`#FAF9F6`), Warm Silk (`#F3F1EC`), Deep Obsidian (`#111111`), Charcoal Muted (`#525252`), Champagne Brass (`#A68A56`), Subtle Hairline Border (`#E5E2DC`).
- **Typography**: Refined high-contrast serif (`Cormorant Garamond` / `Playfair Display`) for editorial headings paired with crisp geometric sans (`Plus Jakarta Sans` / `Inter`) for UI, pricing, and specs; tabular numerals (`tabular-nums`) for INR prices.
- **Layout**: Edge-to-edge full-bleed hero, clean 4-column desktop / 2-column mobile product grids with sharp/minimal border radii (`0px`–`4px`), uncluttered imagery, generous breathing room, and understated micro-transitions respecting `prefers-reduced-motion`.
