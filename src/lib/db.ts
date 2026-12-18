import "server-only";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

/**
 * Singleton PrismaClient instance to prevent connection exhaustion in development.
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Interactive transaction options safe for remote managed PostgreSQL RTT (e.g. Neon).
 */
export const DB_TX_OPTIONS = {
  maxWait: 10_000,
  timeout: 30_000,
} as const;

/**
 * Marks cookies as Secure on HTTPS / Vercel deployments while keeping local HTTP servers functional.
 */
export function shouldUseSecureCookie(): boolean {
  const url =
    process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "";
  return url.startsWith("https://") || process.env.VERCEL === "1";
}
