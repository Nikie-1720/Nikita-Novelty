# Security Architecture

## 1. Security Posture & Principles

- **Zero Client Trust**: Prices, discounts, shipping fees, tax, stock availability, and order/payment statuses are computed and verified exclusively on the server.
- **Defense in Depth**: Cloudflare WAF/TLS edge + Next.js secure HTTP headers + Upstash Redis rate limiting + Zod input validation + Better Auth sessions + server-side RBAC + Prisma parameterized queries + PostgreSQL transactions.
- **Least Privilege**: Role-based access control (`SUPER_ADMIN`, `ADMIN`, `STAFF`, `CUSTOMER`) backed by granular permissions checked in every server action and API route handler.

---

## 2. Authentication & Session Security

- **Password Storage**: Strong adaptive hashing (Argon2id / scrypt via Better Auth).
- **Session Cookies**: `HttpOnly`, `Secure` (production), `SameSite=Lax`, signed session tokens stored in PostgreSQL `Session` table supporting instant server-side revocation (`revokedAt`).
- **Account Protection**: Rate-limited login, registration, and password-reset endpoints; time-limited single-use verification/reset tokens; no user enumeration in forgot-password responses.
- **Admin Access**: Admin routes (`/admin/**` and `/api/v1/admin/**`) enforce server-side session + role + permission checks on every request (never relying solely on middleware or UI hiding).

---

## 3. Payment & Webhook Integrity

- **Razorpay Secret Isolation**: `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` exist strictly in server-only modules (`import 'server-only'`). Never exposed in `NEXT_PUBLIC_*` variables.
- **Signature Verification**:
  - Checkout callback: Constant-time (`crypto.timingSafeEqual`) comparison of HMAC-SHA256(`razorpay_order_id + "|" + razorpay_payment_id`).
  - Webhooks: Constant-time HMAC-SHA256 verification of raw unparsed request body against `X-Razorpay-Signature` and `X-Hub-Signature-256` (WhatsApp).
- **Idempotency & Replay Prevention**: `PaymentEvent.externalEventId` unique constraint prevents duplicate processing of replayed webhooks; inventory deduction occurs inside an atomic DB transaction guarded by reservation status.
- **No PCI Storage**: Card numbers, CVVs, and UPI PINs never touch our servers.
- **No Unverified Paid Override**: Admin UI/API cannot mark a Razorpay order as paid without verified gateway proof.

---

## 4. Input Validation, XSS, SQLi & Upload Safety

- **SQL Injection**: All database operations use Prisma parameterized queries; any raw SQL locking queries use strictly tagged `Prisma.sql` templates.
- **XSS Prevention**: React auto-escaping, strict sanitization of any rich/Markdown CMS content before rendering, and Content-Security-Policy (CSP) headers.
- **File Uploads (Cloudinary)**:
  - Server-signed upload URLs only for authenticated authorized roles.
  - Strict allowlist of MIME types (`image/jpeg`, `image/png`, `image/webp`, `image/avif`) and max file size limits (e.g., 5 MB).
  - Verified image dimensions and sanitized filenames.

---

## 5. HTTP Security Headers (`next.config.ts`)

- `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options`: `nosniff`
- `X-Frame-Options`: `DENY`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: Restrict camera, microphone, geolocation
- `Content-Security-Policy`: Scoped strictly to self, Razorpay Checkout domains, Cloudinary image domains, and Sentry ingest.

---

## 6. Secrets, Audit Logging & Backups

- **Secrets Management**: Stored in environment variables (Vercel encrypted env vars for staging/prod; `.env.local` gitignored locally). Validated at boot via Zod (`src/lib/env.ts`).
- **Audit Logging**: All sensitive mutations (product/price edits, stock adjustments, order status changes, refunds, role updates, store settings) record `actorUserId`, `beforeState`, `afterState`, `ipAddress`, and UTC timestamp in `AuditLog`.
- **Database Backups**: Managed automated daily snapshots via Neon/Supabase point-in-time recovery (PITR) + documented pre-migration backup runbook.
