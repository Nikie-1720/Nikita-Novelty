"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { formatIstDateTime } from "@/lib/timezone";

interface EnquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: "NEW" | "IN_PROGRESS" | "RESOLVED";
  createdAt: Date;
}

export function EnquiriesManager({ enquiries }: { enquiries: EnquiryRow[] }) {
  const router = useRouter();

  const updateStatus = async (
    id: string,
    status: "NEW" | "IN_PROGRESS" | "RESOLVED"
  ) => {
    await fetch("/api/v1/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    router.refresh();
  };

  if (enquiries.length === 0) {
    return (
      <div className="rounded-md border border-hairline bg-canvas p-10 text-center text-xs text-ink-secondary">
        No customer enquiries received yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {enquiries.map((enq) => (
        <div
          key={enq.id}
          className="space-y-3 rounded-md border border-hairline bg-canvas p-5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-ink">{enq.subject}</p>
              <p className="text-ink-muted">
                From {enq.name} ({enq.email}
                {enq.phone ? ` · ${enq.phone}` : ""}) ·{" "}
                {formatIstDateTime(enq.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{enq.status}</Badge>
              <select
                value={enq.status}
                onChange={(e) =>
                  updateStatus(
                    enq.id,
                    e.target.value as "NEW" | "IN_PROGRESS" | "RESOLVED"
                  )
                }
                aria-label={`Status for ${enq.subject}`}
                className="h-8 border border-hairline bg-alabaster px-2 text-xs"
              >
                <option value="NEW">NEW</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>
          </div>
          <p className="whitespace-pre-line text-sm text-ink-secondary">
            {enq.message}
          </p>
        </div>
      ))}
    </div>
  );
}
