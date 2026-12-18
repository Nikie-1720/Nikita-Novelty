import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { buildOpenApiDocument } from "@/modules/docs/openapi";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (process.env.NODE_ENV === "production") {
      await requirePermission(PERMISSIONS.ANALYTICS_READ);
    }

    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    ).replace(/\/+$/, "");

    return NextResponse.json(buildOpenApiDocument(baseUrl));
  } catch (error) {
    return handleApiError(error);
  }
}
