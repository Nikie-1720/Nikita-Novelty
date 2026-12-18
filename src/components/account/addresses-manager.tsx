"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export interface SavedAddressDto {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

interface AddressesManagerProps {
  initialAddresses: SavedAddressDto[];
}

export function AddressesManager({ initialAddresses }: AddressesManagerProps) {
  const [addresses, setAddresses] = React.useState(initialAddresses);
  const [showForm, setShowForm] = React.useState(initialAddresses.length === 0);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [label, setLabel] = React.useState("Home");
  const [recipientName, setRecipientName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [line1, setLine1] = React.useState("");
  const [line2, setLine2] = React.useState("");
  const [landmark, setLandmark] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("");
  const [pincode, setPincode] = React.useState("");
  const [isDefault, setIsDefault] = React.useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          recipientName,
          phone,
          line1,
          line2,
          landmark,
          city,
          state,
          pincode,
          isDefault,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: SavedAddressDto;
        error?: { message: string };
      };

      if (!res.ok || !json.success || !json.data) {
        setError(json.error?.message ?? "Could not save address.");
        return;
      }

      const listRes = await fetch("/api/v1/account/addresses");
      const listJson = (await listRes.json()) as {
        success: boolean;
        data?: SavedAddressDto[];
      };
      if (listJson.success && listJson.data) {
        setAddresses(listJson.data);
      }

      setRecipientName("");
      setPhone("");
      setLine1("");
      setLine2("");
      setLandmark("");
      setCity("");
      setState("");
      setPincode("");
      setIsDefault(false);
      setShowForm(false);
    } catch {
      setError("Network error while saving address.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/v1/account/addresses/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-secondary">
          Manage your saved delivery addresses in India.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {showForm ? "Cancel" : "Add Address"}
        </Button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleCreate}
          className="space-y-4 border border-hairline bg-alabaster p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="addr-label">Label</Label>
              <Input
                id="addr-label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-name">Recipient Name</Label>
              <Input
                id="addr-name"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-phone">Mobile Number</Label>
              <Input
                id="addr-phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98XXXXXXXX"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-line1">Address Line 1</Label>
            <Input
              id="addr-line1"
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="addr-line2">Address Line 2 (Optional)</Label>
              <Input
                id="addr-line2"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-landmark">Landmark (Optional)</Label>
              <Input
                id="addr-landmark"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="addr-city">City</Label>
              <Input
                id="addr-city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-state">State</Label>
              <Input
                id="addr-state"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-pincode">Pincode</Label>
              <Input
                id="addr-pincode"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="400001"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 accent-obsidian"
            />
            <span>Set as default delivery address</span>
          </label>

          {error ? (
            <div
              role="alert"
              className="border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
            >
              {error}
            </div>
          ) : null}

          <div>
            <Button type="submit" isLoading={saving}>
              {saving ? "Saving..." : "Save Address"}
            </Button>
          </div>
        </form>
      ) : null}

      {addresses.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-col justify-between border border-hairline bg-canvas p-5"
            >
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                    {addr.label}
                  </span>
                  {addr.isDefault ? (
                    <Badge variant="champagne">Default</Badge>
                  ) : null}
                </div>
                <p className="font-medium text-ink">{addr.recipientName}</p>
                <p className="text-ink-secondary">{addr.line1}</p>
                {addr.line2 ? (
                  <p className="text-ink-secondary">{addr.line2}</p>
                ) : null}
                <p className="text-ink-secondary">
                  {addr.city}, {addr.state} — {addr.pincode}
                </p>
                <p className="text-xs text-ink-muted">Phone: {addr.phone}</p>
              </div>
              <div className="mt-4 flex justify-end border-t border-hairline pt-3">
                <button
                  type="button"
                  onClick={() => handleDelete(addr.id)}
                  className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
