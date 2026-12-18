"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface InventoryRow {
  id: string;
  variantId: string;
  onHand: number;
  reserved: number;
  lowStockThreshold: number;
  variant: {
    sku: string;
    title: string;
    product: { name: string };
  };
}

export function InventoryManager({ items }: { items: InventoryRow[] }) {
  const router = useRouter();
  const [selectedVariantId, setSelectedVariantId] = React.useState(
    items[0]?.variantId ?? ""
  );
  const [type, setType] = React.useState<
    "RESTOCK" | "ADJUSTMENT" | "RETURN" | "DAMAGE"
  >("RESTOCK");
  const [quantityDelta, setQuantityDelta] = React.useState("10");
  const [reason, setReason] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariantId) return;
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: selectedVariantId,
          type,
          quantityDelta: Number(quantityDelta),
          reason,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Adjustment failed.");
        return;
      }
      setReason("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {items.length > 0 ? (
        <form
          onSubmit={handleAdjust}
          className="grid grid-cols-1 gap-4 rounded-md border border-hairline bg-canvas p-6 md:grid-cols-5 md:items-end"
        >
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Variant
            </label>
            <select
              value={selectedVariantId}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              className="flex h-11 w-full border border-hairline bg-canvas px-3 text-xs"
            >
              {items.map((item) => (
                <option key={item.variantId} value={item.variantId}>
                  {item.variant.product.name} — {item.variant.title} (
                  {item.variant.sku})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Type
            </label>
            <select
              value={type}
              onChange={(e) =>
                setType(
                  e.target.value as
                    | "RESTOCK"
                    | "ADJUSTMENT"
                    | "RETURN"
                    | "DAMAGE"
                )
              }
              className="flex h-11 w-full border border-hairline bg-canvas px-3 text-xs"
            >
              <option value="RESTOCK">RESTOCK</option>
              <option value="ADJUSTMENT">ADJUSTMENT</option>
              <option value="RETURN">RETURN</option>
              <option value="DAMAGE">DAMAGE</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">
              Delta (+/-)
            </label>
            <Input
              type="number"
              required
              value={quantityDelta}
              onChange={(e) => setQuantityDelta(e.target.value)}
            />
          </div>

          <Button type="submit" size="sm" isLoading={saving}>
            Apply Stock
          </Button>

          <div className="md:col-span-5">
            <Input
              required
              minLength={3}
              placeholder="Adjustment reason (recorded in immutable inventory ledger)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-hairline bg-alabaster text-ink-muted">
            <tr>
              <th className="p-3.5">Product / Variant</th>
              <th className="p-3.5">SKU</th>
              <th className="p-3.5">On Hand</th>
              <th className="p-3.5">Reserved</th>
              <th className="p-3.5">Available</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {items.map((item) => {
              const avail = Math.max(0, item.onHand - item.reserved);
              const isLow = avail <= item.lowStockThreshold;
              return (
                <tr key={item.id}>
                  <td className="p-3.5 font-medium">
                    {item.variant.product.name} ·{" "}
                    <span className="text-ink-secondary">
                      {item.variant.title}
                    </span>
                  </td>
                  <td className="p-3.5 text-ink-muted">{item.variant.sku}</td>
                  <td className="p-3.5 tabular-nums">{item.onHand}</td>
                  <td className="p-3.5 tabular-nums">{item.reserved}</td>
                  <td className="p-3.5 tabular-nums font-semibold">{avail}</td>
                  <td className="p-3.5">
                    <Badge
                      variant={
                        avail === 0
                          ? "danger"
                          : isLow
                            ? "warning"
                            : "success"
                      }
                    >
                      {avail === 0 ? "Out" : isLow ? "Low" : "Healthy"}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
