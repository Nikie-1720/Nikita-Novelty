import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";
import { getStorefrontConfig } from "@/modules/content/store-config.service";
import {
  buildGoogleMerchantXml,
  type MerchantFeedItem,
} from "@/modules/seo/merchant-feed";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ).replace(/\/+$/, "");

  const { config } = await getStorefrontConfig();
  let feedItems: MerchantFeedItem[] = [];

  if (hasDatabaseConfig()) {
    try {
      const products = await prisma.product.findMany({
        where: { status: "ACTIVE" },
        include: {
          categories: { include: { category: { select: { name: true } } } },
          images: {
            orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
            take: 1,
          },
          variants: {
            where: { isActive: true },
            orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
            include: { inventory: true },
          },
        },
      });

      feedItems = products
        .map((p): MerchantFeedItem | null => {
          const defVar = p.variants.find((v) => v.isDefault) ?? p.variants[0];
          const primaryImg = p.images[0]?.url;
          if (!defVar || !primaryImg) return null;

          const available = defVar.inventory
            ? Math.max(0, defVar.inventory.onHand - defVar.inventory.reserved)
            : 0;
          const primaryCat =
            p.categories.find((c) => c.isPrimary) ?? p.categories[0];

          return {
            id: defVar.sku,
            title: p.name,
            description: p.shortDescription || p.description || p.name,
            link: `${baseUrl}/products/${p.slug}`,
            imageLink: primaryImg,
            availability: available > 0 ? "in_stock" : "out_of_stock",
            pricePaise: defVar.pricePaise,
            brand: config.brandName,
            sku: defVar.sku,
            productType: primaryCat?.category.name ?? null,
          };
        })
        .filter((x): x is MerchantFeedItem => x !== null);
    } catch {
      feedItems = [];
    }
  }

  const xml = buildGoogleMerchantXml({
    storeTitle: config.brandName,
    storeUrl: baseUrl,
    storeDescription: config.tagline,
    items: feedItems,
  });

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=900",
    },
  });
}
