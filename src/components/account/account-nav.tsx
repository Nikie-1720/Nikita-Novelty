"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LogOut, MapPin, Package, User } from "lucide-react";
import { signOut } from "@/modules/auth/auth-client";
import { cn } from "@/lib/utils";

interface AccountNavProps {
  userName: string;
  userEmail: string;
}

const NAV_ITEMS = [
  { href: "/account", label: "Profile", icon: User, exact: true },
  { href: "/account/orders", label: "Orders", icon: Package, exact: false },
  { href: "/account/addresses", label: "Addresses", icon: MapPin, exact: false },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart, exact: false },
];

export function AccountNav({ userName, userEmail }: AccountNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <aside className="space-y-6 border border-hairline bg-alabaster p-6">
      <div className="space-y-1 border-b border-hairline pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-champagne">
          Client Account
        </p>
        <p className="font-editorial text-2xl font-medium text-ink">
          {userName}
        </p>
        <p className="truncate text-xs text-ink-muted">{userEmail}</p>
      </div>

      <nav aria-label="Account sections" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors",
                active
                  ? "bg-obsidian text-white"
                  : "text-ink-secondary hover:bg-silk hover:text-ink"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}

      </nav>

      <div className="border-t border-hairline pt-4">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-secondary transition-colors hover:text-danger"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
