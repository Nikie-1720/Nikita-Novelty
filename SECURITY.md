# Security Policy & Controls

For detailed security architecture, see [docs/SECURITY.md](docs/SECURITY.md).

## Core Security Guarantees
- **Server-Side Pricing & Inventory:** Browser totals, discounts, and order statuses are never trusted. Checkout validates and reserves stock transactionally in PostgreSQL (`SELECT ... FOR UPDATE`).
- **Authentication & RBAC:** Database-backed sessions via Better Auth with `HttpOnly`, `SameSite=Lax`, `Secure` cookies and server-enforced `SUPER_ADMIN` / `ADMIN` / `STAFF` / `CUSTOMER` permissions.
- **Webhook & Payment Integrity:** Razorpay callbacks and webhooks, Meta WhatsApp webhooks, and Shiprocket webhooks are verified via constant-time (`crypto.timingSafeEqual`) signatures and deduplicated idempotently.
- **Rate Limiting & Headers:** Upstash Redis sliding-window rate limits on checkout, payment verification, and enquiry endpoints, plus strict HTTP security headers in `next.config.ts`.
- **Upload Validation:** Cloudinary upload signing enforces `image/jpeg`, `image/png`, `image/webp`, and `image/avif` MIME types and a 5 MB file size cap.

## Reporting Security Issues
Do not commit secrets or expose vulnerability details in public issues. Rotate any exposed credential immediately and contact the platform owner directly.
