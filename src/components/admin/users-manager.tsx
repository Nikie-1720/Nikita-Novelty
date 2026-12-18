"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { RoleCode } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

interface UserRow {
  id: string;
  name: string;
  email: string;
  roleCode: RoleCode;
  isActive: boolean;
}

export function UsersManager({ users }: { users: UserRow[] }) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);

  const handleUpdate = async (
    userId: string,
    roleCode: RoleCode,
    isActive: boolean
  ) => {
    setError(null);
    const res = await fetch("/api/v1/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, roleCode, isActive }),
    });
    const json = (await res.json()) as {
      success: boolean;
      error?: { message: string };
    };
    if (!res.ok || !json.success) {
      setError(json.error?.message ?? "Could not update user.");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-md border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs text-danger"
        >
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-hairline bg-alabaster text-ink-muted">
            <tr>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3.5 font-medium">{u.name}</td>
                <td className="p-3.5 text-ink-secondary">{u.email}</td>
                <td className="p-3.5">
                  <select
                    value={u.roleCode}
                    onChange={(e) =>
                      handleUpdate(
                        u.id,
                        e.target.value as RoleCode,
                        u.isActive
                      )
                    }
                    aria-label={`Role for ${u.email}`}
                    className="h-8 border border-hairline bg-alabaster px-2 text-xs"
                  >
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="MANAGER">MANAGER</option>
                    <option value="STAFF">STAFF</option>
                    <option value="SALESPERSON">SALESPERSON</option>
                    <option value="CUSTOMER">CUSTOMER</option>
                  </select>
                </td>
                <td className="p-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdate(u.id, u.roleCode, !u.isActive)
                    }
                  >
                    <Badge variant={u.isActive ? "success" : "danger"}>
                      {u.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
