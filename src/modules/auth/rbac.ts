import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { RoleCode } from "@prisma/client";
import { auth } from "./auth";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import {
  isAdminPanelRole,
  roleHasPermission,
  type PermissionCode,
} from "@/modules/auth/permissions";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  name: string;
  roleCode: RoleCode;
  sessionId: string;
}

/**
 * Resolves the current server session from request headers and verifies the user is active
 * and the underlying database session has not expired or been revoked.
 */
export async function getServerSessionContext(): Promise<AuthenticatedContext | null> {
  if (!hasDatabaseConfig()) {
    return null;
  }

  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({
      headers: reqHeaders,
    });

    if (!session?.user) {
      return null;
    }

    const now = new Date();
    const [dbUser, dbSession] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          email: true,
          name: true,
          roleCode: true,
          isActive: true,
        },
      }),
      prisma.session.findUnique({
        where: { id: session.session.id },
        select: {
          id: true,
          revokedAt: true,
          expiresAt: true,
        },
      }),
    ]);

    if (
      !dbUser ||
      !dbUser.isActive ||
      !dbSession ||
      dbSession.revokedAt !== null ||
      dbSession.expiresAt <= now
    ) {
      return null;
    }

    return {
      userId: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      roleCode: dbUser.roleCode,
      sessionId: dbSession.id,
    };
  } catch {
    return null;
  }
}

/**
 * Enforces an authenticated active session on the server.
 */
export async function requireSession(): Promise<AuthenticatedContext> {
  const ctx = await getServerSessionContext();
  if (!ctx) {
    throw new UnauthorizedError("Please sign in to continue");
  }
  return ctx;
}

/**
 * Server Component page guard that cleanly redirects unauthenticated visitors
 * to `/login` without logging uncaught 401 stacks in RSC parallel renders.
 */
export async function requirePageSession(
  redirectTarget = "/account"
): Promise<AuthenticatedContext> {
  const ctx = await getServerSessionContext();
  if (!ctx) {
    redirect(`/login?redirect=${encodeURIComponent(redirectTarget)}`);
  }
  return ctx;
}

/**
 * Enforces that the authenticated user holds one of the allowed roles.
 */
export async function requireRole(
  allowedRoles: RoleCode[]
): Promise<AuthenticatedContext> {
  const ctx = await requireSession();
  if (!allowedRoles.includes(ctx.roleCode)) {
    throw new ForbiddenError("You do not have access to this resource");
  }
  return ctx;
}

async function hasRolePermission(
  roleCode: RoleCode,
  permission: PermissionCode
): Promise<boolean> {
  const dbRole = await prisma.role.findUnique({
    where: { code: roleCode },
    include: {
      permissions: {
        include: {
          permission: { select: { code: true } },
        },
      },
    },
  });

  return dbRole
    ? dbRole.permissions.some((rp) => rp.permission.code === permission)
    : roleHasPermission(roleCode, permission);
}

/**
 * Enforces granular RBAC permission checks, consulting DB RolePermission overrides first
 * and falling back to the canonical role-permission matrix.
 */
export async function requirePermission(
  permission: PermissionCode
): Promise<AuthenticatedContext> {
  const ctx = await requireSession();

  const allowed = await hasRolePermission(ctx.roleCode, permission);
  if (!allowed) {
    throw new ForbiddenError(`Missing required permission: ${permission}`);
  }

  return ctx;
}

/**
 * Server Component page guard for admin routes: cleanly redirects
 * unauthenticated visitors to `/login`, non-admin users to `/account`, and
 * admin staff missing the required permission to `/admin` (or `/account`)
 * without throwing uncaught ForbiddenError stacks in parallel RSC renders.
 */
export async function requirePagePermission(
  permission: PermissionCode,
  redirectTarget = "/admin"
): Promise<AuthenticatedContext> {
  const ctx = await requirePageSession(redirectTarget);
  if (!isAdminPanelRole(ctx.roleCode)) {
    redirect("/account");
  }

  const allowed = await hasRolePermission(ctx.roleCode, permission);
  if (!allowed) {
    if (
      redirectTarget !== "/admin" &&
      (await hasRolePermission(ctx.roleCode, "analytics:read"))
    ) {
      redirect("/admin");
    }
    redirect("/account");
  }

  return ctx;
}
