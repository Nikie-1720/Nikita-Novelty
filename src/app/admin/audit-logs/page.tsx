import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { listAuditLogs } from "@/modules/audit/audit.service";
import { formatIstDateTime } from "@/lib/timezone";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  await requirePagePermission(PERMISSIONS.AUDIT_READ, "/admin/audit-logs");
  const result = await listAuditLogs({ limit: 50 });

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">Audit Logs</h1>
        <p className="text-xs text-ink-muted">
          Immutable log of administrative actions across products, inventory,
          orders, settings, and roles.
        </p>
      </div>

      {result.items.length === 0 ? (
        <div className="rounded-md border border-hairline bg-canvas p-10 text-center text-xs text-ink-secondary">
          No audit entries recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-hairline bg-alabaster text-ink-muted">
              <tr>
                <th className="p-3.5">Time (IST)</th>
                <th className="p-3.5">Actor</th>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Entity</th>
                <th className="p-3.5">Entity ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {result.items.map((log) => (
                <tr key={log.id}>
                  <td className="p-3.5 text-ink-muted">
                    {formatIstDateTime(log.createdAt)}
                  </td>
                  <td className="p-3.5">
                    {log.actor?.email ?? "System"} ({log.actorRole ?? "—"})
                  </td>
                  <td className="p-3.5">
                    <Badge variant="outline">{log.action}</Badge>
                  </td>
                  <td className="p-3.5">{log.entityType}</td>
                  <td className="p-3.5 font-mono text-[11px]">{log.entityId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
