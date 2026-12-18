import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAdminUsers } from "@/modules/admin/admin-operations.service";
import { UsersManager } from "@/components/admin/users-manager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requirePagePermission(PERMISSIONS.USERS_MANAGE, "/admin/users");
  const users = await listAdminUsers();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">
          Team &amp; Role Management
        </h1>
        <p className="text-xs text-ink-muted">
          Assign SUPER_ADMIN, ADMIN, MANAGER, STAFF, SALESPERSON, or CUSTOMER
          roles with audit logging.
        </p>
      </div>
      <UsersManager users={users} />
    </div>
  );
}
