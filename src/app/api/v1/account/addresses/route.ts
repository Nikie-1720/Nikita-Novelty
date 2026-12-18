import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/modules/auth/rbac";
import { addressSchema } from "@/modules/customers/customers.schemas";
import {
  createAddress,
  listAddresses,
} from "@/modules/customers/customers.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireSession();
    const addresses = await listAddresses(session.userId);
    return ok(addresses);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const parsed = addressSchema.parse(body);
    const created = await createAddress(session.userId, parsed);
    return ok(created, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
