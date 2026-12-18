# Database Entity Relationship Design

## 1. Design Principles

- **Engine**: PostgreSQL (Neon or Supabase), accessed exclusively via Prisma ORM.
- **Identifiers**: UUID (`@default(uuid())`) for primary keys; human-readable sequential/formatted identifiers (`orderNumber`, `sku`) indexed as unique strings.
- **Monetary Values**: Stored strictly as **integer paise** (`Int`, e.g., ₹1,499.00 = `149900`). Never use floating-point types for currency.
- **Measurements**: `Decimal(10, 2)` for weights (grams/kg) and dimensions (cm).
- **Timestamps**: Stored in UTC (`DateTime @default(now())`), formatted to `Asia/Kolkata` in presentation layers.
- **Historical Snapshots**: `OrderItem` and `OrderAddress` copy product titles, SKUs, variant labels, unit prices, and addresses at order time so catalogue edits never mutate past orders.
- **Referential Integrity & Concurrency**: Strict foreign keys, composite unique constraints, B-tree indexes on filter/lookup columns, and ACID transactions for inventory and payment state transitions.

---

## 2. Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Account : links
    User ||--o| CustomerProfile : owns
    User ||--o{ AuditLog : performs
    Role ||--o{ User : assigns
    Role ||--o{ RolePermission : grants
    Permission ||--o{ RolePermission : included_in

    CustomerProfile ||--o{ Address : saves
    CustomerProfile ||--o{ Cart : owns
    CustomerProfile ||--o{ Wishlist : owns
    CustomerProfile ||--o{ Order : places
    CustomerProfile ||--o{ ProductReview : writes
    CustomerProfile ||--o{ CouponRedemption : redeems

    Category ||--o{ Category : parent_of
    Category ||--o{ ProductCategory : maps
    Product ||--o{ ProductCategory : belongs_to
    Product ||--o{ ProductVariant : has
    Product ||--o{ ProductImage : displays
    Product ||--o{ ProductReview : receives

    ProductVariant ||--|| Inventory : tracks
    Inventory ||--o{ InventoryTransaction : logs
    Inventory ||--o{ StockReservation : reserves

    Cart ||--o{ CartItem : contains
    ProductVariant ||--o{ CartItem : selected_in
    Wishlist ||--o{ WishlistItem : contains
    Product ||--o{ WishlistItem : saved_in

    Order ||--o{ OrderItem : contains
    Order ||--|| OrderAddress : ships_to
    Order ||--o{ Payment : paid_via
    Order ||--o{ Shipment : fulfilled_by
    Order ||--o{ CouponRedemption : applies
    Order ||--o{ Notification : triggers

    Payment ||--o{ PaymentEvent : logs
    Payment ||--o{ Refund : refunds
    Shipment ||--o{ ShipmentEvent : tracks
    Coupon ||--o{ CouponRedemption : tracked_by
    Notification ||--o{ NotificationAttempt : attempts
```

---

## 3. Normalized Schema Specification

### 3.1 Authentication & RBAC
- **`Role`**: `id`, `code` (`SUPER_ADMIN`, `ADMIN`, `STAFF`, `CUSTOMER` unique), `name`, `description`, `createdAt`, `updatedAt`.
- **`Permission`**: `id`, `code` (e.g., `products:write`, `orders:refund`, `settings:write`, `users:manage`, unique), `description`.
- **`RolePermission`**: `roleId`, `permissionId` (composite PK).
- **`User`** (Better Auth core + RBAC): `id` (UUID), `name`, `email` (unique), `emailVerified`, `image`, `phone`, `roleId` (FK → `Role`), `isActive`, `createdAt`, `updatedAt`.
- **`Session`**: `id`, `userId` (FK → `User`), `token` (unique), `expiresAt`, `ipAddress`, `userAgent`, `revokedAt`, `createdAt`, `updatedAt`.
- **`Account`**: `id`, `userId` (FK → `User`), `accountId`, `providerId`, `passwordHash`, `accessToken`, `refreshToken`, `expiresAt`, `createdAt`, `updatedAt`.
- **`Verification`**: `id`, `identifier`, `value`, `expiresAt`, `createdAt`, `updatedAt`.

### 3.2 Customers
- **`CustomerProfile`**: `id`, `userId` (unique FK → `User`), `phone` (indexed), `whatsappOptIn` (Boolean, default false), `whatsappOptInAt`, `notes`, `totalOrders` (cached/reconciled), `totalSpentPaise`, `createdAt`, `updatedAt`.
- **`Address`**: `id`, `customerId` (FK → `CustomerProfile`), `label` (Home/Work), `recipientName`, `phone`, `line1`, `line2`, `landmark`, `city`, `state`, `pincode` (indexed), `country` (default `"IN"`), `isDefault`, `createdAt`, `updatedAt`.

### 3.3 Catalogue
- **`Category`**: `id`, `parentId` (nullable self-FK → `Category`), `name`, `slug` (unique), `description`, `imageUrl`, `seoTitle`, `seoDescription`, `sortOrder`, `isActive`, `createdAt`, `updatedAt`.
- **`Product`**: `id`, `name`, `slug` (unique), `baseSku` (unique), `shortDescription`, `description`, `status` (`DRAFT`, `ACTIVE`, `ARCHIVED`), `isFeatured`, `specifications` (JSONB array of `{ key, value }`), `weightGrams` (Decimal), `lengthCm` (Decimal), `widthCm` (Decimal), `heightCm` (Decimal), `hsnCode`, `gstRateBps` (Int, nullable), `seoTitle`, `seoDescription`, `canonicalUrl`, `createdAt`, `updatedAt`.
- **`ProductCategory`**: `productId`, `categoryId`, `isPrimary` (composite PK `(productId, categoryId)`).
- **`ProductVariant`**: `id`, `productId` (FK → `Product`), `sku` (unique), `title` (e.g., `"Maroon Velvet / Standard"`), `attributes` (JSONB e.g. `{ color, size, pack }`), `pricePaise` (Int), `mrpPaise` (Int, nullable), `isDefault`, `isActive`, `sortOrder`, `createdAt`, `updatedAt`.
- **`ProductImage`**: `id`, `productId` (FK → `Product`), `variantId` (nullable FK → `ProductVariant`), `cloudinaryPublicId`, `url`, `altText`, `sortOrder`, `isPrimary`, `createdAt`.

### 3.4 Inventory (Transactional)
- **`Inventory`**: `id`, `variantId` (unique FK → `ProductVariant`), `onHand` (Int >= 0), `reserved` (Int >= 0), `lowStockThreshold` (Int, default 5), `updatedAt`. *(Available = `onHand - reserved`, enforced via DB check constraint `onHand >= reserved` and `reserved >= 0`.)*
- **`InventoryTransaction`**: `id`, `inventoryId` (FK → `Inventory`), `type` (`RESTOCK`, `SALE`, `ADJUSTMENT`, `RETURN`, `DAMAGE`), `quantityDelta` (Int), `previousOnHand`, `newOnHand`, `referenceType` (`ORDER`, `ADMIN_ADJUSTMENT`), `referenceId`, `reason`, `actorUserId`, `createdAt`.
- **`StockReservation`**: `id`, `inventoryId` (FK → `Inventory`), `orderId` (FK → `Order`), `quantity` (Int), `status` (`ACTIVE`, `COMMITTED`, `RELEASED`, `EXPIRED`), `expiresAt` (indexed), `createdAt`, `updatedAt`.

### 3.5 Shopping Cart & Wishlist
- **`Cart`**: `id`, `customerId` (nullable unique FK → `CustomerProfile`), `guestToken` (nullable unique string), `couponCode`, `expiresAt`, `createdAt`, `updatedAt`.
- **`CartItem`**: `id`, `cartId` (FK → `Cart`), `variantId` (FK → `ProductVariant`), `quantity` (Int >= 1), `createdAt`, `updatedAt` — unique `(cartId, variantId)`.
- **`Wishlist`**: `id`, `customerId` (unique FK → `CustomerProfile`), `createdAt`.
- **`WishlistItem`**: `id`, `wishlistId` (FK → `Wishlist`), `productId` (FK → `Product`), `createdAt` — unique `(wishlistId, productId)`.

### 3.6 Orders & Snapshots
- **`Order`**: `id`, `orderNumber` (unique, e.g., `ORD-2026-00001`), `customerId` (nullable FK → `CustomerProfile`), `guestEmail`, `guestPhone`, `status` (`PENDING_PAYMENT`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`, `RETURN_REQUESTED`, `RETURNED`), `paymentStatus` (`PENDING`, `AUTHORIZED`, `CAPTURED`, `FAILED`, `PARTIALLY_REFUNDED`, `REFUNDED`, `COD_PENDING`, `COD_COLLECTED`), `paymentMethod` (`RAZORPAY`, `COD`), `currency` (default `"INR"`), `subtotalPaise`, `discountPaise`, `shippingPaise`, `taxPaise`, `totalPaise`, `couponCode`, `internalNotes`, `customerNotes`, `cancelledReason`, `placedAt`, `createdAt`, `updatedAt`.
- **`OrderItem`**: `id`, `orderId` (FK → `Order`), `productId` (FK → `Product`), `variantId` (FK → `ProductVariant`), `productNameSnapshot`, `variantTitleSnapshot`, `skuSnapshot`, `imageUrlSnapshot`, `quantity`, `unitPricePaise`, `unitMrpPaise`, `lineTotalPaise`, `createdAt`.
- **`OrderAddress`**: `id`, `orderId` (unique FK → `Order`), `recipientName`, `phone`, `email`, `line1`, `line2`, `landmark`, `city`, `state`, `pincode`, `country`.

### 3.7 Payments & Refunds
- **`Payment`**: `id`, `orderId` (FK → `Order`), `provider` (`RAZORPAY`, `COD`), `razorpayOrderId` (nullable unique), `razorpayPaymentId` (nullable unique), `amountPaise`, `currency` (default `"INR"`), `method` (upi/card/netbanking/wallet), `status` (`CREATED`, `AUTHORIZED`, `CAPTURED`, `FAILED`, `REFUNDED`, `PARTIALLY_REFUNDED`), `signatureVerified` (Boolean), `capturedAt`, `failureCode`, `failureDescription`, `rawMetadata` (JSONB), `createdAt`, `updatedAt`.
- **`PaymentEvent`**: `id`, `paymentId` (nullable FK → `Payment`), `provider`, `externalEventId` (unique — guarantees webhook idempotency), `eventType`, `payload` (JSONB), `processedAt`, `createdAt`.
- **`Refund`**: `id`, `paymentId` (FK → `Payment`), `orderId` (FK → `Order`), `razorpayRefundId` (nullable unique), `amountPaise`, `reason`, `status` (`PENDING`, `PROCESSED`, `FAILED`), `initiatedByUserId`, `processedAt`, `createdAt`, `updatedAt`.

### 3.8 Promotions
- **`Coupon`**: `id`, `code` (unique uppercase), `description`, `discountType` (`PERCENTAGE`, `FIXED_PAISE`), `discountValue`, `maxDiscountPaise` (nullable), `minOrderPaise`, `usageLimitGlobal` (nullable), `usageLimitPerCustomer` (default 1), `usageCount` (default 0), `firstOrderOnly` (Boolean), `applicableProductIds` (UUID[]), `applicableCategoryIds` (UUID[]), `startsAt`, `expiresAt`, `isActive`, `createdAt`, `updatedAt`.
- **`CouponRedemption`**: `id`, `couponId` (FK → `Coupon`), `orderId` (unique FK → `Order`), `customerId` (nullable FK → `CustomerProfile`), `discountAppliedPaise`, `redeemedAt`.

### 3.9 Shipping
- **`Shipment`**: `id`, `orderId` (FK → `Order`), `provider` (`MANUAL`, `SHIPROCKET`), `externalShipmentId`, `externalOrderId`, `awbCode` (indexed), `courierName`, `labelUrl`, `trackingUrl`, `status` (`PENDING`, `READY_TO_SHIP`, `PICKED_UP`, `IN_TRANSIT`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`, `RTO`), `shippedAt`, `deliveredAt`, `createdAt`, `updatedAt`.
- **`ShipmentEvent`**: `id`, `shipmentId` (FK → `Shipment`), `status`, `location`, `description`, `occurredAt`, `rawPayload` (JSONB), `createdAt`.

### 3.10 Communication & Enquiries
- **`Notification`**: `id`, `userId` (nullable FK → `User`), `orderId` (nullable FK → `Order`), `channel` (`EMAIL`, `WHATSAPP`), `category` (`TRANSACTIONAL`, `SUPPORT`), `eventType` (e.g. `ORDER_CONFIRMED`), `recipient`, `templateName`, `payload` (JSONB), `status` (`QUEUED`, `SENT`, `DELIVERED`, `READ`, `FAILED`), `externalMessageId` (indexed), `createdAt`, `updatedAt`.
- **`NotificationAttempt`**: `id`, `notificationId` (FK → `Notification`), `attemptNumber`, `status`, `errorMessage`, `providerResponse` (JSONB), `attemptedAt`.
- **`WhatsAppConversation`**: `id`, `customerId` (nullable FK → `CustomerProfile`), `waPhone` (indexed), `profileName`, `lastInboundAt`, `serviceWindowExpiresAt`, `status` (`OPEN`, `ASSIGNED`, `RESOLVED`), `assignedUserId`, `lastMessagePreview`, `updatedAt`, `createdAt`.
- **`ContactEnquiry`**: `id`, `name`, `email`, `phone`, `subject`, `message`, `productId` (nullable), `status` (`NEW`, `IN_PROGRESS`, `RESOLVED`), `assignedUserId`, `createdAt`, `updatedAt`.

### 3.11 Content, Reviews & Administration
- **`Page`**: `id`, `slug` (unique), `title`, `content` (Markdown/JSON), `pageType` (`LEGAL`, `INFORMATIONAL`, `LANDING`), `seoTitle`, `seoDescription`, `isPublished`, `updatedByUserId`, `createdAt`, `updatedAt`.
- **`FAQ`**: `id`, `category`, `question`, `answer`, `sortOrder`, `isPublished`, `createdAt`, `updatedAt`.
- **`BlogPost`**: `id`, `slug` (unique), `title`, `excerpt`, `content`, `coverImageUrl`, `authorName`, `authorBio`, `category`, `seoTitle`, `seoDescription`, `isPublished`, `publishedAt`, `createdAt`, `updatedAt`.
- **`ProductReview`**: `id`, `productId` (FK → `Product`), `customerId` (FK → `CustomerProfile`), `orderId` (FK → `Order`), `rating` (1–5), `title`, `comment`, `isVerifiedPurchase` (Boolean), `status` (`PENDING`, `APPROVED`, `REJECTED`), `createdAt`, `updatedAt` — unique `(productId, customerId, orderId)`.
- **`AuditLog`**: `id`, `actorUserId` (nullable FK → `User`), `actorRole`, `action`, `entityType`, `entityId`, `beforeState` (JSONB), `afterState` (JSONB), `ipAddress`, `userAgent`, `createdAt` (indexed on `(entityType, entityId)` and `createdAt`).
- **`StoreSettings`**: `id` (singleton key `"default"`), `brandName`, `tagline`, `logoUrl`, `supportEmail`, `supportPhone`, `whatsappNumber`, `businessAddress` (JSONB), `gstin`, `currency` (`"INR"`), `timezone` (`"Asia/Kolkata"`), `codEnabled` (Boolean, default false), `codMaxPaise`, `freeShippingThresholdPaise`, `flatShippingPaise`, `taxInclusive` (Boolean, default true), `homepageConfig` (JSONB for banners/featured section toggles), `socialLinks` (JSONB), `seoDefaults` (JSONB), `updatedAt`.
