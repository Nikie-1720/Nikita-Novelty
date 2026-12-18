import "server-only";
import { prisma } from "@/lib/db";
import { hasDatabaseConfig } from "@/lib/env";

export interface BusinessAddressConfig {
  line1?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface StorefrontConfig {
  brandName: string;
  tagline: string;
  logoUrl: string | null;
  supportEmail: string | null;
  supportPhone: string | null;
  whatsappNumber: string | null;
  businessAddress: BusinessAddressConfig | null;
  codEnabled: boolean;
  currency: string;
  timezone: string;
  homepageConfig: {
    announcementText: string;
    heroOverline: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCtaLabel: string;
    heroCtaHref: string;
  };
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
}

const FALLBACK_CONFIG: StorefrontConfig = {
  brandName: "Nikita Novelty",
  tagline: "Handcrafted Organizers, Gift Packaging & Ethnic Pouches",
  logoUrl: null,
  supportEmail: null,
  supportPhone: "+91 84528 31800",
  whatsappNumber: "918452831800",
  businessAddress: {
    line1: "2nd Phofalwadi, Near Surati Hotel, Bhuleshwar",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400002",
  },
  codEnabled: false,
  currency: "INR",
  timezone: "Asia/Kolkata",
  homepageConfig: {
    announcementText: "Handcrafted Storage, Trousseau Packaging & Festive Gifting — INR",
    heroOverline: "Curated Craftsmanship",
    heroTitle: "Refined Organization & Trousseau Packaging",
    heroSubtitle:
      "Thoughtfully tailored saree covers, jewellery boxes, batuas, and festive gift packaging crafted for timeless preservation.",
    heroCtaLabel: "Explore Collection",
    heroCtaHref: "/shop",
  },
};

export const CORE_CATEGORY_FALLBACK: CategorySummary[] = [
  { id: "cat-1", name: "Saree Covers", slug: "saree-cover", description: "Protective storage covers for delicate silks and occasion drapes.", imageUrl: "/catalogue/saree-embroidered-group.jpg" },
  { id: "cat-2", name: "Men's Shirt Covers", slug: "mens-shirt-cover", description: "Structured organizers tailored for formal and ethnic shirts & trousers.", imageUrl: "/catalogue/mens-shirt-cover-clear.jpg" },
  { id: "cat-3", name: "Blouse Covers", slug: "blouse-cover", description: "Dedicated covers for embroidered and tailored blouses.", imageUrl: "/catalogue/blouse-cover-group.jpg" },
  { id: "cat-4", name: "Pooja Bags", slug: "pooja-bag", description: "Ceremonial carry bags and festive ritual organizers.", imageUrl: "/catalogue/pooja-bag-group.jpg" },
  { id: "cat-5", name: "Batua", slug: "batua", description: "Traditional drawstring potli pouches for weddings and gifting.", imageUrl: "/catalogue/batua-group.jpg" },
  { id: "cat-6", name: "Shoe Covers", slug: "shoe-cover", description: "Breathable dust-resistant pouches for footwear care.", imageUrl: null },
  { id: "cat-7", name: "Jewellery Boxes", slug: "jewellery-box", description: "Lined multi-compartment cases for heirloom jewellery.", imageUrl: "/catalogue/bangle-rod-cylindrical-group.jpg" },
  { id: "cat-8", name: "Gift Boxes", slug: "gift-box", description: "Presentation-ready hampers and trousseau boxes.", imageUrl: null },
  { id: "cat-9", name: "Pouches", slug: "pouches", description: "Hand-finished floral and elephant embroidered pouches for travel and keepsakes.", imageUrl: "/catalogue/pouch-embroidered-group.jpg" },
  { id: "cat-10", name: "Watch Boxes", slug: "watch-box", description: "Glass-top faux-leather watch organizer boxes in 6, 9, and 12-slot capacities.", imageUrl: "/catalogue/watch-box-group.jpg" },
  { id: "cat-11", name: "Potli Bags", slug: "potli-bag", description: "Bridal and festive embroidered potli bags with pearl handles and mirror work.", imageUrl: "/catalogue/potli-d1-group.jpg" },
  { id: "cat-12", name: "Elephant Printed Bags", slug: "elephant-printed-bags", description: "Structured trellis leatherette bags with royal elephant print and circular pearl-ring handles.", imageUrl: "/catalogue/elephant-bag-group.jpg" },
  { id: "cat-13", name: "Designer Bags", slug: "designer-bags", description: "Handcrafted folk-art canvas totes, floral gift totes, and festive jacquard bags.", imageUrl: "/catalogue/designer-bags-group.jpg" },
];

/**
 * Loads store settings from PostgreSQL with safe fallback when DB is not yet provisioned.
 */
export async function getStorefrontConfig(): Promise<{
  config: StorefrontConfig;
  dbConnected: boolean;
}> {
  if (!hasDatabaseConfig()) {
    return { config: FALLBACK_CONFIG, dbConnected: false };
  }

  try {
    const settings = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      return { config: FALLBACK_CONFIG, dbConnected: true };
    }

    const hp = (settings.homepageConfig ?? {}) as Partial<
      StorefrontConfig["homepageConfig"]
    >;

    return {
      dbConnected: true,
      config: {
        brandName: settings.brandName,
        tagline: settings.tagline,
        logoUrl: settings.logoUrl,
        supportEmail: settings.supportEmail,
        supportPhone: settings.supportPhone,
        whatsappNumber: settings.whatsappNumber,
        businessAddress:
          (settings.businessAddress as BusinessAddressConfig | null) ??
          FALLBACK_CONFIG.businessAddress,
        codEnabled: settings.codEnabled,
        currency: settings.currency,
        timezone: settings.timezone,
        homepageConfig: {
          announcementText:
            hp.announcementText ?? FALLBACK_CONFIG.homepageConfig.announcementText,
          heroOverline:
            hp.heroOverline ?? FALLBACK_CONFIG.homepageConfig.heroOverline,
          heroTitle: hp.heroTitle ?? FALLBACK_CONFIG.homepageConfig.heroTitle,
          heroSubtitle:
            hp.heroSubtitle ?? FALLBACK_CONFIG.homepageConfig.heroSubtitle,
          heroCtaLabel:
            hp.heroCtaLabel ?? FALLBACK_CONFIG.homepageConfig.heroCtaLabel,
          heroCtaHref:
            hp.heroCtaHref ?? FALLBACK_CONFIG.homepageConfig.heroCtaHref,
        },
      },
    };
  } catch {
    return { config: FALLBACK_CONFIG, dbConnected: false };
  }
}

/**
 * Loads active top-level categories from PostgreSQL, falling back to the 9 defined
 * category stubs only until the database is initialized and seeded.
 */
export async function getActiveCategories(): Promise<{
  categories: CategorySummary[];
  fromDatabase: boolean;
}> {
  if (!hasDatabaseConfig()) {
    return { categories: CORE_CATEGORY_FALLBACK, fromDatabase: false };
  }

  try {
    const rows = await prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
      },
    });

    if (rows.length === 0) {
      return { categories: CORE_CATEGORY_FALLBACK, fromDatabase: true };
    }

    return { categories: rows, fromDatabase: true };
  } catch {
    return { categories: CORE_CATEGORY_FALLBACK, fromDatabase: false };
  }
}
