export interface MerchantFeedItem {
  id: string;
  title: string;
  description: string;
  link: string;
  imageLink: string;
  availability: "in_stock" | "out_of_stock";
  pricePaise: number;
  brand: string;
  sku: string;
  productType?: string | null;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Generates an RSS 2.0 XML product feed formatted for Google Merchant Center (INR).
 */
export function buildGoogleMerchantXml(params: {
  storeTitle: string;
  storeUrl: string;
  storeDescription: string;
  items: MerchantFeedItem[];
}): string {
  const itemsXml = params.items
    .map((item) => {
      const formattedPrice = `${(item.pricePaise / 100).toFixed(2)} INR`;
      return `    <item>
      <g:id>${escapeXml(item.id)}</g:id>
      <g:title>${escapeXml(item.title)}</g:title>
      <g:description>${escapeXml(item.description)}</g:description>
      <g:link>${escapeXml(item.link)}</g:link>
      <g:image_link>${escapeXml(item.imageLink)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>${item.availability}</g:availability>
      <g:price>${formattedPrice}</g:price>
      <g:brand>${escapeXml(item.brand)}</g:brand>
      <g:mpn>${escapeXml(item.sku)}</g:mpn>
      ${
        item.productType
          ? `<g:product_type>${escapeXml(item.productType)}</g:product_type>`
          : ""
      }
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(params.storeTitle)}</title>
    <link>${escapeXml(params.storeUrl)}</link>
    <description>${escapeXml(params.storeDescription)}</description>
${itemsXml}
  </channel>
</rss>`;
}
