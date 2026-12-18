# Authentication & RBAC Architecture

## 1. Provider & Implementation

- **Library:** Better Auth (`src/modules/auth/auth.ts` & `src/modules/auth/auth-client.ts`)
- **Adapter:** Prisma ORM (`postgresql` provider) connected to `User`, `Session`, `Account`, and `Verification` tables.
- **Route Handler:** `src/app/api/auth/[...all]/route.ts`
- **Session Strategy:** Database-backed sessions in PostgreSQL (`Session.token`, `expiresAt`, `revokedAt`, `ipAddress`, `userAgent`) with `HttpOnly`, `SameSite=Lax`, and `Secure` (production) cookies.

## 2. Role Hierarchy & Permissions

Roles defined in `RoleCode`:
- `SUPER_ADMIN`: Full platform ownership (`settings:write`, `users:manage`, `audit:read`, plus all admin/staff rights)
- `ADMIN`: Catalogue, categories, inventory, orders, refunds, coupons, customers, CMS content, analytics
- `STAFF`: Order fulfilment, shipment creation/tracking, inventory adjustments, enquiry handling
- `CUSTOMER`: Storefront browsing, cart, checkout, order history, addresses, wishlist, verified reviews

Server-side enforcement lives in `src/modules/auth/rbac.ts`:
- `getServerSessionContext()` — validates session and checks `User.isActive === true`.
- `requireSession()` — throws `UnauthorizedError` (401) if unauthenticated.
- `requireRole(roles)` — throws `ForbiddenError` (403) if role mismatches.
- `requirePermission(permission)` — evaluates DB `RolePermission` mappings with fallback to canonical `DEFAULT_ROLE_PERMISSIONS`.

## 3. Password & Account Security

- Minimum 8 characters, maximum 128 characters.
- Passwords hashed via Better Auth's built-in adaptive scrypt hashing; plaintext passwords are never logged or stored.
- Admin credentials are never hardcoded in source control. Initial `SUPER_ADMIN` bootstrapping is performed securely via CLI/environment setup.
