"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationControlsProps {
  page: number;
  totalPages: number;
}

export function PaginationControls({
  page,
  totalPages,
}: PaginationControlsProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) {
    return null;
  }

  const createPageHref = (targetPage: number) => {
    const next = new URLSearchParams(searchParams.toString());
    if (targetPage <= 1) {
      next.delete("page");
    } else {
      next.set("page", String(targetPage));
    }
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex flex-wrap items-center justify-center gap-2 border-t border-hairline pt-8"
    >
      <Link
        href={createPageHref(Math.max(1, page - 1))}
        aria-disabled={page <= 1}
        className={cn(
          "inline-flex h-10 items-center gap-1 border border-hairline px-3 text-xs font-semibold uppercase tracking-[0.1em]",
          page <= 1
            ? "pointer-events-none opacity-40"
            : "hover:border-obsidian"
        )}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Prev
      </Link>

      {pages.map((p) => (
        <Link
          key={p}
          href={createPageHref(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center border text-xs font-semibold tabular-nums",
            p === page
              ? "border-obsidian bg-obsidian text-white"
              : "border-hairline text-ink hover:border-obsidian"
          )}
        >
          {p}
        </Link>
      ))}

      <Link
        href={createPageHref(Math.min(totalPages, page + 1))}
        aria-disabled={page >= totalPages}
        className={cn(
          "inline-flex h-10 items-center gap-1 border border-hairline px-3 text-xs font-semibold uppercase tracking-[0.1em]",
          page >= totalPages
            ? "pointer-events-none opacity-40"
            : "hover:border-obsidian"
        )}
      >
        Next
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </nav>
  );
}
