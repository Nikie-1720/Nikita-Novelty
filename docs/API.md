# API Planning Document

## 1. Conventions & Standards

- **Base Path**: `/api/v1` (except `/api/auth/[...all]`, `/api/webhooks/*`, and `/api/inngest`).
- **Validation**: Every request body, query parameter, and path parameter is validated via **Zod** schemas before invoking any service.
- **Response Envelope**:
  - Success: `{ "success": true, "data": <T>, "meta"?: { "page", "limit", "total" } }`
  - Error: `{ "success": false, "error": { "code": "<ERROR_CODE>", "message": "<Human-safe message>", "details"?: <Zod issues> } }`
- **Monetary Representation**: All API payloads exchange monetary amounts in **integer paise** (`amountPaise`) alongside optional formatted INR display strings if requested.
- **OpenAPI 3.1**: Generated automatically from Zod contracts (`@asteasolutions/zod-to-openapi`) and exposed only in non-production or authenticated admin mode at `/api/v1/openapi.json`.
- **Rate Limiting**: Upstash Redis sliding-window rate limits per IP / user ID on auth, checkout, enquiries, and webhooks.

---

## 2. Endpoint Inventory

### 2.1 Authentication (`/api/auth/[...all]`)
Managed by **Better Auth**:
- `POST /api/auth/sign-up/email` — Customer registration + triggers verification email
- `POST /api/auth/sign-in/email` — Sign in with session cookie
- `POST /api/auth/sign-out` — Session revocation
- `POST /api/auth/forget-password` — Password reset request (rate-limited)
- `POST /api/auth/reset-password` — Token verification & password update
- `GET /api/auth/get-session` — Current session & role resolution

### 2.2 Public Storefront APIs
| Method | Endpoint | Purpose | Rate Limit |
|---|---|---|---|
| `GET` | `/api/v1/health` | Liveness & DB readiness check (no secrets) | Standard |
| `GET` | `/api/v1/products` | Filterable, sortable, paginated active products | Public |
| `GET` | `/api/v1/products/[slug]` | Single product with variants, gallery, specs, approved reviews | Public |
| `GET` | `/api/v1/categories` | Active category tree | Public |
| `GET` | `/api/v1/shipping/check-pincode` | Pincode serviceability & estimated fee (`?pincode=400001&weightGrams=500`) | Public |
| `POST` | `/api/v1/enquiries` | Submit contact enquiry (`ContactEnquiry`) | Strict (5/min/IP) |

### 2.3 Cart & Wishlist APIs (Guest Cookie or Authenticated)
| Method | Endpoint | Purpose | Validation / Security |
|---|---|---|---|
| `GET` | `/api/v1/cart` | Fetch cart with live DB variant prices, stock, and totals | Server recalculates all totals |
| `POST` | `/api/v1/cart/items` | Add `{ variantId, quantity }` | Checks `availableStock >= qty` |
| `PATCH` | `/api/v1/cart/items/[itemId]` | Update item quantity | Checks `availableStock >= qty` |
| `DELETE` | `/api/v1/cart/items/[itemId]` | Remove cart item | Cart ownership check |
| `POST` | `/api/v1/cart/coupon` | Apply/validate coupon `{ code }` | Validates eligibility server-side |
| `DELETE` | `/api/v1/cart/coupon` | Remove applied coupon | Cart ownership check |
| `GET` | `/api/v1/wishlist` | Fetch customer wishlist | Auth required |
| `POST` | `/api/v1/wishlist/toggle` | Toggle `{ productId }` in wishlist | Auth required |

### 2.4 Checkout & Payments APIs
| Method | Endpoint | Purpose | Security & Idempotency |
|---|---|---|---|
| `POST` | `/api/v1/checkout` | Validate cart/address/coupon, reserve stock atomically, create `Order` + Razorpay Order | Idempotency-Key header; strict rate limit; server-only pricing |
| `POST` | `/api/v1/payments/razorpay/verify` | Verify `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` HMAC-SHA256 & confirm order | Server signature + Razorpay fetch verification |

### 2.5 Customer Account APIs (Auth: `CUSTOMER`+)
| Method | Endpoint | Purpose |
|---|---|---|
| `GET/PATCH` | `/api/v1/account/profile` | View/update name, phone, WhatsApp opt-in |
| `GET/POST` | `/api/v1/account/addresses` | List / create saved addresses |
| `PATCH/DELETE` | `/api/v1/account/addresses/[id]` | Update / delete own address |
| `GET` | `/api/v1/account/orders` | List customer's own orders |
| `GET` | `/api/v1/account/orders/[orderNumber]` | Order details, payment status, shipment tracking |
| `POST` | `/api/v1/account/orders/[orderNumber]/cancel` | Request cancellation (allowed only in pre-shipped states) |
| `POST` | `/api/v1/products/[slug]/reviews` | Submit verified-purchase review |

### 2.6 Admin APIs (`/api/v1/admin/*`, Server-Enforced RBAC + Audit Logged)
| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/admin/analytics/overview` | `analytics:read` | Live revenue, orders, low-stock, top products |
| `GET/POST` | `/api/v1/admin/products` | `products:read` / `products:write` | List/create products + variants |
| `PATCH/DELETE` | `/api/v1/admin/products/[id]` | `products:write` | Update/archive product |
| `POST` | `/api/v1/admin/media/sign-upload` | `media:write` | Generate signed Cloudinary upload params (MIME/size enforced) |
| `GET/POST/PATCH/DELETE` | `/api/v1/admin/categories` | `categories:write` | Category hierarchy CRUD |
| `GET/POST` | `/api/v1/admin/inventory` | `inventory:read` / `inventory:adjust` | Stock view + transactional adjustment |
| `GET` | `/api/v1/admin/orders` | `orders:read` | Paginated order list |
| `PATCH` | `/api/v1/admin/orders/[id]/status` | `orders:fulfil` | Validated state-machine transition + notes |
| `POST` | `/api/v1/admin/orders/[id]/shipments` | `orders:fulfil` | Create manual or Shiprocket shipment |
| `POST` | `/api/v1/admin/orders/[id]/refund` | `orders:refund` | Initiate Razorpay refund (never fakes status) |
| `GET` | `/api/v1/admin/payments` | `payments:read` | Read-only gateway payment & event logs |
| `GET` | `/api/v1/admin/customers` | `customers:read` | Customer directory & detail |
| `GET/POST/PATCH` | `/api/v1/admin/coupons` | `coupons:write` | Coupon lifecycle management |
| `GET/POST/PATCH` | `/api/v1/admin/content/*` | `content:write` | Pages, FAQs, blog posts, homepage config |
| `GET/PATCH` | `/api/v1/admin/settings` | `settings:write` (`SUPER_ADMIN`) | Store, shipping, tax, COD, WhatsApp settings |
| `GET/POST/PATCH` | `/api/v1/admin/users` | `users:manage` (`SUPER_ADMIN`) | Admin/staff roles & revocation |
| `GET` | `/api/v1/admin/audit-logs` | `audit:read` (`SUPER_ADMIN`) | Query immutable audit logs |

### 2.7 Webhooks & Background Workers
| Method | Endpoint | Verification |
|---|---|---|
| `POST` | `/api/webhooks/razorpay` | `X-Razorpay-Signature` HMAC-SHA256 verification against raw request body + `PaymentEvent.externalEventId` deduplication |
| `GET/POST` | `/api/webhooks/whatsapp` | `hub.verify_token` challenge (GET) + `X-Hub-Signature-256` HMAC-SHA256 verification (POST) |
| `POST` | `/api/webhooks/shiprocket` | Shared webhook token header verification |
| `GET/POST/PUT` | `/api/inngest` | Inngest signing key verification |
