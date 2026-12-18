import { PrismaClient, ProductStatus } from "@prisma/client";

const prisma = new PrismaClient();

interface VariantSeed {
  sku: string;
  title: string;
  size: string;
  color: string;
  pricePaise: number;
  mrpPaise: number;
  imageUrl?: string;
  imageAlt?: string;
  isDefault?: boolean;
  onHand?: number;
}

interface ProductSeed {
  categorySlug: string;
  name: string;
  slug: string;
  baseSku: string;
  shortDescription: string;
  description: string;
  isFeatured: boolean;
  hsnCode: string;
  gstRateBps: number;
  weightGrams: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  specifications: Array<{ key: string; value: string }>;
  groupImage?: { url: string; altText: string };
  extraImages?: Array<{ url: string; altText: string }>;
  variants: VariantSeed[];
}

const CATALOGUE_PRODUCTS: ProductSeed[] = [
  {
    categorySlug: "batua",
    name: "Floral Embroidered Pearl-Handle Drawstring Batua",
    slug: "floral-pearl-handle-batua",
    baseSku: "BAT-FLR-01",
    shortDescription:
      "Richly embroidered silk-finish bridal batua pouch with multi-strand pearl handle, pearl edging, and gold jhumki tassels.",
    description:
      "Crafted for weddings, mehendi favours, and festive gifting, this drawstring batua showcases botanical floral threadwork and gold sequin accents framed by hand-beaded pearl piping and triple-strand pearl carry straps.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 260,
    lengthCm: 23,
    widthCm: 8,
    heightCm: 20,
    specifications: [
      { key: "Dimensions", value: "Approx. 9 × 8 in (23 × 20 cm)" },
      { key: "Handle", value: "Multi-strand faux pearl strap & golden dori" },
      { key: "Embellishment", value: "Floral zari threadwork, sequin & pearl edging" },
      { key: "Closure", value: "Drawstring with brass-finish bell tassels" },
    ],
    groupImage: {
      url: "/catalogue/batua-group.jpg",
      altText: "Collection of Floral Embroidered Pearl-Handle Drawstring Batuas in multiple colours",
    },
    variants: [
      {
        sku: "BAT-FLR-01-EMR",
        title: "Free Size / Emerald Green",
        size: "Free Size (9 × 8 in)",
        color: "Emerald Green",
        pricePaise: 20000,
        mrpPaise: 29900,
        imageUrl: "/catalogue/batua-emerald-green.jpg",
        imageAlt: "Emerald Green Floral Embroidered Pearl-Handle Batua",
        isDefault: true,
      },
      {
        sku: "BAT-FLR-01-PNK",
        title: "Free Size / Blush Pink",
        size: "Free Size (9 × 8 in)",
        color: "Blush Pink",
        pricePaise: 20000,
        mrpPaise: 29900,
        imageUrl: "/catalogue/batua-blush-pink.jpg",
        imageAlt: "Blush Pink Floral Embroidered Pearl-Handle Batua",
      },
      {
        sku: "BAT-FLR-01-YLW",
        title: "Free Size / Mustard Yellow",
        size: "Free Size (9 × 8 in)",
        color: "Mustard Yellow",
        pricePaise: 20000,
        mrpPaise: 29900,
        imageUrl: "/catalogue/batua-mustard-yellow.jpg",
        imageAlt: "Mustard Yellow Floral Embroidered Pearl-Handle Batua",
      },
      {
        sku: "BAT-FLR-01-IVR",
        title: "Free Size / Ivory Off-White",
        size: "Free Size (9 × 8 in)",
        color: "Ivory Off-White",
        pricePaise: 20000,
        mrpPaise: 29900,
        imageUrl: "/catalogue/batua-ivory-white.jpg",
        imageAlt: "Ivory Off-White Floral Embroidered Pearl-Handle Batua",
      },
      {
        sku: "BAT-FLR-01-PCH",
        title: "Free Size / Peach",
        size: "Free Size (9 × 8 in)",
        color: "Peach",
        pricePaise: 20000,
        mrpPaise: 29900,
        imageUrl: "/catalogue/batua-peach.jpg",
        imageAlt: "Peach Floral Embroidered Pearl-Handle Batua",
      },
      {
        sku: "BAT-FLR-01-RAN",
        title: "Free Size / Rani Pink",
        size: "Free Size (9 × 8 in)",
        color: "Rani Pink",
        pricePaise: 20000,
        mrpPaise: 29900,
        imageUrl: "/catalogue/batua-rani-pink.jpg",
        imageAlt: "Rani Pink Floral Embroidered Pearl-Handle Batua",
      },
      {
        sku: "BAT-FLR-01-MRN",
        title: "Free Size / Deep Maroon",
        size: "Free Size (9 × 8 in)",
        color: "Deep Maroon",
        pricePaise: 20000,
        mrpPaise: 29900,
        imageUrl: "/catalogue/batua-deep-maroon.jpg",
        imageAlt: "Deep Maroon Floral Embroidered Pearl-Handle Batua",
      },
    ],
  },
  {
    categorySlug: "saree-cover",
    name: "Quilted Floral Medallion Window Saree Cover",
    slug: "quilted-floral-medallion-saree-cover",
    baseSku: "SAR-MED-01",
    shortDescription:
      "Diamond-quilted silk-satin saree organizer featuring a transparent viewing window and central round floral-embroidered medallion patch.",
    description:
      "Designed to protect Kanjivaram, Banarasi, and delicate heirloom weaves from wardrobe dust and snagging, with smooth zipper closure and an instant-view clear panel topped by an embroidered circular motif.",
    isFeatured: true,
    hsnCode: "630790",
    gstRateBps: 1200,
    weightGrams: 340,
    lengthCm: 41,
    widthCm: 36,
    heightCm: 15,
    specifications: [
      { key: "Style", value: "Round Floral Medallion Window" },
      { key: "Sizes Available", value: "Standard (3–4 Sarees) & Jumbo (6–8 Sarees)" },
      { key: "Construction", value: "Diamond-quilted fabric with clear PVC window" },
    ],
    groupImage: {
      url: "/catalogue/saree-medallion-group.jpg",
      altText: "Group collection of Quilted Floral Medallion Window Saree Covers inside wardrobe",
    },
    variants: [
      {
        sku: "SAR-MED-STD-PNK",
        title: "7-Inch (4–6 Sarees) / Pink",
        size: "7-Inch (16×14×7 in · 4–6 Sarees)",
        color: "Pink",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-medallion-pink.jpg",
        imageAlt: "Pink Quilted Floral Medallion Window Saree Cover",
        isDefault: true,
      },
      {
        sku: "SAR-MED-STD-GRY",
        title: "7-Inch (4–6 Sarees) / Slate Grey",
        size: "7-Inch (16×14×7 in · 4–6 Sarees)",
        color: "Slate Grey",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-medallion-slate-grey.jpg",
        imageAlt: "Slate Grey Quilted Floral Medallion Window Saree Cover",
      },
      {
        sku: "SAR-MED-STD-SGE",
        title: "7-Inch (4–6 Sarees) / Sage Green",
        size: "7-Inch (16×14×7 in · 4–6 Sarees)",
        color: "Sage Green",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-medallion-sage-green.jpg",
        imageAlt: "Sage Green Quilted Floral Medallion Window Saree Cover",
      },
      {
        sku: "SAR-MED-STD-BGE",
        title: "7-Inch (4–6 Sarees) / Beige",
        size: "7-Inch (16×14×7 in · 4–6 Sarees)",
        color: "Beige",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-medallion-beige.jpg",
        imageAlt: "Beige Quilted Floral Medallion Window Saree Cover",
      },
      {
        sku: "SAR-MED-STD-RED",
        title: "7-Inch (4–6 Sarees) / Crimson Red",
        size: "7-Inch (16×14×7 in · 4–6 Sarees)",
        color: "Crimson Red",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-medallion-red.jpg",
        imageAlt: "Crimson Red Quilted Floral Medallion Window Saree Cover",
      },
      {
        sku: "SAR-MED-JMB-PNK",
        title: "10-Inch Jumbo (8–10 Sarees) / Pink",
        size: "10-Inch Jumbo (16×14×10 in · 8–10 Sarees)",
        color: "Pink",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
      {
        sku: "SAR-MED-JMB-GRY",
        title: "10-Inch Jumbo (8–10 Sarees) / Slate Grey",
        size: "10-Inch Jumbo (16×14×10 in · 8–10 Sarees)",
        color: "Slate Grey",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
      {
        sku: "SAR-MED-JMB-SGE",
        title: "10-Inch Jumbo (8–10 Sarees) / Sage Green",
        size: "10-Inch Jumbo (16×14×10 in · 8–10 Sarees)",
        color: "Sage Green",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
      {
        sku: "SAR-MED-JMB-BGE",
        title: "10-Inch Jumbo (8–10 Sarees) / Beige",
        size: "10-Inch Jumbo (16×14×10 in · 8–10 Sarees)",
        color: "Beige",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
      {
        sku: "SAR-MED-JMB-RED",
        title: "10-Inch Jumbo (8–10 Sarees) / Crimson Red",
        size: "10-Inch Jumbo (16×14×10 in · 8–10 Sarees)",
        color: "Crimson Red",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
    ],
  },
  {
    categorySlug: "saree-cover",
    name: "All-Over Embroidered Quilted Saree Organizer",
    slug: "embroidered-quilted-saree-organizer-design-2",
    baseSku: "SAR-EMB-02",
    shortDescription:
      "Structured trousseau saree storage box and flat pouches adorned with all-over floral thread embroidery, dual metal zippers, and clear window.",
    description:
      "Bridal saree storage organizer featuring botanical zari and floral thread embroidery across quilted panels with a wide front clear window for effortless wardrobe access.",
    isFeatured: true,
    hsnCode: "630790",
    gstRateBps: 1200,
    weightGrams: 460,
    lengthCm: 43,
    widthCm: 36,
    heightCm: 23,
    specifications: [
      { key: "Style", value: "All-Over Floral Embroidered Box & Fold" },
      { key: "Sizes Available", value: "Medium Fold (4 Sarees) & Large Box (8–10 Sarees)" },
      { key: "Closure", value: "Smooth twin-pull top zipper" },
    ],
    groupImage: {
      url: "/catalogue/saree-embroidered-group.jpg",
      altText: "All-Over Embroidered Quilted Saree Organizer group showcase",
    },
    variants: [
      {
        sku: "SAR-EMB-LRG-RAN",
        title: "10-Inch Large Box (8–10 Sarees) / Rani Pink",
        size: "10-Inch Large Box (17×14×10 in · 8–10 Sarees)",
        color: "Rani Pink",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-embroidered-rani-pink.jpg",
        imageAlt: "Rani Pink All-Over Embroidered Saree Organizer Box",
        isDefault: true,
      },
      {
        sku: "SAR-EMB-LRG-RED",
        title: "10-Inch Large Box (8–10 Sarees) / Crimson Red",
        size: "10-Inch Large Box (17×14×10 in · 8–10 Sarees)",
        color: "Crimson Red",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-embroidered-red.jpg",
        imageAlt: "Crimson Red All-Over Embroidered Saree Organizer Box",
      },
      {
        sku: "SAR-EMB-LRG-CRM",
        title: "10-Inch Large Box (8–10 Sarees) / Cream Beige",
        size: "10-Inch Large Box (17×14×10 in · 8–10 Sarees)",
        color: "Cream Beige",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-embroidered-cream-beige.jpg",
        imageAlt: "Cream Beige All-Over Embroidered Saree Organizer Box",
      },
      {
        sku: "SAR-EMB-LRG-MRN",
        title: "10-Inch Large Box (8–10 Sarees) / Wine Maroon",
        size: "10-Inch Large Box (17×14×10 in · 8–10 Sarees)",
        color: "Wine Maroon",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-embroidered-maroon.jpg",
        imageAlt: "Wine Maroon All-Over Embroidered Saree Organizer Box",
      },
      {
        sku: "SAR-EMB-LRG-GRY",
        title: "10-Inch Large Box (8–10 Sarees) / Slate Grey",
        size: "10-Inch Large Box (17×14×10 in · 8–10 Sarees)",
        color: "Slate Grey",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-embroidered-slate-grey.jpg",
        imageAlt: "Slate Grey All-Over Embroidered Saree Organizer Box",
      },
      {
        sku: "SAR-EMB-MED-RAN",
        title: "7-Inch Medium Box (4–6 Sarees) / Rani Pink",
        size: "7-Inch Medium Box (16×14×7 in · 4–6 Sarees)",
        color: "Rani Pink",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-EMB-MED-RED",
        title: "7-Inch Medium Box (4–6 Sarees) / Crimson Red",
        size: "7-Inch Medium Box (16×14×7 in · 4–6 Sarees)",
        color: "Crimson Red",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-EMB-MED-CRM",
        title: "7-Inch Medium Box (4–6 Sarees) / Cream Beige",
        size: "7-Inch Medium Box (16×14×7 in · 4–6 Sarees)",
        color: "Cream Beige",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-EMB-MED-MRN",
        title: "7-Inch Medium Box (4–6 Sarees) / Wine Maroon",
        size: "7-Inch Medium Box (16×14×7 in · 4–6 Sarees)",
        color: "Wine Maroon",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-EMB-MED-GRY",
        title: "7-Inch Medium Box (4–6 Sarees) / Slate Grey",
        size: "7-Inch Medium Box (16×14×7 in · 4–6 Sarees)",
        color: "Slate Grey",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
    ],
  },
  {
    categorySlug: "saree-cover",
    name: "Decorative Checkered-Flap Pearl Brooch Saree Cover",
    slug: "decorative-pearl-brooch-saree-cover",
    baseSku: "SAR-DEC-01",
    shortDescription:
      "Statement bridal saree cover featuring a metallic checkered wave flap accented with a Kundan & pearl round brooch.",
    description:
      "Finished with gold-lattice quilting along the top wave flap and an ornamental pearl brooch clasp, this decorative saree cover elevates wedding trousseau gifting and wardrobe presentation.",
    isFeatured: false,
    hsnCode: "630790",
    gstRateBps: 1200,
    weightGrams: 380,
    lengthCm: 41,
    widthCm: 36,
    heightCm: 15,
    specifications: [
      { key: "Style", value: "Decorative Checkered Flap with Pearl Brooch" },
      { key: "Sizes Available", value: "Envelope Pouch (1–2 Sarees) & Gusset Box (5–6 Sarees)" },
    ],
    groupImage: {
      url: "/catalogue/saree-decorative-group.jpg",
      altText: "Group showcase of Decorative Checkered-Flap Pearl Brooch Saree Covers",
    },
    variants: [
      {
        sku: "SAR-DEC-BOX-RED",
        title: "7-Inch Box (4–6 Sarees) / Crimson Red",
        size: "7-Inch Box (16×14×7 in · 4–6 Sarees)",
        color: "Crimson Red",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-decorative-red.jpg",
        imageAlt: "Crimson Red Decorative Pearl Brooch Saree Cover",
        isDefault: true,
      },
      {
        sku: "SAR-DEC-BOX-CHM",
        title: "7-Inch Box (4–6 Sarees) / Champagne Beige",
        size: "7-Inch Box (16×14×7 in · 4–6 Sarees)",
        color: "Champagne Beige",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-decorative-champagne-beige.jpg",
        imageAlt: "Champagne Beige Decorative Pearl Brooch Saree Cover",
      },
      {
        sku: "SAR-DEC-BOX-SGE",
        title: "7-Inch Box (4–6 Sarees) / Sage Green",
        size: "7-Inch Box (16×14×7 in · 4–6 Sarees)",
        color: "Sage Green",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-decorative-sage-green.jpg",
        imageAlt: "Sage Green Decorative Pearl Brooch Saree Cover",
      },
      {
        sku: "SAR-DEC-BOX-MRN",
        title: "7-Inch Box (4–6 Sarees) / Wine Maroon",
        size: "7-Inch Box (16×14×7 in · 4–6 Sarees)",
        color: "Wine Maroon",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-decorative-maroon.jpg",
        imageAlt: "Wine Maroon Decorative Pearl Brooch Saree Cover",
      },
      {
        sku: "SAR-DEC-BOX-RAN",
        title: "7-Inch Box (4–6 Sarees) / Rani Pink",
        size: "7-Inch Box (16×14×7 in · 4–6 Sarees)",
        color: "Rani Pink",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-decorative-rani-pink.jpg",
        imageAlt: "Rani Pink Decorative Pearl Brooch Saree Cover",
      },
      {
        sku: "SAR-DEC-ENV-RED",
        title: "10-Inch Box (8–10 Sarees) / Crimson Red",
        size: "10-Inch Box (16×14×10 in · 8–10 Sarees)",
        color: "Crimson Red",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
      {
        sku: "SAR-DEC-ENV-CHM",
        title: "10-Inch Box (8–10 Sarees) / Champagne Beige",
        size: "10-Inch Box (16×14×10 in · 8–10 Sarees)",
        color: "Champagne Beige",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
      {
        sku: "SAR-DEC-ENV-SGE",
        title: "10-Inch Box (8–10 Sarees) / Sage Green",
        size: "10-Inch Box (16×14×10 in · 8–10 Sarees)",
        color: "Sage Green",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
      {
        sku: "SAR-DEC-ENV-MRN",
        title: "10-Inch Box (8–10 Sarees) / Wine Maroon",
        size: "10-Inch Box (16×14×10 in · 8–10 Sarees)",
        color: "Wine Maroon",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
      {
        sku: "SAR-DEC-ENV-RAN",
        title: "10-Inch Box (8–10 Sarees) / Rani Pink",
        size: "10-Inch Box (16×14×10 in · 8–10 Sarees)",
        color: "Rani Pink",
        pricePaise: 25000,
        mrpPaise: 35000,
      },
    ],
  },
  {
    categorySlug: "saree-cover",
    name: "Quilted 2-Inch Corner-Embroidered Saree Box",
    slug: "quilted-2-inch-corner-embroidered-saree-box",
    baseSku: "SAR-2IN-01",
    shortDescription:
      "Structured 2-inch bordered quilted saree box with golden zari corner motifs and crystal-clear front viewing window.",
    description:
      "Designed for heavy silk drapes and festive attire, pairing diamond quilting and a 2-inch tailored top trim with gold zari floral corner embroidery and zip closure.",
    isFeatured: false,
    hsnCode: "630790",
    gstRateBps: 1200,
    weightGrams: 410,
    lengthCm: 41,
    widthCm: 36,
    heightCm: 15,
    specifications: [
      { key: "Style", value: "2-Inch Trim with Gold Zari Corner Motif" },
      { key: "Capacity", value: "4–6 Folded Silk Sarees" },
    ],
    variants: [
      {
        sku: "SAR-2IN-01-MRN",
        title: "7-Inch / 2-Inch Corner Box (4–6 Sarees) / Deep Maroon",
        size: "7-Inch Box (16×14×6 in · 4–6 Sarees)",
        color: "Deep Maroon",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-2inch-maroon.jpg",
        imageAlt: "Deep Maroon Quilted 2-Inch Corner-Embroidered Saree Box",
        isDefault: true,
      },
      {
        sku: "SAR-2IN-01-RED",
        title: "7-Inch / 2-Inch Corner Box (4–6 Sarees) / Crimson Red",
        size: "7-Inch Box (16×14×6 in · 4–6 Sarees)",
        color: "Crimson Red",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-2inch-red.jpg",
        imageAlt: "Crimson Red Quilted 2-Inch Corner-Embroidered Saree Box",
      },
      {
        sku: "SAR-2IN-01-GRN",
        title: "7-Inch / 2-Inch Corner Box (4–6 Sarees) / Forest Green",
        size: "7-Inch Box (16×14×6 in · 4–6 Sarees)",
        color: "Forest Green",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-2inch-forest-green.jpg",
        imageAlt: "Forest Green Quilted 2-Inch Corner-Embroidered Saree Box",
      },
      {
        sku: "SAR-2IN-01-CRM",
        title: "7-Inch / 2-Inch Corner Box (4–6 Sarees) / Cream Beige",
        size: "7-Inch Box (16×14×6 in · 4–6 Sarees)",
        color: "Cream Beige",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-2inch-cream-beige.jpg",
        imageAlt: "Cream Beige Quilted 2-Inch Corner-Embroidered Saree Box",
      },
    ],
  },
  {
    categorySlug: "saree-cover",
    name: "Designer Mirror-Work & Zari Border Saree Organizer",
    slug: "designer-mirror-zari-border-saree-cover",
    baseSku: "SAR-DSN-01",
    shortDescription:
      "Bridal trousseau organizer richly trimmed with traditional shisha mirror-work & gota-zari floral vine borders.",
    description:
      "Our flagship Designer Saree Cover combines diamond-quilted protection with authentic mirror-work panelling and zari vine embroidery, tailored for bridal trousseaus and heirloom gifting.",
    isFeatured: true,
    hsnCode: "630790",
    gstRateBps: 1200,
    weightGrams: 480,
    lengthCm: 43,
    widthCm: 36,
    heightCm: 20,
    specifications: [
      { key: "Style", value: "Designer Shisha Mirror-Work & Zari Vine Border" },
      { key: "Sizes Available", value: "Flat Pouch (1–2 Sarees) & Bridal Box (6–8 Sarees)" },
    ],
    groupImage: {
      url: "/catalogue/saree-designer-group.jpg",
      altText: "Designer Mirror-Work & Zari Border Saree Covers arranged by colour",
    },
    variants: [
      {
        sku: "SAR-DSN-BOX-RED",
        title: "Bridal Box (10-Inch · 8–10 Sarees) / Crimson Red",
        size: "10-Inch Bridal Box (17×14×10 in · 8–10 Sarees)",
        color: "Crimson Red",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-designer-red.jpg",
        imageAlt: "Crimson Red Designer Mirror-Work Saree Organizer",
        isDefault: true,
      },
      {
        sku: "SAR-DSN-BOX-GLD",
        title: "Bridal Box (10-Inch · 8–10 Sarees) / Antique Gold",
        size: "10-Inch Bridal Box (17×14×10 in · 8–10 Sarees)",
        color: "Antique Gold",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-designer-antique-gold.jpg",
        imageAlt: "Antique Gold Designer Mirror-Work Saree Organizer",
      },
      {
        sku: "SAR-DSN-BOX-PST",
        title: "Bridal Box (10-Inch · 8–10 Sarees) / Pistachio Green",
        size: "10-Inch Bridal Box (17×14×10 in · 8–10 Sarees)",
        color: "Pistachio Green",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-designer-pistachio-green.jpg",
        imageAlt: "Pistachio Green Designer Mirror-Work Saree Organizer",
      },
      {
        sku: "SAR-DSN-BOX-PCH",
        title: "Bridal Box (10-Inch · 8–10 Sarees) / Peach",
        size: "10-Inch Bridal Box (17×14×10 in · 8–10 Sarees)",
        color: "Peach",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-designer-peach.jpg",
        imageAlt: "Peach Designer Mirror-Work Saree Organizer",
      },
      {
        sku: "SAR-DSN-BOX-PNK",
        title: "Bridal Box (10-Inch · 8–10 Sarees) / Blush Pink",
        size: "10-Inch Bridal Box (17×14×10 in · 8–10 Sarees)",
        color: "Blush Pink",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-designer-blush-pink.jpg",
        imageAlt: "Blush Pink Designer Mirror-Work Saree Organizer",
      },
      {
        sku: "SAR-DSN-BOX-MRN",
        title: "Bridal Box (10-Inch · 8–10 Sarees) / Deep Maroon",
        size: "10-Inch Bridal Box (17×14×10 in · 8–10 Sarees)",
        color: "Deep Maroon",
        pricePaise: 25000,
        mrpPaise: 35000,
        imageUrl: "/catalogue/saree-designer-maroon.jpg",
        imageAlt: "Deep Maroon Designer Mirror-Work Saree Organizer",
      },
      {
        sku: "SAR-DSN-FLT-RED",
        title: "7-Inch Cover (4–6 Sarees) / Crimson Red",
        size: "7-Inch Cover (16×14×7 in · 4–6 Sarees)",
        color: "Crimson Red",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-DSN-FLT-GLD",
        title: "7-Inch Cover (4–6 Sarees) / Antique Gold",
        size: "7-Inch Cover (16×14×7 in · 4–6 Sarees)",
        color: "Antique Gold",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-DSN-FLT-PST",
        title: "7-Inch Cover (4–6 Sarees) / Pistachio Green",
        size: "7-Inch Cover (16×14×7 in · 4–6 Sarees)",
        color: "Pistachio Green",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-DSN-FLT-PCH",
        title: "7-Inch Cover (4–6 Sarees) / Peach",
        size: "7-Inch Cover (16×14×7 in · 4–6 Sarees)",
        color: "Peach",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-DSN-FLT-PNK",
        title: "7-Inch Cover (4–6 Sarees) / Blush Pink",
        size: "7-Inch Cover (16×14×7 in · 4–6 Sarees)",
        color: "Blush Pink",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
      {
        sku: "SAR-DSN-FLT-MRN",
        title: "7-Inch Cover (4–6 Sarees) / Deep Maroon",
        size: "7-Inch Cover (16×14×7 in · 4–6 Sarees)",
        color: "Deep Maroon",
        pricePaise: 18000,
        mrpPaise: 26000,
      },
    ],
  },
  {
    categorySlug: "saree-cover",
    name: "Clear Transparent PVC Twin-Zipper Saree Box",
    slug: "transparent-pvc-twin-zipper-saree-box",
    baseSku: "SAR-PVC-01",
    shortDescription:
      "Full-visibility heavy-gauge transparent PVC saree box with reinforced slate-grey piping, twin metal zippers, and front pull handle.",
    description:
      "Stackable crystal-clear PVC saree organizer engineered for instant cupboard visibility, sealed with grey fabric binding and dual smooth-glide zippers.",
    isFeatured: false,
    hsnCode: "392490",
    gstRateBps: 1800,
    weightGrams: 320,
    lengthCm: 41,
    widthCm: 36,
    heightCm: 18,
    specifications: [
      { key: "Material", value: "Heavy-gauge transparent PVC with fabric piping" },
      { key: "Capacity", value: "6–8 Sarees" },
    ],
    variants: [
      {
        sku: "SAR-PVC-01-GRY",
        title: "Large Twin-Zip (7-Inch · 4–6 Sarees) / Clear / Slate Grey Trim",
        size: "7-Inch Box (16×14×7 in · 4–6 Sarees)",
        color: "Clear / Slate Grey Trim",
        pricePaise: 18000,
        mrpPaise: 26000,
        imageUrl: "/catalogue/saree-clear-pvc-grey.jpg",
        imageAlt: "Clear Transparent PVC Twin-Zipper Saree Box with Grey Trim",
        isDefault: true,
      },
    ],
  },
  {
    categorySlug: "pooja-bag",
    name: "Radha-Krishna Pichwai Print Drawstring Pooja Bag",
    slug: "radha-krishna-pichwai-pooja-bag",
    baseSku: "POO-PCW-01",
    shortDescription:
      "Devotional Pichwai-inspired Radha-Krishna satin drawstring bag trimmed with metallic golden zari ruffle edging.",
    description:
      "Vibrant silk-satin ceremonial bag adorned with traditional Radha-Krishna, lotus, and kamdhenu cow Pichwai artwork, finished with a pleated golden gota ruffle cuff for pooja essentials and return gifting.",
    isFeatured: true,
    hsnCode: "630790",
    gstRateBps: 1200,
    weightGrams: 120,
    lengthCm: 23,
    widthCm: 4,
    heightCm: 23,
    specifications: [
      { key: "Dimensions", value: "Approx. 9 × 9 in (23 × 23 cm)" },
      { key: "Artwork", value: "Radha-Krishna Lotus Pichwai Print" },
      { key: "Trim", value: "Pleated golden zari cuff & braided drawstring" },
    ],
    groupImage: {
      url: "/catalogue/pooja-bag-group.jpg",
      altText: "Collection of Radha-Krishna Pichwai Print Drawstring Pooja Bags",
    },
    variants: [
      {
        sku: "POO-PCW-01-RED",
        title: "Standard (9 × 9 in) / Cherry Red",
        size: "Standard (9 × 9 in)",
        color: "Cherry Red",
        pricePaise: 6500,
        mrpPaise: 11000,
        imageUrl: "/catalogue/pooja-bag-red.jpg",
        imageAlt: "Cherry Red Radha-Krishna Pichwai Pooja Bag",
        isDefault: true,
      },
      {
        sku: "POO-PCW-01-PCH",
        title: "Standard (9 × 9 in) / Peach",
        size: "Standard (9 × 9 in)",
        color: "Peach",
        pricePaise: 6500,
        mrpPaise: 11000,
        imageUrl: "/catalogue/pooja-bag-peach.jpg",
        imageAlt: "Peach Radha-Krishna Pichwai Pooja Bag",
      },
      {
        sku: "POO-PCW-01-YLW",
        title: "Standard (9 × 9 in) / Mustard Yellow",
        size: "Standard (9 × 9 in)",
        color: "Mustard Yellow",
        pricePaise: 6500,
        mrpPaise: 11000,
        imageUrl: "/catalogue/pooja-bag-mustard-yellow.jpg",
        imageAlt: "Mustard Yellow Radha-Krishna Pichwai Pooja Bag",
      },
      {
        sku: "POO-PCW-01-AQU",
        title: "Standard (9 × 9 in) / Aqua Teal",
        size: "Standard (9 × 9 in)",
        color: "Aqua Teal",
        pricePaise: 6500,
        mrpPaise: 11000,
        imageUrl: "/catalogue/pooja-bag-aqua-teal.jpg",
        imageAlt: "Aqua Teal Radha-Krishna Pichwai Pooja Bag",
      },
      {
        sku: "POO-PCW-01-PNK",
        title: "Standard (9 × 9 in) / Rose Pink",
        size: "Standard (9 × 9 in)",
        color: "Rose Pink",
        pricePaise: 6500,
        mrpPaise: 11000,
        imageUrl: "/catalogue/pooja-bag-rose-pink.jpg",
        imageAlt: "Rose Pink Radha-Krishna Pichwai Pooja Bag",
      },
    ],
  },
  {
    categorySlug: "pouches",
    name: "Floral Embroidered Silk Zipper Pouch",
    slug: "floral-embroidered-zipper-pouch",
    baseSku: "PCH-EMB-01",
    shortDescription:
      "Compact hand-finished floral & zari vine embroidered zipper pouch ideal for jewellery, cosmetics, shagun envelopes, and travel keepsakes.",
    description:
      "Textured raw-silk finish zip pouch decorated with colourful floral and gold thread embroidery, designed to slip smoothly into bridal clutches, handbags, and trousseau hampers.",
    isFeatured: true,
    hsnCode: "420232",
    gstRateBps: 1200,
    weightGrams: 110,
    lengthCm: 23,
    widthCm: 3,
    heightCm: 14,
    specifications: [
      { key: "Dimensions", value: "Approx. 9 × 5.5 in (23 × 14 cm)" },
      { key: "Closure", value: "Top metallic zip fastener" },
    ],
    groupImage: {
      url: "/catalogue/pouch-embroidered-group.jpg",
      altText: "Fanned display of Floral Embroidered Silk Zipper Pouches",
    },
    variants: [
      {
        sku: "PCH-EMB-01-NVY",
        title: "Travel Size (9 × 5.5 in) / Navy Blue",
        size: "Travel Size (9 × 5.5 in)",
        color: "Navy Blue",
        pricePaise: 7500,
        mrpPaise: 12000,
        imageUrl: "/catalogue/pouch-embroidered-navy-blue.jpg",
        imageAlt: "Navy Blue Floral Embroidered Zipper Pouch",
        isDefault: true,
      },
      {
        sku: "PCH-EMB-01-PNK",
        title: "Travel Size (9 × 5.5 in) / Blush Pink",
        size: "Travel Size (9 × 5.5 in)",
        color: "Blush Pink",
        pricePaise: 7500,
        mrpPaise: 12000,
        imageUrl: "/catalogue/pouch-embroidered-blush-pink.jpg",
        imageAlt: "Blush Pink Floral Embroidered Zipper Pouch",
      },
      {
        sku: "PCH-EMB-01-RED",
        title: "Travel Size (9 × 5.5 in) / Crimson Red",
        size: "Travel Size (9 × 5.5 in)",
        color: "Crimson Red",
        pricePaise: 7500,
        mrpPaise: 12000,
        imageUrl: "/catalogue/pouch-embroidered-red.jpg",
        imageAlt: "Crimson Red Floral Embroidered Zipper Pouch",
      },
      {
        sku: "PCH-EMB-01-AQU",
        title: "Travel Size (9 × 5.5 in) / Aqua Green",
        size: "Travel Size (9 × 5.5 in)",
        color: "Aqua Green",
        pricePaise: 7500,
        mrpPaise: 12000,
        imageUrl: "/catalogue/pouch-embroidered-aqua-green.jpg",
        imageAlt: "Aqua Green Floral Embroidered Zipper Pouch",
      },
      {
        sku: "PCH-EMB-01-YLW",
        title: "Travel Size (9 × 5.5 in) / Mustard Yellow",
        size: "Travel Size (9 × 5.5 in)",
        color: "Mustard Yellow",
        pricePaise: 7500,
        mrpPaise: 12000,
        imageUrl: "/catalogue/pouch-embroidered-mustard-yellow.jpg",
        imageAlt: "Mustard Yellow Floral Embroidered Zipper Pouch",
      },
    ],
  },
  {
    categorySlug: "mens-shirt-cover",
    name: "Clear PVC Zippered Shirt & Pant Wardrobe Organizer",
    slug: "clear-pvc-shirt-pant-organizer",
    baseSku: "MSC-PVC-01",
    shortDescription:
      "Heavy-duty transparent PVC storage cover with crisp white trim and full wrap-around zipper for pressed shirts and trousers.",
    description:
      "Keeps ironed formal shirts, kurtas, and tailored trousers crease-free and dust-protected inside wardrobes or travel suitcases with full clear visibility.",
    isFeatured: true,
    hsnCode: "392490",
    gstRateBps: 1800,
    weightGrams: 290,
    lengthCm: 38,
    widthCm: 30,
    heightCm: 16,
    specifications: [
      { key: "Sizes Available", value: "Shirt Organizer (4–5 Shirts) & Pant Organizer (4–5 Trousers)" },
      { key: "Material", value: "Clear heavy-gauge PVC with stitched white binding" },
    ],
    variants: [
      {
        sku: "MSC-PVC-01-SHT",
        title: "Shirt Organizer (4–5 Shirts) / Clear / White Piping",
        size: "Shirt Organizer (15×12×6 in · 4–5 Shirts)",
        color: "Clear / White Piping",
        pricePaise: 15000,
        mrpPaise: 22000,
        imageUrl: "/catalogue/mens-shirt-cover-clear.jpg",
        imageAlt: "Clear PVC Zippered Shirt Organizer with White Piping holding formal shirts",
        isDefault: true,
      },
      {
        sku: "MSC-PVC-01-PNT",
        title: "Pant Organizer (4–5 Trousers) / Clear / White Piping",
        size: "Pant Organizer (15×12×7 in · 4–5 Trousers)",
        color: "Clear / White Piping",
        pricePaise: 15000,
        mrpPaise: 22000,
        imageUrl: "/catalogue/mens-pant-cover-clear.jpg",
        imageAlt: "Clear PVC Zippered Pant Organizer with White Piping holding folded trousers",
      },
    ],
  },
  {
    categorySlug: "jewellery-box",
    name: "3-Rod Brocade Hardcase Bangle Box",
    slug: "brocade-3-rod-bangle-box-no-3",
    baseSku: "JWL-BN3-01",
    shortDescription:
      "Rigid brocade-wrapped bridal bangle organizer with plush red velvet interior, elasticated lid pocket, and brass latch.",
    description:
      "Crafted to safely hold bridal chooda, glass bangles, and gold kadas across removable velvet rods, complete with inner elasticated pouch and gold clasp lock.",
    isFeatured: true,
    hsnCode: "420292",
    gstRateBps: 1800,
    weightGrams: 540,
    lengthCm: 28,
    widthCm: 22,
    heightCm: 10,
    specifications: [
      { key: "Style", value: "Hardcase Brocade Bangle Box (Removable Velvet Rods)" },
      { key: "Dimensions", value: "Approx. 11 × 8.5 × 4 in (28 × 22 × 10 cm)" },
      { key: "Interior", value: "Red velvet lining with top lid pocket & jewellery hooks" },
    ],
    extraImages: [
      {
        url: "/catalogue/bangle-box-no3-mixed-pair.jpg",
        altText: "Bangle Box closed floral brocade paired with open red velvet 3-rod interior",
      },
    ],
    variants: [
      {
        sku: "JWL-BN3-01-FLR",
        title: "3-Line (3 Rods) / Rose-Gold Floral Brocade",
        size: "3-Line (3 Rods · 11×8.5×4 in)",
        color: "Rose-Gold Floral Brocade",
        pricePaise: 22500,
        mrpPaise: 32500,
        imageUrl: "/catalogue/bangle-box-no3-floral-brocade.jpg",
        imageAlt: "Rose-Gold Floral Brocade 3-Rod Bangle Box",
        isDefault: true,
      },
      {
        sku: "JWL-BN3-01-GLD",
        title: "3-Line (3 Rods) / Gold Leaf Brocade",
        size: "3-Line (3 Rods · 11×8.5×4 in)",
        color: "Gold Leaf Brocade",
        pricePaise: 22500,
        mrpPaise: 32500,
        imageUrl: "/catalogue/bangle-box-no3-gold-leaf.jpg",
        imageAlt: "Gold Leaf Brocade 3-Rod Bangle Box",
      },
      {
        sku: "JWL-BN2-01-FLR",
        title: "2-Line (2 Rods) / Rose-Gold Floral Brocade",
        size: "2-Line (2 Rods)",
        color: "Rose-Gold Floral Brocade",
        pricePaise: 17000,
        mrpPaise: 25000,
      },
      {
        sku: "JWL-BN2-01-GLD",
        title: "2-Line (2 Rods) / Gold Leaf Brocade",
        size: "2-Line (2 Rods)",
        color: "Gold Leaf Brocade",
        pricePaise: 17000,
        mrpPaise: 25000,
      },
      {
        sku: "JWL-BN1-01-FLR",
        title: "1-Line (1 Rod) / Rose-Gold Floral Brocade",
        size: "1-Line (1 Rod)",
        color: "Rose-Gold Floral Brocade",
        pricePaise: 12500,
        mrpPaise: 18500,
      },
      {
        sku: "JWL-BN1-01-GLD",
        title: "1-Line (1 Rod) / Gold Leaf Brocade",
        size: "1-Line (1 Rod)",
        color: "Gold Leaf Brocade",
        pricePaise: 12500,
        mrpPaise: 18500,
      },
    ],
  },
  {
    categorySlug: "watch-box",
    name: "Glass-Top Faux-Leather Watch Organizer Box",
    slug: "glass-top-leatherette-watch-box",
    baseSku: "WAT-ORG-01",
    shortDescription:
      "Structured faux-leather watch storage case with glass display lid, gold clasp lock, and individual velvet watch pillows.",
    description:
      "Crafted to protect wristwatches and smartwatches from dust and scratches with plush suede-velvet dividers, transparent display lid, and satin ribbon lid support.",
    isFeatured: true,
    hsnCode: "420292",
    gstRateBps: 1800,
    weightGrams: 680,
    lengthCm: 30,
    widthCm: 20,
    heightCm: 8,
    specifications: [
      { key: "Slot Options", value: "6 Slots, 9 Slots, and 12 Slots" },
      { key: "Interior", value: "Removable plush velvet watch pillows" },
      { key: "Closure", value: "Gold-tone metal clasp with glass viewing lid" },
    ],
    groupImage: {
      url: "/catalogue/watch-box-group.jpg",
      altText: "Collection of 6-slot, 9-slot, and 12-slot Glass-Top Watch Organizer Boxes",
    },
    variants: [
      {
        sku: "WAT-ORG-6S-BLU",
        title: "6 Slots / Sky Blue",
        size: "6 Slots",
        color: "Sky Blue",
        pricePaise: 45000,
        mrpPaise: 55000,
        imageUrl: "/catalogue/watch-box-6slot-sky-blue.jpg",
        imageAlt: "Sky Blue 6-Slot Glass-Top Watch Organizer Box",
        isDefault: true,
      },
      {
        sku: "WAT-ORG-6S-GRY",
        title: "6 Slots / Slate Grey",
        size: "6 Slots",
        color: "Slate Grey",
        pricePaise: 45000,
        mrpPaise: 55000,
        imageUrl: "/catalogue/watch-box-6slot-slate-grey.jpg",
        imageAlt: "Slate Grey 6-Slot Glass-Top Watch Organizer Box",
      },
      {
        sku: "WAT-ORG-6S-BLK",
        title: "6 Slots / Black",
        size: "6 Slots",
        color: "Black",
        pricePaise: 45000,
        mrpPaise: 55000,
        imageUrl: "/catalogue/watch-box-6slot-black.jpg",
        imageAlt: "Black 6-Slot Glass-Top Watch Organizer Box",
      },
      {
        sku: "WAT-ORG-6S-PNK",
        title: "6 Slots / Blush Pink",
        size: "6 Slots",
        color: "Blush Pink",
        pricePaise: 45000,
        mrpPaise: 55000,
        imageUrl: "/catalogue/watch-box-6slot-blush-pink.jpg",
        imageAlt: "Blush Pink 6-Slot Glass-Top Watch Organizer Box",
      },
      {
        sku: "WAT-ORG-9S-BLU",
        title: "9 Slots / Sky Blue",
        size: "9 Slots",
        color: "Sky Blue",
        pricePaise: 55000,
        mrpPaise: 65000,
      },
      {
        sku: "WAT-ORG-9S-GRY",
        title: "9 Slots / Slate Grey",
        size: "9 Slots",
        color: "Slate Grey",
        pricePaise: 55000,
        mrpPaise: 65000,
      },
      {
        sku: "WAT-ORG-9S-BLK",
        title: "9 Slots / Black",
        size: "9 Slots",
        color: "Black",
        pricePaise: 55000,
        mrpPaise: 65000,
      },
      {
        sku: "WAT-ORG-9S-PNK",
        title: "9 Slots / Blush Pink",
        size: "9 Slots",
        color: "Blush Pink",
        pricePaise: 55000,
        mrpPaise: 65000,
      },
      {
        sku: "WAT-ORG-12S-BLU",
        title: "12 Slots / Sky Blue",
        size: "12 Slots",
        color: "Sky Blue",
        pricePaise: 65000,
        mrpPaise: 75000,
      },
      {
        sku: "WAT-ORG-12S-GRY",
        title: "12 Slots / Slate Grey",
        size: "12 Slots",
        color: "Slate Grey",
        pricePaise: 65000,
        mrpPaise: 75000,
      },
      {
        sku: "WAT-ORG-12S-BLK",
        title: "12 Slots / Black",
        size: "12 Slots",
        color: "Black",
        pricePaise: 65000,
        mrpPaise: 75000,
      },
      {
        sku: "WAT-ORG-12S-PNK",
        title: "12 Slots / Blush Pink",
        size: "12 Slots",
        color: "Blush Pink",
        pricePaise: 65000,
        mrpPaise: 75000,
      },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Sunburst Zari Pearl-Handle Potli",
    slug: "potli-bag-design-1-sunburst",
    baseSku: "POT-D1-01",
    shortDescription:
      "Lustrous silk drawstring potli bag with central sunburst & lotus leaf zari embroidery, braided gold cords, and pearl drop tassels.",
    description:
      "Bridal potli crafted with intricate zardosi-inspired sunburst motif embroidery, pearl-beaded top wrist loop, and delicate pearl-cluster tassels.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 220,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 23,
    specifications: [
      { key: "Embroidery Style", value: "Sunburst & Lotus Zari" },
      { key: "Dimensions", value: "Approx. 8.5 × 9 in (22 × 23 cm)" },
      { key: "Handle", value: "Pearl wrist strap & golden braided drawstring" },
    ],
    groupImage: {
      url: "/catalogue/potli-d1-group.jpg",
      altText: "Sunburst Zari Pearl-Handle Potli full colour collection",
    },
    variants: [
      { sku: "POT-D1-RAN", title: "Free Size / Rani Pink", size: "Free Size (8.5 × 9 in)", color: "Rani Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-rani-pink.jpg", imageAlt: "Rani Pink Potli Bag Design 1", isDefault: true },
      { sku: "POT-D1-BLU", title: "Free Size / Sky Blue", size: "Free Size (8.5 × 9 in)", color: "Sky Blue", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-sky-blue.jpg", imageAlt: "Sky Blue Potli Bag Design 1" },
      { sku: "POT-D1-PNK", title: "Free Size / Blush Pink", size: "Free Size (8.5 × 9 in)", color: "Blush Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-blush-pink.jpg", imageAlt: "Blush Pink Potli Bag Design 1" },
      { sku: "POT-D1-CHM", title: "Free Size / Champagne Cream", size: "Free Size (8.5 × 9 in)", color: "Champagne Cream", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-champagne-cream.jpg", imageAlt: "Champagne Cream Potli Bag Design 1" },
      { sku: "POT-D1-YLW", title: "Free Size / Mustard Yellow", size: "Free Size (8.5 × 9 in)", color: "Mustard Yellow", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-mustard-yellow.jpg", imageAlt: "Mustard Yellow Potli Bag Design 1" },
      { sku: "POT-D1-MRN", title: "Free Size / Deep Maroon", size: "Free Size (8.5 × 9 in)", color: "Deep Maroon", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-deep-maroon.jpg", imageAlt: "Deep Maroon Potli Bag Design 1" },
      { sku: "POT-D1-PRP", title: "Free Size / Deep Purple", size: "Free Size (8.5 × 9 in)", color: "Deep Purple", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-deep-purple.jpg", imageAlt: "Deep Purple Potli Bag Design 1" },
      { sku: "POT-D1-IVR", title: "Free Size / Ivory White", size: "Free Size (8.5 × 9 in)", color: "Ivory White", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-ivory-white.jpg", imageAlt: "Ivory White Potli Bag Design 1" },
      { sku: "POT-D1-PCH", title: "Free Size / Peach", size: "Free Size (8.5 × 9 in)", color: "Peach", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d1-peach.jpg", imageAlt: "Peach Potli Bag Design 1" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Diamond-Lattice Floral Pearl Potli",
    slug: "potli-bag-design-2-diamond-lattice",
    baseSku: "POT-D2-01",
    shortDescription:
      "Structured silk & velvet potli bag with diagonal zari lattice grid, embroidered floral rosettes, and pearl wrist handle.",
    description:
      "Festive potli finished with a uniform gold lattice check filled with floral motifs, pearl trim piping, and lustrous bead straps.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 230,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 23,
    specifications: [
      { key: "Embroidery Style", value: "Diamond Lattice Floral" },
      { key: "Dimensions", value: "Approx. 8.5 × 9 in (22 × 23 cm)" },
    ],
    groupImage: {
      url: "/catalogue/potli-d2-group.jpg",
      altText: "Diamond-Lattice Floral Pearl Potli group showcase",
    },
    variants: [
      { sku: "POT-D2-PST", title: "Free Size / Pistachio Green", size: "Free Size (8.5 × 9 in)", color: "Pistachio Green", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-pistachio-green.jpg", imageAlt: "Pistachio Green Potli Bag Design 2", isDefault: true },
      { sku: "POT-D2-RED", title: "Free Size / Crimson Red", size: "Free Size (8.5 × 9 in)", color: "Crimson Red", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-crimson-red.jpg", imageAlt: "Crimson Red Potli Bag Design 2" },
      { sku: "POT-D2-ROS", title: "Free Size / Rose Pink", size: "Free Size (8.5 × 9 in)", color: "Rose Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-rose-pink.jpg", imageAlt: "Rose Pink Potli Bag Design 2" },
      { sku: "POT-D2-CHR", title: "Free Size / Deep Cherry Red", size: "Free Size (8.5 × 9 in)", color: "Deep Cherry Red", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-deep-red.jpg", imageAlt: "Deep Cherry Red Potli Bag Design 2" },
      { sku: "POT-D2-NVY", title: "Free Size / Navy Blue", size: "Free Size (8.5 × 9 in)", color: "Navy Blue", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-navy-blue.jpg", imageAlt: "Navy Blue Potli Bag Design 2" },
      { sku: "POT-D2-RAN", title: "Free Size / Rani Pink", size: "Free Size (8.5 × 9 in)", color: "Rani Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-rani-pink.jpg", imageAlt: "Rani Pink Potli Bag Design 2" },
      { sku: "POT-D2-PCH", title: "Free Size / Peach", size: "Free Size (8.5 × 9 in)", color: "Peach", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-peach-pink.jpg", imageAlt: "Peach Potli Bag Design 2" },
      { sku: "POT-D2-YLW", title: "Free Size / Mustard Yellow", size: "Free Size (8.5 × 9 in)", color: "Mustard Yellow", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-mustard-yellow.jpg", imageAlt: "Mustard Yellow Potli Bag Design 2" },
      { sku: "POT-D2-MNT", title: "Free Size / Mint Ivory", size: "Free Size (8.5 × 9 in)", color: "Mint Ivory", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d2-mint-ivory.jpg", imageAlt: "Mint Ivory Potli Bag Design 2" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Mirror-Work Cylindrical Bucket Potli",
    slug: "potli-bag-design-3-mirror-bucket",
    baseSku: "POT-D3-01",
    shortDescription:
      "Flat-base cylindrical bucket potli crafted with mirror-work (shisha) gota patti band, scalloped pearl rim, and structured pearl arch handle.",
    description:
      "Architectural bucket potli combining a velvet/silk drawstring pouch top with a dazzling woven mirror-work metallic base and tall pearl handle.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 260,
    lengthCm: 18,
    widthCm: 18,
    heightCm: 24,
    specifications: [
      { key: "Embroidery Style", value: "Mirror-Work Gota Patti Bucket" },
      { key: "Silhouette", value: "Structured Round Cylindrical Base" },
    ],
    groupImage: {
      url: "/catalogue/potli-d3-group.jpg",
      altText: "Mirror-Work Cylindrical Bucket Potli collection",
    },
    variants: [
      { sku: "POT-D3-MRN", title: "Free Size / Wine Maroon", size: "Free Size (7 × 9.5 in)", color: "Wine Maroon", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d3-wine-maroon.jpg", imageAlt: "Wine Maroon Mirror-Work Bucket Potli Design 3", isDefault: true },
      { sku: "POT-D3-MAV", title: "Free Size / Dusty Mauve", size: "Free Size (7 × 9.5 in)", color: "Dusty Mauve", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d3-dusty-mauve.jpg", imageAlt: "Dusty Mauve Mirror-Work Bucket Potli Design 3" },
      { sku: "POT-D3-RAN", title: "Free Size / Rani Pink", size: "Free Size (7 × 9.5 in)", color: "Rani Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d3-rani-pink.jpg", imageAlt: "Rani Pink Mirror-Work Bucket Potli Design 3" },
      { sku: "POT-D3-RED", title: "Free Size / Crimson Red", size: "Free Size (7 × 9.5 in)", color: "Crimson Red", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d3-crimson-red.jpg", imageAlt: "Crimson Red Mirror-Work Bucket Potli Design 3" },
      { sku: "POT-D3-GLD", title: "Free Size / Champagne Gold", size: "Free Size (7 × 9.5 in)", color: "Champagne Gold", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d3-champagne-gold.jpg", imageAlt: "Champagne Gold Mirror-Work Bucket Potli Design 3" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Paan-Medallion Pearl Potli",
    slug: "potli-bag-design-4-paan-medallion",
    baseSku: "POT-D4-01",
    shortDescription:
      "Regal silk potli adorned with a pearl-bordered paan lattice medallion, scattered butti sequins, and tall double pearl handle.",
    description:
      "Bridal potli distinguished by a sculpted pearl-edged paan lattice centerpiece on raw silk finished with beaded edging.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 240,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 24,
    specifications: [
      { key: "Embroidery Style", value: "Pearl-Edged Paan Medallion" },
      { key: "Dimensions", value: "Approx. 8.5 × 9.5 in (22 × 24 cm)" },
    ],
    groupImage: {
      url: "/catalogue/potli-d4-group.jpg",
      altText: "Paan-Medallion Pearl Potli full group display",
    },
    variants: [
      { sku: "POT-D4-SLB", title: "Free Size / Slate Blue", size: "Free Size (8.5 × 9.5 in)", color: "Slate Blue", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d4-slate-blue.jpg", imageAlt: "Slate Blue Potli Bag Design 4", isDefault: true },
      { sku: "POT-D4-YLW", title: "Free Size / Mustard Yellow", size: "Free Size (8.5 × 9.5 in)", color: "Mustard Yellow", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d4-mustard-yellow.jpg", imageAlt: "Mustard Yellow Potli Bag Design 4" },
      { sku: "POT-D4-RAN", title: "Free Size / Rani Pink", size: "Free Size (8.5 × 9.5 in)", color: "Rani Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d4-rani-pink.jpg", imageAlt: "Rani Pink Potli Bag Design 4" },
      { sku: "POT-D4-EMR", title: "Free Size / Emerald Green", size: "Free Size (8.5 × 9.5 in)", color: "Emerald Green", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d4-emerald-green.jpg", imageAlt: "Emerald Green Potli Bag Design 4" },
      { sku: "POT-D4-CRM", title: "Free Size / Cream Beige", size: "Free Size (8.5 × 9.5 in)", color: "Cream Beige", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d4-cream-beige.jpg", imageAlt: "Cream Beige Potli Bag Design 4" },
      { sku: "POT-D4-PST", title: "Free Size / Pistachio Green", size: "Free Size (8.5 × 9.5 in)", color: "Pistachio Green", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d4-pistachio-green.jpg", imageAlt: "Pistachio Green Potli Bag Design 4" },
      { sku: "POT-D4-RED", title: "Free Size / Crimson Red", size: "Free Size (8.5 × 9.5 in)", color: "Crimson Red", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d4-crimson-red.jpg", imageAlt: "Crimson Red Potli Bag Design 4" },
      { sku: "POT-D4-BLU", title: "Free Size / Sky Blue", size: "Free Size (8.5 × 9.5 in)", color: "Sky Blue", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d4-sky-blue.jpg", imageAlt: "Sky Blue Potli Bag Design 4" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Starburst Pearl-Heart Luxury Potli",
    slug: "potli-bag-design-5-starburst-pearl",
    baseSku: "POT-D5-01",
    shortDescription:
      "Velvet and silk couture potli intricately hand-beaded with radial sunburst and pearl-outlined heart motifs.",
    description:
      "Festive handwork couture potli crafted in plush velvet and textured silk hues featuring radiant zardosi starbursts framed by pearl heart petals.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 250,
    lengthCm: 23,
    widthCm: 8,
    heightCm: 23,
    specifications: [
      { key: "Embroidery Style", value: "Handwork Starburst & Pearl Heart" },
      { key: "Dimensions", value: "Approx. 9 × 9 in (23 × 23 cm)" },
    ],
    groupImage: {
      url: "/catalogue/potli-d5-group.jpg",
      altText: "Starburst Pearl-Heart Luxury Potli collection",
    },
    variants: [
      { sku: "POT-D5-MRN", title: "Free Size / Wine Maroon", size: "Free Size (9 × 9 in)", color: "Wine Maroon", pricePaise: 45000, mrpPaise: 65000, imageUrl: "/catalogue/potli-d5-wine-maroon.jpg", imageAlt: "Wine Maroon Potli Bag Design 5", isDefault: true },
      { sku: "POT-D5-PNK", title: "Free Size / Blush Pink", size: "Free Size (9 × 9 in)", color: "Blush Pink", pricePaise: 45000, mrpPaise: 65000, imageUrl: "/catalogue/potli-d5-blush-pink.jpg", imageAlt: "Blush Pink Potli Bag Design 5" },
      { sku: "POT-D5-BLU", title: "Free Size / Sky Blue", size: "Free Size (9 × 9 in)", color: "Sky Blue", pricePaise: 45000, mrpPaise: 65000, imageUrl: "/catalogue/potli-d5-sky-blue.jpg", imageAlt: "Sky Blue Potli Bag Design 5" },
      { sku: "POT-D5-YLW", title: "Free Size / Mustard Yellow", size: "Free Size (9 × 9 in)", color: "Mustard Yellow", pricePaise: 45000, mrpPaise: 65000, imageUrl: "/catalogue/potli-d5-mustard-yellow.jpg", imageAlt: "Mustard Yellow Potli Bag Design 5" },
      { sku: "POT-D5-PCH", title: "Free Size / Peach", size: "Free Size (9 × 9 in)", color: "Peach", pricePaise: 45000, mrpPaise: 65000, imageUrl: "/catalogue/potli-d5-peach.jpg", imageAlt: "Peach Potli Bag Design 5" },
      { sku: "POT-D5-SGB", title: "Free Size / Slate Grey-Blue", size: "Free Size (9 × 9 in)", color: "Slate Grey-Blue", pricePaise: 45000, mrpPaise: 65000, imageUrl: "/catalogue/potli-d5-slate-blue.jpg", imageAlt: "Slate Grey-Blue Potli Bag Design 5" },
      { sku: "POT-D5-LIL", title: "Free Size / Lilac Purple", size: "Free Size (9 × 9 in)", color: "Lilac Purple", pricePaise: 45000, mrpPaise: 65000, imageUrl: "/catalogue/potli-d5-lilac-purple.jpg", imageAlt: "Lilac Purple Potli Bag Design 5" },
      { sku: "POT-D5-RED", title: "Free Size / Crimson Red", size: "Free Size (9 × 9 in)", color: "Crimson Red", pricePaise: 45000, mrpPaise: 65000, imageUrl: "/catalogue/potli-d5-crimson-red.jpg", imageAlt: "Crimson Red Potli Bag Design 5" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Royal Scrollwork Zari Silk Potli",
    slug: "potli-bag-design-6-royal-scrollwork",
    baseSku: "POT-D6-01",
    shortDescription:
      "Regal silk drawstring potli showcasing pearl-beaded scrollwork vines, antique-gold medallions, and long heirloom pearl sling.",
    description:
      "Ceremonial potli blending smooth silk lustre with dimensional white pearl-thread scrollwork and an extra-long draped pearl sling strap.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 240,
    lengthCm: 23,
    widthCm: 8,
    heightCm: 22,
    specifications: [
      { key: "Embroidery Style", value: "Royal Pearl Scrollwork" },
      { key: "Dimensions", value: "Approx. 9 × 8.5 in (23 × 22 cm)" },
    ],
    groupImage: {
      url: "/catalogue/potli-d6-group.jpg",
      altText: "Royal Scrollwork Zari Silk Potli colour collection",
    },
    variants: [
      { sku: "POT-D6-IVR", title: "Height 7–10 in / Ivory Cream", size: "Height 7–10 in (9 × 8.5 in)", color: "Ivory Cream", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d6-ivory-cream.jpg", imageAlt: "Ivory Cream Potli Bag Design 6", isDefault: true },
      { sku: "POT-D6-TEL", title: "Height 7–10 in / Peacock Teal", size: "Height 7–10 in (9 × 8.5 in)", color: "Peacock Teal", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d6-peacock-teal.jpg", imageAlt: "Peacock Teal Potli Bag Design 6" },
      { sku: "POT-D6-RAN", title: "Height 7–10 in / Rani Pink", size: "Height 7–10 in (9 × 8.5 in)", color: "Rani Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d6-rani-pink.jpg", imageAlt: "Rani Pink Potli Bag Design 6" },
      { sku: "POT-D6-MRN", title: "Height 7–10 in / Deep Maroon", size: "Height 7–10 in (9 × 8.5 in)", color: "Deep Maroon", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d6-deep-maroon.jpg", imageAlt: "Deep Maroon Potli Bag Design 6" },
      { sku: "POT-D6-MGL", title: "Height 7–10 in / Mustard Gold", size: "Height 7–10 in (9 × 8.5 in)", color: "Mustard Gold", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d6-mustard-gold.jpg", imageAlt: "Mustard Gold Potli Bag Design 6" },
      { sku: "POT-D6-RED", title: "Height 7–10 in / Crimson Red", size: "Height 7–10 in (9 × 8.5 in)", color: "Crimson Red", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d6-crimson-red.jpg", imageAlt: "Crimson Red Potli Bag Design 6" },
      { sku: "POT-D6-PST", title: "Height 7–10 in / Pistachio Green", size: "Height 7–10 in (9 × 8.5 in)", color: "Pistachio Green", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d6-pistachio-green.jpg", imageAlt: "Pistachio Green Potli Bag Design 6" },
      { sku: "POT-D6-PCH", title: "Height 7–10 in / Peach", size: "Height 7–10 in (9 × 8.5 in)", color: "Peach", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d6-peach.jpg", imageAlt: "Peach Potli Bag Design 6" },
    ],
  },
  {
    categorySlug: "pouches",
    name: "Handcrafted Elephant Gota & Pearl Flap Pouch",
    slug: "handcrafted-elephant-embroidered-pouch",
    baseSku: "PCH-ELP-01",
    shortDescription:
      "Signature embroidered elephant motif flap pouch adorned with sequined zari, pearl flower clusters, gold clasp hook, and zipper pocket.",
    description:
      "Lightweight artisanal flap pouch celebrating royal Indian elephant motifs hand-embellished with zari threadwork, pearl rosettes, and secure brass ring clip.",
    isFeatured: true,
    hsnCode: "420232",
    gstRateBps: 1200,
    weightGrams: 130,
    lengthCm: 14,
    widthCm: 3,
    heightCm: 18,
    specifications: [
      { key: "Motif", value: "Royal Embroidered Elephant & Pearl Florets" },
      { key: "Closure", value: "Fold-over magnetic flap + zippered compartment & top clip" },
    ],
    groupImage: {
      url: "/catalogue/pouch-elephant-group.jpg",
      altText: "Handcrafted Elephant Embroidered Pouch full colour assortment",
    },
    extraImages: [
      {
        url: "/catalogue/pouch-elephant-crimson-closeup.jpg",
        altText: "Close-up detail of Handcrafted Elephant Embroidered Flap Pouch in Scarlet Red",
      },
    ],
    variants: [
      { sku: "PCH-ELP-01-BLU", title: "Standard / Sky Blue", size: "Standard Flap Pouch", color: "Sky Blue", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-sky-blue.jpg", imageAlt: "Sky Blue Elephant Embroidered Pouch", isDefault: true },
      { sku: "PCH-ELP-01-YLW", title: "Standard / Mustard Yellow", size: "Standard Flap Pouch", color: "Mustard Yellow", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-mustard-yellow.jpg", imageAlt: "Mustard Yellow Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-CRL", title: "Standard / Coral Pink", size: "Standard Flap Pouch", color: "Coral Pink", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-coral-pink.jpg", imageAlt: "Coral Pink Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-GRN", title: "Standard / Emerald Green", size: "Standard Flap Pouch", color: "Emerald Green", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-emerald-green.jpg", imageAlt: "Emerald Green Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-BBP", title: "Standard / Baby Pink", size: "Standard Flap Pouch", color: "Baby Pink", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-baby-pink.jpg", imageAlt: "Baby Pink Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-SLV", title: "Standard / Silver Grey", size: "Standard Flap Pouch", color: "Silver Grey", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-silver-grey.jpg", imageAlt: "Silver Grey Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-CRM", title: "Standard / Cream Beige", size: "Standard Flap Pouch", color: "Cream Beige", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-cream-beige.jpg", imageAlt: "Cream Beige Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-PST", title: "Standard / Pistachio Green", size: "Standard Flap Pouch", color: "Pistachio Green", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-pistachio-green.jpg", imageAlt: "Pistachio Green Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-IVR", title: "Standard / Ivory White", size: "Standard Flap Pouch", color: "Ivory White", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-ivory-white.jpg", imageAlt: "Ivory White Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-RED", title: "Standard / Scarlet Red", size: "Standard Flap Pouch", color: "Scarlet Red", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-scarlet-red.jpg", imageAlt: "Scarlet Red Elephant Embroidered Pouch" },
      { sku: "PCH-ELP-01-BLK", title: "Standard / Black", size: "Standard Flap Pouch", color: "Black", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/pouch-elephant-black.jpg", imageAlt: "Black Elephant Embroidered Pouch" },
    ],
  },
  {
    categorySlug: "elephant-printed-bags",
    name: "Elephant Printed Trellis Pearl-Ring Bag",
    slug: "elephant-printed-pearl-ring-bag",
    baseSku: "ELP-PRL-01",
    shortDescription:
      "Structured quilted-trellis leatherette handbag featuring royal elephant print, pearl-beaded circular ring handle, floral clasp, and bead border.",
    description:
      "Signature structured festive and gifting handbag crafted in printed trellis leatherette with vibrant caparisoned elephant artwork, gold A&C crest, magenta pleated floral clasp, all-round pearl trim, and a hand-strung circular pearl ring handle.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 340,
    lengthCm: 21,
    widthCm: 9,
    heightCm: 25,
    specifications: [
      { key: "Dimensions", value: "Approx. 8.5 × 3.5 × 10 in (with ring handle)" },
      { key: "Handle", value: "Circular gold-wrapped pearl ring top handle" },
      { key: "Artwork", value: "Royal ceremonial elephant over trellis lattice" },
      { key: "Closure", value: "Top zipper with central floral medallion button" },
    ],
    groupImage: {
      url: "/catalogue/elephant-bag-group.jpg",
      altText: "Elephant Printed Trellis Pearl-Ring Bag 5-colour assortment",
    },
    variants: [
      { sku: "ELP-PRL-01-SBL", title: "Standard / Powder Slate Blue", size: "Standard (8.5 × 10 in)", color: "Powder Slate Blue", pricePaise: 10000, mrpPaise: 15000, imageUrl: "/catalogue/elephant-bag-slate-blue.jpg", imageAlt: "Powder Slate Blue Elephant Printed Pearl-Ring Bag", isDefault: true },
      { sku: "ELP-PRL-01-CRL", title: "Standard / Coral Salmon Peach", size: "Standard (8.5 × 10 in)", color: "Coral Salmon Peach", pricePaise: 10000, mrpPaise: 15000, imageUrl: "/catalogue/elephant-bag-coral-peach.jpg", imageAlt: "Coral Salmon Peach Elephant Printed Pearl-Ring Bag" },
      { sku: "ELP-PRL-01-IVB", title: "Standard / Ivory Black Trellis", size: "Standard (8.5 × 10 in)", color: "Ivory Black Trellis", pricePaise: 10000, mrpPaise: 15000, imageUrl: "/catalogue/elephant-bag-ivory-black.jpg", imageAlt: "Ivory Black Trellis Elephant Printed Pearl-Ring Bag" },
      { sku: "ELP-PRL-01-BPK", title: "Standard / Blush Baby Pink", size: "Standard (8.5 × 10 in)", color: "Blush Baby Pink", pricePaise: 10000, mrpPaise: 15000, imageUrl: "/catalogue/elephant-bag-blush-pink.jpg", imageAlt: "Blush Baby Pink Elephant Printed Pearl-Ring Bag" },
      { sku: "ELP-PRL-01-BRN", title: "Standard / Chocolate Espresso Brown", size: "Standard (8.5 × 10 in)", color: "Chocolate Espresso Brown", pricePaise: 10000, mrpPaise: 15000, imageUrl: "/catalogue/elephant-bag-espresso-brown.jpg", imageAlt: "Chocolate Espresso Brown Elephant Printed Pearl-Ring Bag" },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Madhubani Peacock Zipper Canvas Tote",
    slug: "madhubani-peacock-zipper-tote",
    baseSku: "DSN-MDP-01",
    shortDescription:
      "Ivory folk-art Madhubani twin-peacock printed canvas zipper tote with deep teal & gold handles and decorative motif borders.",
    description:
      "Everyday ethnic carryall showcasing hand-illustrated Madhubani peacock medallions framed in indigo and ochrefolk borders with padded contrast handles and full-length top zipper.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 240,
    lengthCm: 34,
    widthCm: 11,
    heightCm: 36,
    specifications: [
      { key: "Style", value: "Madhubani Folk-Art Gusset Tote" },
      { key: "Closure", value: "Full-width smooth top zipper" },
      { key: "Handles", value: "Reinforced teal & gold ribbon shoulder handles" },
    ],
    variants: [
      { sku: "DSN-MDP-01-STD", title: "Standard Tote / Teal & Gold", size: "Medium Tote (13 × 14 in)", color: "Teal & Gold", pricePaise: 6500, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-madhubani-peacock.jpg", imageAlt: "Madhubani Peacock Zipper Canvas Tote", isDefault: true },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Rajasthani Twin Peacock Zipper Canvas Tote",
    slug: "rajasthani-twin-peacock-zipper-tote",
    baseSku: "DSN-RJP-02",
    shortDescription:
      "Heritage Rajasthani twin-peacock archway canvas zipper tote with floral medallion trim and blush-pink ribbon straps.",
    description:
      "Festive gifting and daily tote crafted in structured natural canvas printed with royal Rajasthani peacocks, paisley side borders, and gold-edged pastel pink handles.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 240,
    lengthCm: 34,
    widthCm: 11,
    heightCm: 36,
    specifications: [
      { key: "Style", value: "Rajasthani Archway Canvas Zipper Tote" },
      { key: "Closure", value: "Full-width top zipper" },
      { key: "Handles", value: "Pastel pink & gold ribbon handles" },
    ],
    variants: [
      { sku: "DSN-RJP-02-STD", title: "Standard Tote / Blush Pink", size: "Medium Tote (13 × 14 in)", color: "Blush Pink", pricePaise: 6500, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-rajasthani-peacock.jpg", imageAlt: "Rajasthani Twin Peacock Zipper Canvas Tote", isDefault: true },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Pink Elephant & Marigold Zipper Canvas Tote",
    slug: "pink-elephant-marigold-zipper-tote",
    baseSku: "DSN-ELM-03",
    shortDescription:
      "Festive ivory canvas zipper tote depicting processional elephants, marigold garlands, and hot-pink border trim.",
    description:
      "Celebration-ready tote featuring vivid ceremonial elephants adorned with marigold florals, paired with bright rani-pink piping, matching zipper, and gold-edged handles.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 240,
    lengthCm: 34,
    widthCm: 11,
    heightCm: 36,
    specifications: [
      { key: "Style", value: "Festive Elephant & Floral Canvas Tote" },
      { key: "Closure", value: "Full-width pink top zipper" },
      { key: "Handles", value: "Deep maroon & gold ribbon handles" },
    ],
    variants: [
      { sku: "DSN-ELM-03-STD", title: "Standard Tote / Marigold & Pink", size: "Medium Tote (13 × 14 in)", color: "Marigold & Pink", pricePaise: 6500, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-pink-elephant-marigold.jpg", imageAlt: "Pink Elephant and Marigold Zipper Canvas Tote", isDefault: true },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Patachitra Mandala Zipper Canvas Tote",
    slug: "patachitra-mandala-zipper-tote",
    baseSku: "DSN-PTM-04",
    shortDescription:
      "Intricate concentric Patachitra mandala printed canvas tote finished with ochre-yellow borders and padded handles.",
    description:
      "Heritage geometric mandala tote with hand-drawn lotus-petal rings, bold ochre paisley framing, and matching mustard zipper and shoulder straps.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 240,
    lengthCm: 34,
    widthCm: 11,
    heightCm: 36,
    specifications: [
      { key: "Style", value: "Patachitra Mandala Canvas Tote" },
      { key: "Closure", value: "Matching yellow top zipper" },
      { key: "Handles", value: "Yellow & metallic gold trim handles" },
    ],
    variants: [
      { sku: "DSN-PTM-04-STD", title: "Standard Tote / Mustard Patina", size: "Medium Tote (13 × 14 in)", color: "Mustard Patina", pricePaise: 6500, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-patachitra-mandala.jpg", imageAlt: "Patachitra Mandala Zipper Canvas Tote", isDefault: true },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Ivory Jute Mesh & Floral Lace Window Tote",
    slug: "ivory-jute-mesh-lace-tote",
    baseSku: "DSN-JML-05",
    shortDescription:
      "Structured natural ivory gift tote featuring transparent mesh pocket framed in crocheted floral lace and double white webbing straps.",
    description:
      "Elegant hamper and festive gift carryall blending textured ivory weave with an open see-through mesh panel bordered in intricate floral lace.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 220,
    lengthCm: 31,
    widthCm: 14,
    heightCm: 34,
    specifications: [
      { key: "Detail", value: "Framed transparent mesh window with floral lace border" },
      { key: "Handles", value: "Thick woven cotton webbing handles" },
    ],
    variants: [
      { sku: "DSN-JML-05-STD", title: "8 × 10 in / Natural Ivory", size: "8 × 10 in", color: "Natural Ivory", pricePaise: 7000, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-jute-mesh-lace.jpg", imageAlt: "Ivory Jute Mesh and Floral Lace Window Tote", isDefault: true },
      { sku: "DSN-JML-05-6X8", title: "6 × 8 in / Natural Ivory", size: "6 × 8 in", color: "Natural Ivory", pricePaise: 6000, mrpPaise: 9500 },
      { sku: "DSN-JML-05-10X12", title: "10 × 12 in / Natural Ivory", size: "10 × 12 in", color: "Natural Ivory", pricePaise: 8000, mrpPaise: 12500 },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Champagne Gold Diamond-Woven Mini Tote",
    slug: "champagne-gold-diamond-mini-tote",
    baseSku: "DSN-CGD-06",
    shortDescription:
      "Lustrous champagne-gold brocade diamond lattice mini gift bag with crisp white cotton webbing handles.",
    description:
      "Compact structured jacquard gift tote woven in repeating champagne-gold diamond motifs—ideal for mithai boxes, wedding return favours, and everyday essentials.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 190,
    lengthCm: 25,
    widthCm: 12,
    heightCm: 26,
    specifications: [
      { key: "Texture", value: "Woven jacquard diamond-lattice finish" },
      { key: "Handles", value: "Crisp ivory webbing top handles" },
    ],
    variants: [
      { sku: "DSN-CGD-06-STD", title: "8 × 10 in / Ivory Champagne", size: "8 × 10 in", color: "Ivory Champagne", pricePaise: 7000, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-champagne-lattice-tote.jpg", imageAlt: "Champagne Gold Diamond-Woven Mini Tote", isDefault: true },
      { sku: "DSN-CGD-06-6X8", title: "6 × 8 in / Ivory Champagne", size: "6 × 8 in", color: "Ivory Champagne", pricePaise: 6000, mrpPaise: 9500 },
      { sku: "DSN-CGD-06-10X12", title: "10 × 12 in / Ivory Champagne", size: "10 × 12 in", color: "Ivory Champagne", pricePaise: 8000, mrpPaise: 12500 },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Emerald & Cream Mughal Jaali Gift Tote",
    slug: "emerald-cream-mughal-jaali-tote",
    baseSku: "DSN-EMJ-07",
    shortDescription:
      "Royal emerald-green gift bag paneled with gold-foiled Mughal floral jaali work and forest-green top carry handles.",
    description:
      "Rich festive carry bag combining deep emerald side gussets with an intricate gold-and-ivory Mughal floral arch panel for weddings, poojas, and premium corporate gifting.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 200,
    lengthCm: 28,
    widthCm: 12,
    heightCm: 35,
    specifications: [
      { key: "Style", value: "Tall Structured Festive Gift Tote" },
      { key: "Motif", value: "Gold-trimmed Mughal floral jaali on cream" },
    ],
    variants: [
      { sku: "DSN-EMJ-07-STD", title: "8 × 10 in / Emerald & Cream", size: "8 × 10 in", color: "Emerald & Cream", pricePaise: 7000, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-emerald-jaali-gift.jpg", imageAlt: "Emerald and Cream Mughal Jaali Gift Tote", isDefault: true },
      { sku: "DSN-EMJ-07-6X8", title: "6 × 8 in / Emerald & Cream", size: "6 × 8 in", color: "Emerald & Cream", pricePaise: 6000, mrpPaise: 9500 },
      { sku: "DSN-EMJ-07-10X12", title: "10 × 12 in / Emerald & Cream", size: "10 × 12 in", color: "Emerald & Cream", pricePaise: 8000, mrpPaise: 12500 },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Tangerine Blossom 3D-Floral Tall Tote",
    slug: "tangerine-3d-floral-tall-tote",
    baseSku: "DSN-TBF-08",
    shortDescription:
      "Vibrant tangerine-orange botanical tall gift tote accented with dimensional daisy petals and sturdy white webbing straps.",
    description:
      "Bright botanical gift bag showcasing layered orange and cream blooms for festive hampers, haldi favours, and celebratory gifting.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 185,
    lengthCm: 28,
    widthCm: 12,
    heightCm: 36,
    specifications: [
      { key: "Style", value: "Tall Floral Print Gift Bag" },
      { key: "Handles", value: "White cotton webbing handles" },
    ],
    variants: [
      { sku: "DSN-TBF-08-STD", title: "8 × 10 in / Tangerine Floral", size: "8 × 10 in", color: "Tangerine Floral", pricePaise: 7000, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-orange-floral-tote.jpg", imageAlt: "Tangerine Blossom 3D-Floral Tall Tote", isDefault: true },
      { sku: "DSN-TBF-08-6X8", title: "6 × 8 in / Tangerine Floral", size: "6 × 8 in", color: "Tangerine Floral", pricePaise: 6000, mrpPaise: 9500 },
      { sku: "DSN-TBF-08-10X12", title: "10 × 12 in / Tangerine Floral", size: "10 × 12 in", color: "Tangerine Floral", pricePaise: 8000, mrpPaise: 12500 },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Ivory Botanical Rose Bouquet Tall Tote",
    slug: "ivory-rose-bouquet-tall-tote",
    baseSku: "DSN-IRB-09",
    shortDescription:
      "Clean ivory textured tall gift tote adorned with lush crimson, blush, and plum garden rose bouquet artwork.",
    description:
      "Refined floral gift carrier crafted in durable woven poly-canvas look finish with full-bloom garden roses and neutral ivory handles.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 185,
    lengthCm: 28,
    widthCm: 12,
    heightCm: 36,
    specifications: [
      { key: "Style", value: "Tall Rose Bouquet Gift Tote" },
      { key: "Handles", value: "Ivory white webbing straps" },
    ],
    variants: [
      { sku: "DSN-IRB-09-STD", title: "8 × 10 in / Ivory Rose Floral", size: "8 × 10 in", color: "Ivory Rose Floral", pricePaise: 7000, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-white-rose-bouquet.jpg", imageAlt: "Ivory Botanical Rose Bouquet Tall Tote", isDefault: true },
      { sku: "DSN-IRB-09-6X8", title: "6 × 8 in / Ivory Rose Floral", size: "6 × 8 in", color: "Ivory Rose Floral", pricePaise: 6000, mrpPaise: 9500 },
      { sku: "DSN-IRB-09-10X12", title: "10 × 12 in / Ivory Rose Floral", size: "10 × 12 in", color: "Ivory Rose Floral", pricePaise: 8000, mrpPaise: 12500 },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Noir Crimson Hibiscus & Rose Tall Tote",
    slug: "black-crimson-hibiscus-tall-tote",
    baseSku: "DSN-BCH-10",
    shortDescription:
      "Dramatic jet-black tall tote contrasting vivid red hibiscus and soft white roses with black webbing carry straps.",
    description:
      "Statement floral gift bag combining deep black backdrop with photoreal red hibiscus blossoms and creamy roses for bold celebratory presentation.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 185,
    lengthCm: 28,
    widthCm: 12,
    heightCm: 36,
    specifications: [
      { key: "Style", value: "Tall Dark Botanical Gift Tote" },
      { key: "Handles", value: "Black cotton webbing handles" },
    ],
    variants: [
      { sku: "DSN-BCH-10-STD", title: "8 × 10 in / Black Hibiscus Floral", size: "8 × 10 in", color: "Black Hibiscus Floral", pricePaise: 7000, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-black-hibiscus-rose.jpg", imageAlt: "Noir Crimson Hibiscus and Rose Tall Tote", isDefault: true },
      { sku: "DSN-BCH-10-6X8", title: "6 × 8 in / Black Hibiscus Floral", size: "6 × 8 in", color: "Black Hibiscus Floral", pricePaise: 6000, mrpPaise: 9500 },
      { sku: "DSN-BCH-10-10X12", title: "10 × 12 in / Black Hibiscus Floral", size: "10 × 12 in", color: "Black Hibiscus Floral", pricePaise: 8000, mrpPaise: 12500 },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Aqua Pastel Peony & Rose Tall Tote",
    slug: "aqua-pastel-peony-tall-tote",
    baseSku: "DSN-APP-11",
    shortDescription:
      "Soft pastel aqua gift tote scattered with coral-pink peonies and blush roses over crisp white handle straps.",
    description:
      "Fresh pastel floral tote suited for baby showers, trousseau sarees, sweet hampers, and festive gifting.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 185,
    lengthCm: 28,
    widthCm: 12,
    heightCm: 36,
    specifications: [
      { key: "Style", value: "Tall Pastel Peony Gift Tote" },
      { key: "Handles", value: "White webbing handles" },
    ],
    variants: [
      { sku: "DSN-APP-11-STD", title: "8 × 10 in / Aqua Pastel Floral", size: "8 × 10 in", color: "Aqua Pastel Floral", pricePaise: 7000, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-aqua-peony-rose.jpg", imageAlt: "Aqua Pastel Peony and Rose Tall Tote", isDefault: true },
      { sku: "DSN-APP-11-6X8", title: "6 × 8 in / Aqua Pastel Floral", size: "6 × 8 in", color: "Aqua Pastel Floral", pricePaise: 6000, mrpPaise: 9500 },
      { sku: "DSN-APP-11-10X12", title: "10 × 12 in / Aqua Pastel Floral", size: "10 × 12 in", color: "Aqua Pastel Floral", pricePaise: 8000, mrpPaise: 12500 },
    ],
  },
  {
    categorySlug: "designer-bags",
    name: "Sky Blue Embossed Floral Diamond-Frame Tote",
    slug: "sky-blue-embossed-floral-tote",
    baseSku: "DSN-SBF-12",
    shortDescription:
      "Powder sky-blue structured gift bag centred with an ivory embossed floral diamond medallion and butterfly blossoms.",
    description:
      "Botanical showcase gift bag featuring raised tone-on-tone floral relief framed in yellow-gold borders with pink blossoms and dainty butterflies.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 200,
    lengthCm: 29,
    widthCm: 12,
    heightCm: 35,
    specifications: [
      { key: "Detail", value: "Diamond floral medallion & butterfly cluster motif" },
      { key: "Handles", value: "Reinforced white webbing straps" },
    ],
    variants: [
      { sku: "DSN-SBF-12-STD", title: "8 × 10 in / Sky Blue Floral", size: "8 × 10 in", color: "Sky Blue Floral", pricePaise: 7000, mrpPaise: 11000, imageUrl: "/catalogue/designer-bag-skyblue-floral-frame.jpg", imageAlt: "Sky Blue Embossed Floral Diamond-Frame Tote", isDefault: true },
      { sku: "DSN-SBF-12-6X8", title: "6 × 8 in / Sky Blue Floral", size: "6 × 8 in", color: "Sky Blue Floral", pricePaise: 6000, mrpPaise: 9500 },
      { sku: "DSN-SBF-12-10X12", title: "10 × 12 in / Sky Blue Floral", size: "10 × 12 in", color: "Sky Blue Floral", pricePaise: 8000, mrpPaise: 12500 },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Twin Peacock & Rose Scalloped Potli",
    slug: "potli-bag-design-7-peacock-rose",
    baseSku: "POT-D7",
    shortDescription:
      "Circular embroidered bridal potli featuring facing royal peacocks, central crimson floral rosette, bead-fringed border, and triple pearl strap.",
    description:
      "Heirloom round wedding potli showcasing symmetrical zari-embroidered peacocks framing a sculpted red blossom, finished with pearl-seed edge fringe and braided gold-pearl straps.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 270,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 22,
    specifications: [
      { key: "Silhouette", value: "Circular Scalloped Bridal Potli (approx. 8.5 × 8.5 in)" },
      { key: "Embroidery", value: "Twin Peacock Zari & Central Crimson Floral Appliqué" },
      { key: "Strap", value: "Hand-woven triple-strand seed pearl & gold bead handle" },
    ],
    groupImage: {
      url: "/catalogue/potli-d7-group.jpg",
      altText: "Twin Peacock & Rose Scalloped Potli bridal collection",
    },
    variants: [
      { sku: "POT-D7-RWD", title: "Free Size / Rosewood Mauve", size: "Free Size (8.5 × 8.5 in)", color: "Rosewood Mauve", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-rosewood-mauve.jpg", imageAlt: "Rosewood Mauve Potli Bag Design 7", isDefault: true },
      { sku: "POT-D7-IVW", title: "Free Size / Ivory White", size: "Free Size (8.5 × 8.5 in)", color: "Ivory White", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-ivory-white.jpg", imageAlt: "Ivory White Potli Bag Design 7" },
      { sku: "POT-D7-CHC", title: "Free Size / Champagne Cream", size: "Free Size (8.5 × 8.5 in)", color: "Champagne Cream", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-champagne-cream.jpg", imageAlt: "Champagne Cream Potli Bag Design 7" },
      { sku: "POT-D7-SLG", title: "Free Size / Dove Slate Grey", size: "Free Size (8.5 × 8.5 in)", color: "Dove Slate Grey", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-slate-grey.jpg", imageAlt: "Dove Slate Grey Potli Bag Design 7" },
      { sku: "POT-D7-PLM", title: "Free Size / Royal Plum Purple", size: "Free Size (8.5 × 8.5 in)", color: "Royal Plum Purple", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-royal-plum.jpg", imageAlt: "Royal Plum Purple Potli Bag Design 7" },
      { sku: "POT-D7-OLV", title: "Free Size / Olive Moss Green", size: "Free Size (8.5 × 8.5 in)", color: "Olive Moss Green", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-olive-green.jpg", imageAlt: "Olive Moss Green Potli Bag Design 7" },
      { sku: "POT-D7-RAN", title: "Free Size / Rani Pink", size: "Free Size (8.5 × 8.5 in)", color: "Rani Pink", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-rani-pink.jpg", imageAlt: "Rani Pink Potli Bag Design 7" },
      { sku: "POT-D7-MGL", title: "Free Size / Mustard Straw Gold", size: "Free Size (8.5 × 8.5 in)", color: "Mustard Straw Gold", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-mustard-gold.jpg", imageAlt: "Mustard Straw Gold Potli Bag Design 7" },
      { sku: "POT-D7-SGM", title: "Free Size / Sage Mint Green", size: "Free Size (8.5 × 8.5 in)", color: "Sage Mint Green", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-sage-mint.jpg", imageAlt: "Sage Mint Green Potli Bag Design 7" },
      { sku: "POT-D7-SCR", title: "Free Size / Scarlet Red", size: "Free Size (8.5 × 8.5 in)", color: "Scarlet Red", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-scarlet-red.jpg", imageAlt: "Scarlet Red Potli Bag Design 7" },
      { sku: "POT-D7-FGR", title: "Free Size / Deep Forest Green", size: "Free Size (8.5 × 8.5 in)", color: "Deep Forest Green", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-forest-green.jpg", imageAlt: "Deep Forest Green Potli Bag Design 7" },
      { sku: "POT-D7-ICB", title: "Free Size / Ice Powder Blue", size: "Free Size (8.5 × 8.5 in)", color: "Ice Powder Blue", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-ice-blue.jpg", imageAlt: "Ice Powder Blue Potli Bag Design 7" },
      { sku: "POT-D7-PST", title: "Free Size / Pastel Pistachio Green", size: "Free Size (8.5 × 8.5 in)", color: "Pastel Pistachio Green", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-pistachio-green.jpg", imageAlt: "Pastel Pistachio Green Potli Bag Design 7" },
      { sku: "POT-D7-TUR", title: "Free Size / Turmeric Yellow", size: "Free Size (8.5 × 8.5 in)", color: "Turmeric Yellow", pricePaise: 30000, mrpPaise: 42000, imageUrl: "/catalogue/potli-d7-turmeric-yellow.jpg", imageAlt: "Turmeric Yellow Potli Bag Design 7" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Peacock-Teal Floral & Mirror Silk Potli",
    slug: "potli-bag-design-8-teal-floral",
    baseSku: "POT-D8",
    shortDescription:
      "Silk drawstring bridal potli embroidered with vibrant shaded floral bursts, mirror diamonds, golden piping, and twin pearl carry loops.",
    description:
      "Fine silk potli bag combining shimmering resham floral blooms, hand-stitched mirror diamonds, ruched drawstring top, and double faux-pearl wrist loops.",
    isFeatured: true,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 240,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 21,
    specifications: [
      { key: "Embroidery Style", value: "Peacock-Teal Shaded Floral & Mirror Work" },
      { key: "Work", value: "Shaded Resham Floral Embroidery & Diamond Mirror Detailing" },
      { key: "Handle", value: "Twin faux-pearl wrist loops with gold drawstring cord" },
    ],
    groupImage: {
      url: "/catalogue/potli-d8-group.jpg",
      altText: "Peacock-Teal Floral & Mirror Silk Potli collection",
    },
    variants: [
      { sku: "POT-D8-RED", title: "Free Size / Crimson Red", size: "Free Size (8.5 × 8 in)", color: "Crimson Red", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/potli-d8-crimson-red.jpg", imageAlt: "Crimson Red Potli Bag Design 8", isDefault: true },
      { sku: "POT-D8-RAN", title: "Free Size / Rani Pink", size: "Free Size (8.5 × 8 in)", color: "Rani Pink", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/potli-d8-rani-pink.jpg", imageAlt: "Rani Pink Potli Bag Design 8" },
      { sku: "POT-D8-BPK", title: "Free Size / Blush Pink", size: "Free Size (8.5 × 8 in)", color: "Blush Pink", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/potli-d8-blush-pink.jpg", imageAlt: "Blush Pink Potli Bag Design 8" },
      { sku: "POT-D8-IVB", title: "Free Size / Ivory Beige", size: "Free Size (8.5 × 8 in)", color: "Ivory Beige", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/potli-d8-ivory-beige.jpg", imageAlt: "Ivory Beige Potli Bag Design 8" },
      { sku: "POT-D8-SKB", title: "Free Size / Sky Blue", size: "Free Size (8.5 × 8 in)", color: "Sky Blue", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/potli-d8-sky-blue.jpg", imageAlt: "Sky Blue Potli Bag Design 8" },
      { sku: "POT-D8-PCH", title: "Free Size / Peach", size: "Free Size (8.5 × 8 in)", color: "Peach", pricePaise: 15000, mrpPaise: 22000, imageUrl: "/catalogue/potli-d8-peach.jpg", imageAlt: "Peach Potli Bag Design 8" },
    ],
  },
  {
    categorySlug: "jewellery-box",
    name: "Cylindrical Embroidered Single-Rod Bangle Organizer Box",
    slug: "cylindrical-single-rod-bangle-box",
    baseSku: "JWL-CYL-01",
    shortDescription:
      "Richly embroidered silk-finish cylindrical 1-line bangle box with pearl flap button and padded velvet rod for travel & wardrobe safety.",
    description:
      "Single-rod cylindrical bangle organizer crafted in lustrous raw silk adorned with golden floral zari threadwork and snap-flap pearl button closure.",
    isFeatured: true,
    hsnCode: "420292",
    gstRateBps: 1800,
    weightGrams: 220,
    lengthCm: 24,
    widthCm: 11,
    heightCm: 11,
    specifications: [
      { key: "Capacity", value: "1-Line / Single Removable Bangle Rod" },
      { key: "Dimensions", value: "Approx. 9.5 × 4.2 in" },
      { key: "Closure", value: "Fold-over magnetic flap with pearl button" },
    ],
    groupImage: {
      url: "/catalogue/bangle-rod-cylindrical-group.jpg",
      altText: "Collection of 5 Cylindrical Embroidered Single-Rod Bangle Organizer Boxes",
    },
    variants: [
      { sku: "JWL-CYL-01-GRN", title: "1-Line (Single Rod) / Forest Green", size: "1-Line (Single Rod)", color: "Forest Green", pricePaise: 12500, mrpPaise: 18500, imageUrl: "/catalogue/bangle-rod-cylindrical-green.jpg", imageAlt: "Forest Green Cylindrical Single-Rod Bangle Box", isDefault: true },
      { sku: "JWL-CYL-01-MGN", title: "1-Line (Single Rod) / Wine Magenta", size: "1-Line (Single Rod)", color: "Wine Magenta", pricePaise: 12500, mrpPaise: 18500, imageUrl: "/catalogue/bangle-rod-cylindrical-magenta.jpg", imageAlt: "Wine Magenta Cylindrical Single-Rod Bangle Box" },
      { sku: "JWL-CYL-01-IVR", title: "1-Line (Single Rod) / Ivory Cream", size: "1-Line (Single Rod)", color: "Ivory Cream", pricePaise: 12500, mrpPaise: 18500, imageUrl: "/catalogue/bangle-rod-cylindrical-ivory.jpg", imageAlt: "Ivory Cream Cylindrical Single-Rod Bangle Box" },
      { sku: "JWL-CYL-01-BLU", title: "1-Line (Single Rod) / Royal Navy Blue", size: "1-Line (Single Rod)", color: "Royal Navy Blue", pricePaise: 12500, mrpPaise: 18500, imageUrl: "/catalogue/bangle-rod-cylindrical-blue.jpg", imageAlt: "Royal Navy Blue Cylindrical Single-Rod Bangle Box" },
      { sku: "JWL-CYL-01-YLW", title: "1-Line (Single Rod) / Mustard Yellow", size: "1-Line (Single Rod)", color: "Mustard Yellow", pricePaise: 12500, mrpPaise: 18500, imageUrl: "/catalogue/bangle-rod-cylindrical-yellow.jpg", imageAlt: "Mustard Yellow Cylindrical Single-Rod Bangle Box" },
    ],
  },
  {
    categorySlug: "jewellery-box",
    name: "4-Pouch & 1-Bangle Rod Quilted Floral Jewelry Organizer",
    slug: "four-pouch-bangle-rod-jewelry-organizer",
    baseSku: "JWL-4PR-01",
    shortDescription:
      "Quilted rose-floral travel jewelry case combining 4 zippered organizer pouches, 1 padded bangle rod, and ring/earring slotted lid.",
    description:
      "All-in-one bridal & travel jewelry organizer finished in soft quilted floral fabric featuring a full-width bangle roll, 4 zip pouches, and dual metal zipper closure.",
    isFeatured: true,
    hsnCode: "420292",
    gstRateBps: 1800,
    weightGrams: 340,
    lengthCm: 26,
    widthCm: 18,
    heightCm: 10,
    specifications: [
      { key: "Interior Layout", value: "4 Zippered Pouches + 1 Removable Bangle Rod + Ring Roll" },
      { key: "Closure", value: "Smooth twin-pull zipper closure" },
    ],
    groupImage: {
      url: "/catalogue/jewelry-4pouch-rod-group.jpg",
      altText: "4-Pouch and 1-Bangle Rod Quilted Floral Jewelry Organizer set",
    },
    variants: [
      { sku: "JWL-4PR-01-AQU", title: "4 Pouch + 1 Rod / Aqua Floral", size: "4 Pouch + 1 Rod Set", color: "Aqua Floral", pricePaise: 35000, mrpPaise: 49900, imageUrl: "/catalogue/jewelry-4pouch-rod-aqua.jpg", imageAlt: "Aqua Floral 4-Pouch 1-Bangle Rod Jewelry Organizer", isDefault: true },
      { sku: "JWL-4PR-01-PNK", title: "4 Pouch + 1 Rod / Rose Pink Floral", size: "4 Pouch + 1 Rod Set", color: "Rose Pink Floral", pricePaise: 35000, mrpPaise: 49900, imageUrl: "/catalogue/jewelry-4pouch-rod-pink.jpg", imageAlt: "Rose Pink Floral 4-Pouch 1-Bangle Rod Jewelry Organizer" },
      { sku: "JWL-4PR-01-CRM", title: "4 Pouch + 1 Rod / Cream Floral", size: "4 Pouch + 1 Rod Set", color: "Cream Floral", pricePaise: 35000, mrpPaise: 49900, imageUrl: "/catalogue/jewelry-4pouch-rod-cream.jpg", imageAlt: "Cream Floral 4-Pouch 1-Bangle Rod Jewelry Organizer" },
    ],
  },
  {
    categorySlug: "gift-box",
    name: "12-Pocket Embroidered Quilted Gift & Trousseau Box",
    slug: "twelve-pocket-quilted-jewelry-organizer",
    baseSku: "JWL-12P-01",
    shortDescription:
      "Structured quilted bridal gift packing & trousseau suitcase housing 12 individual zip pouches plus upper flat & flap zip pockets.",
    description:
      "Spacious trousseau gift box and vanity hamper organizer featuring 12 standalone zippered velvet-lined pouches for gifting sets, jewellery, and keepsakes with sturdy top carry handle.",
    isFeatured: false,
    hsnCode: "420292",
    gstRateBps: 1800,
    weightGrams: 520,
    lengthCm: 30,
    widthCm: 20,
    heightCm: 15,
    specifications: [
      { key: "Capacity", value: "12 Individual Zippered Set Pouches + 2 Lid Pockets" },
      { key: "Handle", value: "Padded top carry grip with dual metal zippers" },
    ],
    groupImage: {
      url: "/catalogue/jewelry-12pocket-group.jpg",
      altText: "12-Pocket Embroidered Quilted Jewelry Organizer collection",
    },
    variants: [
      { sku: "JWL-12P-01-LEF", title: "12-Pocket Organizer / Botanical Ivory Leaf", size: "12-Pocket Case (12 × 8 × 6 in)", color: "Botanical Ivory Leaf", pricePaise: 40000, mrpPaise: 55000, imageUrl: "/catalogue/jewelry-12pocket-leaf.jpg", imageAlt: "Botanical Ivory Leaf 12-Pocket Jewelry Organizer", isDefault: true },
      { sku: "JWL-12P-01-VIN", title: "12-Pocket Organizer / Champagne Gold Vine", size: "12-Pocket Case (12 × 8 × 6 in)", color: "Champagne Gold Vine", pricePaise: 40000, mrpPaise: 55000, imageUrl: "/catalogue/jewelry-12pocket-vine.jpg", imageAlt: "Champagne Gold Vine 12-Pocket Jewelry Organizer" },
      { sku: "JWL-12P-01-PLK", title: "12-Pocket Organizer / Ivory Polka", size: "12-Pocket Case (12 × 8 × 6 in)", color: "Ivory Polka", pricePaise: 40000, mrpPaise: 55000, imageUrl: "/catalogue/jewelry-12pocket-polka.jpg", imageAlt: "Ivory Polka 12-Pocket Jewelry Organizer" },
      { sku: "JWL-12P-01-WHT", title: "12-Pocket Organizer / Champagne Wheat", size: "12-Pocket Case (12 × 8 × 6 in)", color: "Champagne Wheat", pricePaise: 40000, mrpPaise: 55000, imageUrl: "/catalogue/jewelry-12pocket-wheat.jpg", imageAlt: "Champagne Wheat 12-Pocket Jewelry Organizer" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Triple-Diamond Mirror & Swirl Silk Potli",
    slug: "potli-bag-design-9-diamond-mirror",
    baseSku: "POT-D9",
    shortDescription:
      "Raw-silk festive potli embroidered with sequined triple diamond medallions, floral zari swirls, and beaded pearl handle.",
    description:
      "Bridal & mehendi gifting potli showcased with three sequined mirror diamonds across swirling zari vines and pearl-piped edges.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 220,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 22,
    specifications: [
      { key: "Embroidery Style", value: "Triple-Diamond Mirror & Zari Swirls" },
      { key: "Handle", value: "Pearl beaded wrist handle with golden dori" },
    ],
    groupImage: {
      url: "/catalogue/potli-d9-group.jpg",
      altText: "Triple-Diamond Mirror & Swirl Silk Potli collection",
    },
    variants: [
      { sku: "POT-D9-RAN", title: "Free Size / Rani Pink", size: "Free Size (8.5 × 8.5 in)", color: "Rani Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d9-rani-pink.jpg", imageAlt: "Rani Pink Potli Bag Design 9", isDefault: true },
      { sku: "POT-D9-RED", title: "Free Size / Crimson Red", size: "Free Size (8.5 × 8.5 in)", color: "Crimson Red", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d9-crimson-red.jpg", imageAlt: "Crimson Red Potli Bag Design 9" },
      { sku: "POT-D9-SKB", title: "Free Size / Sky Blue", size: "Free Size (8.5 × 8.5 in)", color: "Sky Blue", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d9-sky-blue.jpg", imageAlt: "Sky Blue Potli Bag Design 9" },
      { sku: "POT-D9-MNT", title: "Free Size / Mint Green", size: "Free Size (8.5 × 8.5 in)", color: "Mint Green", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d9-mint-green.jpg", imageAlt: "Mint Green Potli Bag Design 9" },
      { sku: "POT-D9-YLW", title: "Free Size / Mustard Yellow", size: "Free Size (8.5 × 8.5 in)", color: "Mustard Yellow", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d9-mustard-yellow.jpg", imageAlt: "Mustard Yellow Potli Bag Design 9" },
      { sku: "POT-D9-CRM", title: "Free Size / Cream Ivory", size: "Free Size (8.5 × 8.5 in)", color: "Cream Ivory", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d9-cream-ivory.jpg", imageAlt: "Cream Ivory Potli Bag Design 9" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Peacock Lattice Zari Silk Potli",
    slug: "potli-bag-design-10-peacock-lattice",
    baseSku: "POT-D10",
    shortDescription:
      "Silk drawstring potli patterned in gold crisscross lattice with colourful peacock feather motifs and draped pearl strap.",
    description:
      "Vibrant traditional potli with golden diamond quilting embroidered with multi-hued feather accents, pearl edging, and braided silk tassels.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 220,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 22,
    specifications: [
      { key: "Embroidery Style", value: "Peacock Feather Lattice Zari" },
      { key: "Handle", value: "Multi-strand pearl sling with golden tassels" },
    ],
    groupImage: {
      url: "/catalogue/potli-d10-group.jpg",
      altText: "Peacock Lattice Zari Silk Potli collection",
    },
    variants: [
      { sku: "POT-D10-RAN", title: "Free Size / Rani Pink", size: "Free Size (8.5 × 8.5 in)", color: "Rani Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d10-rani-pink.jpg", imageAlt: "Rani Pink Potli Bag Design 10", isDefault: true },
      { sku: "POT-D10-IVW", title: "Free Size / Ivory White", size: "Free Size (8.5 × 8.5 in)", color: "Ivory White", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d10-ivory-white.jpg", imageAlt: "Ivory White Potli Bag Design 10" },
      { sku: "POT-D10-YLW", title: "Free Size / Mustard Yellow", size: "Free Size (8.5 × 8.5 in)", color: "Mustard Yellow", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d10-mustard-yellow.jpg", imageAlt: "Mustard Yellow Potli Bag Design 10" },
      { sku: "POT-D10-PST", title: "Free Size / Pistachio Green", size: "Free Size (8.5 × 8.5 in)", color: "Pistachio Green", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d10-pistachio-green.jpg", imageAlt: "Pistachio Green Potli Bag Design 10" },
      { sku: "POT-D10-PCH", title: "Free Size / Peach", size: "Free Size (8.5 × 8.5 in)", color: "Peach", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d10-peach.jpg", imageAlt: "Peach Potli Bag Design 10" },
      { sku: "POT-D10-RED", title: "Free Size / Crimson Red", size: "Free Size (8.5 × 8.5 in)", color: "Crimson Red", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d10-crimson-red.jpg", imageAlt: "Crimson Red Potli Bag Design 10" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Star-Flower Sequined Silk Potli",
    slug: "potli-bag-design-11-star-flower",
    baseSku: "POT-D11",
    shortDescription:
      "Pastel-hued silk potli scattered with twinkling golden sequin star-flowers, pearl border trim, and bell drawstring tassels.",
    description:
      "Haldi, mehendi & festive pastel potli adorned with alternating gold sequin blooms and tone-on-tone resham star embroidery.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 220,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 22,
    specifications: [
      { key: "Embroidery Style", value: "Star-Flower Gold Sequin" },
      { key: "Handle", value: "Pearl & gold bead wrist sling with brass bells" },
    ],
    groupImage: {
      url: "/catalogue/potli-d11-group.jpg",
      altText: "Star-Flower Sequined Silk Potli collection",
    },
    variants: [
      { sku: "POT-D11-LMN", title: "Free Size / Pale Lemon Yellow", size: "Free Size (8.5 × 8.5 in)", color: "Pale Lemon Yellow", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d11-lemon-yellow.jpg", imageAlt: "Pale Lemon Yellow Potli Bag Design 11", isDefault: true },
      { sku: "POT-D11-SKB", title: "Free Size / Sky Blue", size: "Free Size (8.5 × 8.5 in)", color: "Sky Blue", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d11-sky-blue.jpg", imageAlt: "Sky Blue Potli Bag Design 11" },
      { sku: "POT-D11-SFM", title: "Free Size / Seafoam Green", size: "Free Size (8.5 × 8.5 in)", color: "Seafoam Green", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d11-seafoam-green.jpg", imageAlt: "Seafoam Green Potli Bag Design 11" },
      { sku: "POT-D11-BPK", title: "Free Size / Blush Pink", size: "Free Size (8.5 × 8.5 in)", color: "Blush Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d11-blush-pink.jpg", imageAlt: "Blush Pink Potli Bag Design 11" },
      { sku: "POT-D11-IVW", title: "Free Size / Ivory White", size: "Free Size (8.5 × 8.5 in)", color: "Ivory White", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d11-ivory-white.jpg", imageAlt: "Ivory White Potli Bag Design 11" },
      { sku: "POT-D11-PCH", title: "Free Size / Peach", size: "Free Size (8.5 × 8.5 in)", color: "Peach", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d11-peach.jpg", imageAlt: "Peach Potli Bag Design 11" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Scalloped Fan & Sequin Silk Potli",
    slug: "potli-bag-design-12-scalloped-fan",
    baseSku: "POT-D12",
    shortDescription:
      "Silk potli bag featuring pastel scalloped shell embroidery, gold sequin bands, pearl arch handle, and brass jhumki cord tips.",
    description:
      "Soft pastel bridal favour potli decorated with layered thread-embroidered scalloped fans and cascading rows of champagne sequins.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 220,
    lengthCm: 22,
    widthCm: 8,
    heightCm: 22,
    specifications: [
      { key: "Embroidery Style", value: "Scalloped Fan Pastel & Sequin" },
      { key: "Handle", value: "Pearl & gold bead arch handle" },
    ],
    groupImage: {
      url: "/catalogue/potli-d12-group.jpg",
      altText: "Scalloped Fan & Sequin Silk Potli pastel collection",
    },
    variants: [
      { sku: "POT-D12-BPK", title: "Free Size / Blush Pink", size: "Free Size (8.5 × 8.5 in)", color: "Blush Pink", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d12-blush-pink.jpg", imageAlt: "Blush Pink Potli Bag Design 12", isDefault: true },
      { sku: "POT-D12-IVC", title: "Free Size / Ivory Cream", size: "Free Size (8.5 × 8.5 in)", color: "Ivory Cream", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d12-ivory-cream.jpg", imageAlt: "Ivory Cream Potli Bag Design 12" },
      { sku: "POT-D12-BTR", title: "Free Size / Butter Yellow", size: "Free Size (8.5 × 8.5 in)", color: "Butter Yellow", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d12-butter-yellow.jpg", imageAlt: "Butter Yellow Potli Bag Design 12" },
      { sku: "POT-D12-SKA", title: "Free Size / Sky Aqua Blue", size: "Free Size (8.5 × 8.5 in)", color: "Sky Aqua Blue", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d12-sky-blue.jpg", imageAlt: "Sky Aqua Blue Potli Bag Design 12" },
      { sku: "POT-D12-LIL", title: "Free Size / Lilac Purple", size: "Free Size (8.5 × 8.5 in)", color: "Lilac Purple", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d12-lilac-purple.jpg", imageAlt: "Lilac Purple Potli Bag Design 12" },
      { sku: "POT-D12-MNT", title: "Free Size / Mint Green", size: "Free Size (8.5 × 8.5 in)", color: "Mint Green", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d12-mint-green.jpg", imageAlt: "Mint Green Potli Bag Design 12" },
    ],
  },
  {
    categorySlug: "potli-bag",
    name: "Gold Ring Floral Jacquard Potli",
    slug: "potli-bag-design-13-gold-ring",
    baseSku: "POT-D13",
    shortDescription:
      "Lustrous ivory brocade silk potli woven with metallic gold rings, sapphire floral motifs, tissue mesh cuff, and twisted fabric strap.",
    description:
      "Traditional Banarasi-jacquard favour potli combining interlocking golden rings, vivid blue & marigold florals, sheer organza drawstring neck, and gold-piped wrist strap.",
    isFeatured: false,
    hsnCode: "420222",
    gstRateBps: 1200,
    weightGrams: 180,
    lengthCm: 21,
    widthCm: 8,
    heightCm: 21,
    specifications: [
      { key: "Embroidery Style", value: "Gold Ring Floral Jacquard" },
      { key: "Trim", value: "Golden tissue organza cuff & brass ghungroo tassels" },
    ],
    variants: [
      { sku: "POT-D13-IVG", title: "Free Size / Ivory Gold & Blue", size: "Free Size (8 × 8 in)", color: "Ivory Gold & Blue", pricePaise: 20000, mrpPaise: 29900, imageUrl: "/catalogue/potli-d13-ivory-gold.jpg", imageAlt: "Ivory Gold and Blue Floral Potli Bag Design 13", isDefault: true },
    ],
  },
  {
    categorySlug: "saree-cover",
    name: "Silver-Gold Brocade Lace Quilted PVC Saree Cover",
    slug: "silver-gold-lace-saree-cover",
    baseSku: "SAR-SLV-01",
    shortDescription:
      "Quilted crystal-clear window saree cover framed with ornate silver & antique-gold brocade lace border and smooth top zipper.",
    description:
      "Timeless trousseau saree envelope blending protective quilted front clear PVC pane with wide woven silver-gold zari lace framing.",
    isFeatured: false,
    hsnCode: "630790",
    gstRateBps: 1200,
    weightGrams: 300,
    lengthCm: 41,
    widthCm: 36,
    heightCm: 15,
    specifications: [
      { key: "Style", value: "Silver & Gold Brocade Border Clear Saree Cover" },
      { key: "Sizes", value: "7-Inch Cover (4–6 Sarees) & 10-Inch Jumbo (8–10 Sarees)" },
    ],
    groupImage: {
      url: "/catalogue/saree-silver-border-group.jpg",
      altText: "Set of Silver-Gold Brocade Lace Quilted Saree Covers",
    },
    variants: [
      { sku: "SAR-SLV-7IN-IVR", title: "7-Inch (4–6 Sarees) / Silver & Gold Brocade", size: "7-Inch (16×14×7 in · 4–6 Sarees)", color: "Silver & Gold Brocade", pricePaise: 18000, mrpPaise: 26000, imageUrl: "/catalogue/saree-silver-border-ivory.jpg", imageAlt: "Silver & Gold Brocade Lace Quilted Saree Cover", isDefault: true },
      { sku: "SAR-SLV-10IN-IVR", title: "10-Inch Jumbo (8–10 Sarees) / Silver & Gold Brocade", size: "10-Inch Jumbo (16×14×10 in · 8–10 Sarees)", color: "Silver & Gold Brocade", pricePaise: 25000, mrpPaise: 35000 },
    ],
  },
  {
    categorySlug: "blouse-cover",
    name: "Structured Embroidered Window Blouse Organizer",
    slug: "embroidered-window-blouse-organizer",
    baseSku: "BLS-EMB-01",
    shortDescription:
      "Contour-shaped quilted blouse storage organizer with diagonal golden embroidered sash, clear viewing window, and front zipper accessory pocket.",
    description:
      "Tailored specifically for padded and heavily embroidered wedding saree blouses, holding stacked blouses neatly upright with a clear top window and handy front pin/hook pocket.",
    isFeatured: true,
    hsnCode: "630790",
    gstRateBps: 1200,
    weightGrams: 280,
    lengthCm: 32,
    widthCm: 22,
    heightCm: 28,
    specifications: [
      { key: "Capacity", value: "6–8 Tailored Saree Blouses" },
      { key: "Features", value: "Clear window flap, diagonal zari sash, front zip pocket" },
    ],
    groupImage: {
      url: "/catalogue/blouse-cover-group.jpg",
      altText: "Collection of Structured Embroidered Window Blouse Organizers in 6 colours",
    },
    variants: [
      { sku: "BLS-EMB-01-SGE", title: "Standard (6–8 Blouses) / Sage Olive Green", size: "Standard (12.5×8.5×11 in)", color: "Sage Olive Green", pricePaise: 18000, mrpPaise: 26000, imageUrl: "/catalogue/blouse-cover-sage-green.jpg", imageAlt: "Sage Olive Green Embroidered Blouse Organizer", isDefault: true },
      { sku: "BLS-EMB-01-PCH", title: "Standard (6–8 Blouses) / Peach", size: "Standard (12.5×8.5×11 in)", color: "Peach", pricePaise: 18000, mrpPaise: 26000, imageUrl: "/catalogue/blouse-cover-peach.jpg", imageAlt: "Peach Embroidered Blouse Organizer" },
      { sku: "BLS-EMB-01-RED", title: "Standard (6–8 Blouses) / Crimson Red", size: "Standard (12.5×8.5×11 in)", color: "Crimson Red", pricePaise: 18000, mrpPaise: 26000, imageUrl: "/catalogue/blouse-cover-crimson-red.jpg", imageAlt: "Crimson Red Embroidered Blouse Organizer" },
      { sku: "BLS-EMB-01-SLB", title: "Standard (6–8 Blouses) / Slate Blue", size: "Standard (12.5×8.5×11 in)", color: "Slate Blue", pricePaise: 18000, mrpPaise: 26000, imageUrl: "/catalogue/blouse-cover-slate-blue.jpg", imageAlt: "Slate Blue Embroidered Blouse Organizer" },
      { sku: "BLS-EMB-01-MAV", title: "Standard (6–8 Blouses) / Dusty Mauve Pink", size: "Standard (12.5×8.5×11 in)", color: "Dusty Mauve Pink", pricePaise: 18000, mrpPaise: 26000, imageUrl: "/catalogue/blouse-cover-mauve-pink.jpg", imageAlt: "Dusty Mauve Pink Embroidered Blouse Organizer" },
      { sku: "BLS-EMB-01-GLD", title: "Standard (6–8 Blouses) / Champagne Sand Gold", size: "Standard (12.5×8.5×11 in)", color: "Champagne Sand Gold", pricePaise: 18000, mrpPaise: 26000, imageUrl: "/catalogue/blouse-cover-champagne-gold.jpg", imageAlt: "Champagne Sand Gold Embroidered Blouse Organizer" },
    ],
  },
];

async function main() {
  console.log("Ensuring Pouches category rename & category group images...");
  const legacy = await prisma.category.findUnique({
    where: { slug: "embroidery-pouch" },
  });
  if (legacy) {
    await prisma.category.update({
      where: { id: legacy.id },
      data: { name: "Pouches", slug: "pouches" },
    });
  }

  const categoryImageBySlug: Record<string, string | null> = {
    "saree-cover": "/catalogue/saree-embroidered-group.jpg",
    "mens-shirt-cover": "/catalogue/mens-shirt-cover-clear.jpg",
    "blouse-cover": "/catalogue/blouse-cover-group.jpg",
    "pooja-bag": "/catalogue/pooja-bag-group.jpg",
    "batua": "/catalogue/batua-group.jpg",
    "shoe-cover": null,
    "jewellery-box": "/catalogue/bangle-rod-cylindrical-group.jpg",
    "gift-box": "/catalogue/jewelry-12pocket-group.jpg",
    "pouches": "/catalogue/pouch-embroidered-group.jpg",
    "watch-box": "/catalogue/watch-box-group.jpg",
    "potli-bag": "/catalogue/potli-d1-group.jpg",
    "elephant-printed-bags": "/catalogue/elephant-bag-group.jpg",
    "designer-bags": "/catalogue/designer-bags-group.jpg",
  };

  for (const [slug, imageUrl] of Object.entries(categoryImageBySlug)) {
    await prisma.category.updateMany({
      where: { slug },
      data: { imageUrl },
    });
  }

  const categories = await prisma.category.findMany();
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));

  console.log(`Seeding ${CATALOGUE_PRODUCTS.length} PDF-verified products...`);

  for (const prodSeed of CATALOGUE_PRODUCTS) {
    const category = catBySlug.get(prodSeed.categorySlug);
    if (!category) {
      throw new Error(`Missing category for slug ${prodSeed.categorySlug}`);
    }

    const existing = await prisma.product.findUnique({
      where: { slug: prodSeed.slug },
    });

    const product = existing
      ? await prisma.product.update({
          where: { id: existing.id },
          data: {
            name: prodSeed.name,
            shortDescription: prodSeed.shortDescription,
            description: prodSeed.description,
            status: ProductStatus.ACTIVE,
            isFeatured: prodSeed.isFeatured,
            specifications: prodSeed.specifications,
            hsnCode: prodSeed.hsnCode,
            gstRateBps: prodSeed.gstRateBps,
            weightGrams: prodSeed.weightGrams,
            lengthCm: prodSeed.lengthCm,
            widthCm: prodSeed.widthCm,
            heightCm: prodSeed.heightCm,
          },
        })
      : await prisma.product.create({
          data: {
            name: prodSeed.name,
            slug: prodSeed.slug,
            baseSku: prodSeed.baseSku,
            shortDescription: prodSeed.shortDescription,
            description: prodSeed.description,
            status: ProductStatus.ACTIVE,
            isFeatured: prodSeed.isFeatured,
            specifications: prodSeed.specifications,
            hsnCode: prodSeed.hsnCode,
            gstRateBps: prodSeed.gstRateBps,
            weightGrams: prodSeed.weightGrams,
            lengthCm: prodSeed.lengthCm,
            widthCm: prodSeed.widthCm,
            heightCm: prodSeed.heightCm,
          },
        });

    await prisma.productCategory.deleteMany({
      where: {
        productId: product.id,
        categoryId: { not: category.id },
      },
    });

    await prisma.productCategory.upsert({
      where: {
        productId_categoryId: {
          productId: product.id,
          categoryId: category.id,
        },
      },
      update: { isPrimary: true },
      create: {
        productId: product.id,
        categoryId: category.id,
        isPrimary: true,
      },
    });

    const variantIdBySku = new Map<string, string>();
    const savedVariants = await Promise.all(
      prodSeed.variants.map((v, idx) =>
        prisma.productVariant.upsert({
          where: { sku: v.sku },
          update: {
            productId: product.id,
            title: v.title,
            attributes: { size: v.size, color: v.color },
            pricePaise: v.pricePaise,
            mrpPaise: v.mrpPaise,
            isDefault: Boolean(v.isDefault),
            isActive: true,
            sortOrder: idx + 1,
          },
          create: {
            productId: product.id,
            sku: v.sku,
            title: v.title,
            attributes: { size: v.size, color: v.color },
            pricePaise: v.pricePaise,
            mrpPaise: v.mrpPaise,
            isDefault: Boolean(v.isDefault),
            isActive: true,
            sortOrder: idx + 1,
          },
        })
      )
    );

    savedVariants.forEach((sv, idx) => {
      variantIdBySku.set(prodSeed.variants[idx]!.sku, sv.id);
    });

    if (savedVariants.length > 0) {
      await prisma.inventory.createMany({
        data: savedVariants.map((sv, idx) => ({
          variantId: sv.id,
          onHand: prodSeed.variants[idx]!.onHand ?? 15,
          reserved: 0,
          lowStockThreshold: 3,
        })),
        skipDuplicates: true,
      });
    }

    // Replace product images cleanly with verified PDF images (group + per-variant)
    await prisma.productImage.deleteMany({
      where: { productId: product.id },
    });

    let imgSort = 1;
    let hasPrimary = false;
    const imageRows: Array<{
      productId: string;
      variantId?: string | null;
      url: string;
      altText: string;
      sortOrder: number;
      isPrimary: boolean;
    }> = [];

    if (prodSeed.groupImage) {
      imageRows.push({
        productId: product.id,
        url: prodSeed.groupImage.url,
        altText: prodSeed.groupImage.altText,
        sortOrder: imgSort++,
        isPrimary: true,
      });
      hasPrimary = true;
    }

    for (const v of prodSeed.variants) {
      if (!v.imageUrl) continue;
      const variantId = variantIdBySku.get(v.sku) ?? null;
      const isPrimary = !hasPrimary && Boolean(v.isDefault);
      imageRows.push({
        productId: product.id,
        variantId,
        url: v.imageUrl,
        altText: v.imageAlt ?? `${prodSeed.name} — ${v.title}`,
        sortOrder: imgSort++,
        isPrimary,
      });
      if (isPrimary) {
        hasPrimary = true;
      }
    }

    for (const extra of prodSeed.extraImages ?? []) {
      imageRows.push({
        productId: product.id,
        url: extra.url,
        altText: extra.altText,
        sortOrder: imgSort++,
        isPrimary: false,
      });
    }

    if (imageRows.length > 0) {
      await prisma.productImage.createMany({ data: imageRows });
    }
  }

  console.log("PDF-verified catalogue seed completed cleanly.");
}

main()
  .catch((err) => {
    console.error("Catalogue seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
