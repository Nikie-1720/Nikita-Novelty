const PRODUCTION_SITE_FALLBACK = "https://www.nikitanovelty.shop";

function normalizeOrigin(raw?: string | null): string | null {
  const trimmed = raw?.trim().replace(/\/+$/, "");
  return trimmed ? trimmed : null;
}

function isLocalHostOrOrigin(urlOrHost: string): boolean {
  const withoutProtocol = urlOrHost.replace(/^https?:\/\//i, "").split("/")[0] ?? "";
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(withoutProtocol);
}

/**
 * Resolves the canonical public website origin for customer-facing links shared
 * via WhatsApp enquiries and invoice portals.
 * Never returns a localhost URL so shared product and order links remain valid
 * even when triggered during local testing.
 */
export function getPublicShareBaseUrl(requestHost?: string | null): string {
  const appUrl = normalizeOrigin(process.env.APP_URL);
  if (appUrl && !isLocalHostOrOrigin(appUrl)) {
    return appUrl;
  }

  const authUrl = normalizeOrigin(process.env.BETTER_AUTH_URL);
  if (authUrl && !isLocalHostOrOrigin(authUrl)) {
    return authUrl;
  }

  const cleanHost = requestHost?.split(",")[0]?.trim();
  if (cleanHost && !isLocalHostOrOrigin(cleanHost)) {
    return cleanHost.startsWith("http") ? cleanHost : `https://${cleanHost}`;
  }

  const vercelProd = normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (vercelProd && !isLocalHostOrOrigin(vercelProd)) {
    return vercelProd.startsWith("http") ? vercelProd : `https://${vercelProd}`;
  }

  return PRODUCTION_SITE_FALLBACK;
}

/**
 * Resolves base URL for server metadata, sitemaps, feeds, and OpenAPI documents.
 * Uses configured APP_URL locally while preventing localhost URLs on Vercel.
 */
export function getSiteMetadataBaseUrl(): string {
  const appUrl = normalizeOrigin(process.env.APP_URL);
  if (appUrl && (!process.env.VERCEL || !isLocalHostOrOrigin(appUrl))) {
    return appUrl;
  }

  const vercelProd = normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (vercelProd) {
    return vercelProd.startsWith("http") ? vercelProd : `https://${vercelProd}`;
  }

  if (process.env.VERCEL) {
    return PRODUCTION_SITE_FALLBACK;
  }

  return appUrl || "http://localhost:3000";
}
