import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import { ok } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  let database: "connected" | "not_configured" | "unreachable" = "not_configured";

  if (hasDatabaseConfig()) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = "connected";
    } catch {
      database = "unreachable";
    }
  }

  return ok({
    status: "ok",
    timestampUtc: new Date().toISOString(),
    database,
  });
}
