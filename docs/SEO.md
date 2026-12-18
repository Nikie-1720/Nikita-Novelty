# SEO, AEO, GEO & Google Merchant Center Guide

## 1. Implemented Technical SEO

- **Dynamic Metadata & Canonicals:** Generated per-route across `/`, `/shop`, `/categories/[slug]`, `/products/[slug]`, `/journal/[slug]`, and `/policies/[slug]`.
- **Noindex Protection:** Private and transactional routes (`/account`, `/admin`, `/cart`, `/checkout`, `/login`, `/register`) explicitly emit `robots: { index: false, follow: false }` and are disallowed in `src/app/robots.ts`.
- **Dynamic Sitemap (`/sitemap.xml`):** `src/app/sitemap.ts` includes active categories, active products, published journal articles, and public policy pages.
- **Structured Data (Schema.org JSON-LD):**
  - `Organization` & `WebSite` (`SearchAction`) on `/`
  - `BreadcrumbList` on `/categories/[slug]`
  - `Product` + `Offer` (`INR`, live availability, and `aggregateRating` **only** when verified approved reviews exist) on `/products/[slug]`
  - `FAQPage` on `/faq`

## 2. AEO, GEO & `llms.txt`

- Structured FAQ sections, buying guides (`/journal`), author profiles, and policy pages provide clear semantic answers.
- `/llms.txt` (`src/app/llms.txt/route.ts`) exposes a clean catalogue and policy index. **Note:** `llms.txt` is an informational discovery aid and does not guarantee AI indexing or citations.

## 3. Google Search Console, Analytics & Merchant Center Setup

> **Important:** Search engine indexing, rich result eligibility, and Merchant Center approval/ranking are controlled solely by Google/Bing and cannot be guaranteed by code alone.

1. **Google Search Console & Bing Webmaster Tools:**
   - Verify your custom domain (`www.yourbrand.com`) via Cloudflare DNS `TXT` record.
   - Submit `https://www.yourbrand.com/sitemap.xml`.
   - Validate structured data using Google's Rich Results Test on a live product URL.
2. **Google Analytics 4 (GA4):**
   - Configure your GA4 Measurement ID once ready and ensure cookie/privacy policy disclosures are updated in `/admin/content`.
3. **Google Merchant Center:**
   - Verify & claim your domain in Merchant Center.
   - Add a scheduled fetch feed pointing to `https://www.yourbrand.com/feeds/google-merchant.xml` (currency `INR`, country `India`).
   - Configure matching shipping and return policies inside Merchant Center matching `/policies/shipping` and `/policies/refunds`.
