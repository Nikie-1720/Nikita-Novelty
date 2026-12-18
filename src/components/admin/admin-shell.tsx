"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  ClipboardList,
  CreditCard,
  FileText,
  FolderTree,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  ScrollText,
  Settings,
  ShieldCheck,
  Tag,
  Users,
} from "lucide-react";
import type { RoleCode } from "@prisma/client";
import { signOut } from "@/modules/auth/auth-client";
import { roleHasPermission, PERMISSIONS, type PermissionCode } from "@/modules/auth/permissions";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  userName: string;
  roleCode: RoleCode;
  brandName: string;
  children: React.ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: PermissionCode;
  exact?: boolean;
}

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: BarChart3, permission: PERMISSIONS.ANALYTICS_READ, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList, permission: PERMISSIONS.ORDERS_READ },
  { href: "/admin/products", label: "Products", icon: Package, permission: PERMISSIONS.PRODUCTS_READ },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, permission: PERMISSIONS.CATEGORIES_WRITE },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes, permission: PERMISSIONS.INVENTORY_READ },
  { href: "/admin/payments", label: "Payments", icon: CreditCard, permission: PERMISSIONS.PAYMENTS_READ },
  { href: "/admin/customers", label: "Customers", icon: Users, permission: PERMISSIONS.CUSTOMERS_READ },
  { href: "/admin/coupons", label: "Coupons", icon: Tag, permission: PERMISSIONS.COUPONS_WRITE },
  { href: "/admin/content", label: "Content & SEO", icon: FileText, permission: PERMISSIONS.CONTENT_WRITE },
  { href: "/admin/enquiries", label: "Enquiries", icon: Mail, permission: PERMISSIONS.SUPPORT_READ },
  { href: "/admin/whatsapp", label: "WhatsApp", icon: MessageCircle, permission: PERMISSIONS.SUPPORT_READ },
  { href: "/admin/settings", label: "Store Settings", icon: Settings, permission: PERMISSIONS.SETTINGS_WRITE },
  { href: "/admin/users", label: "Team & Roles", icon: ShieldCheck, permission: PERMISSIONS.USERS_MANAGE },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText, permission: PERMISSIONS.AUDIT_READ },
];

export function AdminShell({
  userName,
  roleCode,
  brandName,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const visibleNav = ADMIN_NAV.filter((item) =>
    roleHasPermission(roleCode, item.permission)
  );

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col bg-alabaster text-ink lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-hairline bg-canvas lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between border-b border-hairline px-5">
          <Link href="/admin" className="text-sm font-bold uppercase tracking-[0.12em]">
            {brandName}
          </Link>
          <span className="border border-hairline bg-silk px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
            {roleCode}
          </span>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex gap-1 overflow-x-auto p-3 lg:flex-col"
        >
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-obsidian text-white"
                    : "text-ink-secondary hover:bg-silk hover:text-ink"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-between border-t border-hairline px-4 py-2.5 text-xs lg:hidden">
          <span className="truncate font-medium text-ink">{userName}</span>
          <div className="flex shrink-0 items-center gap-4">
            <Link
              href="/"
              className="text-ink-secondary underline underline-offset-4 hover:text-ink"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 text-ink-secondary hover:text-danger"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="hidden border-t border-hairline p-4 lg:block">
          <p className="truncate text-xs font-medium text-ink">{userName}</p>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <Link
              href="/"
              className="text-ink-secondary underline underline-offset-4 hover:text-ink"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 text-ink-secondary hover:text-danger"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
