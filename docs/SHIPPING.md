# Shipping & Fulfilment Architecture

## 1. Provider-Independent Design

- **Adapter Interface:** `src/modules/shipping/shipping.types.ts` defines `ShippingProviderAdapter` (`checkServiceability`, `createShipment`, `cancelShipment`).
- **Shiprocket Adapter:** `src/integrations/shiprocket/shiprocket-client.ts` implements `ShippingProviderAdapter` using `SHIPROCKET_EMAIL` and `SHIPROCKET_PASSWORD`.
- **Service Layer:** `src/modules/shipping/shipping.service.ts` handles pincode serviceability/fee calculation (`GET /api/v1/shipping/check-pincode`) and carrier tracking webhooks (`POST /api/webhooks/shiprocket`).

## 2. Local Development & Manual Fulfilment

- Shiprocket credentials are **not required** for local development or initial launch.
- When Shiprocket is unconfigured, checkout uses `StoreSettings.flatShippingPaise` and `StoreSettings.freeShippingThresholdPaise`.
- Administrators can dispatch orders manually from `/admin/orders/[id]` by entering courier partner, AWB code, and optional tracking URL (`Shipment.provider = MANUAL`), which automatically advances eligible orders to `SHIPPED` and triggers customer shipping notifications.
