"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ProfileFormProps {
  initialProfile: {
    name: string;
    email: string;
    phone: string;
    whatsappOptIn: boolean;
  };
}

export function ProfileForm({ initialProfile }: ProfileFormProps) {
  const [name, setName] = React.useState(initialProfile.name);
  const [phone, setPhone] = React.useState(initialProfile.phone);
  const [whatsappOptIn, setWhatsappOptIn] = React.useState(
    initialProfile.whatsappOptIn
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
      const res = await fetch("/api/v1/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, whatsappOptIn }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error?.message ?? "Could not update profile.",
        });
        return;
      }
      setFeedback({ type: "success", text: "Profile updated." });
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="profile-email">Email Address</Label>
        <Input id="profile-email" value={initialProfile.email} disabled />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="profile-name">Full Name</Label>
        <Input
          id="profile-name"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="profile-phone">Mobile Number (India)</Label>
        <Input
          id="profile-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 98XXXXXXXX"
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 border border-hairline bg-alabaster p-4 text-xs text-ink-secondary">
        <input
          type="checkbox"
          checked={whatsappOptIn}
          onChange={(e) => setWhatsappOptIn(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-obsidian"
        />
        <span>
          Receive transactional order, payment, and shipment updates via
          WhatsApp when enabled.
        </span>
      </label>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "success"
              ? "border border-success/30 bg-success/10 px-4 py-2.5 text-xs text-success"
              : "border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs text-danger"
          }
        >
          {feedback.text}
        </div>
      ) : null}

      <Button type="submit" isLoading={saving}>
        {saving ? "Saving..." : "Save Profile"}
      </Button>
    </form>
  );
}
