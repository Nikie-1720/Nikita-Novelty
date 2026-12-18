import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/modules/auth/rbac";
import { addressSchema } from "@/modules/customers/customers.schemas";
import {
  deleteAddress,
  updateAddress,
} from "@/modules/customers/customers.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = addressSchema.parse(body);
    const updated = await updateAddress(session.userId, id, parsed);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    await deleteAddress(session.userId, id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
