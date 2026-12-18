"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CategoryOption {
  id: string;
  name: string;
}

interface VariantDraft {
  id?: string;
  sku: string;
  title: string;
  attributes?: Record<string, string>;
  priceRupees: string;
  mrpRupees: string;
  initialStock: string;
  lowStockThreshold: string;
  isDefault: boolean;
  isActive: boolean;
}

interface ImageDraft {
  url: string;
  cloudinaryPublicId?: string | null;
  altText: string;
  isPrimary: boolean;
}

interface SpecDraft {
  key: string;
  value: string;
}

interface ProductFormProps {
  categories: CategoryOption[];
  initialProduct?: {
    id: string;
    name: string;
    slug: string;
    baseSku: string;
    shortDescription: string | null;
    description: string | null;
    status: "DRAFT" | "ACTIVE" | "ARCHIVED";
    isFeatured: boolean;
    categoryIds: string[];
    specifications: SpecDraft[];
    hsnCode: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    variants: VariantDraft[];
    images: ImageDraft[];
  };
}

export function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [name, setName] = React.useState(initialProduct?.name ?? "");
  const [slug, setSlug] = React.useState(initialProduct?.slug ?? "");
  const [baseSku, setBaseSku] = React.useState(initialProduct?.baseSku ?? "");
  const [shortDescription, setShortDescription] = React.useState(
    initialProduct?.shortDescription ?? ""
  );
  const [description, setDescription] = React.useState(
    initialProduct?.description ?? ""
  );
  const [status, setStatus] = React.useState<"DRAFT" | "ACTIVE" | "ARCHIVED">(
    initialProduct?.status ?? "DRAFT"
  );
  const [isFeatured, setIsFeatured] = React.useState(
    initialProduct?.isFeatured ?? false
  );
  const [selectedCategoryIds, setSelectedCategoryIds] = React.useState<string[]>(
    initialProduct?.categoryIds ?? (categories[0] ? [categories[0].id] : [])
  );
  const [hsnCode, setHsnCode] = React.useState(initialProduct?.hsnCode ?? "");
  const [seoTitle, setSeoTitle] = React.useState(initialProduct?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = React.useState(
    initialProduct?.seoDescription ?? ""
  );

  const [variants, setVariants] = React.useState<VariantDraft[]>(
    initialProduct?.variants ?? [
      {
        sku: "",
        title: "Standard",
        priceRupees: "",
        mrpRupees: "",
        initialStock: "10",
        lowStockThreshold: "5",
        isDefault: true,
        isActive: true,
      },
    ]
  );

  const [images, setImages] = React.useState<ImageDraft[]>(
    initialProduct?.images ?? []
  );
  const [specs, setSpecs] = React.useState<SpecDraft[]>(
    initialProduct?.specifications ?? []
  );

  const [newImageUrl, setNewImageUrl] = React.useState("");
  const [newImageAlt, setNewImageAlt] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const autoGenerateSlug = (val: string) => {
    setName(val);
    if (!isEditing) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  };

  const toggleCategory = (id: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleCloudinaryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const signRes = await fetch("/api/v1/admin/media/sign-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder: "products",
          mimeType: file.type,
          fileSizeBytes: file.size,
        }),
      });
      const signJson = (await signRes.json()) as {
        success: boolean;
        data?: {
          uploadUrl: string;
          apiKey: string;
          timestamp: number;
          folder: string;
          signature: string;
        };
        error?: { message: string };
      };

      if (!signRes.ok || !signJson.success || !signJson.data) {
        setError(
          signJson.error?.message ??
            "Cloudinary upload is not configured yet. You can paste an image URL below."
        );
        return;
      }

      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", signJson.data.apiKey);
      fd.append("timestamp", String(signJson.data.timestamp));
      fd.append("folder", signJson.data.folder);
      fd.append("signature", signJson.data.signature);

      const uploadRes = await fetch(signJson.data.uploadUrl, {
        method: "POST",
        body: fd,
      });
      const uploadJson = (await uploadRes.json()) as {
        secure_url?: string;
        public_id?: string;
      };
      if (!uploadRes.ok || !uploadJson.secure_url) {
        setError("Cloudinary upload failed.");
        return;
      }

      setImages((prev) => [
        ...prev,
        {
          url: uploadJson.secure_url!,
          cloudinaryPublicId: uploadJson.public_id ?? null,
          altText: name || "Product image",
          isPrimary: prev.length === 0,
        },
      ]);
    } catch {
      setError("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = {
        name,
        slug,
        baseSku,
        shortDescription,
        description,
        status,
        isFeatured,
        categoryIds: selectedCategoryIds,
        specifications: specs.filter((s) => s.key.trim() && s.value.trim()),
        hsnCode,
        seoTitle,
        seoDescription,
        variants: variants.map((v, idx) => ({
          ...(v.id ? { id: v.id } : {}),
          sku: v.sku,
          title: v.title,
          attributes: v.attributes ?? {},
          pricePaise: Math.round(Number(v.priceRupees) * 100),
          mrpPaise: v.mrpRupees ? Math.round(Number(v.mrpRupees) * 100) : null,
          isDefault: v.isDefault || idx === 0,
          isActive: v.isActive,
          initialStock: Number(v.initialStock || "0"),
          lowStockThreshold: Number(v.lowStockThreshold || "5"),
        })),
        images: images.map((img, idx) => ({
          ...img,
          isPrimary: img.isPrimary || idx === 0,
          sortOrder: idx,
        })),
      };

      const url = initialProduct
        ? `/api/v1/admin/products/${initialProduct.id}`
        : "/api/v1/admin/products";
      const method = initialProduct ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Could not save product.");
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error ? (
        <div
          role="alert"
          className="rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger"
        >
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 rounded-md border border-hairline bg-canvas p-6 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prod-name">Product Name</Label>
          <Input
            id="prod-name"
            required
            value={name}
            onChange={(e) => autoGenerateSlug(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prod-slug">URL Slug</Label>
          <Input
            id="prod-slug"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prod-sku">Base SKU</Label>
          <Input
            id="prod-sku"
            required
            value={baseSku}
            onChange={(e) => setBaseSku(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="prod-status">Status</Label>
            <select
              id="prod-status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "DRAFT" | "ACTIVE" | "ARCHIVED")
              }
              className="flex h-11 w-full border border-hairline bg-canvas px-3 text-sm"
            >
              <option value="DRAFT">DRAFT</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-obsidian"
              />
              Featured Product
            </label>
          </div>
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="prod-short">Short Summary</Label>
          <Input
            id="prod-short"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="prod-desc">Full Description</Label>
          <Textarea
            id="prod-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label>Categories</Label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const checked = selectedCategoryIds.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`border px-3 py-1.5 text-xs ${
                    checked
                      ? "border-obsidian bg-obsidian text-white"
                      : "border-hairline bg-alabaster text-ink"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Variants */}
      <div className="space-y-4 rounded-md border border-hairline bg-canvas p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider">
            Variants &amp; INR Pricing
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setVariants((prev) => [
                ...prev,
                {
                  sku: "",
                  title: "",
                  priceRupees: "",
                  mrpRupees: "",
                  initialStock: "0",
                  lowStockThreshold: "5",
                  isDefault: false,
                  isActive: true,
                },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add Variant
          </Button>
        </div>

        {variants.map((v, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 gap-3 border border-hairline bg-alabaster p-4 sm:grid-cols-6"
          >
            <Input
              placeholder="Variant SKU"
              required
              value={v.sku}
              onChange={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, sku: e.target.value } : item
                  )
                )
              }
            />
            <Input
              placeholder="Title (e.g. Maroon)"
              required
              value={v.title}
              onChange={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, title: e.target.value } : item
                  )
                )
              }
            />
            <Input
              type="number"
              placeholder="Price (₹)"
              required
              min={1}
              value={v.priceRupees}
              onChange={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, priceRupees: e.target.value } : item
                  )
                )
              }
            />
            <Input
              type="number"
              placeholder="MRP (₹ optional)"
              min={1}
              value={v.mrpRupees}
              onChange={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, mrpRupees: e.target.value } : item
                  )
                )
              }
            />
            <Input
              type="number"
              placeholder="Initial Stock"
              disabled={Boolean(v.id)}
              value={v.initialStock}
              onChange={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, initialStock: e.target.value } : item
                  )
                )
              }
            />
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs">
                <input
                  type="radio"
                  name="defaultVariant"
                  checked={v.isDefault}
                  onChange={() =>
                    setVariants((prev) =>
                      prev.map((item, i) => ({
                        ...item,
                        isDefault: i === idx,
                      }))
                    )
                  }
                />{" "}
                Default
              </label>
              {variants.length > 1 && !v.id ? (
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-ink-muted hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* Product Images */}
      <div className="space-y-4 rounded-md border border-hairline bg-canvas p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider">
            Gallery Images
          </h2>
          <label className="inline-flex cursor-pointer items-center gap-2 border border-obsidian px-3 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-obsidian hover:text-white">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Upload via Cloudinary"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleCloudinaryUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Or paste HTTPS image URL"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Alt text"
            value={newImageAlt}
            onChange={(e) => setNewImageAlt(e.target.value)}
            className="w-56"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (!newImageUrl.trim()) return;
              setImages((prev) => [
                ...prev,
                {
                  url: newImageUrl.trim(),
                  altText: newImageAlt.trim() || name || "Product image",
                  isPrimary: prev.length === 0,
                },
              ]);
              setNewImageUrl("");
              setNewImageAlt("");
            }}
          >
            Add URL
          </Button>
        </div>

        {images.length > 0 ? (
          <div className="space-y-2">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 border border-hairline bg-alabaster px-3 py-2 text-xs"
              >
                <span className="truncate">{img.url}</span>
                <div className="flex items-center gap-3">
                  <span>{img.isPrimary ? "Primary" : "Gallery"}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-danger"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Specifications & SEO */}
      <div className="grid grid-cols-1 gap-6 rounded-md border border-hairline bg-canvas p-6 md:grid-cols-2">
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider">
              Specifications
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setSpecs((prev) => [...prev, { key: "", value: "" }])
              }
            >
              Add Spec
            </Button>
          </div>
          {specs.map((spec, idx) => (
            <div key={idx} className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Attribute (e.g. Material)"
                value={spec.key}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((s, i) =>
                      i === idx ? { ...s, key: e.target.value } : s
                    )
                  )
                }
              />
              <Input
                placeholder="Value (e.g. Quilted Cotton)"
                value={spec.value}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((s, i) =>
                      i === idx ? { ...s, value: e.target.value } : s
                    )
                  )
                }
              />
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prod-hsn">HSN Code (Optional)</Label>
          <Input
            id="prod-hsn"
            value={hsnCode}
            onChange={(e) => setHsnCode(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prod-seo-title">SEO Title</Label>
          <Input
            id="prod-seo-title"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
          />
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="prod-seo-desc">SEO Description</Label>
          <Textarea
            id="prod-seo-desc"
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" size="lg" isLoading={saving}>
        {saving
          ? "Saving..."
          : isEditing
            ? "Update Product"
            : "Create Product"}
      </Button>
    </form>
  );
}
