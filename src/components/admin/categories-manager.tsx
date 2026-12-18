"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  parent: { id: string; name: string } | null;
  _count: { products: number; children: number };
}

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [parentId, setParentId] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState("0");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          parentId: parentId || null,
          description,
          sortOrder: Number(sortOrder || "0"),
          isActive: true,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message ?? "Could not create category.");
        return;
      }
      setName("");
      setSlug("");
      setDescription("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    const res = await fetch(`/api/v1/admin/categories/${id}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as {
      success: boolean;
      error?: { message: string };
    };
    if (!res.ok || !json.success) {
      setError(json.error?.message ?? "Cannot delete category.");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-md border border-hairline bg-canvas p-6"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider">
          Add Category / Subcategory
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Name</Label>
            <Input
              id="cat-name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-+|-+$/g, "")
                );
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-slug">Slug</Label>
            <Input
              id="cat-slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-parent">Parent (Optional)</Label>
            <select
              id="cat-parent"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="flex h-11 w-full border border-hairline bg-canvas px-3 text-sm"
            >
              <option value="">Top-Level Category</option>
              {initialCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-sort">Sort Order</Label>
            <Input
              id="cat-sort"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cat-desc">Description</Label>
          <Input
            id="cat-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        {error ? <p className="text-xs text-danger">{error}</p> : null}
        <Button type="submit" size="sm" isLoading={saving}>
          Create Category
        </Button>
      </form>

      <div className="overflow-x-auto rounded-md border border-hairline bg-canvas">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-hairline bg-alabaster text-ink-muted">
            <tr>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Slug</th>
              <th className="p-3.5">Parent</th>
              <th className="p-3.5">Products</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {initialCategories.map((cat) => (
              <tr key={cat.id}>
                <td className="p-3.5 font-medium">{cat.name}</td>
                <td className="p-3.5 text-ink-muted">{cat.slug}</td>
                <td className="p-3.5 text-ink-secondary">
                  {cat.parent?.name ?? "—"}
                </td>
                <td className="p-3.5 tabular-nums">{cat._count.products}</td>
                <td className="p-3.5">
                  <Badge variant={cat.isActive ? "success" : "secondary"}>
                    {cat.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="p-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    className="text-danger hover:underline"
                  >
                    Delete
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
