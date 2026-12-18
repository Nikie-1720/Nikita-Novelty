"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SettingsFormProps {
  initialSettings: {
    brandName: string;
    tagline: string;
    supportEmail: string | null;
    supportPhone: string | null;
    whatsappNumber: string | null;
    upiId?: string | null;
    upiPayeeName?: string | null;
    gstin: string | null;
    codEnabled: boolean;
    codMaxPaise: number | null;
    flatShippingPaise: number;
    freeShippingThresholdPaise: number | null;
    taxInclusive: boolean;
    homepageConfig: Record<string, string>;
  };
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();
  const [brandName, setBrandName] = React.useState(initialSettings.brandName);
  const [tagline, setTagline] = React.useState(initialSettings.tagline);
  const [supportEmail, setSupportEmail] = React.useState(
    initialSettings.supportEmail ?? ""
  );
  const [supportPhone, setSupportPhone] = React.useState(
    initialSettings.supportPhone ?? ""
  );
  const [whatsappNumber, setWhatsappNumber] = React.useState(
    initialSettings.whatsappNumber ?? ""
  );
  const [upiId, setUpiId] = React.useState(initialSettings.upiId ?? "");
  const [upiPayeeName, setUpiPayeeName] = React.useState(
    initialSettings.upiPayeeName ?? ""
  );
  const [gstin, setGstin] = React.useState(initialSettings.gstin ?? "");
  const [codEnabled, setCodEnabled] = React.useState(
    initialSettings.codEnabled
  );
  const [codMaxRupees, setCodMaxRupees] = React.useState(
    initialSettings.codMaxPaise ? String(initialSettings.codMaxPaise / 100) : ""
  );
  const [flatShippingRupees, setFlatShippingRupees] = React.useState(
    String(initialSettings.flatShippingPaise / 100)
  );
  const [freeThresholdRupees, setFreeThresholdRupees] = React.useState(
    initialSettings.freeShippingThresholdPaise
      ? String(initialSettings.freeShippingThresholdPaise / 100)
      : ""
  );
  const [taxInclusive, setTaxInclusive] = React.useState(
    initialSettings.taxInclusive
  );
  const [announcementText, setAnnouncementText] = React.useState(
    initialSettings.homepageConfig.announcementText ?? ""
  );
  const [heroTitle, setHeroTitle] = React.useState(
    initialSettings.homepageConfig.heroTitle ?? ""
  );

  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName,
          tagline,
          supportEmail,
          supportPhone,
          whatsappNumber,
          upiId,
          upiPayeeName,
          gstin,
          codEnabled,
          codMaxPaise: codMaxRupees
            ? Math.round(Number(codMaxRupees) * 100)
            : null,
          flatShippingPaise: Math.round(Number(flatShippingRupees || "0") * 100),
          freeShippingThresholdPaise: freeThresholdRupees
            ? Math.round(Number(freeThresholdRupees) * 100)
            : null,
          taxInclusive,
          homepageConfig: {
            ...initialSettings.homepageConfig,
            announcementText,
            heroTitle,
          },
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Failed to update settings.",
        });
        return;
      }
      setFeedback({ type: "success", text: "Store settings saved." });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-md border px-4 py-3 text-xs ${
            feedback.type === "success"
              ? "border-success/30 bg-success/10 text-success"
              : "border-danger/30 bg-danger/10 text-danger"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 rounded-md border border-hairline bg-canvas p-6 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="set-brand">Brand Name</Label>
          <Input
            id="set-brand"
            required
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-tagline">Tagline</Label>
          <Input
            id="set-tagline"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-email">Support Email</Label>
          <Input
            id="set-email"
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-phone">Support Phone</Label>
          <Input
            id="set-phone"
            value={supportPhone}
            onChange={(e) => setSupportPhone(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-wa">WhatsApp Number (with country code)</Label>
          <Input
            id="set-wa"
            placeholder="9198XXXXXXXX"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-gst">GSTIN (Optional)</Label>
          <Input
            id="set-gst"
            value={gstin}
            onChange={(e) => setGstin(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-upi-id">Merchant UPI ID (for Checkout QR)</Label>
          <Input
            id="set-upi-id"
            placeholder="e.g. 8452831800@okbizaxis"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-upi-name">UPI Payee Display Name</Label>
          <Input
            id="set-upi-name"
            placeholder="e.g. Nikita Novelty"
            value={upiPayeeName}
            onChange={(e) => setUpiPayeeName(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-md border border-hairline bg-canvas p-6 md:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="set-flat-ship">Flat Shipping (₹)</Label>
          <Input
            id="set-flat-ship"
            type="number"
            min={0}
            value={flatShippingRupees}
            onChange={(e) => setFlatShippingRupees(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-free-ship">Free Shipping Threshold (₹ opt)</Label>
          <Input
            id="set-free-ship"
            type="number"
            min={0}
            value={freeThresholdRupees}
            onChange={(e) => setFreeThresholdRupees(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-cod-max">Max COD Order (₹ opt)</Label>
          <Input
            id="set-cod-max"
            type="number"
            min={0}
            value={codMaxRupees}
            onChange={(e) => setCodMaxRupees(e.target.value)}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={codEnabled}
            onChange={(e) => setCodEnabled(e.target.checked)}
            className="h-4 w-4 accent-obsidian"
          />
          Enable Cash on Delivery (COD)
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={taxInclusive}
            onChange={(e) => setTaxInclusive(e.target.checked)}
            className="h-4 w-4 accent-obsidian"
          />
          Prices Inclusive of Tax
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-md border border-hairline bg-canvas p-6">
        <div className="space-y-1.5">
          <Label htmlFor="set-announcement">Homepage Announcement Bar</Label>
          <Input
            id="set-announcement"
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="set-hero">Homepage Hero Headline</Label>
          <Input
            id="set-hero"
            value={heroTitle}
            onChange={(e) => setHeroTitle(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" size="lg" isLoading={saving}>
        {saving ? "Saving..." : "Save Store Settings"}
      </Button>
    </form>
  );
}
