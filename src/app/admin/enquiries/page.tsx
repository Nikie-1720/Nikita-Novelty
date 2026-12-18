import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listContactEnquiries } from "@/modules/admin/admin-operations.service";
import { EnquiriesManager } from "@/components/admin/enquiries-manager";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  await requirePagePermission(PERMISSIONS.SUPPORT_READ, "/admin/enquiries");
  const enquiries = await listContactEnquiries();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">
          Customer Enquiries
        </h1>
        <p className="text-xs text-ink-muted">
          Contact form submissions and bulk gifting enquiries.
        </p>
      </div>
      <EnquiriesManager enquiries={enquiries} />
    </div>
  );
}
