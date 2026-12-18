# Production Deployment & Operations Runbook

## 1. Environments

1. **Local Development:** `.env.local` + local PostgreSQL (`docker compose up -d`) or Neon dev branch.
2. **Staging:** Vercel Preview/Staging branch + Neon/Supabase staging DB + Razorpay **Test Mode**.
3. **Production:** Vercel Production + Managed PostgreSQL (Neon/Supabase with PITR backups) + Cloudflare DNS + Custom Domain (`www.yourbrand.com`).

> **Strict Rule:** Never switch Razorpay to Live credentials, purchase domains, or incur external provider charges without explicit owner confirmation.

## 2. Initial Database Setup & Migrations

```bash
# 1. Copy environment template and populate secrets
cp .env.example .env.local

# 2. Generate Prisma client
pnpm db:generate

# 3. Apply migrations in production/staging
pnpm db:deploy

# 4. Development only: seed RBAC roles, StoreSettings, and 9 core categories
pnpm db:seed
```

To promote an initial `SUPER_ADMIN` user after registering via `/register`:
1. Connect securely via Prisma Studio (`pnpm db:studio`) or a parameterized SQL statement on your managed DB console.
2. Set `roleCode = 'SUPER_ADMIN'` and `roleId` to the `SUPER_ADMIN` row in `roles`. Never hardcode admin passwords in source code.

## 3. Vercel & Cloudflare Setup

1. Connect GitHub repository to **Vercel** (`.github/workflows/ci.yml` runs typecheck, lint, Vitest, and Next.js build on every push/PR).
2. Configure all environment variables from `.env.example` in Vercel (Encrypted Environment Variables, separate scopes for Preview vs Production).
   - Set `APP_URL` to the canonical public origin (for example, `https://www.nikitanovelty.shop`) in deployed environments so shared product links use the storefront domain.
   - Set `SENTRY_AUTH_TOKEN` as a secret in each build environment where Sentry releases and source-map uploads are needed. `SENTRY_ORG` and `SENTRY_PROJECT` identify the Sentry project; `SENTRY_DSN` is used at runtime to send events.
3. Register webhook URLs in external dashboards:
   - **Razorpay:** `https://www.yourbrand.com/api/webhooks/razorpay` (events: `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`, `refund.failed`)
   - **Meta WhatsApp:** `https://www.yourbrand.com/api/webhooks/whatsapp`
   - **Inngest:** `https://www.yourbrand.com/api/inngest`
   - **Shiprocket (optional):** `https://www.yourbrand.com/api/webhooks/shiprocket`
4. Configure **Cloudflare DNS** pointing `www` (CNAME) and apex (`A`/ALIAS) to Vercel, with SSL/TLS mode **Full (Strict)** and WAF enabled.

## 4. Backups & Rollback Procedure

- **Database Backups:** Enable Neon/Supabase automated daily backups and Point-in-Time Recovery (PITR). Take a manual snapshot before running any destructive schema migration.
- **Application Rollback:** Use Vercel Instant Rollback to revert to the previous healthy deployment immediately if an issue arises.
- **Schema Rollback:** Avoid destructive `DROP` migrations in the same release as code changes; keep migrations backward-compatible across deployments.
