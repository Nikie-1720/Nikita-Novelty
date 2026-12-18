# Razorpay Payment Architecture

## 1. Module Isolation

All Razorpay communication and cryptography is isolated strictly inside:
- `src/integrations/razorpay/razorpay-crypto.ts` (constant-time HMAC-SHA256 verification)
- `src/integrations/razorpay/razorpay-client.ts` (`server-only` REST adapter)
- `src/modules/payments/payments.service.ts` (transactionally binds payments, inventory capture, webhooks, refunds, and reconciliation)

Secrets (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) are read only on the server and never exposed in client bundles.

## 2. Payment Flow & Idempotency

1. **Checkout (`POST /api/v1/checkout`):** Server recalculates cart/coupons/shipping, acquires 15-minute `StockReservation` locks, creates `Order` (`PENDING_PAYMENT`) + `Payment` (`CREATED`), and calls Razorpay Orders API (`/v1/orders`) in `INR` paise.
2. **Standard Checkout:** Browser loads `https://checkout.razorpay.com/v1/checkout.js` with public `keyId` and `razorpayOrderId`.
3. **Callback Verification (`POST /api/v1/payments/razorpay/verify`):**
   - Validates HMAC-SHA256(`razorpay_order_id + "|" + razorpay_payment_id`, `RAZORPAY_KEY_SECRET`).
   - Fetches authoritative payment state from Razorpay (`/v1/payments/:id`) verifying `order_id`, `currency === "INR"`, `amount === payment.amountPaise`, and `status` (`captured`/`authorized`).
   - Commits `StockReservation` (`ACTIVE` → `COMMITTED`), deducts `onHand`, marks `Payment` `CAPTURED`, transitions `Order` to `CONFIRMED`, and clears the cart inside a single PostgreSQL transaction.
4. **Signed Webhooks (`POST /api/webhooks/razorpay`):**
   - Verifies `X-Razorpay-Signature` on raw unparsed request body.
   - Deduplicates via `PaymentEvent.externalEventId` unique constraint.
   - Handles `payment.captured`, `order.paid`, `payment.failed` (releases reserved inventory), `refund.processed`, and `refund.failed`.
5. **Refunds (`POST /api/v1/admin/orders/[id]/refund`):** Requires `orders:refund` permission, checks remaining refundable balance, calls Razorpay Refund API, records `Refund` + `AuditLog`.
6. **Reconciliation:** `reconcilePendingRazorpayPayments()` checks stale `CREATED` payments against Razorpay Orders API.

## 3. Environment Mode

Start in **Test Mode** (`rzp_test_*`). Never switch to live keys (`rzp_live_*`) without explicit owner approval and completed staging verification.
