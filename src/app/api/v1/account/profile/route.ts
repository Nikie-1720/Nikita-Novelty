import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/modules/auth/rbac";
import { updateProfileSchema } from "@/modules/customers/customers.schemas";
import {
  getCustomerProfile,
  updateCustomerProfile,
} from "@/modules/customers/customers.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireSession();
    const profile = await getCustomerProfile(session.userId);
    return ok(profile);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const parsed = updateProfileSchema.parse(body);
    const updated = await updateCustomerProfile(session.userId, parsed);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
