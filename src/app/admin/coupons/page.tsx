import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminCoupons } from "@/modules/admin/admin-operations.service";
import { CouponsManager } from "@/components/admin/coupons-manager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  await requirePagePermission(PERMISSIONS.COUPONS_WRITE, "/admin/coupons");
  const coupons = await listAdminCoupons();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">
          Coupons &amp; Discounts
        </h1>
        <p className="text-xs text-ink-muted">
          Create percentage or fixed INR promotional codes validated on the
          server.
        </p>
      </div>
      <CouponsManager initialCoupons={coupons} />
    </div>
  );
}
