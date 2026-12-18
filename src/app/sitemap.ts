import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import { CORE_CATEGORY_FALLBACK } from "@/modules/content/store-config.service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ).replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/shop",
    "/categories",
    "/about",
    "/contact",
    "/faq",
    "/journal",
    "/policies/privacy",
    "/policies/terms",
    "/policies/shipping",
    "/policies/cancellation",
    "/policies/refunds",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === "" || path === "/shop" ? "daily" : "weekly",
    priority: path === "" ? 1.0 : 0.7,
  }));

  if (!hasDatabaseConfig()) {
    const fallbackCategories = CORE_CATEGORY_FALLBACK.map((c) => ({
      url: `${baseUrl}/categories/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
    return [...staticRoutes, ...fallbackCategories];
  }

  try {
    const [products, categories, posts] = await Promise.all([
      prisma.product.findMany({
        where: { status: "ACTIVE" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    return [
      ...staticRoutes,
      ...categories.map((c) => ({
        url: `${baseUrl}/categories/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...products.map((p) => ({
        url: `${baseUrl}/products/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "daily" as const,
        priority: 0.9,
      })),
      ...posts.map((post) => ({
        url: `${baseUrl}/journal/${post.slug}`,
        lastModified: post.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
