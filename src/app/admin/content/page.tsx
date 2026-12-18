import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { getAdminContentBundle } from "@/modules/admin/admin-operations.service";
import { ContentManager } from "@/components/admin/content-manager";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requirePagePermission(PERMISSIONS.CONTENT_WRITE, "/admin/content");
  const bundle = await getAdminContentBundle();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">Content &amp; SEO</h1>
        <p className="text-xs text-ink-muted">
          Manage static/legal pages, FAQs, and editorial journal articles.
        </p>
      </div>
      <ContentManager pages={bundle.pages} faqs={bundle.faqs} />
    </div>
  );
}
