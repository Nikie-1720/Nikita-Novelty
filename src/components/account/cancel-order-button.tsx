"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface CancelOrderButtonProps {
  orderNumber: string;
}

export function CancelOrderButton({ orderNumber }: CancelOrderButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleCancel = async () => {
    setBusy(true);
    setError(null);
    let cancelled = false;
    try {
      const res = await fetch(
        `/api/v1/account/orders/${encodeURIComponent(orderNumber)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: "Cancelled by customer from account" }),
        }
      );
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Could not cancel order.");
        return;
      }
      cancelled = true;
      router.refresh();
    } finally {
      if (!cancelled) {
        setBusy(false);
      }
    }
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="destructive"
        size="sm"
        isLoading={busy}
        onClick={handleCancel}
      >
        {busy ? "Cancelling..." : "Cancel Order"}
      </Button>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}
