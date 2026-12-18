# Complete Sitemap & Route Map

## 1. Customer Storefront Routes (Public, Indexable unless noted)

| Route | Purpose | Rendering | Indexable |
|---|---|---|---|
| `/` | Editorial homepage (hero, featured categories, featured/best-seller/new-arrival products, brand story, FAQs, newsletter) | SSR + ISR | Yes |
| `/shop` | Full product catalogue with search, category/price filters, sorting, pagination | SSR (query params) | Yes (canonical `/shop`) |
| `/categories` | All active product categories overview | SSR + ISR | Yes |
| `/categories/[slug]` | Category landing page (e.g., `/categories/saree-cover`, `/categories/batua`, `/categories/jewellery-box`) | SSR | Yes |
| `/products/[slug]` | Product detail page (gallery, variants, INR price/MRP, stock, specs, reviews, WhatsApp enquiry, JSON-LD) | SSR | Yes |
| `/cart` | Full-page shopping cart with server-revalidated totals & coupon input | Dynamic SSR | `noindex` |
| `/checkout` | Address, pincode shipping calculation, summary, Razorpay checkout / optional COD | Dynamic SSR | `noindex` |
| `/checkout/success` | Order confirmation receipt view | Dynamic SSR | `noindex` |

---

## 2. Informational, Editorial & Legal Routes

| Route | Purpose | Source | Indexable |
|---|---|---|---|
| `/about` | Brand story & craftsmanship overview | CMS `Page` | Yes |
| `/contact` | Contact details + enquiry form (`ContactEnquiry`) | CMS `Page` + Form | Yes |
| `/faq` | Categorized FAQs with `FAQPage` structured data | `FAQ` table | Yes |
| `/journal` | Editorial buying guides & care articles (GEO/AEO) | `BlogPost` table | Yes |
| `/journal/[slug]` | Individual guide/article with author profile | `BlogPost` table | Yes |
| `/policies/privacy` | Privacy Policy | CMS `Page` | Yes |
| `/policies/terms` | Terms & Conditions | CMS `Page` | Yes |
| `/policies/shipping` | Shipping & Delivery Policy | CMS `Page` | Yes |
| `/policies/cancellation` | Cancellation Policy | CMS `Page` | Yes |
| `/policies/refunds` | Return & Refund Policy | CMS `Page` | Yes |

---

## 3. Authentication & Customer Account Routes (`noindex`)

| Route | Purpose | Access |
|---|---|---|
| `/login` | Customer & staff sign-in | Public (redirects if authed) |
| `/register` | Customer registration | Public |
| `/forgot-password` | Password reset request | Public |
| `/reset-password` | Token-based password reset | Public |
| `/verify-email` | Email verification callback | Public |
| `/account` | Customer profile overview | Authenticated |
| `/account/orders` | Order history list | Authenticated |
| `/account/orders/[orderNumber]` | Order details, payment receipt, shipment tracking, cancellation request | Authenticated (owner only) |
| `/account/addresses` | Saved delivery addresses CRUD | Authenticated |
| `/account/wishlist` | Saved wishlist products | Authenticated |

---

## 4. Admin Control Centre Routes (`/admin`, `noindex`, RBAC Protected)

| Route | Purpose | Required Role/Permission |
|---|---|---|
| `/admin` | Live KPI dashboard, sales charts, low-stock alerts, recent orders | `STAFF`+ |
| `/admin/products` | Product catalogue list, search, status filter, pagination | `STAFF`+ (`products:read`) |
| `/admin/products/new` | Create product, variants, Cloudinary gallery, SEO | `ADMIN`+ (`products:write`) |
| `/admin/products/[id]` | Edit product, variants, images, specifications | `ADMIN`+ (`products:write`) |
| `/admin/categories` | Category hierarchy CRUD | `ADMIN`+ (`categories:write`) |
| `/admin/inventory` | Stock levels, reserved counts, low-stock thresholds, adjustments, ledger | `STAFF`+ (`inventory:adjust`) |
| `/admin/orders` | Order list, filters, fulfilment queue | `STAFF`+ (`orders:read`) |
| `/admin/orders/[id]` | Order detail, state transitions, shipment creation, tracking, refund trigger | `STAFF`+ (`orders:fulfil` / `orders:refund`) |
| `/admin/payments` | Verified Razorpay payment & refund ledger | `ADMIN`+ (`payments:read`) |
| `/admin/customers` | Customer directory, order counts, lifetime spend | `ADMIN`+ (`customers:read`) |
| `/admin/customers/[id]` | Customer profile, addresses, order history | `ADMIN`+ (`customers:read`) |
| `/admin/coupons` | Coupon & discount rules CRUD | `ADMIN`+ (`coupons:write`) |
| `/admin/content` | Homepage banners/sections, static pages, FAQs, blog posts | `ADMIN`+ (`content:write`) |
| `/admin/enquiries` | Contact & WhatsApp support enquiries | `STAFF`+ (`support:read`) |
| `/admin/settings` | Brand info, WhatsApp, shipping, tax, COD/payment toggles | `SUPER_ADMIN` (`settings:write`) |
| `/admin/users` | Admin & staff role/permission management | `SUPER_ADMIN` (`users:manage`) |
| `/admin/audit-logs` | Immutable administrative action history | `SUPER_ADMIN` (`audit:read`) |

---

## 5. Technical SEO & Feed Endpoints

| Route | Format | Purpose |
|---|---|---|
| `/sitemap.xml` | XML | Dynamic sitemap of active products, categories, journal posts, and static pages |
| `/robots.txt` | Text | Allows storefront crawling; disallows `/admin`, `/api`, `/account`, `/cart`, `/checkout` |
| `/llms.txt` | Markdown/Text | Optional structured brand & active catalogue overview for AI crawlers |
| `/feeds/google-merchant.xml` | RSS/Atom XML | Google Merchant Center product feed (live INR prices & stock) |
