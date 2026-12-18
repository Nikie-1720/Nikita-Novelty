"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatInrFromPaise } from "@/lib/money";

interface CouponRow {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED_PAISE";
  discountValue: number;
  maxDiscountPaise: number | null;
  minOrderPaise: number;
  usageCount: number;
  usageLimitGlobal: number | null;
  firstOrderOnly: boolean;
  isActive: boolean;
}

export function CouponsManager({
  initialCoupons,
}: {
  initialCoupons: CouponRow[];
}) {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [discountType, setDiscountType] = React.useState<
    "PERCENTAGE" | "FIXED_PAISE"
  >("PERCENTAGE");
  const [discountValue, setDiscountValue] = React.useState("10");
  const [minOrderRupees, setMinOrderRupees] = React.useState("0");
  const [maxDiscountRupees, setMaxDiscountRupees] = React.useState("");
  const [firstOrderOnly, setFirstOrderOnly] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const value =
        discountType === "PERCENTAGE"
          ? Number(discountValue)
          : Math.round(Number(discountValue) * 100);

      const res = await fetch("/api/v1/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          discountType,
          discountValue: value,
          minOrderPaise: Math.round(Number(minOrderRupees || "0") * 100),
          maxDiscountPaise: maxDiscountRupees
            ? Math.round(Number(maxDiscountRupees) * 100)
            : null,
          firstOrderOnly,
          isActive: true,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Could not create coupon.");
        return;
      }
      setCode("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string, nextActive: boolean) => {
    await fetch(`/api/v1/admin/coupons/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: nextActive }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 rounded-md border border-hairline bg-canvas p-6 md:grid-cols-6 md:items-end"
      >
        <div className="space-y-1.5">
          <Label htmlFor="coup-code">Code</Label>
          <Input
            id="coup-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="FESTIVE10"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="coup-type">Type</Label>
          <select
            id="coup-type"
            value={discountType}
            onChange={(e) =>
              setDiscountType(e.target.value as "PERCENTAGE" | "FIXED_PAISE")
            }
            className="flex h-11 w-full border border-hairline bg-canvas px-3 text-xs"
          >
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED_PAISE">Fixed Amount (₹)</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="coup-val">
            {discountType === "PERCENTAGE" ? "Percent (%)" : "Amount (₹)"}
          </Label>
          <Input
            id="coup-val"
            type="number"
            required
            min={1}
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="coup-min">Min Order (₹)</Label>
          <Input
            id="coup-min"
            type="number"
            min={0}
            value={minOrderRupees}
            onChange={(e) => setMinOrderRupees(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="coup-cap">Max Cap (₹ opt)</Label>
          <Input
            id="coup-cap"
            type="number"
            min={0}
            value={maxDiscountRupees}
            onChange={(e) => setMaxDiscountRupees(e.target.value)}
          />
        </div>
        <Button type="submit" size="sm" isLoading={saving}>
          Create Coupon
        </Button>

        <div className="md:col-span-6">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={firstOrderOnly}
              onChange={(e) => setFirstOrderOnly(e.target.checked)}
              className="h-4 w-4 accent-obsidian"
            />
            First-order customers only
          </label>
          {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}
        </div>
      </form>

      <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-hairline bg-alabaster text-ink-muted">
            <tr>
              <th className="p-3.5">Code</th>
              <th className="p-3.5">Discount</th>
              <th className="p-3.5">Min Order</th>
              <th className="p-3.5">Redemptions</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {initialCoupons.map((c) => (
              <tr key={c.id}>
                <td className="p-3.5 font-semibold">{c.code}</td>
                <td className="p-3.5 tabular-nums">
                  {c.discountType === "PERCENTAGE"
                    ? `${c.discountValue}%`
                    : formatInrFromPaise(c.discountValue)}
                </td>
                <td className="p-3.5 tabular-nums">
                  {formatInrFromPaise(c.minOrderPaise)}
                </td>
                <td className="p-3.5 tabular-nums">{c.usageCount}</td>
                <td className="p-3.5">
                  <Badge variant={c.isActive ? "success" : "secondary"}>
                    {c.isActive ? "Active" : "Paused"}
                  </Badge>
                </td>
                <td className="p-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleToggle(c.id, !c.isActive)}
                    className="font-semibold underline underline-offset-4"
                  >
                    {c.isActive ? "Pause" : "Activate"}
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
