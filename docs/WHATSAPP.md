# WhatsApp Integration Architecture

## 1. Two-Tier Integration

### A. Storefront Direct Click-to-Chat
- **Floating Button (`src/components/storefront/whatsapp-float.tsx`):** Reads `StoreSettings.whatsappNumber` (renders only when configured — never uses a hardcoded number).
- **Product-Specific Enquiry (`src/components/storefront/product-detail-client.tsx`):** Prefills the selected product name, variant, SKU, and canonical product URL.

### B. Meta WhatsApp Business Cloud API
- **Cryptography & Phone Normalization:** `src/integrations/whatsapp/whatsapp-crypto.ts`
- **Cloud API Adapter:** `src/integrations/whatsapp/whatsapp-client.ts` (`server-only`)
- **Notification Dispatcher & Webhook Processor:** `src/modules/notifications/notifications.service.ts`
- **Webhook Endpoint:** `GET/POST /api/webhooks/whatsapp` (`hub.verify_token` challenge + `X-Hub-Signature-256` HMAC verification)

## 2. Opt-In & Messaging Policy Compliance
- Transactional WhatsApp template notifications (`ORDER_CONFIRMED`, `PAYMENT_SUCCESSFUL`, `PAYMENT_FAILED`, `ORDER_SHIPPED`, `OUT_FOR_DELIVERY`, `ORDER_DELIVERED`, `ORDER_CANCELLED`, `REFUND_PROCESSED`) are sent **only** when `CustomerProfile.whatsappOptIn === true`.
- Promotional broadcasts are never sent without explicit marketing consent.
- Delivery status updates (`sent`, `delivered`, `read`, `failed`) update `Notification.status`.

## 3. Customer Support Routing & Scope Note
- Inbound WhatsApp messages update `WhatsAppConversation` (tracking the 24-hour customer service window `serviceWindowExpiresAt`) and create a `ContactEnquiry` visible in `/admin/enquiries`.
- **Documented Initial Scope Boundary:** A full real-time two-way WhatsApp live chat inbox UI inside `/admin` is intentionally outside Phase 12 initial release; support teams respond via the Meta WhatsApp Business App or phone/email listed on the routed enquiry.
