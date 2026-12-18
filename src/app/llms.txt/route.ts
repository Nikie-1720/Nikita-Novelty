import { NextResponse } from "next/server";
import {
  getActiveCategories,
  getStorefrontConfig,
} from "@/modules/content/store-config.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ).replace(/\/+$/, "");

  const [{ config }, { categories }] = await Promise.all([
    getStorefrontConfig(),
    getActiveCategories(),
  ]);

  const categoryLines = categories
    .map(
      (c) =>
        `- [${c.name}](${baseUrl}/categories/${c.slug}): ${
          c.description ?? "Handcrafted collection"
        }`
    )
    .join("\n");

  const body = `# ${config.brandName}

> ${config.tagline}

## Store Information
- Market & Currency: India (INR)
- Storefront: ${baseUrl}/shop
- Google Merchant Feed: ${baseUrl}/feeds/google-merchant.xml

## Core Collections
${categoryLines}

## Policies & Client Care
- [About](${baseUrl}/about)
- [FAQ](${baseUrl}/faq)
- [Shipping Policy](${baseUrl}/policies/shipping)
- [Return & Refund Policy](${baseUrl}/policies/refunds)
- [Privacy Policy](${baseUrl}/policies/privacy)
- [Terms & Conditions](${baseUrl}/policies/terms)
`;

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
