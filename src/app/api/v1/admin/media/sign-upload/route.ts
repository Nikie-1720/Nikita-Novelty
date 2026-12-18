import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { createCloudinaryUploadSignature } from "@/integrations/cloudinary/cloudinary";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import { signUploadSchema } from "@/modules/media/media.schemas";

export async function POST(request: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.MEDIA_WRITE);
    const body: unknown = await request.json();
    const parsed = signUploadSchema.parse(body);
    const signed = createCloudinaryUploadSignature(parsed.folder);
    return ok(signed);
  } catch (error) {
    return handleApiError(error);
  }
}
