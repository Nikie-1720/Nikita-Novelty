import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/api-response";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/rbac";
import {
  blogPostUpsertSchema,
  cmsPageUpsertSchema,
  faqUpsertSchema,
} from "@/modules/admin/admin.schemas";
import {
  deleteAdminFaq,
  getAdminContentBundle,
  upsertAdminBlogPost,
  upsertAdminCmsPage,
  upsertAdminFaq,
} from "@/modules/admin/admin-operations.service";

export const dynamic = "force-dynamic";

const contentMutationSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("page"), data: cmsPageUpsertSchema }),
  z.object({ kind: z.literal("faq"), data: faqUpsertSchema }),
  z.object({ kind: z.literal("blog"), data: blogPostUpsertSchema }),
]);

export async function GET() {
  try {
    await requirePermission(PERMISSIONS.CONTENT_WRITE);
    const bundle = await getAdminContentBundle();
    return ok(bundle);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.CONTENT_WRITE);
    const body: unknown = await request.json();
    const parsed = contentMutationSchema.parse(body);

    if (parsed.kind === "page") {
      const saved = await upsertAdminCmsPage(parsed.data, actor);
      return ok(saved);
    }
    if (parsed.kind === "faq") {
      const saved = await upsertAdminFaq(parsed.data, actor);
      return ok(saved);
    }

    const saved = await upsertAdminBlogPost(parsed.data, actor);
    return ok(saved);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.CONTENT_WRITE);
    const faqId = request.nextUrl.searchParams.get("faqId");
    if (!faqId) {
      return ok({ deleted: false });
    }
    await deleteAdminFaq(faqId, actor);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
