import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/db";
import {
  getResendConfig,
  sendTransactionalEmail,
} from "@/integrations/resend/resend-client";
import { buildPasswordResetEmailTemplate } from "@/integrations/resend/email-templates";

const authSecret =
  process.env.BETTER_AUTH_SECRET ||
  (process.env.NODE_ENV !== "production"
    ? "dev-only-placeholder-secret-replace-in-env-32chars"
    : undefined);

const authBaseUrl =
  process.env.BETTER_AUTH_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

const trustedOrigins = Array.from(
  new Set(
    [
      authBaseUrl,
      process.env.NEXT_PUBLIC_APP_URL,
      "https://www.nikitanovelty.shop",
      "https://nikitanovelty.shop",
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : undefined,
      process.env.VERCEL_BRANCH_URL
        ? `https://${process.env.VERCEL_BRANCH_URL}`
        : undefined,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ].filter((origin): origin is string => Boolean(origin))
  )
);

const useSecureAuthCookies =
  authBaseUrl.startsWith("https://") || process.env.VERCEL === "1";

/**
 * Better Auth server instance backed by PostgreSQL via Prisma.
 * Enforces secure cookies on HTTPS origins, UUID keys aligned with schema.prisma,
 * and automatic CustomerProfile + CUSTOMER role provisioning on registration.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  secret: authSecret,
  baseURL: authBaseUrl,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: false,
    async sendResetPassword({ user, url }) {
      if (!getResendConfig().isConfigured) {
        return;
      }
      const tpl = buildPasswordResetEmailTemplate({
        brandName: "Nikita Novelty",
        resetUrl: url,
      });
      await sendTransactionalEmail({
        to: user.email,
        subject: tpl.subject,
        html: tpl.html,
        text: tpl.text,
      }).catch((err) => {
        console.error("[AUTH_RESET_EMAIL_FAILED]", err);
      });
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh daily
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  user: {
    additionalFields: {
      roleCode: {
        type: "string",
        required: false,
        defaultValue: "CUSTOMER",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            roleCode: "CUSTOMER",
          },
        }),
        after: async (user) => {
          const customerRole = await prisma.role
            .findUnique({ where: { code: "CUSTOMER" }, select: { id: true } })
            .catch(() => null);
          await prisma.customerProfile
            .upsert({
              where: { userId: user.id },
              update: {},
              create: { userId: user.id },
            })
            .catch((err) => {
              console.error("[AUTH_PROFILE_INIT_FAILED]", err);
            });
          if (customerRole) {
            await prisma.user
              .update({
                where: { id: user.id },
                data: { roleId: customerRole.id },
              })
              .catch(() => null);
          }
        },
      },
    },
  },
  advanced: {
    database: {
      generateId: "uuid",
    },
    useSecureCookies: useSecureAuthCookies,
  },
  plugins: [nextCookies()],
});
