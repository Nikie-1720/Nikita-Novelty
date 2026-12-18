import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdminPanelRole } from "@/modules/auth/permissions";
import { getServerSessionContext } from "@/modules/auth/rbac";
import { getStorefrontConfig } from "@/modules/content/store-config.service";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Admin Control Centre",
    template: "%s | Admin Control Centre",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSessionContext();
  if (!session) {
    redirect("/login?redirect=/admin");
  }

  if (!isAdminPanelRole(session.roleCode)) {
    redirect("/account");
  }

  const { config } = await getStorefrontConfig();

  return (
    <AdminShell
      userName={session.name}
      roleCode={session.roleCode}
      brandName={config.brandName}
    >
      {children}
    </AdminShell>
  );
}
